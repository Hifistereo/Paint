import { PointerEvent, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { drawBackground } from './art';
import { ArtworkScene, BrushKind, Point, StickerKind, Stroke } from './model';
import { BRUSH_WIDTHS, canvasPoint, drawStroke, hitSticker, renderPaint, renderStickers } from './rendering';

interface Props {
  scene: ArtworkScene;
  mode: 'paint' | 'erase';
  colour: string;
  brush: BrushKind;
  assetRevision: number;
  pendingSticker: StickerKind | null;
  onStickerPlaced: () => void;
  onCommit: (next: ArtworkScene) => void;
  onSound: () => void;
  onEngage?: () => void;
}

const id = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

export default function DrawingSurface({ scene, mode, colour, brush, assetRevision, pendingSticker, onStickerPlaced, onCommit, onSound, onEngage }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLCanvasElement>(null); const paintRef = useRef<HTMLCanvasElement>(null); const templateRef = useRef<HTMLCanvasElement>(null); const stickerRef = useRef<HTMLCanvasElement>(null); const liveRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 1, h: 1, dpr: 1 });
  const [selected, setSelected] = useState<string>();
  const activePointer = useRef<number|undefined>(undefined); const points = useRef<Point[]>([]); const strokeId = useRef<string|undefined>(undefined); const drag = useRef<{ id: string; start: Point; original: Point; current: Point; moved: boolean }|undefined>(undefined);

  useLayoutEffect(() => {
    const element = wrapRef.current!;
    const observer = new ResizeObserver(() => {
      const rect = element.getBoundingClientRect(); const dpr = Math.min(window.devicePixelRatio || 1, 2);
      setSize({ w: Math.max(1,Math.round(rect.width*dpr)), h: Math.max(1,Math.round(rect.height*dpr)), dpr });
    });
    observer.observe(element); return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    for (const canvas of [bgRef.current,paintRef.current,liveRef.current,templateRef.current,stickerRef.current]) { if (canvas) { canvas.width=size.w;canvas.height=size.h; } }
    drawBackground(bgRef.current!.getContext('2d')!,'blank',size.w,size.h);
    renderPaint(paintRef.current!.getContext('2d')!,scene,size.w,size.h);
    drawBackground(templateRef.current!.getContext('2d')!,scene.backgroundId,size.w,size.h,true);
    renderStickers(stickerRef.current!.getContext('2d')!,scene,size.w,size.h,selected);
  }, [size, scene, selected, assetRevision]);

  const clearLive = () => liveRef.current?.getContext('2d')?.clearRect(0,0,size.w,size.h);
  const normalized = useCallback((e: PointerEvent) => canvasPoint(wrapRef.current!,e.clientX,e.clientY),[]);

  const down = (e: PointerEvent) => {
    if (activePointer.current !== undefined || !e.isPrimary) return;
    e.preventDefault(); onEngage?.(); activePointer.current=e.pointerId; wrapRef.current!.setPointerCapture(e.pointerId);
    const p=normalized(e); const found=hitSticker(scene,p);
    if (found) {
      const target=scene.stickers.find(s=>s.id===found)!; setSelected(found);
      drag.current={id:found,start:p,original:{x:target.x,y:target.y},current:{x:target.x,y:target.y},moved:false}; return;
    }
    setSelected(undefined);
    if (pendingSticker) {
      onCommit({...scene,stickers:[...scene.stickers,{id:id(),kind:pendingSticker,x:p.x,y:p.y,size:.18}]});
      onStickerPlaced();onSound();activePointer.current=undefined;wrapRef.current!.releasePointerCapture(e.pointerId);return;
    }
    points.current=[p];strokeId.current=id();
    const stroke:Stroke={id:strokeId.current,points:[p],colour,width:mode==='erase'?.045:BRUSH_WIDTHS[brush],mode,brush};
    drawStroke(liveRef.current!.getContext('2d')!,stroke,size.w,size.h);
  };

  const move = (e: PointerEvent) => {
    if (activePointer.current!==e.pointerId) return; e.preventDefault(); const p=normalized(e);
    if (drag.current) {
      const d=drag.current; d.current={x:Math.max(.04,Math.min(.96,d.original.x+p.x-d.start.x)),y:Math.max(.05,Math.min(.95,d.original.y+p.y-d.start.y))};
      d.moved ||= Math.hypot(p.x-d.start.x,p.y-d.start.y)>.008;
      const preview={...scene,stickers:scene.stickers.map(s=>s.id===d.id?{...s,...d.current}:s)};
      renderStickers(stickerRef.current!.getContext('2d')!,preview,size.w,size.h,d.id); return;
    }
    if (!points.current.length) return;
    const last=points.current.at(-1)!; if (Math.hypot(p.x-last.x,p.y-last.y)<.003) return;
    points.current.push(p); clearLive(); drawStroke(liveRef.current!.getContext('2d')!,{id:strokeId.current!,points:points.current,colour,width:mode==='erase'?.045:BRUSH_WIDTHS[brush],mode,brush},size.w,size.h);
  };

  const finish = (e: PointerEvent) => {
    if (activePointer.current!==e.pointerId) return;
    if (drag.current) {
      const d=drag.current; if (d.moved) { onCommit({...scene,stickers:scene.stickers.map(s=>s.id===d.id?{...s,...d.current}:s)});onSound(); }
      else renderStickers(stickerRef.current!.getContext('2d')!,scene,size.w,size.h,d.id);
      drag.current=undefined;
    } else if (points.current.length) {
      onCommit({...scene,strokes:[...scene.strokes,{id:strokeId.current!,points:[...points.current],colour,width:mode==='erase'?.045:BRUSH_WIDTHS[brush],mode,brush}]});points.current=[];strokeId.current=undefined;clearLive();
    }
    activePointer.current=undefined;
  };

  return <div ref={wrapRef} className={`drawing-surface ${pendingSticker?'placing-sticker':''}`} aria-label="Drawing canvas"
    onPointerDown={down} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish}>
    <canvas ref={bgRef}/><canvas ref={paintRef}/><canvas ref={liveRef}/><canvas ref={templateRef}/><canvas ref={stickerRef}/>
    {pendingSticker && <div className="tap-hint" aria-live="polite">Tap the paper!</div>}
  </div>;
}
