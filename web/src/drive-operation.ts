import { DriveApi, superseded } from "./drive-client";
import { operationWork } from "./operation-work";

/** One account/document-binding incarnation. Text may advance while a frozen
 * revision is saved; replacing/closing its owner invalidates the entire job. */
export class DriveOperation {
  readonly api: DriveApi;
  private work: ReturnType<typeof operationWork.watch>;
  private signal: AbortSignal;
  constructor(owner: object, token: string, sessionSignal: AbortSignal, private current: () => boolean) {
    this.work = operationWork.watch(owner);
    this.signal = AbortSignal.any([sessionSignal, this.work.signal]);
    this.api = new DriveApi(() => token, fetch, this.signal);
  }
  check = () => {
    if (this.signal.aborted || !this.current()) throw superseded();
  };
  async wait<T>(work: Promise<T>): Promise<T> {
    try { const result = await work; this.check(); return result; }
    catch (error) { this.check(); throw error; }
  }
  dispose() { this.work.dispose(); }
}
