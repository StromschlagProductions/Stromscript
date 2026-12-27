// Speech recognition in its own thread. Only the public model files come from
// the network, and only after the author chose it. Speech never leaves the device.
import { pipeline, env } from './transformers.min.js';
env.allowLocalModels = false;
// The library keeps these files by address; the version avoids an old copy.
env.backends.onnx.wasm.wasmPaths = {
  mjs: new URL('ort-wasm-simd-threaded.asyncify.mjs?v=4.3.2', import.meta.url).href,
  wasm: new URL('ort-wasm-simd-threaded.asyncify.wasm?v=4.3.2', import.meta.url).href,
};
const options = { language: 'german', task: 'transcribe' };
const files = new Map();
let recognize;
function progress(event) {
  if (event.status !== 'progress' || !event.total) return;
  files.set(event.file, [event.loaded, event.total]);
  let loaded = 0, total = 0;
  for (const [l, t] of files.values()) { loaded += l; total += t; }
  postMessage({ type: 'progress', loaded, total });
}
onmessage = async ({ data }) => {
  if (data.type === 'load') {
    try {
      const adapter = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' });
      if (!adapter) throw Error('Keine passende Grafikkarte gefunden.');
      const type = adapter.features.has('shader-f16') ? 'q4f16' : 'q4';
      recognize = await pipeline('automatic-speech-recognition', 'onnx-community/whisper-large-v3-turbo',
        { device: 'webgpu', dtype: { encoder_model: type, decoder_model_merged: type }, progress_callback: progress });
      postMessage({ type: 'starting' });
      await recognize(new Float32Array(16000), options); // the first run compiles
      postMessage({ type: 'ready' });
    } catch (error) { postMessage({ type: 'failed', problem: String(error?.message ?? error) }); }
  } else if (data.type === 'take') {
    try {
      const seconds = data.audio.length / 16000;
      // Never more text than anyone can say: stops the model from repeating itself.
      const limit = seconds > 29 ? { chunk_length_s: 30, stride_length_s: 5 } : { max_new_tokens: Math.min(400, 20 + Math.ceil(seconds * 10)) };
      const { text } = await recognize(data.audio, { ...options, ...limit });
      postMessage({ type: 'text', id: data.id, text: text.trim() });
    } catch { postMessage({ type: 'text', id: data.id }); }
  }
};
