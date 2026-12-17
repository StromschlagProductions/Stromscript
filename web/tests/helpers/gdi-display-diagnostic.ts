import type {Page} from '@playwright/test';
/** Test-only paired experiment. Both variants reload the same unchanged app;
 * only the display-canvas context request differs. Never a product setting. */
export async function installDisplayDiagnostic(page:Page,cpu:boolean){
 await page.addInitScript(cpu=>{
  const original=HTMLCanvasElement.prototype.getContext;
  (window as any).__STROM_GDI_DISPLAY_DIAGNOSTIC={cpu,calls:0};
  HTMLCanvasElement.prototype.getContext=function(kind:any,options:any){
   if(kind==='2d'&&this.dataset.gdiPlane==='display'){
    (window as any).__STROM_GDI_DISPLAY_DIAGNOSTIC.calls++;
    if(cpu)options={...options,willReadFrequently:true};
   }
   return (original as any).call(this,kind,options);
  } as typeof original;
 },cpu);
 await page.reload({waitUntil:'domcontentloaded'});
 await page.waitForSelector('#status',{state:'attached',timeout:60000});
}
