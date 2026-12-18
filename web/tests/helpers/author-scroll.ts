import type {Locator,Page} from '@playwright/test';

/** A real, unobstructed authored text line; no generated take/continuation label. */
export async function visibleAuthorPoint(paragraph:Locator){
  return paragraph.evaluate(el=>{
    const viewport=document.querySelector('main')!.getBoundingClientRect();
    const text=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    while(text.nextNode()){
      if(text.currentNode.parentElement?.closest('[contenteditable="false"]'))continue;
      const range=document.createRange();range.selectNodeContents(text.currentNode);
      for(const r of range.getClientRects()){
        const left=Math.max(r.left,viewport.left+8),right=Math.min(r.right,viewport.right-8);
        if(r.width<=30||right-left<=30||r.top<=viewport.top+8||r.bottom>=viewport.bottom-8)continue;
        const x=left+Math.min(50,(right-left)/2),y=r.top+r.height/2,hit=document.elementFromPoint(x,y);
        if(hit?.closest('p')===el&&!hit.closest('[contenteditable="false"]'))return {x,y};
      }
    }
    return null;
  });
}

/** Browse as a user would. A DOM scroll is not a user navigation gesture and
 * must not supersede a semantic zoom anchor. Keep the actual target click and
 * focus assertions in the caller, rather than selecting via the editor API. */
export async function browseToAuthorParagraph(page:Page,paragraph:Locator){
  let gestures=0;
  for(let step=0;step<200;step++){
    const point=await visibleAuthorPoint(paragraph);if(point)return {point,gestures};
    const geometry=await paragraph.evaluate(el=>{
      const p=el.getBoundingClientRect(),v=document.querySelector('main')!.getBoundingClientRect();
      return {top:p.top,bottom:p.bottom,viewport:{x:v.x,y:v.y,width:v.width,height:v.height}};
    });
    const v=geometry.viewport,remaining=geometry.top-(v.y+v.height*.45);
    const delta=Math.abs(remaining)>v.height*.1?Math.max(-3*v.height,Math.min(3*v.height,remaining)):
      (geometry.bottom>v.y+v.height?v.height*.75:-v.height*.75);
    await page.mouse.move(v.x+v.width/2,v.y+Math.min(120,v.height/2));
    await page.mouse.wheel(0,delta);gestures++;
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  }
  throw Error('No visible authored target after actual wheel browsing');
}
