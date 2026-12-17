/** Browser-only registration. No forced reload, storage reset or upload cancellation. */
export async function initializeWebUpdates(base: string) {
  const registration = await navigator.serviceWorker.register(`${base}sw.js`, { updateViaCache: "none" });
  if (import.meta.env.VITE_WORKPLACE_PREVIEW === "1") {
    const badge = document.createElement("div"); badge.id = "workplace-preview-label";
    badge.textContent = "Arbeitsplatz-Prüfversion · Google Drive nur im simulierten Prüfstand";
    badge.style.cssText = "position:fixed;bottom:0;left:0;right:0;padding:4px 8px;background:#252e38;color:#eee;font:12px/1.4 sans-serif;z-index:90;text-align:center";
    document.body.append(badge);
    // Reserve room in the QA build; never cover the save/sync controls.
    const style = document.createElement("style");
    style.textContent = `@media screen {
      body main, body aside, #workspace-separator, #workshop, #workshop-content {
        bottom: var(--workplace-label-height, 25px) !important;
      }
      body.focus main { height: auto !important; }
    }
    @media print { #workplace-preview-label { display:none !important; } }`;
    document.head.append(style);
    const size = () => document.documentElement.style.setProperty("--workplace-label-height", `${badge.getBoundingClientRect().height}px`);
    size(); new ResizeObserver(size).observe(badge);
  }
  const notify = () => {
    if (!registration.waiting || !navigator.serviceWorker.controller || document.querySelector("#web-update-notice")) return;
    const notice = document.createElement("div"); notice.id = "web-update-notice"; notice.setAttribute("role", "status");
    notice.style.cssText = "position:fixed;bottom:12px;right:12px;max-width:min(440px,calc(100vw - 48px));padding:12px;background:#252e38;color:#eee;border:1px solid #8296a8;border-radius:4px;z-index:100;font:14px/1.5 sans-serif";
    const text = document.createElement("p"); text.style.margin = "0 0 8px";
    text.textContent = "Eine neue STROMSCRIPT-Version ist bereit. Du kannst weiterarbeiten. Nach dem Schließen aller STROMSCRIPT-Tabs wird sie beim nächsten Start verwendet. Deine lokal gesicherten Projekte bleiben erhalten.";
    const close = document.createElement("button"); close.type = "button"; close.textContent = "Später"; close.onclick = () => notice.remove();
    notice.append(text, close); document.body.append(notice);
  };
  notify();
  registration.addEventListener("updatefound", () => {
    registration.installing?.addEventListener("statechange", notify);
  });
  return registration;
}
