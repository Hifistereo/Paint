import { ArtworkScene, Point, Stroke } from './model';
import { drawBackground, drawSticker } from './art';

export function canvasPoint(element: HTMLElement, clientX: number, clientY: number): Point {
  const rect = element.getBoundingClientRect();
  return { x: Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)), y: Math.max(0, Math.min(1, (clientY - rect.top) / rect.height)) };
}

export function drawStroke(ctx: CanvasRenderingContext2D, stroke: Stroke, w: number, h: number) {
  if (!stroke.points.length) return;
  ctx.save(); ctx.globalCompositeOperation = stroke.mode === 'erase' ? 'destination-out' : 'source-over';
  ctx.strokeStyle = stroke.colour; ctx.fillStyle = stroke.colour; ctx.lineWidth = stroke.width * Math.min(w,h);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const first = stroke.points[0];
  if (stroke.points.length === 1) { ctx.beginPath(); ctx.arc(first.x*w,first.y*h,ctx.lineWidth/2,0,Math.PI*2); ctx.fill(); }
  else { ctx.beginPath(); ctx.moveTo(first.x*w,first.y*h); for (const p of stroke.points.slice(1)) ctx.lineTo(p.x*w,p.y*h); ctx.stroke(); }
  ctx.restore();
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
  drawBackground(ctx,scene.backgroundId,w,h);
  const paint = document.createElement('canvas'); paint.width=w;paint.height=h;
  renderPaint(paint.getContext('2d')!,scene,w,h);ctx.drawImage(paint,0,0);
  for (const s of scene.stickers) drawSticker(ctx,s.kind,s.x*w,s.y*h,s.size*Math.min(w,h));
}

export function hitSticker(scene: ArtworkScene, point: Point): string | undefined {
  return [...scene.stickers].reverse().find(s => Math.hypot((point.x-s.x)*scene.logicalWidth,(point.y-s.y)*scene.logicalHeight) < s.size*Math.min(scene.logicalWidth,scene.logicalHeight)*.6)?.id;
}
