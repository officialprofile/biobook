"""Rebuild two CSV files from Alasoo, Rodrigues & Gaffney (2017), CC BY 4.0.
https://doi.org/10.5281/zenodo.242383
Usage: python3 scripts/data/alasoo_atac.py /path/to/bioanalyser.tar.gz
"""
import base64
import csv
import hashlib
from pathlib import Path
import struct
import sys
import tarfile
import xml.etree.ElementTree as ET
import zlib

OUT = Path(__file__).resolve().parents[2] / "public" / "dane"
RUN = "heja_pelm_120815"
# Marker positions selected on the raw traces for this run only (indices from 0).
# Remaining columns transcribed from the 200–1000 bp Region table of the PDF.
# LM, UM, page, corrected area, % total, mean bp, CV %, pg/µl, pmol/l.
REGIONS = {
    "heja1": (904, 2339, 5, 3712.3, 82, 457, 47.4, 5682.68, 25419.2),
    "heja2": (912, 2348, 5, 2078.0, 83, 478, 45.2, 3935.37, 16650.0),
    "heja3": (899, 2290, 6, 4436.6, 77, 457, 44.6, 5238.42, 22712.8),
    "heja4": (881, 2224, 7, 2482.4, 74, 427, 41.6, 4432.12, 19472.3),
    "pelm1": (861, 2151, 7, 4076.1, 82, 401, 43.7, 6097.68, 28778.2),
    "pelm2": (845, 2103, 8, 3371.6, 84, 386, 40.3, 6192.42, 29455.5),
    "pelm3": (835, 2065, 9, 2744.8, 72, 411, 44.2, 2519.53, 11608.5),
    "pelm4": (826, 2029, 10, 1560.0, 61, 431, 47.4, 1627.12, 7562.3),
}
LADDER = [892, 940, 1053, 1148, 1243, 1429, 1597, 1715, 1810, 1876, 1962, 2099, 2167, 2270, 2332]


def source(archive, extension, digest):
    data = archive.extractfile(f"bioanalyser/{RUN}.{extension}").read()
    if hashlib.sha256(data).hexdigest() != digest:
        raise ValueError(f"Unexpected {extension} file for {RUN}")
    return data


def measurements(xad):
    # This XAD contains a base64-encoded block with a 76-byte header, followed
    # by a DEFLATE-compressed UTF-16LE XML document.
    payload = base64.b64decode(ET.fromstring(xad).text)
    root = ET.fromstring(zlib.decompress(payload[76:], -15).decode("utf-16le"))
    samples = root.findall('.//Sample[HasData="true"]')
    names = [e.findtext("Name") for e in samples if e.findtext("Category") == "Sample"]
    assert names == list(REGIONS)
    signal = root.find('.//SignalData[ChannelID="RedFluorescence"]')
    assert float(signal.findtext("XStep")) == 0.05
    values = base64.b64decode(signal.findtext("RawSignal"))
    steps = base64.b64decode(signal.findtext("ScriptStep"))
    pairs = zip(struct.iter_unpack("<H", steps), struct.iter_unpack("<f", values), strict=True)
    by_step = {10 + 5*i: [] for i in range(len(names) + 1)}
    for (step,), (value,) in pairs:
        if step in by_step:
            by_step[step].append(value)
    assert all(len(trace) == 3000 for trace in by_step.values())
    sizes = [int(p.findtext("Size")) for p in root.iter("LadderPeak")][:15]
    assert sizes == [35, 50, 100, 150, 200, 300, 400, 500, 600, 700, 1000, 2000, 3000, 7000, 10380]
    traces = dict(zip(["ladder", *names], by_step.values()))
    for name, trace in traces.items():
        for i in (LADDER if name == "ladder" else REGIONS[name][:2]):
            assert trace[i] == max(trace[i-10:i+11])
    return traces, dict(zip(LADDER, sizes))


def main(path):
    with tarfile.open(path, "r:gz") as archive:
        pdf = source(archive, "pdf", "7840b2a9e80a0405e34782b1deea2d5efcd9ef3d19f4d788898880398fb3cba1")
        xad = source(archive, "xad", "e698a58389ff99b0519a00757819c45ea833674c5fcf08a30cedcfd8438abc22")
    traces, ladder = measurements(xad)
    OUT.mkdir(exist_ok=True, parents=True)
    (OUT / f"{RUN}.pdf").write_bytes(pdf)
    with (OUT / "alasoo-2017-sygnal.csv").open("w", newline="") as out:
        writer = csv.writer(out, lineterminator="\n")
        writer.writerow(["time_s", "ladder_bp", *traces])
        for i, row in enumerate(zip(*traces.values())):
            # 9 significant figures suffice for a round trip to binary32.
            writer.writerow([f"{i/20:.2f}", ladder.get(i, ""), *(f"{v:.9g}" for v in row)])
    with (OUT / "alasoo-2017-regiony.csv").open("w", newline="") as out:
        writer = csv.writer(out, lineterminator="\n")
        writer.writerow(["sample", "lower_s", "upper_s", "pdf_page", "from_bp", "to_bp",
                         "corr_area", "pct_total", "average_bp", "cv_pct", "pg_ul", "pmol_l"])
        for name, (lower, upper, page, *region) in REGIONS.items():
            writer.writerow([name, lower/20, upper/20, page, 200, 1000, *region])


if __name__ == "__main__":
    main(sys.argv[1])
