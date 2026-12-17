/** Private local protocol: little-endian JSON header length, UTF-8 header,
 * then tightly packed RGBA tiles. No PNG or base64 in the paint path. */
export interface NativeTile { id: string; key: string; width: number; height: number; offset: number; bytes: number; encoding?:"white-runs" }
export interface NativeReply { engine: string; family: string; points: number; bytes: number; rawBytes?:number; tiles: NativeTile[]; cacheHits: number; paintMs: number; encodeMs: number; parseMs: number; rasterMs: number; edgeInkTiles?:number;maxAdvanceOverflow?:number;rustQueueMs?:number;rustWriteMs?:number;rustReadMs?:number;rustTotalMs?:number;rustCommandWallMs?:number;rustWorkWallMs?:number;rustFinishWallMs?:number }
export function decodeNativeTiles(data: ArrayBuffer): { header: NativeReply; pixels: Uint8Array } {
  if (!(data instanceof ArrayBuffer) || data.byteLength < 4) throw Error("Ungültiger GDI-Datenrahmen.");
  const n = new DataView(data).getUint32(0, true);
  if (n > 131072 || n + 4 > data.byteLength) throw Error("Ungültiger GDI-Datenkopf.");
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, n))) as NativeReply;
  if (header.bytes !== data.byteLength - n - 4 || header.bytes > 32_000_000 || !Array.isArray(header.tiles) || header.tiles.length > 256) throw Error("Ungültiger GDI-Pixelumfang.");
  let rawBytes=0;
  for (const tile of header.tiles) {
    const size=tile.width*tile.height*4;
    if (!Number.isInteger(tile.offset) || tile.offset < 0 || !Number.isInteger(tile.width) || tile.width < 1 || !Number.isInteger(tile.height) || tile.height<1 || size>16_000_000 || !Number.isInteger(tile.bytes) || tile.bytes<0 || tile.offset + tile.bytes > header.bytes || (tile.encoding!==undefined&&tile.encoding!=="white-runs") || (!tile.encoding&&size!==tile.bytes)) throw Error("Ungültige GDI-Zeilenfläche.");
    rawBytes+=size;if(rawBytes>32_000_000)throw Error("GDI-Zeilenflächen zu groß.");
  }
  const source=new Uint8Array(data,n+4);
  if(!header.tiles.some(t=>t.encoding))return{header,pixels:source};
  const pixels=new Uint8Array(rawBytes),view=new DataView(source.buffer,source.byteOffset,source.byteLength);
  let offset=0;
  const little=new Uint8Array(new Uint32Array([1]).buffer)[0]===1;
  for(const tile of header.tiles){
    const size=tile.width*tile.height*4,end=tile.offset+tile.bytes,target=pixels.subarray(offset,offset+size);
    if(!tile.encoding)target.set(source.subarray(tile.offset,end));
    else {
      new Uint32Array(target.buffer,target.byteOffset,target.byteLength/4).fill(little?0x00ffffff:0xffffff00);
      let p=tile.offset,at=0;
      while(p<end){
        if(p+8>end)throw Error("GDI-Weißlauf unvollständig.");
        const skip=view.getUint32(p,true),ink=view.getUint32(p+4,true);p+=8;
        if((!skip&&!ink)||at+skip+ink>size/4||p+ink*3>end)throw Error("Ungültiger GDI-Weißlauf.");
        at+=skip;
        for(let i=0;i<ink;i++,at++){const q=at*4;target[q]=source[p++];target[q+1]=source[p++];target[q+2]=source[p++];target[q+3]=255;}
      }
      if(at!==size/4)throw Error("GDI-Weißlauf endet vor der Zeilenfläche.");
    }
    tile.offset=offset;tile.bytes=size;delete tile.encoding;offset+=size;
  }
  return{header,pixels};
}
