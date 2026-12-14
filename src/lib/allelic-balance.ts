// An illustrative expectation for 100 informative RNA reads, not mouse data.
export function allelicBalance(b6Percent: number, castRetentionPercent: number) {
  if (!Number.isFinite(b6Percent) || b6Percent < 0 || b6Percent > 100
    || !Number.isFinite(castRetentionPercent) || castRetentionPercent < 0 || castRetentionPercent > 100) {
    throw new RangeError('Udziały muszą mieścić się w zakresie 0–100%.');
  }
  const beforeB6 = b6Percent;
  const beforeCast = 100 - b6Percent;
  const afterB6 = beforeB6;
  const afterCast = beforeCast * castRetentionPercent / 100;
  const rejectedCast = beforeCast - afterCast;
  const total = afterB6 + afterCast;
  return {
    beforeB6, beforeCast, afterB6, afterCast, rejectedCast, total,
    observedB6: total > 0 ? 100 * afterB6 / total : null,
  };
}
