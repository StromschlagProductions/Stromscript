// Only the explicitly prepared compatible source may be restored.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const folder=resolve(process.argv[2]);
const expected='78a6167a1bcfd712ce6b6504b34cad7e1f422653';
assert.equal(readFileSync(resolve(folder,'source.txt'),'utf8').trim(),expected);
const info=JSON.parse(readFileSync(resolve(folder,'site/build-info.json'),'utf8'));
assert.equal(info.sourceCommit,expected);assert.equal(info.mode,'production');
execFileSync(process.execPath,[resolve(import.meta.dirname,'audit.mjs'),resolve(folder,'site')],{stdio:'inherit'});
console.log('Compatible prepared source and all static hashes validated.');
