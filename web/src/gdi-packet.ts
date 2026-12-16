/** Private local protocol: little-endian JSON header length, UTF-8 header,
 * then tightly packed RGBA tiles. No PNG or base64 in the paint path. */
export interface NativeTile { id: string; key: string; width: number; height: number; offset: number; bytes: number }
export interface NativeReply { engine: string; family: string; points: number; bytes: number; tiles: NativeTile[]; cacheHits: number; paintMs: number; encodeMs: number; parseMs: number; rasterMs: number; edgeInkTiles?:number;maxAdvanceOverflow?:number;rustQueueMs?:number;rustWriteMs?:number;rustReadMs?:number;rustTotalMs?:number }
export function decodeNativeTiles(data: ArrayBuffer): { header: NativeReply; pixels: Uint8Array } {
  if (!(data instanceof ArrayBuffer) || data.byteLength < 4) throw Error("Ungültiger GDI-Datenrahmen.");
  const n = new DataView(data).getUint32(0, true);
  if (n > 131072 || n + 4 > data.byteLength) throw Error("Ungültiger GDI-Datenkopf.");
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, n))) as NativeReply;
  if (header.bytes !== data.byteLength - n - 4 || header.bytes > 32_000_000 || !Array.isArray(header.tiles) || header.tiles.length > 256) throw Error("Ungültiger GDI-Pixelumfang.");
  for (const tile of header.tiles) if (!Number.isInteger(tile.offset) || tile.offset < 0 || !Number.isInteger(tile.width) || tile.width < 1 || tile.width * tile.height * 4 !== tile.bytes || tile.offset + tile.bytes > header.bytes) throw Error("Ungültige GDI-Zeilenfläche.");
  return { header, pixels: new Uint8Array(data, n + 4) };
}
