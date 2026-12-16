import { DriveError, superseded, type AuthorizationProvider, type AccessCandidate, type DriveAccount } from "./drive-client";
import { nativeDriveAuthorize, nativeDriveAccept, nativeDriveDisconnect, nativeDriveCancel, nativeDrivePickFolder, nativeDriveConfigure, nativeDriveConfiguration } from "./native-bridge";
import { operationWork } from "./operation-work";

const nativeAuthorizationOwner = {};
/** Abort the native lifetime and reject promptly; a late native return can never
 * activate a new account. No token, code or browser URL in local persistence. */
function cancellable<T>(signal: AbortSignal | undefined, invoke: (id: string) => Promise<T>): Promise<T> {
  const work = operationWork.watch(nativeAuthorizationOwner), id = crypto.randomUUID();
  const lifetime = AbortSignal.any([work.signal, ...signal ? [signal] : []]);
  return new Promise<T>((resolve, reject) => {
    let finished = false;
    const finish = (value?: T, error?: unknown) => {
      if (finished) return;
      finished = true; lifetime.removeEventListener("abort", cancel); work.dispose();
      if (error) reject(error); else resolve(value!);
    };
    const cancel = () => { void nativeDriveCancel(id).catch(() => {}); finish(undefined, superseded()); };
    lifetime.addEventListener("abort", cancel, { once: true });
    if (lifetime.aborted) { cancel(); return; }
    void invoke(id).then(value => {
      if (lifetime.aborted) cancel(); else finish(value);
    }, error => finish(undefined, lifetime.aborted ? superseded() : new DriveError("auth", String(error))));
  });
}
export class NativeAuthorization implements AuthorizationProvider {
  private clientWarning?: string;
  private authWarning?: string;
  get warning() { return [...new Set([this.clientWarning, this.authWarning].filter(Boolean))].join(" · ") || undefined; }
  private forgetting: Promise<void> = Promise.resolve();
  configurationRequired = true;
  clientId?: string;
  private configurationEpoch = 0;
  async prepare() {
    const epoch = ++this.configurationEpoch;
    await this.forgetting;
    const status = await nativeDriveConfiguration();
    if (epoch !== this.configurationEpoch) return;
    this.configurationRequired = !status.configured; this.clientId = status.clientId;
    this.clientWarning = status.warning ?? undefined;
  }
  configure(signal: AbortSignal) {
    const epoch = ++this.configurationEpoch;
    return cancellable(signal, id => operationWork.track(nativeAuthorizationOwner, nativeDriveConfigure(id))).then(status => {
      if (!status || signal.aborted || epoch !== this.configurationEpoch) return false;
      this.configurationRequired = !status.configured; this.clientId = status.clientId;
      this.clientWarning = status.warning ?? undefined;
      return status.configured;
    });
  }
  authorize(selectAccount: boolean, signal: AbortSignal, interactive = true) {
    return this.forgetting.then(() => cancellable(signal, id => nativeDriveAuthorize(id, selectAccount, !interactive)));
  }
  async discard(candidate: AccessCandidate) {
    const id = (candidate as AccessCandidate & { authorizationId?: string }).authorizationId;
    if (id) await nativeDriveCancel(id);
  }
  async accept(candidate: AccessCandidate, account: DriveAccount) {
    const id = (candidate as AccessCandidate & { authorizationId?: string }).authorizationId;
    if (!id) throw new DriveError("auth", "Native Kontobestätigung fehlt.");
    const result = await nativeDriveAccept(id, account.permissionId);
    this.authWarning = result.warning ?? undefined;
    return this.warning;
  }
  disconnect() {
    this.forgetting = this.forgetting.then(() => nativeDriveDisconnect()).then(() => { this.authWarning = undefined; }).catch(error => { this.authWarning = String(error); });
  }
}
export const nativePickFolder = (accountId: string, signal?: AbortSignal) =>
  cancellable(signal, id => nativeDrivePickFolder(id, accountId)).then(value => value ?? undefined);
