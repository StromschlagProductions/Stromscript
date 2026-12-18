import {test,expect} from './helpers/platform-test';
import {storyAnalysisFixture} from './helpers/story-room-fixture';
import {mkdirSync} from 'node:fs';

test('Story Room shows both named transparent original portraits without adding model controls',async({page},info)=>{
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
  const alpha=await image.evaluate((img:HTMLImageElement)=>{
    const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
    const ctx=canvas.getContext('2d')!;ctx.drawImage(img,0,0);const data=ctx.getImageData(0,0,canvas.width,canvas.height).data;
    const at=(x:number,y:number)=>data[(Math.floor(y*canvas.height)*canvas.width+Math.floor(x*canvas.width))*4+3];
    return {background:[at(.01,.01),at(.5,.4),at(.1,.2),at(.9,.2)],faces:[at(.25,.5),at(.75,.5)],partial:data.some((v,i)=>i%4===3&&v>0&&v<255)};
  });
  expect(alpha.background).toEqual([0,0,0,0]);expect(Math.min(...alpha.faces)).toBeGreaterThanOrEqual(250);expect(alpha.partial).toBe(true);
  for(const width of [1600,420]){
    await page.setViewportSize({width,height:1000});await page.waitForTimeout(700);
    const actual=await portraits.evaluate(el=>{
      const r=el.getBoundingClientRect(),head=el.parentElement!.getBoundingClientRect(),img=el.querySelector('img')!,ir=img.getBoundingClientRect();
      return {left:r.left-head.left,right:head.right-r.right,width:r.width,ratio:ir.width/ir.height,originalRatio:img.naturalWidth/img.naturalHeight,
        overlap:[...el.parentElement!.children].filter(n=>n!==el).some(n=>{const b=n.getBoundingClientRect();return Math.min(r.right,b.right)>Math.max(r.left,b.left)&&Math.min(r.bottom,b.bottom)>Math.max(r.top,b.top);})};
    });
    expect(actual.left).toBeGreaterThanOrEqual(0);expect(actual.right).toBeGreaterThanOrEqual(0);expect(actual.width).toBeGreaterThan(200); expect(actual.width).toBeLessThanOrEqual(420);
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
