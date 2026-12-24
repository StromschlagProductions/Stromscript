/** Exactly one browser window writes the local script workspace (B42).
 * The others stay readable guests and may take over after the writing window
 * has confirmed its last save. No document data travels between windows; the
 * atomic commit check in workspace-commit.ts remains the final safeguard. */
const lockName = "stromscript-workspace";
type Message = { type: "who" | "here" | "handover" | "working" | "refused"; from: string; to?: string; reason?: string };
const self = crypto.randomUUID();
const locks = () => (typeof navigator === "undefined" ? undefined : navigator.locks);
let channel: BroadcastChannel | undefined;
let release: (() => void) | undefined;
let queued: AbortController | undefined;
/** Granted only because the writing window went away, and not used since. If
 * that was a reload, the returning page gets its script back. */
let idleGrant = false;
const listeners = new Set<(message: Message) => void>();
let hooks: { idle(): boolean; handover(): Promise<string | undefined>; granted(): void; lost(): void } | undefined;

const send = (message: Omit<Message, "from">) => { try { channel?.postMessage({ ...message, from: self }); } catch { /* window is closing */ } };
function acquire(options: LockOptions) {
  return new Promise<boolean>(resolve => {
    locks()!.request(lockName, options, lock => {
      if (!lock) { resolve(false); return; }
      const held = new Promise<void>(done => { release = done; });
      resolve(true);
      return held;
    }).catch(() => {
      // Either our queued wish was withdrawn or another window took the lock
      // because this one no longer answered.
      if (release) { release = undefined; hooks?.lost(); }
      resolve(false);
    });
  });
}
let requested = false;
function wait() {
  queued?.abort();
  const own = queued = new AbortController();
  void acquire({ signal: own.signal }).then(ok => {
    if (queued === own) queued = undefined;
    if (ok) { idleGrant = !requested; hooks?.granted(); }
  });
}
function answer(accept: (message: Message) => boolean, ms: number) {
  return new Promise<Message | undefined>(resolve => {
    const finish = (message?: Message) => { clearTimeout(timer); listeners.delete(listen); resolve(message); };
    const listen = (message: Message) => { if (accept(message)) finish(message); };
    const timer = setTimeout(() => finish(), ms);
    listeners.add(listen);
  });
}
/** true: this window may write. Browsers without Web Locks keep the previous
 * behavior, protected by the commit check alone. */
export async function claimWorkspace(use: NonNullable<typeof hooks>): Promise<boolean> {
  hooks = use;
  if (!locks()) return true;
  if (typeof BroadcastChannel !== "undefined") {
    channel = new BroadcastChannel("stromscript-window");
    channel.onmessage = event => {
      const message = event.data as Message;
      if (!message || message.from === self || message.to && message.to !== self) return;
      for (const listen of [...listeners]) listen(message);
      if (message.type === "who" && release) {
        // A window without any open script gives way without a question, for
        // example an empty browser tab when the installed app is started.
        if (idleGrant || hooks?.idle()) void handOver(message.from);
        else send({ type: "here", to: message.from });
      }
      if (message.type === "handover") {
        if (release) void handOver(message.from);
        else if (queued) wait(); // Queue again behind the window that was asked for.
      }
    };
    for (const event of ["pointerdown", "keydown"]) window.addEventListener(event, () => { idleGrant = false; }, true);
  }
  if (await acquire({ ifAvailable: true })) return true;
  // A reloading page may still hold the lock for a moment. Only a window that
  // really answers makes this one a guest.
  const controller = new AbortController();
  const granted = acquire({ signal: controller.signal });
  const other = answer(message => message.type === "here", 4000);
  send({ type: "who" });
  if (await Promise.race([granted, other.then(() => false)])) return true;
  controller.abort();
  if (await granted) return true;
  wait();
  return false;
}
let handing = false;
async function handOver(to: string) {
  if (handing) return;
  handing = true;
  send({ type: "working", to });
  try {
    const reason = await hooks!.handover();
    if (reason) { send({ type: "refused", to, reason }); return; }
    // Let other guests line up behind the requesting window first.
    await new Promise(done => setTimeout(done, 60));
    yieldWorkspace();
  } catch (error) {
    send({ type: "refused", to, reason: error instanceof Error ? error.message : String(error) });
  } finally { handing = false; }
}
/** Give up writing and wait as a guest. */
export function yieldWorkspace(waitAgain = true) {
  const done = release; release = undefined; done?.();
  if (waitAgain && locks()) wait();
}
/** Resolves with a reason when the other window keeps its script. On success
 * the queued request is granted and hooks.granted() loads the workspace. */
export async function requestWorkspace(): Promise<string | undefined> {
  if (!locks()) { hooks?.granted(); return; }
  requested = true;
  try { return await askForWorkspace(); } finally { requested = false; }
}
async function askForWorkspace(): Promise<string | undefined> {
  const working = answer(message => ["working", "refused"].includes(message.type), 2500);
  const refused = answer(message => message.type === "refused", 30000);
  send({ type: "handover" });
  if (!(await working)) {
    if (release) return; // The other window was closed meanwhile.
    queued?.abort(); queued = undefined;
    if (await acquire({ steal: true })) hooks?.granted();
    return;
  }
  const until = Date.now() + 30000;
  while (!release && Date.now() < until) {
    const result = await Promise.race([refused, new Promise<null>(done => setTimeout(() => done(null), 50))]);
    if (result) return result.reason;
  }
  return release ? undefined : "Das andere Fenster antwortet nicht. Bitte schließe es und versuche es noch einmal.";
}
