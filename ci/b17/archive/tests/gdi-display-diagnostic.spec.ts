import {test,expect} from '@playwright/test';
import {installDisplayDiagnostic} from './helpers/gdi-display-diagnostic';
for(const cpu of [false,true])test(`paired display context diagnostic is isolated (${cpu?'CPU request':'baseline'})`,async({page,browserName})=>{
 test.skip(browserName!=='chromium','Windows/Chromium diagnostic only');
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 await installDisplayDiagnostic(page,cpu);await expect(page.locator('#status')).toHaveText('Lokal bereit');
 const result=await page.evaluate(()=>{
  const display=document.createElement('canvas');display.dataset.gdiPlane='display';const context=display.getContext('2d')!;
  context.fillStyle='#112233';context.fillRect(0,0,1,1);
  const ordinary=document.createElement('canvas').getContext('2d')!;
  return{display:context.getContextAttributes().willReadFrequently,ordinary:ordinary.getContextAttributes().willReadFrequently,pixel:[...context.getImageData(0,0,1,1).data]};
 });
 expect(result.display).toBe(cpu);expect(result.ordinary).toBe(false);expect(result.pixel).toEqual([17,34,51,255]);
});
