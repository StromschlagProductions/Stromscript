import type { Page } from "@playwright/test";
export async function chooseOverviewSize(page: Page, size: string) {
  if(process.env.STROM_FOUR_MENU_TRACE==='1')await page.evaluate(()=>{
    const w=window as any;if(w.__overviewMenuTrace)return;w.__overviewMenuTrace=[];
    const record=(event:Event)=>{const target=event.target as Element;
      if(!(target instanceof Element)||!target.closest('nav'))return;
      const owner=document.querySelector<HTMLDetailsElement>('#overview-size-menu');
      const panel=owner?.querySelector<HTMLElement>('.submenu-items');
      w.__overviewMenuTrace.push({event:event.type,target:target.id||target.textContent?.slice(0,40),open:owner?.open,popover:panel?.matches(':popover-open'),focus:document.activeElement?.id});
      if(w.__overviewMenuTrace.length>80)w.__overviewMenuTrace.shift();
    };
    for(const name of ['pointerover','pointerdown','pointerup','click','focusin','scroll','toggle'])document.addEventListener(name,record,true);
    new MutationObserver(records=>{for(const r of records){const target=r.target as HTMLDetailsElement;w.__overviewMenuTrace.push({event:'open-mutation',target:target.id||target.querySelector('summary')?.textContent,old:r.oldValue,open:target.open});}if(w.__overviewMenuTrace.length>80)w.__overviewMenuTrace.splice(0,w.__overviewMenuTrace.length-80);}).observe(document.querySelector('nav')!,{subtree:true,attributes:true,attributeFilter:['open'],attributeOldValue:true});
  });
  try{
  await page.locator("header nav > details > summary").filter({ hasText: /^Ansicht$/ }).click();
  await page.locator("#overview-size-menu > summary").click();
  if(process.env.STROM_FOUR_MENU_TRACE==='1')await page.getByRole("menuitemradio",{name:size,exact:true}).waitFor({state:'visible',timeout:5000});
  await page.getByRole("menuitemradio", { name: size, exact: true }).click();
  }catch(error){
    if(process.env.STROM_FOUR_MENU_TRACE==='1'){
      console.log('FOUR_MENU_FAILURE',JSON.stringify(await page.evaluate(()=>({trace:(window as any).__overviewMenuTrace,scale:getComputedStyle(document.documentElement).getPropertyValue('--ui-scale'),width:innerWidth,height:innerHeight,open:[...document.querySelectorAll('nav details[open]')].map(e=>e.id||e.querySelector('summary')?.textContent),panels:[...document.querySelectorAll('.floating-menu:popover-open')].map(e=>({text:e.textContent?.slice(0,80),rect:e.getBoundingClientRect().toJSON()}))}))));
      const data=(await page.screenshot()).toString('base64'),total=Math.ceil(data.length/16000);for(let i=0;i<total;i++)console.log(`FOUR_MENU_IMAGE ${i+1}/${total} ${data.slice(i*16000,(i+1)*16000)}`);
    }
    throw error;
  }
}
