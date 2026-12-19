/** Freeze the actual font engine's vertical rounding for a PDF job. Original
 * files/point sizes and the fixed line boxes stay unchanged. No UA inference. */
export type FontMetricRounding='round'|'ceil';
/** Logical line baseline used by output and the noneditable cover projection. */
export const lineBaselinePixels=(ascent:number,descent:number,lineHeight?:number)=>
  ascent+(lineHeight===undefined?0:Math.floor((lineHeight-ascent-descent)/2));
let pending:Promise<FontMetricRounding>|undefined;
export function outputFontMetricRounding():Promise<FontMetricRounding>{
  if(pending)return pending;
  pending=(async()=>{
    // Regular is already used by the script. The four bundled originals have
    // identical hhea/OS2 metrics; do not load an unused style and trigger a
    // document font/layout invalidation during parallel writing.
    const styles=['normal'];
    const faces=await Promise.all(styles.map(style=>document.fonts.load(`${style} 12pt "Courier Prime"`)));
    if(faces.some(face=>!face.length))throw Error('Originale Courier-Prime-Schrift für die Ausgabe fehlt.');
    const ctx=document.createElement('canvas').getContext('2d')!;ctx.textRendering='geometricPrecision';
    let nearest=true,ceilCoordinates=true;
    for(const style of styles)for(const points of [12,14,28]){
      ctx.font=`${style} ${points}pt "Courier Prime"`;const m=ctx.measureText('Mg'),px=points/.75;
      // All four unmodified originals carry these same hhea/OS2 metrics.
      const a=1600/2048*px,d=700/2048*px,close=(x:number,y:number)=>Math.abs(x-y)<.001;
      nearest&&=close(m.fontBoundingBoxAscent,Math.round(a))&&close(m.fontBoundingBoxDescent,Math.round(d));
      ceilCoordinates&&=close(m.fontBoundingBoxAscent,Math.floor(a))&&close(m.fontBoundingBoxDescent,Math.ceil(d));
    }
    if(nearest)return'round';if(ceilCoordinates)return'ceil';
    throw Error('Die vertikalen Originalschriftmetriken konnten für die PDF-Ausgabe nicht bestätigt werden.');
  })().catch(error=>{pending=undefined;throw error;});
  return pending;
}
