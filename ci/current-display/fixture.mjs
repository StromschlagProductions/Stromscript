import {readFileSync,writeFileSync} from 'node:fs';
// Every block and role is synthetic. Preserve a realistically large project.
const base=JSON.parse(readFileSync('shared/fixtures/pages-061.json','utf8'));
const blocks=[];
for(let copy=0;copy<12;copy++)for(const [index,block] of base.blocks.entries()){
  blocks.push({...structuredClone(block),id:`99000000-0000-4000-8000-${String(copy*base.blocks.length+index+1).padStart(12,'0')}`});
}
const document={...base,blocks};
writeFileSync(process.argv[2],JSON.stringify(document));
