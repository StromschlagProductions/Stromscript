// Integrity of the fully extracted portable test subject, including all DLLs.
// Evidence stays outside the application folder. No user-data directory is read.
import {readFileSync,readdirSync,lstatSync,writeFileSync,mkdirSync} from 'node:fs';
import {join,relative,sep,dirname,resolve} from 'node:path';
import {createHash} from 'node:crypto';
const [mode,folder,file]=process.argv.slice(2),root=resolve(folder??'');
if(!['snapshot','check'].includes(mode)||!folder||!file)throw Error('snapshot|check PACKAGE EVIDENCE required');
const files=[];
function walk(path){for(const name of readdirSync(path).sort()){const child=join(path,name),info=lstatSync(child);if(info.isSymbolicLink())throw Error('Unexpected package link');if(info.isDirectory())walk(child);else if(info.isFile())files.push({path:relative(root,child).split(sep).join('/'),bytes:info.size,sha256:createHash('sha256').update(readFileSync(child)).digest('hex')});}}
walk(root);files.sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
const programCommit=readFileSync(join(root,'VERSION.txt'),'utf8').trim().match(/^Build-Commit: ([a-f0-9]{40})$/)?.[1];
if(!programCommit)throw Error('Exact portable program identity missing');
const exe=files.find(f=>f.path==='STROMSCRIPT.exe'),gdi=files.find(f=>f.path==='gdi/stromscript-gdi.exe');
if(!exe||gdi?.sha256!=='6dd32944d2d286c49384464fda52e15950335bc56e5d62f5186c6e4893dc28ab')throw Error('Original verified GDI service or application missing');
if(exe.sha256!==readFileSync(join(root,'SHA256.txt'),'utf8').trim().split(/\s+/)[0].toLowerCase())throw Error('Executable checksum mismatch');
const actual={schemaVersion:1,programCommit,files};
if(mode==='snapshot'){mkdirSync(dirname(file),{recursive:true});writeFileSync(file,JSON.stringify(actual,null,2)+'\n');}
else if(JSON.stringify(actual)!==JSON.stringify(JSON.parse(readFileSync(file,'utf8'))))throw Error('Tested portable folder changed; do not deliver it');
console.log('PORTABLE_TREE',JSON.stringify({mode,programCommit,fileCount:files.length,exeSHA256:exe.sha256,gdiSHA256:gdi.sha256}));
