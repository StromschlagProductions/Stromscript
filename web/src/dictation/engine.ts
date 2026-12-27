/* I07 – microphone and speech recognition, independent of editor and document. */
const RATE = 16000, CHUNK = 1600, LEAD = 4;
const MODEL_CACHE = "transformers-cache";
/** About 564 MB; an interrupted download is smaller and is simply continued. */
const COMPLETE = 540e6;

/** Why dictation cannot work on this device, or nothing. No download yet. */
export async function unsupported(): Promise<string | undefined> {
  const touchOnly = navigator.maxTouchPoints > 0 && !matchMedia("(any-pointer: fine)").matches;
  if (touchOnly) return "Diktieren braucht einen Computer mit Grafikkarte. Auf Handy und Tablet geht es nicht.";
  if (!navigator.mediaDevices?.getUserMedia || !("AudioWorkletNode" in window) || !("caches" in window))
    return "Dieser Browser kann nicht diktieren. Am besten geht es mit Chrome am Computer.";
  const gpu = (navigator as unknown as { gpu?: { requestAdapter(o?: object): Promise<{ info?: { isFallbackAdapter?: boolean } } | null> } }).gpu;
  const adapter = await gpu?.requestAdapter({ powerPreference: "high-performance" }).catch(() => null);
  if (!adapter || adapter.info?.isFallbackAdapter)
    return "Auf diesem Rechner geht Diktieren leider nicht. Die Spracherkennung braucht eine passende Grafikkarte und einen aktuellen Browser, am besten Chrome.";
}
export async function modelSize() {
  if (!await caches.has(MODEL_CACHE)) return 0;
  const cache = await caches.open(MODEL_CACHE);
  let size = 0;
  for (const key of await cache.keys()) size += Number((await cache.match(key))?.headers.get("content-length")) || 0;
  return size;
}
export const modelReady = async () => await modelSize() > COMPLETE;
/** Deletes the speech model only, never scripts or settings. */
export const removeModel = () => caches.delete(MODEL_CACHE);
/** The browser keeps scripts and model in one storage; never fill it up. */
export async function roomForModel() {
  const { quota, usage } = await navigator.storage?.estimate?.().catch(() => ({ quota: undefined, usage: undefined })) ?? {};
  return quota === undefined || quota - (usage ?? 0) > 1.2e9;
}

export type Progress = (state: { loaded: number; total: number } | "starting") => void;
type Job = { audio: Float32Array<ArrayBuffer>; done: (text?: string) => void };
export class Recognizer {
  private worker?: Worker;
  private ready?: Promise<void>;
  private queue: Job[] = [];
  private running?: { id: number; job: Job };
  private id = 0;
  private progress?: Progress;
  private abort?: (error: Error) => void;
  load(progress?: Progress) {
    this.progress = progress;
    return this.ready ??= new Promise<void>((resolve, reject) => {
      const fail = (error: Error) => { this.dispose(); reject(error); };
      this.abort = reject;
      const worker = this.worker = new Worker(new URL("dictation/worker.js", location.origin + import.meta.env.BASE_URL), { type: "module" });
      worker.onerror = event => { event.preventDefault(); fail(Error("Die Spracherkennung ließ sich nicht starten.")); };
      worker.onmessage = ({ data }) => {
        if (data.type === "progress") this.progress?.(data);
        else if (data.type === "starting") this.progress?.("starting");
        else if (data.type === "ready") resolve();
        else if (data.type === "failed") fail(Error(data.problem));
        else if (data.type === "text" && this.running?.id === data.id) {
          const { job } = this.running!; this.running = undefined;
          job.done(data.text); this.next();
        }
      };
      worker.postMessage({ type: "load" });
    });
  }
  get idle() { return !this.running && !this.queue.length; }
  recognize(audio: Float32Array<ArrayBuffer>, done: Job["done"]) { this.queue.push({ audio, done }); this.next(); }
  private next() {
    if (this.running || !this.worker || !this.queue.length) return;
    const job = this.queue.shift()!;
    this.running = { id: ++this.id, job };
    this.worker.postMessage({ type: "take", id: this.id, audio: job.audio }, [job.audio.buffer]);
  }
  dispose() {
    this.worker?.terminate(); this.worker = undefined; this.ready = undefined;
    this.abort?.(Error("abgebrochen")); this.abort = undefined;
    const open = [...(this.running ? [this.running.job] : []), ...this.queue];
    this.running = undefined; this.queue = [];
    open.forEach(job => job.done());
  }
}

const collector = `registerProcessor('strom-collect',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(${CHUNK});this.n=0}
process([i]){const c=i[0];if(c)for(const v of c){this.b[this.n++]=v;if(this.n===${CHUNK}){this.port.postMessage(this.b.slice());this.n=0}}return true}})`;
export class Microphone {
  /** The last moments before a key press, so no first word is cut off. */
  lead: Float32Array[] = [];
  private generation = 0;
  private context?: AudioContext;
  private stream?: MediaStream;
  constructor(private heard: (part: Float32Array, peak: number) => void) {}
  async open(device?: string) {
    this.close();
    const request = this.generation;
    const ask = (id?: string) => navigator.mediaDevices.getUserMedia({ audio: { deviceId: id ? { exact: id } : undefined, channelCount: 1, echoCancellation: false } });
    // A remembered microphone may be unplugged today.
    const stream = await ask(device).catch(error => {
      if (request === this.generation && device && error.name !== "NotAllowedError") return ask();
      throw error;
    });
    // Permission may arrive after Stop or after a newer device was selected.
    // Only the owner of the current request may publish a stream or close it.
    if (request !== this.generation) { stream.getTracks().forEach(track => track.stop()); return false; }
    this.stream = stream;
    try {
      const context = this.context = new AudioContext({ sampleRate: RATE });
      const url = URL.createObjectURL(new Blob([collector], { type: "text/javascript" }));
      try { await context.audioWorklet.addModule(url); } finally { URL.revokeObjectURL(url); }
      if (request !== this.generation) return false;
      const node = new AudioWorkletNode(context, "strom-collect", { channelCount: 1, channelCountMode: "explicit" });
      const silent = context.createGain(); silent.gain.value = 0; node.connect(silent).connect(context.destination);
      node.port.onmessage = ({ data }: MessageEvent<Float32Array>) => {
        if (request !== this.generation) return;
        let peak = 0; for (const v of data) peak = Math.max(peak, Math.abs(v));
        this.heard(data, peak);
        this.lead.push(data); if (this.lead.length > LEAD) this.lead.shift();
      };
      context.createMediaStreamSource(stream).connect(node);
      await context.resume();
      return request === this.generation;
    } catch (error) {
      if (request !== this.generation) return false;
      this.close();
      throw error;
    }
  }
  get device() { return this.stream?.getAudioTracks()[0]?.getSettings().deviceId; }
  async devices() { return (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === "audioinput" && d.deviceId !== "communications"); }
  /** Really releases the microphone; the browser's recording sign goes out. */
  close() { this.generation++; this.stream?.getTracks().forEach(t => t.stop()); void this.context?.close(); this.stream = undefined; this.context = undefined; this.lead = []; }
}
export function joined(parts: readonly Float32Array[]) {
  const all = new Float32Array(parts.length * CHUNK);
  parts.forEach((part, i) => all.set(part, i * CHUNK));
  return all;
}
export const secondsOf = (parts: readonly Float32Array[]) => parts.length * CHUNK / RATE;
