import { DriveApi, DriveError } from './drive-client';
import { personalSnapshot, bindDictionary, mergePersonalDictionary, mergeDictionaries, validateDictionary, type DictionaryBinding } from './personal-dictionary';
export type DictionaryConnection = { api:DriveApi; accountId:string; root:string; check:()=>void };
let provider:()=>DictionaryConnection | undefined = () => undefined;
let working = false, retry = 0;
export let dictionarySyncStatus = 'Nur lokal · Geräteabgleich nicht eingerichtet';
const status = (text:string) => { if (text !== dictionarySyncStatus) { dictionarySyncStatus = text; window.dispatchEvent(new Event('strom-dictionary-sync-status')); } };
export function initializeDictionaryDrive(connection:typeof provider) {
  provider = connection;
  window.addEventListener('strom-dictionary-changed', () => { retry = 0; void syncPersonalDictionary(); });
  window.addEventListener('strom-drive-status', () => void syncPersonalDictionary());
  window.addEventListener('online', () => { retry = 0; void syncPersonalDictionary(); });
  window.addEventListener('focus', () => void syncPersonalDictionary());
  setInterval(() => { if (!document.hidden) void syncPersonalDictionary(); },30000);
}
export async function enableDictionarySync() {
  const connection = provider();
  if (!connection) throw Error('Bitte zuerst die vorhandene Drive-Verbindung und ihren Speicherort einrichten. Das Wörterbuch bleibt lokal.');
  const binding = {accountId:connection.accountId,root:connection.root};
  // This button is the explicit choice to transfer the personal list here.
  await bindDictionary(binding);
  retry = 0; await syncPersonalDictionary();
}
export async function disableDictionarySync() { await bindDictionary(); status('Nur lokal · Geräteabgleich nicht eingerichtet'); }
export async function syncPersonalDictionary(manual = false) {
  if (manual) retry = 0;
  if (working) return;
  const local = personalSnapshot(), c = provider(), binding = local.binding;
  if (!binding) { status('Nur lokal · Geräteabgleich nicht eingerichtet'); return; }
  if (!c || !navigator.onLine) { status('Lokal gespeichert · Wörterbuchabgleich ausstehend'); return; }
  if (binding.accountId !== c.accountId || binding.root !== c.root) {
    status('Wörterbuchabgleich angehalten · anderes Konto oder anderer Speicherort. In den Wörterbucheinstellungen bewusst neu zuordnen.'); return;
  }
  if (Date.now() < retry) return;
  working = true;
  const check = () => {
    c.check();
    const now = personalSnapshot().binding;
    if (!now || now.accountId !== binding.accountId || now.root !== binding.root) throw Error('Wörterbuchzuordnung wurde geändert.');
  };
  try {
    status('Wörterbuch wird abgeglichen …');
    for (let attempt=0;attempt<4;attempt++) {
      check();
      try {
        const remote = await c.api.readPersonalDictionary(binding.root); check();
        const merged = mergeDictionaries(personalSnapshot().data,...remote.map(r => validateDictionary(r.data)));
        await mergePersonalDictionary(merged,binding); check();
        // Refresh after the local transaction: another tab may have learned meanwhile.
        const outgoing = mergeDictionaries(personalSnapshot().data,merged);
        if (!remote.length || JSON.stringify(remote[0].data) !== JSON.stringify(outgoing)) {
          await c.api.writePersonalDictionary(binding.root,outgoing,remote[0]); check();
        }
        const confirmed = await c.api.readPersonalDictionary(binding.root); check();
        if (!confirmed.length) throw Error('Drive hat die Wörterbuchdatei nicht bestätigt.');
        const union = mergeDictionaries(...confirmed.map(r => validateDictionary(r.data)));
        await mergePersonalDictionary(union,binding); check();
        if (JSON.stringify(mergeDictionaries(personalSnapshot().data,union)) !== JSON.stringify(union)) continue;
        retry = Date.now()+30000; status('Persönliches Wörterbuch auf Drive abgeglichen'); return;
      } catch(error) {
        if (error instanceof DriveError && error.status === 412) continue;
        throw error;
      }
    }
    throw Error('Gleichzeitige Wörterbuchänderungen · erneuter Abgleich folgt.');
  } catch(error) {
    retry = Date.now()+Math.max(30000,error instanceof DriveError ? error.retryAfter*1000 : 0);
    status('Wörterbuchabgleich ausstehend · '+(error instanceof Error ? error.message : 'Drive nicht erreichbar'));
  } finally { working = false; }
}
