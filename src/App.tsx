import { useCallback, useEffect, useRef, useState } from 'react';
import DrawingSurface from './DrawingSurface';
import HoldButton from './HoldButton';
import { BACKGROUNDS, STICKERS } from './art';
import { ArtworkScene, BackgroundId, cloneScene, makeBlankScene, StickerKind } from './model';
import { loadScene, saveScene } from './persistence';
import { renderComposition } from './rendering';

const COLOURS=[['#ef4b4b','Red'],['#ffd43b','Yellow'],['#2878e8','Blue'],['#36b66f','Green'],['#ff8a34','Orange'],['#8d5bd7','Purple'],['#252936','Black'],['#ffffff','White']] as const;

export default function App(){
  const [scene,setScene]=useState<ArtworkScene>(makeBlankScene()); const [ready,setReady]=useState(false);
  const [colour,setColour]=useState('#2878e8'); const [mode,setMode]=useState<'paint'|'erase'>('paint');
  const [sheet,setSheet]=useState<'stickers'|'pictures'|'parent'|null>(null); const [pending,setPending]=useState<StickerKind|null>(null);
  const history=useRef<ArtworkScene[]>([]); const audio=useRef<AudioContext|undefined>(undefined);

  useEffect(()=>{loadScene().then(s=>{setScene(s);setReady(true);});},[]);
  useEffect(()=>{if(!ready)return;const timer=window.setTimeout(()=>void saveScene(scene),300);return()=>clearTimeout(timer);},[scene,ready]);
  const commit=useCallback((next:ArtworkScene)=>{setScene(current=>{history.current=[...history.current.slice(-29),cloneScene(current)];return next;});},[]);
  const undo=()=>{const previous=history.current.pop();if(previous)setScene(previous);};
  const sound=()=>{if(!scene.preferences.sound)return;const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;const ctx=audio.current??=new Ctx();const o=ctx.createOscillator();const g=ctx.createGain();o.frequency.value=620;o.type='sine';g.gain.setValueAtTime(.06,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.14);o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+.15);};
  const chooseColour=(c:string)=>{setColour(c);setMode('paint');setPending(null);sound();};
  const chooseBackground=(id:BackgroundId)=>{commit({...scene,backgroundId:id});setSheet(null);sound();};
  const clearArtwork=()=>{commit({...scene,strokes:[],stickers:[]});setSheet(null);};
  const newBlank=()=>{history.current=[];setScene(makeBlankScene(scene.preferences.sound));setSheet(null);};
  const exportPng=()=>{const c=document.createElement('canvas');c.width=scene.logicalWidth;c.height=scene.logicalHeight;renderComposition(c.getContext('2d')!,scene,c.width,c.height);const a=document.createElement('a');a.download='little-fingers-painting.png';a.href=c.toDataURL('image/png');a.click();};
  if(!ready)return <main className="loading" aria-label="Loading"><span>🎨</span></main>;

  return <main className="app-shell">
    <header className="topbar">
      <div className="brand" aria-hidden="true"><span>🎨</span><b>Little Fingers</b></div>
      <div className="top-tools">
        <button className="tool-button" aria-label="Choose a picture" onClick={()=>setSheet('pictures')}>🖼️</button>
        <HoldButton onComplete={()=>setSheet('parent')}/>
      </div>
    </header>
    <section className="workspace">
      <aside className="tool-rail" aria-label="Painting tools">
        <button className={`tool-button ${mode==='paint'&&!pending?'active':''}`} aria-label="Paint brush" aria-pressed={mode==='paint'&&!pending} onClick={()=>{setMode('paint');setPending(null);}}>🖌️</button>
        <button className={`tool-button ${mode==='erase'?'active':''}`} aria-label="Eraser" aria-pressed={mode==='erase'} onClick={()=>{setMode('erase');setPending(null);}}>🧽</button>
        <button className={`tool-button ${pending?'active':''}`} aria-label="Choose a sticker" onClick={()=>setSheet('stickers')}>⭐</button>
        <button className="tool-button" disabled={!history.current.length} aria-label="Undo last action" onClick={undo}>↶</button>
      </aside>
      <DrawingSurface scene={scene} mode={mode} colour={colour} pendingSticker={pending} onStickerPlaced={()=>setPending(null)} onCommit={commit} onSound={sound}/>
    </section>
    <nav className="palette" aria-label="Paint colours">
      {COLOURS.map(([c,name])=><button key={c} className={`colour ${colour===c&&mode==='paint'?'selected':''}`} style={{'--swatch':c} as React.CSSProperties} aria-label={name} aria-pressed={colour===c&&mode==='paint'} onClick={()=>chooseColour(c)}/>) }
    </nav>

    {sheet&&<div className="scrim" role="presentation" onPointerDown={e=>{if(e.target===e.currentTarget)setSheet(null);}}>
      <section className="sheet" role="dialog" aria-modal="true" aria-label={sheet==='stickers'?'Choose a sticker':sheet==='pictures'?'Choose a picture':'Grown-up controls'}>
        <div className="sheet-title"><h2>{sheet==='stickers'?'Pick a sticker':sheet==='pictures'?'Pick a picture':'Grown-ups'}</h2><button className="close" aria-label="Close" onClick={()=>setSheet(null)}>×</button></div>
        {sheet==='stickers'&&<div className="choice-grid">{STICKERS.map(s=><button key={s.kind} aria-label={s.label} onClick={()=>{setPending(s.kind);setMode('paint');setSheet(null);}}><span>{s.emoji}</span></button>)}</div>}
        {sheet==='pictures'&&<div className="choice-grid pictures">{BACKGROUNDS.map(b=><button key={b.id} className={scene.backgroundId===b.id?'chosen':''} aria-label={b.label} onClick={()=>chooseBackground(b.id)}><span>{b.emoji}</span></button>)}</div>}
        {sheet==='parent'&&<div className="parent-grid">
          <button onClick={newBlank}><span>📄</span>New blank</button><button onClick={()=>setSheet('pictures')}><span>🖼️</span>Change picture</button>
          <button onClick={clearArtwork}><span>🧹</span>Clear painting</button><button onClick={exportPng}><span>⬇️</span>Download PNG</button>
          <button aria-pressed={scene.preferences.sound} onClick={()=>setScene({...scene,preferences:{sound:!scene.preferences.sound}})}><span>{scene.preferences.sound?'🔊':'🔇'}</span>Sound {scene.preferences.sound?'on':'off'}</button>
        </div>}
      </section>
    </div>}
  </main>;
}

declare global { interface Window { webkitAudioContext?: typeof AudioContext } }
