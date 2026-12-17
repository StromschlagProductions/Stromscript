/** One reusable display surface. Native row canvases stay detached; small
 * edits only clear/recompose their damaged rectangle. No glyph is rescaled. */
export interface PlaneRow {id:string;revision:number;canvas:HTMLCanvasElement;x:number;y:number}
interface Snapshot extends PlaneRow {width:number;height:number}
export class GdiPlane {
  readonly canvas=document.createElement('canvas');
  private previous=new Map<string,Snapshot>();
  private width=0;private height=0;private density=0;
  readonly stats={bytes:0,lastPixels:0,partial:0,full:0};
  constructor(root:HTMLElement){this.canvas.dataset.gdiPlane='display';this.canvas.width=this.canvas.height=0;this.canvas.style.position='absolute';this.canvas.style.left=this.canvas.style.top='0';root.append(this.canvas);}
  present(rows:PlaneRow[],width:number,height:number,density:number){
    const w=Math.ceil(width*density),h=Math.ceil(height*density);
    if(w<1||h<1){this.clear();return;}
    let cw=Math.max(this.canvas.width,Math.ceil(w/128)*128),ch=Math.max(this.canvas.height,Math.ceil(h/64)*64);
    // Do not combine a formerly wide and a formerly tall viewport into an
    // unnecessarily huge retained backing resource when rotating/resizing.
    if(cw*ch*4>64*1024*1024){cw=Math.ceil(w/128)*128;ch=Math.ceil(h/64)*64;}
    if(cw*ch*4>64*1024*1024)throw Error('Native Anzeige überschreitet die begrenzte 64-MiB-Zeichenfläche.');
    let whole=w!==this.width||h!==this.height||density!==this.density;
    if(this.canvas.width!==cw){this.canvas.width=cw;whole=true;}
    if(this.canvas.height!==ch){this.canvas.height=ch;whole=true;}
    this.canvas.style.width=cw+'px';this.canvas.style.height=ch+'px';
    this.canvas.style.transform=`matrix(${1/density},0,0,${1/density},0,0)`;
    this.width=w;this.height=h;this.density=density;this.stats.bytes=cw*ch*4;
    let left=w,top=h,right=0,bottom=0;
    const damage=(r:Snapshot)=>{left=Math.min(left,r.x);top=Math.min(top,r.y);right=Math.max(right,r.x+r.width);bottom=Math.max(bottom,r.y+r.height);};
    const current=new Map<string,Snapshot>();
    for(const row of rows){const next={...row,width:row.canvas.width,height:row.canvas.height};current.set(row.id,next);const old=this.previous.get(row.id);
      if(!old||old.revision!==next.revision||old.x!==next.x||old.y!==next.y||old.width!==next.width||old.height!==next.height){if(old)damage(old);damage(next);}}
    for(const [id,old]of this.previous)if(!current.has(id))damage(old);
    this.previous=current;
    if(whole){left=top=0;right=w;bottom=h;}
    left=Math.max(0,left);top=Math.max(0,top);right=Math.min(w,right);bottom=Math.min(h,bottom);
    if(right<=left||bottom<=top)return;
    this.stats.lastPixels=(right-left)*(bottom-top);
    const ctx=this.canvas.getContext('2d')!;ctx.imageSmoothingEnabled=false;
    ctx.save();ctx.beginPath();ctx.rect(left,top,right-left,bottom-top);ctx.clip();ctx.clearRect(left,top,right-left,bottom-top);
    for(const row of current.values())if(row.x<right&&row.x+row.width>left&&row.y<bottom&&row.y+row.height>top)ctx.drawImage(row.canvas,row.x,row.y);
    ctx.restore();if(whole)this.stats.full++;else this.stats.partial++;
  }
  clear(){this.previous.clear();this.canvas.width=this.canvas.height=0;this.width=this.height=this.density=0;this.stats.bytes=this.stats.lastPixels=0;}
  destroy(){this.clear();this.canvas.remove();}
}
