// Build-time synthetic interoperability fixture; not a native format change.
import {readFile,writeFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url),state=JSON.parse(await readFile(new URL('fixtures/synthetic.json',root),'utf8'));
const uuid=value=>{const h=createHash('sha256').update('stromscript-synthetic-revisions:'+value).digest('hex');return `${h.slice(0,8)}-${h.slice(8,12)}-4${h.slice(13,16)}-8${h.slice(17,20)}-${h.slice(20,32)}`;};
const document=state.document;document.documentId=uuid(state.projectId);
for(const block of document.blocks){block.id=uuid(block.id);if(block.role)block.role=uuid(block.role);}
document.project.roles=Object.fromEntries(Object.entries(document.project.roles).map(([id,value])=>[uuid(id),value]));
for(const item of document.project.cover.items)item.id=uuid(item.id);
await writeFile(new URL('fixtures/native-v2.json',root),JSON.stringify(document,null,2)+'\n');
