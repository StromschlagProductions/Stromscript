/** Paragraph flow of a Fade In title page.
 *
 * Fade In does not store absolute positions there: the page is built from page
 * margins, empty paragraphs, indents, alignment and paragraph spacing. This
 * module derives millimetre positions from exactly these source values.
 * Lengths in Fade In settings and styles are tenths of a millimetre; spacing
 * before/after is counted in lines and multiplied by the element spacing. */
export interface TitlePage { width:number;height:number;left:number;right:number;top:number;bottom:number;linesPerInch:number;elementSpacing:number;complete:boolean }
/** STROMSCRIPT title pages are A4; the margins equal the script page. */
export const coverPage={width:210,height:297};
const defaults:TitlePage={...coverPage,left:29.9,right:29.9,top:24.8,bottom:22.6,linesPerInch:6,elementSpacing:1,complete:false};
/** Fade In shows one image pixel at scale 1 as 0.15 mm (measured, not stored). */
export const fadeInPixel=.15;
const within=(raw:string|undefined,min:number,max:number)=>{const n=raw===undefined||!raw.trim()?NaN:Number(raw);return Number.isFinite(n)&&n>=min&&n<=max?n:undefined;};
export const styleNumber=within;

export function titlePage(read:(key:string)=>string|undefined):TitlePage{
  const mm=(key:string,min:number,max:number)=>{const n=within(read(key),min*10,max*10);return n===undefined?undefined:n/10;};
  const width=mm('page_width',100,500),height=mm('page_height',100,600),left=mm('margin_left',0,150),right=mm('margin_right',0,150),top=mm('margin_top',0,250),bottom=mm('margin_bottom',0,250);
  const page={width:width??defaults.width,height:height??defaults.height,left:left??defaults.left,right:right??defaults.right,top:top??defaults.top,bottom:bottom??defaults.bottom,
    linesPerInch:within(read('normal_linesperinch'),3,12)??defaults.linesPerInch,elementSpacing:within(read('element_spacing'),0,5)??defaults.elementSpacing,
    complete:[width,height,left,right,top].every(v=>v!==undefined)};
  return page.width-page.left-page.right>=20?page:defaults;
}

/** Lines needed by the source text. Courier advances 0.6 em per character. */
export function wrappedLines(text:string,width:number,size:number,monospaced:boolean){
  const room=Math.max(1,Math.floor(width/(size*(monospaced?.6:.5)*25.4/72)+.01));
  let count=0;
  for(const line of text.split('\n')){
    let used=0;count++;
    for(const word of line.split(' ')){
      let length=word.length;
      if(used&&used+1+length>room){count++;used=0;}
      while(length>room){length-=room;count++;}
      used+=(used?1:0)+length;
    }
  }
  return count;
}

/** Vertical cursor. Spacing before the first paragraph of the page is ignored. */
export function titleFlow(page:TitlePage){
  let y=page.top,first=true;
  const line=25.4/page.linesPerInch;
  return {
    /** Height of one text line for a point size and a line spacing factor. */
    lineHeight:(size:number,spacing:number)=>line*size/12*spacing,
    get y(){return y;},
    set y(value:number){y=value;first=false;},
    /** Reserves a paragraph and returns the top of its content. */
    place(height:number,before=0,after=0){
      if(!first)y+=before*page.elementSpacing*line;
      first=false;
      const top=y;y+=height+after*page.elementSpacing*line;return top;
    },
  };
}
