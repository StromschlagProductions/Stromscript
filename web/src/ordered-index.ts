/** First sorted position greater than the target (or equal when strict=false).
 * Pagination breaks are sorted document positions; never scan all pages for
 * every scene or selection movement. */
function bound(sorted: readonly number[], target: number, strict: boolean) {
  let low = 0, high = sorted.length;
  while (low < high) {
    const middle = (low + high) >>> 1;
    if (sorted[middle] < target || (strict && sorted[middle] === target)) low = middle + 1;
    else high = middle;
  }
  return low;
}
export const lowerBound = (sorted: readonly number[], target: number) => bound(sorted, target, false);
export const upperBound = (sorted: readonly number[], target: number) => bound(sorted, target, true);
