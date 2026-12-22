import {test,expect,type Page,type Route} from '@playwright/test';
import {readFileSync} from 'node:fs';
import ts from 'typescript';

const loader=ts.transpileModule(readFileSync(new URL('../src/script-fonts.ts',import.meta.url),'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
const variants=[['Regular','normal',400],['Bold','normal',700],['Italic','italic',400],['BoldItalic','italic',700]];
const css=variants.map(([file,style,weight])=>`@font-face{font-family:"Courier Prime";src:url("/Stromscript/fonts/CourierPrime-${file}.ttf");font-style:${style};font-weight:${weight}}`).join('\n');

async function harness(page:Page){
  let release!:(route:Route)=>void;const held=new Promise<Route>(resolve=>{release=resolve;});
  await page.route('**/original-font-start.html',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><html><head><title>Synthetic font start</title></head><body><p>Original font startup</p></body></html>'}));
  await page.route('**/original-font-loader.js',route=>route.fulfill({contentType:'text/javascript',body:loader}));
  await page.route('**/pending-original-fonts.css',route=>{release(route);});
  await page.goto('./original-font-start.html');
  await page.evaluate(()=>{
    const state:any={invoked:false,settled:false};(window as any).fontStart=state;
    const link=document.createElement('link');link.rel='stylesheet';link.href='./pending-original-fonts.css';document.head.append(link);
    import(/* @vite-ignore */new URL('./original-font-loader.js',location.href).href).then(module=>{
      state.facesBefore=[...document.fonts].length;state.invoked=true;
      const promise=module.scriptFontsReady();state.shared=promise===module.scriptFontsReady();
      promise.then(()=>{state.ready=true;state.settled=true;},(error:Error)=>{state.error=error.message;state.settled=true;});
    });
  });
  const route=await held;await expect.poll(()=>page.evaluate(()=>(window as any).fontStart.invoked)).toBe(true);
  return route;
}
test('a pending initial stylesheet precedes validation of all four original faces',async({page})=>{
  const route=await harness(page);
  expect(await page.evaluate(()=>(window as any).fontStart)).toEqual({invoked:true,settled:false,facesBefore:0,shared:true});
  await route.fulfill({contentType:'text/css',body:css});
  await expect.poll(()=>page.evaluate(()=>(window as any).fontStart.ready)).toBe(true);
  const faces=await page.evaluate(()=>[...document.fonts].map(face=>({family:face.family.replaceAll('"',''),status:face.status,weight:face.weight,style:face.style})));
  expect(faces).toHaveLength(4);expect(faces.every(face=>face.family==='Courier Prime'&&face.status==='loaded')).toBe(true);
  for(const [,style,weight]of variants)expect(faces.some(face=>face.style===style&&[String(weight),weight===400?'normal':'bold'].includes(face.weight))).toBe(true);
});
test('a failed initial stylesheet rejects activation instead of substituting fonts',async({page})=>{
  const route=await harness(page);await route.abort();
  await expect.poll(()=>page.evaluate(()=>(window as any).fontStart.error)).toMatch(/Stylesheet/);
  expect(await page.evaluate(()=>(window as any).fontStart.ready)).toBeUndefined();
});
test('a missing original font still rejects after delayed stylesheet activation',async({page})=>{
  await page.route('**/CourierPrime-Bold.ttf',route=>route.abort());
  const route=await harness(page);await route.fulfill({contentType:'text/css',body:css});
  await expect.poll(()=>page.evaluate(()=>(window as any).fontStart.error)).toBeTruthy();
  expect(await page.evaluate(()=>(window as any).fontStart.ready)).toBeUndefined();
});
