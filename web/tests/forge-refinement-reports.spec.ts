import {test,expect,type Page} from '@playwright/test';
const id=(n:number)=>`03500000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const fixture=()=>({format:'stromscript',version:2,documentId:id(90),blocks:[
 {id:id(1),kind:0,runs:[['SYNTHETISCHES BERICHTSSTUDIO',false,false]]},
 {id:id(2),kind:2,role:id(20),runs:[['MARA',false,false]]},
 {id:id(3),kind:3,runs:[['SYNTHETISCHER DIALOG BLEIBT.',false,false]]},
 {id:id(4),kind:5,runs:[['SYNTHETISCHE ATMO BLEIBT.',false,false]]},
 {id:id(5),kind:6,runs:[['SYNTHETISCHER SFX BLEIBT.',false,false]]},
 {id:id(6),kind:7,runs:[['SYNTHETISCHE MUSIK BLEIBT.',false,false]]}]});
async function open(page:Page){await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');await page.locator('#file').setInputFiles({name:'SYNTHETISCHE-BERICHTE.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture()))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');}
test('B34 removes only Sounddesign and preserves the actual individual report contents and CSV exports',async({page})=>{
 await open(page);const before=await page.locator('.tiptap').evaluate((el:any)=>el.editor.getJSON());await page.locator('#workshop-section-5').click();const select=page.getByLabel('Bericht',{exact:true});
 const options=await select.locator('option').allTextContents();expect(options).toEqual(['Szenen','Rollen','Sprecher','Takes','Rollen-Szenen-Matrix','Finale Credits','Schauplätze','Atmo','SFX','Musik','Dialoge']);
 const markers=['SYNTHETISCHER DIALOG BLEIBT.','SYNTHETISCHE ATMO BLEIBT.','SYNTHETISCHER SFX BLEIBT.','SYNTHETISCHE MUSIK BLEIBT.'];
 for(const [type,marker]of [['Atmo',markers[1]],['SFX',markers[2]],['Musik',markers[3]],['Dialoge',markers[0]]]){
  await select.selectOption(type);const table=page.locator('.workspace-dialog table').last();await expect(table).toContainText(marker);
  for(const other of markers.filter(m=>m!==marker))await expect(table).not.toContainText(other);
  const wait=page.waitForEvent('download');await page.getByRole('button',{name:'CSV ↓',exact:true}).click();const file=await wait,parts:Buffer[]=[];for await(const chunk of(await file.createReadStream())!)parts.push(chunk);const csv=Buffer.concat(parts).toString();expect(csv).toContain(marker);for(const other of markers.filter(m=>m!==marker))expect(csv).not.toContain(other);
 }
 expect(await page.locator('.tiptap').evaluate((el:any)=>el.editor.getJSON())).toEqual(before);
});

test('B34 legacy internal report selection resolves to a valid scene report instead of a mislabeled dialog report',async({page})=>{
 test.skip(!!process.env.STROM_REFINE_PUBLIC||process.env.STROM_REFINE_BUILT==='1','Internal legacy entry contract is exercised in the development suite; public individual report flows run separately.');
 await open(page);await page.locator('.tiptap').evaluate(async(el:any)=>{const {reports}=await import('/Stromscript/src/project.ts' as string);reports(el.editor,undefined,'Sounddesign');});
 const dialog=page.getByRole('dialog',{name:'Unterlagen & Berichte',exact:true});await expect(dialog.getByLabel('Bericht',{exact:true})).toHaveValue('Szenen');await expect(dialog.locator('table')).toContainText('SYNTHETISCHES BERICHTSSTUDIO');await expect(dialog.locator('table')).not.toContainText('SYNTHETISCHER DIALOG BLEIBT.');await expect(dialog.getByLabel('Bericht',{exact:true}).locator('option[value="Sounddesign"]')).toHaveCount(0);
});
