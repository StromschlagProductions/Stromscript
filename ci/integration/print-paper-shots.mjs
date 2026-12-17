import {readFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
for(const name of ['initial-chromium-125.png','initial-chromium-150.png','reload-chromium-150.png','initial-webkit-150.png']){const p=join(process.argv[2],name);if(existsSync(p))console.log('PAPER_START_IMAGE '+name+' '+readFileSync(p).toString('base64'));}
