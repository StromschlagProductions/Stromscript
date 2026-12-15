/** Semantic keep groups shared by screen and PDF. One linear planning pass;
 * callers reuse this immutable plan instead of rescanning long paragraphs for
 * every line. No cache keyed by a mutable array. */
export interface PageRow { kind: number; first: boolean }
export function keepPlan(rows: readonly PageRow[]): Int32Array {
  const length = rows.length, ends = new Int32Array(length),
    starts = new Int32Array(length), afterDirections = new Int32Array(length),
    result = new Int32Array(length);
  for (let i = length - 1; i >= 0; i--) {
    ends[i] = i + 1 === length || rows[i + 1].first ? i : ends[i + 1];
    const next = ends[i] + 1;
    afterDirections[i] = rows[i].kind === 4 && next < length && rows[next].kind === 4
      ? afterDirections[next] : next;
  }
  for (let i = 0; i < length; i++) starts[i] = !i || rows[i].first ? i : starts[i - 1];
  // At most two dialog rows, including a following same-kind paragraph, as in
  // the existing contract. First-line and last-two-line rules stay unchanged.
  const twoDialog = (i: number) => i + 1 < length && rows[i + 1].kind === 3 ? i + 1 : i;
  const role = (i: number) => {
    let next = ends[i] + 1;
    if (next < length && rows[next].kind === 4) next = afterDirections[next];
    return next < length && rows[next].kind === 3 ? twoDialog(next) : next - 1;
  };
  for (let i = 0; i < length; i++) {
    const row = rows[i], last = ends[i], next = last + 1;
    if (row.first && row.kind === 0) {
      result[i] = next >= length || rows[next].kind === 0 ? last
        : rows[next].kind === 2 ? role(next)
        : rows[next].kind === 4 ? (ends[next] + 1 < length && rows[ends[next] + 1].kind === 3
          ? twoDialog(ends[next] + 1) : ends[next])
        : Math.min(ends[next], next + 1);
    } else if (row.first && row.kind === 2) result[i] = role(i);
    else if (row.first && row.kind === 4)
      result[i] = next < length && rows[next].kind === 3 ? twoDialog(next) : last;
    else if (row.kind === 3) {
      let target = row.first ? Math.min(last, i + 1) : i;
      if (i >= last - 1) {
        target = last;
        if (next < length && rows[next].kind === 4) {
          const after = afterDirections[next];
          if (after === length || rows[after].kind !== 3) target = after - 1;
        }
      }
      result[i] = target;
    } else result[i] = i === starts[i] ? last : i;
  }
  return result;
}
