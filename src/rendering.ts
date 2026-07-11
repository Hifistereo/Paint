import { ArtworkScene, Point, Stroke } from './model';
import { drawBackground, drawSticker } from './art';

export const BRUSH_WIDTHS = {
  solid: .045,
  marker: .065,
  soft: .09,
  fog: .14,
  watercolor: .075,
  crayon: .042,
} as const;

export function canvasPoint(element: HTMLElement, clientX: number, clientY: number): Point {
  const rect = element.getBoundingClientRect();
  return { x: Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)), y: Math.max(0, Math.min(1, (clientY - rect.top) / rect.height)) };
}

export function drawStroke(ctx: CanvasRenderingContext2D, stroke: Stroke, w: number, h: number) {
  if (!stroke.points.length) return;
  ctx.save();
  ctx.globalCompositeOperation = stroke.mode === 'erase' ? 'destination-out' : 'source-over';
  if (stroke.mode === 'erase' || stroke.brush === 'solid') drawRoundLine(ctx,stroke,w,h,1);
  else if (stroke.brush === 'marker') drawMarker(ctx,stroke,w,h);
  else if (stroke.brush === 'soft') drawSoft(ctx,stroke,w,h);
  else if (stroke.brush === 'fog') drawFog(ctx,stroke,w,h);
  else if (stroke.brush === 'watercolor') drawWatercolor(ctx,stroke,w,h);
  else drawCrayon(ctx,stroke,w,h);
  ctx.restore();
}

function drawRoundLine(ctx: CanvasRenderingContext2D, stroke: Stroke, w: number, h: number, alpha: number, width = stroke.width) {
  const first = stroke.points[0];
  ctx.globalAlpha = alpha; ctx.strokeStyle = stroke.colour; ctx.fillStyle = stroke.colour;
  ctx.lineWidth = width * Math.min(w,h); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (stroke.points.length === 1) {
    ctx.beginPath(); ctx.arc(first.x*w,first.y*h,ctx.lineWidth/2,0,Math.PI*2); ctx.fill();
  } else {
    ctx.beginPath(); ctx.moveTo(first.x*w,first.y*h);
    for (const p of stroke.points.slice(1)) ctx.lineTo(p.x*w,p.y*h);
    ctx.stroke();
  }
}

function drawMarker(ctx: CanvasRenderingContext2D, stroke: Stroke, w: number, h: number) {
  drawRoundLine(ctx,stroke,w,h,.38);
  drawRoundLine(ctx,stroke,w,h,.16,stroke.width*.72);
}

function drawSoft(ctx: CanvasRenderingContext2D, stroke: Stroke, w: number, h: number) {
  const pixels = stroke.width*Math.min(w,h);
  ctx.filter = `blur(${Math.max(2,pixels*.22)}px)`;
  drawRoundLine(ctx,stroke,w,h,.2,stroke.width*1.08);
  ctx.filter = 'none';
  drawRoundLine(ctx,stroke,w,h,.18,stroke.width*.42);
}

function hashString(value: string) {
  let hash=2166136261;
  for (let i=0;i<value.length;i++) { hash^=value.charCodeAt(i);hash=Math.imul(hash,16777619); }
  return hash>>>0;
}

function random(seed: number, index: number) {
  let n=(seed+Math.imul(index+1,0x6D2B79F5))>>>0;
  n=Math.imul(n^(n>>>15),n|1);n^=n+Math.imul(n^(n>>>7),n|61);
  return ((n^(n>>>14))>>>0)/4294967296;
}

function samples(stroke: Stroke, w: number, h: number, spacing: number) {
  const result:{x:number;y:number;index:number}[]=[];let index=0;
  const add=(x:number,y:number)=>result.push({x:x*w,y:y*h,index:index++});
  add(stroke.points[0].x,stroke.points[0].y);
  for(let i=1;i<stroke.points.length;i++){
    const a=stroke.points[i-1],b=stroke.points[i];
    const distance=Math.hypot((b.x-a.x)*w,(b.y-a.y)*h);const steps=Math.max(1,Math.ceil(distance/spacing));
    for(let step=1;step<=steps;step++){const t=step/steps;add(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t);}
  }
  return result;
}

function rgba(colour:string,alpha:number){
  const hex=colour.replace('#','');
  if(hex.length===6){const n=Number.parseInt(hex,16);return `rgba(${n>>16},${(n>>8)&255},${n&255},${alpha})`;}
  return colour;
}

function drawFog(ctx: CanvasRenderingContext2D, stroke: Stroke, w: number, h: number) {
  const diameter=stroke.width*Math.min(w,h),seed=hashString(stroke.id);
  for(const dab of samples(stroke,w,h,Math.max(4,diameter*.26))){
    const radius=diameter*(.42+random(seed,dab.index)*.16);
    const x=dab.x+(random(seed,dab.index+900)-.5)*diameter*.18;
    const y=dab.y+(random(seed,dab.index+1800)-.5)*diameter*.18;
    const gradient=ctx.createRadialGradient(x,y,0,x,y,radius);
    gradient.addColorStop(0,rgba(stroke.colour,.075));gradient.addColorStop(.55,rgba(stroke.colour,.04));gradient.addColorStop(1,rgba(stroke.colour,0));
    ctx.fillStyle=gradient;ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();
  }
}

function drawWatercolor(ctx: CanvasRenderingContext2D, stroke: Stroke, w: number, h: number) {
  const diameter=stroke.width*Math.min(w,h),seed=hashString(stroke.id);
  for(let layer=0;layer<3;layer++){
    for(const dab of samples(stroke,w,h,Math.max(3,diameter*.22))){
      const key=dab.index+layer*10000;
      const radius=diameter*(.34+random(seed,key)*.13);
      const x=dab.x+(random(seed,key+3000)-.5)*diameter*.22;
      const y=dab.y+(random(seed,key+6000)-.5)*diameter*.22;
      ctx.globalAlpha=.055;ctx.fillStyle=stroke.colour;ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();
    }
  }
  drawRoundLine(ctx,stroke,w,h,.08,stroke.width*.48);
}

function drawCrayon(ctx: CanvasRenderingContext2D, stroke: Stroke, w: number, h: number) {
  const diameter=stroke.width*Math.min(w,h),seed=hashString(stroke.id);
  drawRoundLine(ctx,stroke,w,h,.58);
  for(const dab of samples(stroke,w,h,Math.max(2,diameter*.16))){
    for(let grain=0;grain<3;grain++){
      const key=dab.index*3+grain;
      const angle=random(seed,key)*Math.PI*2,radius=random(seed,key+5000)*diameter*.48;
      ctx.globalAlpha=.28+random(seed,key+9000)*.32;ctx.fillStyle=stroke.colour;ctx.beginPath();
      ctx.arc(dab.x+Math.cos(angle)*radius,dab.y+Math.sin(angle)*radius,Math.max(1,diameter*(.025+random(seed,key+12000)*.04)),0,Math.PI*2);ctx.fill();
    }
  }
}

export function renderPaint(ctx: CanvasRenderingContext2D, scene: ArtworkScene, w: number, h: number) {
  ctx.clearRect(0,0,w,h); scene.strokes.forEach(s => drawStroke(ctx,s,w,h));
}

export function renderStickers(ctx: CanvasRenderingContext2D, scene: ArtworkScene, w: number, h: number, selectedId?: string) {
  ctx.clearRect(0,0,w,h);
  for (const s of scene.stickers) {
    const size = s.size * Math.min(w,h); drawSticker(ctx,s.kind,s.x*w,s.y*h,size);
    if (s.id === selectedId) { ctx.save();ctx.strokeStyle='#7867e6';ctx.lineWidth=4;ctx.setLineDash([10,8]);ctx.beginPath();ctx.arc(s.x*w,s.y*h,size*.58,0,Math.PI*2);ctx.stroke();ctx.restore(); }
  }
}

export function renderComposition(ctx: CanvasRenderingContext2D, scene: ArtworkScene, w: number, h: number) {
  drawBackground(ctx,'blank',w,h);
  const paint = document.createElement('canvas'); paint.width=w;paint.height=h;
  renderPaint(paint.getContext('2d')!,scene,w,h);ctx.drawImage(paint,0,0);
  const template=document.createElement('canvas');template.width=w;template.height=h;
  drawBackground(template.getContext('2d')!,scene.backgroundId,w,h,true);ctx.drawImage(template,0,0);
  for (const s of scene.stickers) drawSticker(ctx,s.kind,s.x*w,s.y*h,s.size*Math.min(w,h));
}

export function hitSticker(scene: ArtworkScene, point: Point): string | undefined {
  return [...scene.stickers].reverse().find(s => Math.hypot((point.x-s.x)*scene.logicalWidth,(point.y-s.y)*scene.logicalHeight) < s.size*Math.min(scene.logicalWidth,scene.logicalHeight)*.6)?.id;
}
