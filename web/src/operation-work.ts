/** Lifetimes of in-flight platform commands. Entries are retained only until
 * settlement; snapshots/revisions remain owned by the command's caller. */
class OperationWork {
  private running = new Map<object, Set<Promise<unknown>>>();
  private cancellable = new Map<object, Set<AbortController>>();
  /** Network work is cancelled on close, never awaited behind a remote timeout. */
  watch(owner: object) {
    const controller = new AbortController();
    let tasks = this.cancellable.get(owner);
    if (!tasks) this.cancellable.set(owner, tasks = new Set());
    tasks.add(controller);
    return { signal: controller.signal, dispose: () => {
      tasks.delete(controller);
      if (!tasks.size && this.cancellable.get(owner) === tasks) this.cancellable.delete(owner);
    } };
  }
  cancel(owner: object) {
    for (const controller of this.cancellable.get(owner) ?? []) controller.abort();
    this.cancellable.delete(owner);
  }
  cancelAll() { for (const owner of this.cancellable.keys()) this.cancel(owner); }
  has(owner: object) { return !!this.running.get(owner)?.size; }
  track<T>(owner: object, work: Promise<T>): Promise<T> {
    let tasks = this.running.get(owner);
    if (!tasks) this.running.set(owner, tasks = new Set());
    const tracked = work.finally(() => {
      tasks.delete(tracked);
      if (!tasks.size) this.running.delete(owner);
    });
    tasks.add(tracked);
    return tracked;
  }
  async wait(owner: object) {
    while (this.has(owner)) await Promise.allSettled([...this.running.get(owner)!]);
  }
  async waitAll() {
    while (this.running.size) await Promise.allSettled([...this.running.values()].flatMap(tasks => [...tasks]));
  }
}
export const operationWork = new OperationWork();
