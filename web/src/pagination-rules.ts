/** Semantic keep groups, shared by the DOM pagination and PDF projection. */
export interface PageRow {
  kind: number;
  first: boolean;
}
export function keepThrough(rows: PageRow[], index: number): number {
  const end = (i: number) => {
    let j = i;
    while (j + 1 < rows.length && !rows[j + 1].first) j++;
    return j;
  };
  const first = (i: number) => {
    while (i > 0 && !rows[i].first) i--;
    return i;
  };
  const twoDialog = (i: number) => {
    let n = 0,
      j = i;
    while (j < rows.length && rows[j].kind === 3 && n < 2) {
      n++;
      j++;
    }
    return Math.max(i - 1, j - 1);
  };
  const role = (i: number) => {
    let j = end(i) + 1;
    while (j < rows.length && rows[j].kind === 4) j = end(j) + 1;
    return j < rows.length && rows[j].kind === 3 ? twoDialog(j) : j - 1;
  };
  const row = rows[index],
    last = end(index);
  if (row.first && row.kind === 0) {
    const next = last + 1;
    if (next >= rows.length || rows[next].kind === 0) return last;
    return rows[next].kind === 2
      ? role(next)
      : rows[next].kind === 4
        ? Math.max(
            end(next),
            end(next) + 1 < rows.length && rows[end(next) + 1].kind === 3
              ? twoDialog(end(next) + 1)
              : end(next),
          )
        : Math.min(end(next), next + 1);
  }
  if (row.first && row.kind === 2) return role(index);
  if (row.first && row.kind === 4)
    return last + 1 < rows.length && rows[last + 1].kind === 3
      ? twoDialog(last + 1)
      : last;
  if (row.kind === 3) {
    let target = row.first ? Math.min(last, index + 1) : index;
    if (index >= last - 1) {
      target = last;
      if (last + 1 < rows.length && rows[last + 1].kind === 4) {
        let next = last + 1;
        while (next < rows.length && rows[next].kind === 4)
          next = end(next) + 1;
        if (next === rows.length || rows[next].kind !== 3) target = next - 1;
      }
    }
    return target;
  }
  // Long role/heading/direction blocks are allowed to split as a bounded fallback.
  if (index === first(index)) return last;
  return index;
}
