import { examine } from "./analyze";
self.onmessage = event => {
  const { ticket, blocks, options } = event.data;
  self.postMessage({ ticket, result: examine(blocks, options) });
};
