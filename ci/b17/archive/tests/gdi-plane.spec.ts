import{test,expect}from'@playwright/test';
test('partial native image uptake preserves overlapping ink and removes moved/deleted pixels',async({page})=>{
 await page.goto('./');
 const result=await page.evaluate(async()=>{
  const{GdiPlane}=await import('/Stromscript/src/gdi-plane.ts' as string);
  const root=document.createElement('div');root.style='position:fixed;left:0;top:0;width:200px;height:100px;overflow:hidden';document.body.append(root);const plane=new GdiPlane(root);
  const make=(r:number,g:number,b:number)=>{const c=document.createElement('canvas');c.width=c.height=8;const ctx=c.getContext('2d')!;ctx.fillStyle=`rgb(${r},${g},${b})`;ctx.fillRect(0,0,8,8);return c;};
  const a=make(0,0,0),b=make(0,0,255);const rows=[{id:'a',revision:1,canvas:a,x:4,y:4},{id:'b',revision:1,canvas:b,x:8,y:8}];
  const read=(x:number,y:number)=>[...plane.canvas.getContext('2d')!.getImageData(x,y,1,1).data];
  plane.present(rows,200,100,1);const backing=[plane.canvas.width,plane.canvas.height],overlap=read(9,9);
  a.getContext('2d')!.fillStyle='#ff0000';a.getContext('2d')!.fillRect(0,0,8,8);rows[0].revision++;plane.present(rows,200,100,1);const updated={a:read(5,5),b:read(9,9),pixels:plane.stats.lastPixels};
  rows[1].x=40;plane.present(rows,200,100,1);const moved={old:read(9,9),next:read(41,9)};
  plane.present([rows[1]],200,100,1);const removed={old:read(5,5),next:read(41,9)};
  const retained=[plane.canvas.width,plane.canvas.height];plane.present([rows[1]],140,100,1);const shrunk=[plane.canvas.width,plane.canvas.height];plane.present([rows[1]],200,100,1);const regrown=read(41,9);
  const canvases=root.querySelectorAll('canvas').length;plane.destroy();root.remove();return{backing,overlap,updated,moved,removed,retained,shrunk,regrown,canvases};
 });
 expect(result.overlap).toEqual([0,0,255,255]);expect(result.updated.a).toEqual([255,0,0,255]);expect(result.updated.b).toEqual([0,0,255,255]);expect(result.updated.pixels).toBeLessThan(200*100);
 expect(result.moved).toEqual({old:[255,0,0,255],next:[0,0,255,255]});expect(result.removed).toEqual({old:[0,0,0,0],next:[0,0,255,255]});expect(result.retained).toEqual(result.backing);expect(result.shrunk).toEqual(result.backing);expect(result.regrown).toEqual([0,0,255,255]);expect(result.canvases).toBe(1);
});
