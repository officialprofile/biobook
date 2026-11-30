"""Quality values that appear in public FASTQ files from several sequencers.

For each ENA run, streams the first records of the R1 file (nothing is saved),
reads the instrument name from the read header and counts the Phred values
(ASCII code - 33) in the quality lines. Used in the chapters on Illumina,
AVITI and FASTQ quality to say which values each instrument writes.

Usage: python scripts/data/quality_bins.py [N_RECORDS]
"""
import gzip
import sys
import time
import urllib.request
from collections import Counter

RUNS = [
    # runs found through the ENA portal with instrument_model = "Illumina
    # NovaSeq 6000"; the instrument name in the read header tells NovaSeq 6000
    # (A...) from NovaSeq X (LH...), which some submitters label as 6000
    'DRR336476', 'SRR22520262', 'SRR22721100', 'SRR23100406',
    'DRR1000124', 'DRR1000974', 'DRR1000999',
    'DRR191195',   # NextSeq 500
    'DRR1076230',  # Element AVITI
]
N = int(sys.argv[1]) if len(sys.argv) > 1 else 20000
UA = {'User-Agent': 'quality-bins/1.0'}


def r1_url(acc):
    url = f'https://www.ebi.ac.uk/ena/portal/api/filereport?accession={acc}&result=read_run&fields=run_accession,fastq_ftp,instrument_model'
    lines = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read().decode().strip().split('\n')
    run, ftp, model = lines[1].split('\t')
    first = [f for f in ftp.split(';') if f.endswith('_1.fastq.gz')] or ftp.split(';')[:1]
    return 'https://' + first[0], model


def run(acc):
    url, model = r1_url(acc)
    q = Counter()
    instr = Counter()
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as resp:
        with gzip.open(resp, 'rt') as fh:
            for i, line in enumerate(fh):
                k = i % 4
                if k == 0:
                    fields = [f for f in line[1:].split() if f.count(':') >= 4]
                    instr[fields[0].split(':')[0].split('_')[0] if fields else 'brak'] += 1
                elif k == 3:
                    q.update(ord(c) - 33 for c in line.rstrip('\n'))
                if i >= 4 * N - 1:
                    break
    vals = sorted(q)
    print(f'{acc}\t{model}\tinstrument={",".join(instr)}\tvalues={vals}\tmax={max(vals)}', flush=True)


for acc in RUNS:
    for attempt in range(3):
        try:
            run(acc)
            break
        except Exception as e:  # ENA sometimes answers 403; wait and retry
            if attempt == 2:
                print(f'{acc}\tERROR {e}', flush=True)
            time.sleep(10)
