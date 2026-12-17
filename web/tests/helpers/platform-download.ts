import {expect,type Page} from '@playwright/test';
import {existsSync,readFileSync} from 'node:fs';
import {nativeHostFor,test} from './platform-test';
let sequence=0;
export async function downloadBytes(page:Page,selector:string){
  const native=nativeHostFor(page);
  if(native){
    const path=test.info().outputPath(`actual-native-output-${++sequence}.pdf`);
    native.dialogs([path]);await page.locator(selector).click();
    await expect.poll(()=>existsSync(path),{timeout:30000}).toBe(true);
    return readFileSync(path);
  }
  const pending=page.waitForEvent('download');await page.locator(selector).click();
  const stream=await(await pending).createReadStream(),parts:Buffer[]=[];
  for await(const part of stream!)parts.push(part);
  return Buffer.concat(parts);
}
