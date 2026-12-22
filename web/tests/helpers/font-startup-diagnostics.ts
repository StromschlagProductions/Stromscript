import type {Page} from '@playwright/test';

/** Observe the original exception before the UI replaces it with its safe alert.
 * Opt-in diagnostics only: delegate Error unchanged, no font retries or delays. */
export async function observeFontStartup(page:Page){
  const requests:any[]=[];
  page.on('response',response=>{if(/\.css(?:\?|$)|CourierPrime-.*\.ttf/.test(response.url()))requests.push({url:response.url(),status:response.status()});});
  page.on('requestfailed',request=>{if(/\.css(?:\?|$)|CourierPrime-.*\.ttf/.test(request.url()))requests.push({url:request.url(),failed:request.failure()?.errorText});});
  await page.addInitScript(()=>{
    const observations:any[]=[];(window as any).__STROM_FONT_START=observations;
    const record=(args:any[],error:Error)=>{
      if(!/Courier.Prime|Originalschrift|originalen/.test(String(args[0])))return;
      observations.push({message:String(args[0]),stack:error.stack,time:performance.now(),readyState:document.readyState,
        fontStatus:document.fonts.status,faces:[...document.fonts].map(face=>({family:face.family,weight:face.weight,style:face.style,status:face.status})),
        sheets:[...document.styleSheets].map(sheet=>({href:sheet.href,disabled:sheet.disabled})),
        resources:performance.getEntriesByType('resource').filter(entry=>/\.css(?:\?|$)|CourierPrime-.*\.ttf/.test(entry.name)).map(entry=>({name:entry.name,duration:entry.duration}))});
    };
    window.Error=new Proxy(Error,{
      apply(target,thisArg,args){const error=Reflect.apply(target,thisArg,args);record(args,error);return error;},
      construct(target,args,newTarget){const error=Reflect.construct(target,args,newTarget);record(args,error);return error;},
    });
  });
  return async()=>{console.log('FONT_STARTUP_DIAGNOSTIC',JSON.stringify({requests,observations:await page.evaluate(()=>(window as any).__STROM_FONT_START)}));};
}
