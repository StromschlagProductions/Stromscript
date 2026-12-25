import {expect,test,type Page} from '@playwright/test';
/** I15: only synthetic text. */
const id=(n:number)=>`15000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const blocks=[[0,'INT. KÜCHE - TAG'],...Array.from({length:40},(_,i)=>[[2,i%2?'JONAS':'MIRA'],[3,`Satz Nummer ${i+1}.`]]).flat()] as [number,string][];
const doc={format:'stromscript',version:2,project:{roles:{[id(1)]:{name:'MIRA'},[id(2)]:{name:'JONAS'}}},blocks:blocks.map(([kind,text],i)=>({id:id(100+i),kind,...(kind===2?{role:id(text==='MIRA'?1:2)}:{}),runs:[[text,false,false]]}))};
async function open(page:Page){page.on('dialog',d=>d.accept());await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 await page.locator('#file').setInputFiles({name:'MITTE.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');}
async function toggle(page:Page,which:'center'|'dim'){await page.getByText('Ansicht',{exact:true}).click();await page.locator('#writing-'+which).click();}
const middle=(page:Page)=>page.evaluate(()=>{const s=getSelection()!,r=s.getRangeAt(0).cloneRange();let box=r.getClientRects()[0];if(!box)box=(r.startContainer.nodeType===3?r.startContainer.parentElement!:r.startContainer as Element).getBoundingClientRect();const m=document.querySelector('main')!.getBoundingClientRect();return Math.abs((box.top+box.bottom)/2-(m.top+m.height/2));});
test('Schreibzeile bleibt in der Mitte, Mausrad und Klick springen nicht zurück',async({page})=>{
 await open(page);const p=page.locator('.tiptap > p');
 await p.nth(40).click();const top=()=>page.locator('main').evaluate(m=>m.scrollTop);
 await toggle(page,'center');await expect.poll(()=>middle(page)).toBeLessThan(3);
 await page.keyboard.press('End');await page.keyboard.type(' Und noch ein Satz, der länger ist und sicher in die nächste Zeile läuft, damit sich etwas bewegt.');await page.waitForTimeout(500);expect(await middle(page)).toBeLessThan(3);
 await page.keyboard.press('Enter');await page.keyboard.type('Mira');await page.waitForTimeout(500);expect(await middle(page)).toBeLessThan(3);
 await page.locator('main').hover();await page.mouse.wheel(0,500);await page.waitForTimeout(400);const at=await top();await page.waitForTimeout(400);expect(await top()).toBe(at);expect(await middle(page)).toBeGreaterThan(100);
 await page.keyboard.press('Control+End');await page.waitForTimeout(400);expect(await middle(page)).toBeLessThan(3);
 await toggle(page,'center');const off=await top();await page.keyboard.type('x');await page.waitForTimeout(300);expect(Math.abs(await top()-off)).toBeLessThan(400);
});
test('Rest abdunkeln: der ganze Take bleibt hell, die Wahl bleibt auf dem Gerät',async({page})=>{
 await open(page);const p=page.locator('.tiptap > p'),opacity=(n:number)=>p.nth(n).evaluate(e=>getComputedStyle(e).opacity);
 await p.nth(4).click();await toggle(page,'dim');
 expect(await opacity(3)).toBe('1');expect(await opacity(4)).toBe('1');expect(await opacity(2)).toBe('0.28');expect(await opacity(5)).toBe('0.28');
 await page.keyboard.press('ArrowDown');await expect.poll(()=>opacity(5)).toBe('1');expect(await opacity(4)).toBe('0.28');
 if(process.env.STROM_DOCTOR_SHOTS)await page.screenshot({path:`${process.env.STROM_DOCTOR_SHOTS}/abdunkeln.png`});
 await page.reload();await expect(page.locator('#status')).toHaveText('Lokal bereit');await expect(page.locator('body')).toHaveAttribute('data-writing-dim','');
 await page.getByText('Ansicht',{exact:true}).click();await expect(page.locator('#writing-dim')).toHaveAttribute('aria-pressed','true');await expect(page.locator('#writing-center')).toHaveAttribute('aria-pressed','false');
 await page.locator('#writing-dim').click();expect(await opacity(0)).toBe('1');
});
