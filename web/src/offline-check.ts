import { activeEntry, localDocumentReady } from './workspace';
import { driveStatus } from './drive-workspace';
import { presentDialog } from './window-frame';

async function packageReady(signal: AbortSignal) {
  const worker = navigator.serviceWorker?.controller;
  const entry = document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.src;
  if (!worker || !entry || signal.aborted) return false;
  const channel = new MessageChannel();
  return new Promise<boolean>(resolve => {
    const finish = (ok: boolean) => {
      clearTimeout(timer);
      signal.removeEventListener('abort', abort);
      channel.port1.close();
      resolve(ok && navigator.serviceWorker.controller === worker);
    };
    const abort = () => finish(false);
    const timer = window.setTimeout(abort, 12000);
    signal.addEventListener('abort', abort, { once: true });
    channel.port1.onmessage = e => finish(e.data === true);
    worker.postMessage({ type: 'strom-offline-check', entry: new URL(entry).pathname }, [channel.port2]);
  });
}

export function initializeOfflineCheck() {
  const button = document.createElement('button');
  button.id = 'offline-check';
  button.textContent = 'Offline-Bereitschaft prüfen …';
  document.querySelector('#file-project-menu > .submenu-items')!.append(button);
  button.onclick = () => {
    button.closest('details')!.open = false;
    const owner = activeEntry();
    const d = document.createElement('dialog');
    d.id = 'offline-readiness';
    d.className = 'drive-dialog';
    d.innerHTML = '<h2>Offline-Bereitschaft</h2><strong role="status"></strong><p class="package"></p><p class="local"></p><p class="font"></p><hr><p class="remote"></p><p>Diese Prüfung gilt für dieses Gerät und dieses Browserprofil. Bei einem Drive-Projekt vor dem Gerätewechsel die Bestätigung von Drive abwarten.</p><button>Erneut prüfen</button>';
    document.body.append(d);
    const line = (selector: string, value: string) => { d.querySelector(selector)!.textContent = value; };
    const drive = () => line('.remote', 'Google Drive · ' + driveStatus());
    const lifetime = new AbortController();
    const retry = d.querySelector('button')!;
    let check: AbortController | undefined;
    const invalidate = () => {
      check?.abort();
      retry.disabled = false;
      line('strong', 'Stand geändert. Bitte erneut prüfen.');
      line('.local', '');
      line('.package', '');
      line('.font', '');
    };
    const run = async () => {
      invalidate();
      const { signal } = check = new AbortController();
      retry.disabled = true;
      line('strong', 'Prüfe App und lokalen Skriptstand …');
      const app = await packageReady(signal).catch(() => false);
      if (signal.aborted) return;
      const local = await localDocumentReady(owner).catch(() => false);
      if (signal.aborted || !d.open) return;
      line('.package', app ? 'App und Wörterbücher vollständig geprüft.' :
        'App-Paket nicht bestätigt. Online alle STROMSCRIPT-Fenster nach dem Speichern schließen, neu öffnen und erneut prüfen.');
      line('.local', !owner ? 'Kein Skript geöffnet.' : owner.name + (local ?
        ' · Aktueller Stand lokal gespeichert und lesbar.' : ' · Lokaler Stand nicht bestätigt. Speichern prüfen und erneut versuchen.'));
      if (document.body.dataset.profile === 'compact' && document.body.dataset.bohemianOffline !== 'true')
        line('.font', 'Bohemian Typewriter lokal nicht bestätigt. Offline kann die Ersatzschrift erscheinen.');
      line('strong', app && local ? 'Offline schreiben möglich' : 'Offline-Bereitschaft nicht bestätigt');
      retry.disabled = false;
    };
    retry.onclick = run;
    const { signal } = lifetime;
    window.addEventListener('strom-drive-status', drive, { signal });
    window.addEventListener('strom-unsaved', invalidate, { signal });
    for (const type of ['strom-document-changed','strom-document-replaced'])
      window.addEventListener(type, () => d.close(), { signal });
    d.onclose = () => { lifetime.abort(); check?.abort(); d.remove(); };
    presentDialog(d);
    drive();
    void run();
  };
}
