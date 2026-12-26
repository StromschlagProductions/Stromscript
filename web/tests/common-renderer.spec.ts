import {test,expect} from './helpers/platform-test';
import {readFileSync} from 'node:fs';
const fixture=JSON.parse(readFileSync('../shared/fixtures/studio-v1.json','utf8'));
// Exercise every real script style. A browser may evict an entirely unused
// CSS face; its private cache status is not an independent rendering contract.
fixture.blocks.find((b:any)=>b.kind===3).runs.push([' FETT UND KURSIV',true,true]);

test('one visible original-font DOM survives project, cursor and focus changes at working zooms',async({page,nativeApp},info)=>{
  await page.setViewportSize({width:1600,height:1000});
  await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
  const load=async(name:string)=>{
    await page.locator('#file').setInputFiles({name:name+'.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
    await expect(page.getByRole('tab',{selected:true})).toContainText(name);
    await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
  };
  await load('ORIGINALSCHRIFT-A');await load('ORIGINALSCHRIFT-B');
  await page.getByRole('tab',{name:/ORIGINALSCHRIFT-A/}).click();
  for(const zoom of [125,150]){
    await page.locator('#zoom').selectOption(String(zoom));
    await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');
    const snapshot=()=>page.evaluate(()=>{
      const e=(document.querySelector('.tiptap') as any).editor;
      return [...document.querySelectorAll<HTMLElement>('.tiptap>p,.scene-cast')].map(p=>{
        const s=getComputedStyle(p),r=p.getBoundingClientRect();
        return {text:p.textContent,font:s.font,family:s.fontFamily,size:s.fontSize,fill:s.webkitTextFillColor,
          x:r.x,y:r.y,width:r.width,height:r.height,source:e.state.doc.textContent};
      });
    });
    const before=await snapshot();
    expect(before.length).toBeGreaterThan(3);
    for(const row of before){expect(row.family).toContain('Courier Prime');expect(row.size).toBe('16px');expect(row.fill).not.toBe('rgba(0, 0, 0, 0)');}
    const fonts=await page.evaluate(()=>[...document.fonts].filter(f=>f.family.replaceAll('"','')==='Courier Prime').map(f=>({status:f.status,weight:f.weight,style:f.style})));
    console.log('COMMON_ORIGINAL_FONT_FACES',JSON.stringify({platform:nativeApp?'WebView2':info.project.name,zoom,fonts}));
    expect(fonts).toHaveLength(4);expect(fonts.every(f=>f.status==='loaded'),JSON.stringify(fonts)).toBe(true);
    await page.screenshot({path:info.outputPath(`first-${zoom}.png`),caret:'initial'});
    for(let i=0;i<3;i++){
      // Within a fraction of a second after a tab or zoom change a key may still
      // meet the restored caret. Leave the script only once the editor has taken
      // the new place over; otherwise it rightly returns to the former one.
      const at=()=>page.locator('.tiptap').evaluate((el:any)=>el.editor.state.selection.$from.index(0));
      await expect(async()=>{await page.locator('.tiptap').press('Control+Home');await expect.poll(at,{timeout:400}).toBe(0);}).toPass({timeout:10_000});
      await page.keyboard.press('ArrowDown');await expect.poll(at).toBe(1);
      await page.locator('#kind').focus();await page.locator('.tiptap').focus();
      await page.getByRole('tab',{name:/ORIGINALSCHRIFT-B/}).click();
      await page.getByRole('tab',{name:/ORIGINALSCHRIFT-A/}).click();
    }
    expect(await snapshot()).toEqual(before);
    await page.screenshot({path:info.outputPath(`reactivated-${zoom}.png`),caret:'initial'});
    await expect(page.locator('#b17-gdi-surface,#gdi-status,#gdi-retry')).toHaveCount(0);
    expect(await page.evaluate(()=>({gdi:!!(window as any).__STROM_GDI,mode:getComputedStyle(document.querySelector('#paper')!).willChange}))).toEqual({gdi:false,mode:nativeApp?'auto':'transform'});
    await page.locator('.tiptap').press('Control+End');await page.keyboard.type(' SICHTBAR');
    await expect(page.locator('.tiptap')).toContainText('SICHTBAR');await page.keyboard.press('Control+z');
    await expect(page.locator('.tiptap')).not.toContainText('SICHTBAR');
  }
  const font=await page.evaluate(async()=>{
    const data=await(await fetch(new URL('fonts/CourierPrime-Regular.ttf',location.href))).arrayBuffer();
    return [...new Uint8Array(await crypto.subtle.digest('SHA-256',data))].map(n=>n.toString(16).padStart(2,'0')).join('');
  });
  expect(font).toBe('72f793376f8e2841656bf21d77a5de010f2929bd6956a22ee848ad0c7eb978af');
});

test('missing original font stops activation with a readable error instead of editable fallback text',async({page,nativeApp})=>{
  test.skip(!!nativeApp,'The portable package fonts are verified by hash; browser network fault injection is independent.');
  await page.route('**/fonts/CourierPrime-Bold.ttf',route=>route.abort());
  await page.goto('./');
  await expect(page.getByRole('alert')).toContainText('Originalschrift Courier Prime konnte nicht geladen werden');
  await expect(page.locator('.tiptap')).toHaveCount(0);
  expect(await page.locator('#app').evaluate((el:HTMLElement)=>el.inert)).toBe(true);
});
