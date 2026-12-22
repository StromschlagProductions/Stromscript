import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';

test('crowded timeline list retains a real held pointer across layout redraws',async({page},info)=>{
 await page.addInitScript(()=>{localStorage.setItem('stromscript-show-intro','false');localStorage.setItem('stromscript-workshop-open','true');});
 await page.setViewportSize({width:1600,height:1000});await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');if(process.env.STROM_EXPECTED_COMMIT)expect(await page.evaluate(async()=>(await(await fetch('build-info.json')).json()).sourceCommit)).toBe(process.env.STROM_EXPECTED_COMMIT);
 const studio=JSON.parse(readFileSync('../shared/fixtures/studio-v1.json','utf8')),words='Sie hört im Rauschen eine zweite Stimme, und der Generator setzt immer an derselben Stelle aus.';
 const ideas=Array.from({length:50},(_,i)=>({id:`03700000-0000-4000-8000-${String(i+1).padStart(12,'0')}`,text:`Gedanke ${i+1}: ${words}`,...(i%3===0?{plan:{at:i<18?.3+i*.001:1-i/60}}:{})}));
 await page.locator('#file').setInputFiles({name:'SYNTHETISCHER-MENGENKLICK.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...studio,project:{...studio.project,forgePlan:{targetSeconds:2700},ideas}}))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 await page.locator('#workshop-section-6').click();const toggle=page.locator('.forge-compact-toggle');if(await toggle.getAttribute('aria-pressed')!=='true')await toggle.click();
 const more=page.locator('.plan-more').first();await expect(more).toBeVisible();await more.scrollIntoViewIfNeeded();let bounds:Awaited<ReturnType<typeof more.boundingBox>>;await expect.poll(async()=>bounds=await more.boundingBox()).not.toBeNull();
 const held=await more.elementHandle();expect(held).not.toBeNull();
 await page.mouse.move(bounds!.x+bounds!.width/2,bounds!.y+bounds!.height/2);await page.mouse.down();
 // A real resize schedules the same graph redraw as an arriving runtime result.
 await page.setViewportSize({width:1599,height:1000});await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));expect(await held!.evaluate(el=>el.isConnected)).toBe(true);expect(await more.evaluate((el,original)=>el===original,held)).toBe(true);const after=await more.boundingBox();expect(after).not.toBeNull();await page.mouse.move(after!.x+after!.width/2,after!.y+after!.height/2);await page.mouse.up();
 const detail=page.locator('.plan-detail');await expect(detail.locator('li').first()).toBeVisible();await page.screenshot({path:info.outputPath('crowd-open.png')});const label=await detail.locator('li button').first().textContent();await detail.locator('li button').first().click();await expect(detail.locator('h2')).toHaveText('Planungspunkt');const chosen=Number(/Gedanke (\d+):/.exec(label!)![1]);await expect(detail.locator('.plan-detail-text')).toHaveText(ideas[chosen-1].text);
 const current=await page.locator('.tiptap').evaluate((el:any)=>el.editor.getJSON().attrs.native.project.ideas);expect(current.map((entry:any)=>({id:entry.id,text:entry.text,plan:entry.plan}))).toEqual(ideas.map(entry=>({id:entry.id,text:entry.text,plan:entry.plan})));
});
