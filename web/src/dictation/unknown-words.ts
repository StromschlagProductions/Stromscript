/* I07 – asks the existing offline German dictionary which words it does not
 * know. Only those may become a similar-sounding name. */
export class UnknownWords {
  readonly known = new Set<string>();
  private worker?: Worker;
  private ready?: Promise<unknown>;
  private id = 0;
  private open = new Map<number, (value?: { issues?: { word: string }[] }) => void>();
  private call(op: string, payload: object = {}) {
    const id = ++this.id, worker = this.worker;
    return new Promise<{ issues?: { word: string }[] } | undefined>(resolve => {
      if (!worker) { resolve(undefined); return; }
      const timer = setTimeout(() => { this.open.delete(id); resolve(undefined); }, op === "init" ? 15000 : 1500);
      this.open.set(id, value => { clearTimeout(timer); resolve(value); });
      worker.postMessage({ id, op, ...payload });
    });
  }
  start() {
    if (this.worker) return this.ready;
    const worker = this.worker = new Worker(new URL("spelling/worker.js", location.origin + import.meta.env.BASE_URL), { type: "module" });
    worker.onerror = event => { event.preventDefault(); this.stop(); };
    worker.onmessage = ({ data }) => { this.open.get(data.id)?.(data.ok ? data.result : undefined); this.open.delete(data.id); };
    return this.ready = this.call("init");
  }
  /** Adds the unknown words of this text; without an answer, nothing. */
  async look(text: string, words: readonly string[]) {
    if (!text || !this.worker) return;
    const block = { id: "00000000-0000-4000-8000-000000000001", kind: 3, runs: [[text, false, false]] };
    const result = await this.call("check", { document: { format: "stromscript", version: 2, blocks: [block], project: { roles: {} } }, documentId: "dictation", revision: ++this.id, words });
    for (const issue of result?.issues ?? []) this.known.add(issue.word);
  }
  stop() { this.worker?.terminate(); this.worker = undefined; this.ready = undefined; for (const done of this.open.values()) done(); this.open.clear(); }
}
