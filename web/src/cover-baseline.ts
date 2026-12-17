import {lineBaselinePixels} from './font-metrics';

/** The title page uses fixed item coordinates and the PDF's logical baseline.
 * WebKit retains fractional half-leading where Blink floors it. Measure the
 * actual unmodified face, align only this read-only text projection, and retain
 * original point size, line spacing, item boxes and PDF coordinates. */
export function alignCoverBaseline(item:HTMLElement,ink:HTMLElement){
  const align=()=>{
    if(!item.isConnected||!ink.isConnected)return;
    const css=getComputedStyle(item),page=item.closest<HTMLElement>('.editor-cover');
    if(!page)return;
    const scale=new DOMMatrixReadOnly(getComputedStyle(page).transform).a;
    const canvas=document.createElement('canvas').getContext('2d')!;
    canvas.font=`${css.fontStyle} ${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
    canvas.textRendering=css.textRendering.toLowerCase()==='geometricprecision'?'geometricPrecision':'auto';
    const metrics=canvas.measureText('Mg'),height=parseFloat(css.lineHeight);
    const target=lineBaselinePixels(metrics.fontBoundingBoxAscent,metrics.fontBoundingBoxDescent,height);
    if(!Number.isFinite(target)||!Number.isFinite(scale)||scale<=0)return;
    ink.style.top='0px';
    const marker=document.createElement('span');
    marker.style.cssText='display:inline-block;width:0;height:0;margin:0;padding:0;border:0;vertical-align:baseline';
    ink.prepend(marker);
    const actual=(marker.getBoundingClientRect().top-item.getBoundingClientRect().top)/scale;
    marker.remove();
    ink.style.top=target-actual+'px';
  };
  // Resolve requested CSS fonts before capturing metrics. The four original
  // script faces are already ready; optional local cover faces can finish later.
  item.getBoundingClientRect();
  if(document.fonts.status==='loading')void document.fonts.ready.then(align);
  else align();
}
