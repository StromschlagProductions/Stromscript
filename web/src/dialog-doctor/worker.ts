import { diagnose } from "./diagnose";
self.onmessage = event => {
  const { ticket, blocks, options } = event.data;
  self.postMessage({ ticket, result: diagnose(blocks, options) });
};
