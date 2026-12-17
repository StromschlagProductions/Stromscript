import {readFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
const root=process.argv[2];
for(const [folder,name] of [['combined-story','Figuren-Windows.png'],['combined-story','Spielzeitdetails-Windows.png'],['combined-story','Heldenreise-121-Minuten-Breit-Windows.png'],['combined-runtime','comparison-chromium.png'],['combined-runtime','combined-editor.png']]){
 const p=join(root,folder,name);if(existsSync(p))console.log('COMBINED_SCREEN '+name+' '+readFileSync(p).toString('base64'));
}
