/** Optional application records coexist with unknown fields, including occupied
 * names. Never overwrite or trust a foreign value merely because its key fits. */
export const recordObject = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);
export const recordUUID = (value: unknown): value is string =>
  typeof value === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
export function recordEntry<T>(object: Record<string, unknown>, key: string, valid: (value: unknown) => value is T) {
  return Object.entries(object).find(([name, value]) =>
    (name === key || new RegExp(`^${key}\\$[1-9][0-9]*$`).test(name)) && valid(value)) as [string, T] | undefined;
}
export function recordSlot(object: Record<string, unknown>, key: string) {
  if (!Object.hasOwn(object, key)) return key;
  let n = 1;
  while (Object.hasOwn(object, `${key}$${n}`)) n++;
  return `${key}$${n}`;
}
