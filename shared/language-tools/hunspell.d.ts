import type {SpellEngine} from './index.js';
export function createHunspellEngine(options:{aff:string|Uint8Array;dic:string|Uint8Array;moduleURL?:string}):Promise<SpellEngine>;
