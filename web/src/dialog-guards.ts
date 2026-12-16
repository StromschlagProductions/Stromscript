/** Capture a form's owner when a control is created. A queued event can reach
 * a removed control after its former dialog has already been replaced. */
const guards = new WeakMap<HTMLDialogElement, () => boolean>();
export const registerDialogGuard = (dialog: HTMLDialogElement, valid: () => boolean) => guards.set(dialog, valid);
export function guardDialogAction<T extends unknown[]>(parent: Element, action: (...args: T) => void) {
  const dialog = parent.closest("dialog"), valid = dialog ? guards.get(dialog) : undefined;
  return (...args: T) => { if (!valid || valid()) action(...args); };
}
