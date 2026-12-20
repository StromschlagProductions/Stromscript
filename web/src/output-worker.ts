import { output } from "./output";
import type { OutputRequest } from "./output-host";

self.onmessage = async (event: MessageEvent<{ id: number; request: OutputRequest }>) => {
  const { id, request } = event.data;
  try {
    const result = await output(request.document, request.profile, request.font, request.highlight, request.options);
    // Normal exports consume the PDF/counts. The optional overview plan contains
    // view coordinates only. Transfer the PDF bytes without a second copy.
    self.postMessage({ id, ok: true, bytes: result.bytes, pageCount: result.pageCount, scriptPageCount: result.scriptPageCount, overview: result.overview }, { transfer: [result.bytes.buffer] });
  } catch (error) {
    self.postMessage({ id, ok: false, message: error instanceof Error ? error.message : "PDF konnte nicht erzeugt werden." });
  }
};
