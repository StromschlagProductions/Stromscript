import { gunzipSync, strFromU8 } from "fflate";
import { Thesaurus } from "./lookup";
let ready: Promise<Thesaurus> | undefined;
async function load(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw Error();
  const bytes = new Uint8Array(await response.arrayBuffer());
  // Some servers unpack a .gz file on the way.
  return new Thesaurus(strFromU8(bytes[0] === 0x1f && bytes[1] === 0x8b ? gunzipSync(bytes) : bytes));
}
self.onmessage = async (event: MessageEvent<{ id: number; url: string; word: string }>) => {
  const { id, url, word } = event.data;
  try {
    ready ??= load(url);
    self.postMessage({ id, answer: (await ready).find(word) });
  } catch { ready = undefined; self.postMessage({ id }); }
};
