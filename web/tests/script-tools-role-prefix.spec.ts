import {test, expect, type Page} from '@playwright/test';
import {selectLayoutProfile} from './helpers/menus';

const id=(n:number)=>`03600000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const roles={[id(10)]:{name:'MARA'},[id(11)]:{name:'MALTE'},[id(12)]:{name:'IRMGARD'},[id(13)]:{name:'ÄRZTIN'}};
const fixture={format:'stromscript',version:2,documentId:id(90),blocks:[
 {id:id(1),kind:0,runs:[['INT. SYNTHETISCHES STUDIO – TAG',false,false]]},
 {id:id(2),kind:2,role:id(10),runs:[['MARA',false,false]]},
 {id:id(3),kind:3,runs:[['Ein synthetischer Satz.',false,false]]},
 {id:id(4),kind:1,runs:[]},
],project:{roles}};
const state=(page:Page)=>page.locator('.tiptap').evaluate((el:any)=>el.editor.getJSON());

async function shot(page:Page,name:string,path:string){
 const bytes=await page.screenshot({path});
 if(process.env.STROM_TOOLS_PUBLIC&&test.info().project.name==='chromium'){
  const data=bytes.toString('base64'),total=Math.ceil(data.length/16000);
  for(let i=0;i<total;i++)console.log(`TOOLS_IMAGE ${name} ${i+1}/${total} ${data.slice(i*16000,(i+1)*16000)}`);
 }
}

test('role format stays quiet until a matching typed prefix, clears after deletion and preserves accepted role identity',async({page,context},info)=>{
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 if(process.env.STROM_EXPECTED_COMMIT){const build=await(await page.request.get('./build-info.json')).json();expect(build.sourceCommit).toBe(process.env.STROM_EXPECTED_COMMIT);await expect(page.locator('script[type="module"][src]')).toHaveAttribute('src',build.entry);}
 const offline=!!info.config.metadata.scriptToolsBuilt;
 if(offline){await page.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated',null,{timeout:60000});await context.setOffline(true);await page.reload();await expect(page.locator('#status')).toHaveText('Lokal bereit');}
 try{
  for(const profile of ['classic','compact']){
   await page.locator('#file').setInputFiles({name:'ROLLENANFANG.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
   await selectLayoutProfile(page,profile);await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');
   await page.locator(`.tiptap p[id="${id(4)}"]`).click();await expect.poll(()=>page.locator('.tiptap').evaluate((el:any)=>el.editor.state.selection.$from.parent.attrs.id)).toBe(id(4));await page.locator('#kind').selectOption('2');
   const editor=page.locator('.tiptap'),popup=page.locator('#suggestions');await expect(editor.locator('p').last()).toHaveAttribute('data-kind','2');await expect(popup).toBeHidden();const blank=await state(page);
   await editor.press('Control+Space');await expect(popup).toBeHidden();expect(await state(page)).toEqual(blank);
   if(profile==='classic')await shot(page,'role-empty',info.outputPath('role-empty.png'));
   await page.keyboard.type(' ');await expect(popup).toBeHidden();await page.keyboard.press('Backspace');
   await page.keyboard.type('Z');await expect(popup).toBeHidden();await page.keyboard.press('Backspace');await expect(popup).toBeHidden();
   await page.keyboard.type('m');await expect(popup).toBeVisible();expect((await popup.getByRole('option').allTextContents()).sort()).toEqual(['MALTE','MARA']);await expect(editor.locator('p').last()).toHaveText('M');
   if(profile==='classic')await shot(page,'role-prefix',info.outputPath('role-prefix.png'));
   await page.keyboard.press('Backspace');await expect(popup).toBeHidden();await page.keyboard.insertText('ä');await expect(popup.getByRole('option')).toHaveText(['ÄRZTIN']);await page.keyboard.press('Backspace');await expect(popup).toBeHidden();
   await page.keyboard.type('M');await expect(popup).toBeVisible();await page.keyboard.press('Escape');await expect(popup).toBeHidden();await editor.press('Control+Space');await expect(popup).toBeVisible();await editor.press('ArrowDown');const chosen=(await popup.locator('[aria-selected="true"]').textContent())!;await editor.press('Tab');await expect(editor.locator('p').last()).toHaveText(chosen);await expect(editor.locator('p').last()).toHaveAttribute('data-kind','2');await expect(popup).toBeHidden();
   await editor.press('Enter');const accepted=(await state(page)).content.find((p:any)=>p.attrs.id===id(4));expect(accepted.attrs.role).toBe(chosen==='MARA'?id(10):id(11));await expect(editor.locator('p').last()).toHaveAttribute('data-kind','3');
   await page.keyboard.type('Ein weiterer Satz.');await editor.press('Enter');await expect(editor.locator('p').last()).toHaveAttribute('data-kind','2');await expect(editor.locator('p').last()).toHaveText('');await expect(popup).toBeHidden();await editor.press('Enter');await expect(editor.locator('p').last()).toHaveAttribute('data-kind','3');await expect(editor.locator('p').last()).toHaveText('');
  }
 }finally{if(offline)await context.setOffline(false);}
});
