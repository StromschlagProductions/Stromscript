import {test,expect} from './helpers/platform-test';
import {storyAnalysisFixture} from './helpers/story-room-fixture';
import {createHash} from 'node:crypto';
import {mkdirSync} from 'node:fs';

test('Story Room shows both unchanged named original portraits without adding model controls',async({page},info)=>{
  await page.setViewportSize({width:1600,height:1000});
  await page.addInitScript(()=>localStorage.setItem('stromscript-workshop-open','true'));
  await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
  await page.locator('#file').setInputFiles({name:'PORTRAETPROBE.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(storyAnalysisFixture()))});
  await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
  const before=await page.evaluate(()=>({doc:(document.querySelector(".tiptap") as any).editor.state.doc.toJSON(),selection:(document.querySelector(".tiptap") as any).editor.state.selection.toJSON()}));
  await page.locator('#workshop-section-6').click();
  await expect(page.locator('.scene-timeline')).toHaveAttribute('data-state','ready');
  const portraits=page.getByRole('figure',{name:'GEORGE und STEVEN'}),image=portraits.locator('img');
  await expect(portraits.locator('figcaption span')).toHaveText(['GEORGE','STEVEN']);
  await expect.poll(()=>image.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0)).toBe(true);
  const bytes=await image.evaluate(async(el:HTMLImageElement)=>Array.from(new Uint8Array(await(await fetch(el.src)).arrayBuffer())));
  expect(createHash('sha256').update(Buffer.from(bytes)).digest('hex')).toBe('e61f9d217e254146355f16721fd167c0520ee55b30e401167524ce3787fea837');
  for(const width of [1600,420]){
    await page.setViewportSize({width,height:1000});await page.waitForTimeout(700);
    const actual=await portraits.evaluate(el=>{
      const r=el.getBoundingClientRect(),head=el.parentElement!.getBoundingClientRect(),img=el.querySelector('img')!,ir=img.getBoundingClientRect();
      return {left:r.left-head.left,right:head.right-r.right,width:r.width,ratio:ir.width/ir.height,originalRatio:img.naturalWidth/img.naturalHeight,
        overlap:[...el.parentElement!.children].filter(n=>n!==el).some(n=>{const b=n.getBoundingClientRect();return Math.min(r.right,b.right)>Math.max(r.left,b.left)&&Math.min(r.bottom,b.bottom)>Math.max(r.top,b.top);})};
    });
    expect(actual.left).toBeGreaterThanOrEqual(0);expect(actual.right).toBeGreaterThanOrEqual(0);expect(actual.width).toBeLessThanOrEqual(105);
    expect(actual.ratio).toBeCloseTo(actual.originalRatio,2);expect(actual.overlap).toBe(false);
    const folder=process.env.STROM_ASSISTANT_SHOTS??info.outputPath('portraits');mkdirSync(folder,{recursive:true});
    await page.screenshot({path:`${folder}/Story-Room-${width}-${info.project.name}.png`});
  }
  await page.setViewportSize({width:1600,height:1000});
  if(await page.locator('#workshop-toggle').getAttribute('aria-expanded')!=='true')await page.locator('#workshop-toggle').click();
  await page.locator('#workshop-section-0').click();
  expect(await page.evaluate(()=>(document.querySelector(".tiptap") as any).editor.state.selection.toJSON())).toEqual(before.selection);
  // No author edits or history entry are introduced by the visual labels.
  expect(await page.evaluate(()=>(document.querySelector(".tiptap") as any).editor.state.doc.toJSON())).toEqual(before.doc);
});
