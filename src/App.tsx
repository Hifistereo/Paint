import { useCallback, useEffect, useRef, useState } from 'react';
import DrawingSurface from './DrawingSurface';
import HoldButton from './HoldButton';
import { BACKGROUNDS, preloadArtAssets, STICKERS } from './art';
import { ArtworkScene, BackgroundId, BrushKind, cloneScene, makeBlankScene, StickerKind } from './model';
import { loadScene, saveScene } from './persistence';
import { renderComposition } from './rendering';
import packageJson from '../package.json';

const COLOURS=[['#ef4b4b','Red'],['#ffd43b','Yellow'],['#2878e8','Blue'],['#36b66f','Green'],['#ff8a34','Orange'],['#8d5bd7','Purple'],['#252936','Black'],['#ffffff','White']] as const;
const BRUSHES: {kind:BrushKind;label:string;icon:string}[]=[
  {kind:'solid',label:'Solid',icon:'🖌️'},
  {kind:'marker',label:'Marker',icon:'🖊️'},
  {kind:'soft',label:'Soft',icon:'☁️'},
  {kind:'fog',label:'Fog',icon:'🌫️'},
  {kind:'watercolor',label:'Watercolor',icon:'💧'},
  {kind:'crayon',label:'Crayon',icon:'🖍️'},
];
const BUILD_NUMBER=import.meta.env.VITE_APP_BUILD||'dev';

export default function App(){
  const [scene,setScene]=useState<ArtworkScene>(makeBlankScene()); const [ready,setReady]=useState(false);
  const [stickerAssetsReady,setStickerAssetsReady]=useState(false);
  const [colour,setColour]=useState('#2878e8'); const [mode,setMode]=useState<'paint'|'erase'>('paint');
  const [brush,setBrush]=useState<BrushKind>('solid');
  const [sheet,setSheet]=useState<'brushes'|'stickers'|'pictures'|'parent'|null>(null); const [pending,setPending]=useState<StickerKind|null>(null);
  const [toolsOpen,setToolsOpen]=useState(false); const [coloursOpen,setColoursOpen]=useState(false);
  const history=useRef<ArtworkScene[]>([]); const audio=useRef<AudioContext|undefined>(undefined);

  useEffect(()=>{loadScene().then(s=>{setScene(s);setReady(true);});},[]);
  useEffect(()=>{void preloadArtAssets().then(()=>setStickerAssetsReady(true));},[]);
  useEffect(()=>{if(!ready)return;const timer=window.setTimeout(()=>void saveScene(scene),300);return()=>clearTimeout(timer);},[scene,ready]);
  const commit=useCallback((next:ArtworkScene)=>{setScene(current=>{history.current=[...history.current.slice(-29),cloneScene(current)];return next;});},[]);
  const collapseDocks=useCallback(()=>{setToolsOpen(false);setColoursOpen(false);},[]);
  // Only one dock at a time: side by side the colour tray would cover the bottom of the rail.
  const toggleTools=()=>{setToolsOpen(open=>!open);setColoursOpen(false);};
  const toggleColours=()=>{setColoursOpen(open=>!open);setToolsOpen(false);};
  const undo=()=>{const previous=history.current.pop();if(previous)setScene(previous);};
  const sound=()=>{if(!scene.preferences.sound)return;const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;const ctx=audio.current??=new Ctx();const o=ctx.createOscillator();const g=ctx.createGain();o.frequency.value=620;o.type='sine';g.gain.setValueAtTime(.06,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.14);o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+.15);};
  const chooseColour=(c:string)=>{setColour(c);setMode('paint');setPending(null);sound();};
  const chooseBackground=(id:BackgroundId)=>{commit({...scene,backgroundId:id});setSheet(null);sound();};
  const clearArtwork=()=>{commit({...scene,strokes:[],stickers:[]});setSheet(null);};
  const clearCanvas=()=>{commit({...scene,backgroundId:'blank',strokes:[],stickers:[]});setPending(null);setMode('paint');setSheet(null);sound();};
  const newBlank=()=>{history.current=[];setScene(makeBlankScene(scene.preferences.sound));setSheet(null);};
  const exportPng=async()=>{await preloadArtAssets();const c=document.createElement('canvas');c.width=scene.logicalWidth;c.height=scene.logicalHeight;renderComposition(c.getContext('2d')!,scene,c.width,c.height);const a=document.createElement('a');a.download='little-fingers-painting.png';a.href=c.toDataURL('image/png');a.click();};
  if(!ready)return <main className="loading" aria-label="Loading"><span>🎨</span></main>;

  const activeBrush=BRUSHES.find(item=>item.kind===brush);
  const toolIcon=mode==='erase'?'🧽':pending?'⭐':activeBrush?.icon;

  return <main className="app-shell">
    <DrawingSurface scene={scene} mode={mode} colour={colour} brush={brush} assetRevision={stickerAssetsReady?1:0} pendingSticker={pending} onStickerPlaced={()=>setPending(null)} onCommit={commit} onSound={sound} onEngage={collapseDocks}/>

    <div className="overlay">
      <header className="topbar">
        <div className="brand" aria-hidden="true"><span>🎨</span><b>Little Fingers</b></div>
        <div className="top-tools">
          <button className="tool-button" aria-label="Choose a picture" onClick={()=>setSheet('pictures')}>🖼️</button>
          <HoldButton onComplete={()=>setSheet('parent')}/>
        </div>
      </header>

      <div className={`dock dock-tools ${toolsOpen?'open':''}`}>
        <button className="dock-handle tool-handle" aria-label="Show painting tools" aria-expanded={toolsOpen} aria-controls="tool-rail" onClick={toggleTools}>
          <span className="handle-face" aria-hidden="true">{toolIcon}</span><i className="chev" aria-hidden="true"/>
        </button>
        <aside id="tool-rail" className="tool-rail" aria-label="Painting tools" inert={!toolsOpen}>
          <button className={`tool-button brush-tool ${mode==='paint'&&!pending?'active':''}`} aria-label="Paint brush" aria-pressed={mode==='paint'&&!pending} title={`${activeBrush?.label} brush`} onClick={()=>{setMode('paint');setPending(null);setSheet('brushes');}}>
            <span aria-hidden="true">{activeBrush?.icon}</span>
          </button>
          <button className={`tool-button ${mode==='erase'?'active':''}`} aria-label="Eraser" aria-pressed={mode==='erase'} onClick={()=>{setMode('erase');setPending(null);}}>🧽</button>
          <button className={`tool-button ${pending?'active':''}`} aria-label="Choose a sticker" onClick={()=>setSheet('stickers')}>⭐</button>
          <button className="tool-button" aria-label="Clear canvas" onClick={clearCanvas}>🗑️</button>
          <button className="tool-button" disabled={!history.current.length} aria-label="Undo last action" onClick={undo}>↶</button>
        </aside>
      </div>

      <div className={`dock dock-colours ${coloursOpen?'open':''}`}>
        <nav id="colour-palette" className="palette" aria-label="Paint colours" inert={!coloursOpen}>
          {COLOURS.map(([c,name])=><button key={c} className={`colour ${colour===c&&mode==='paint'?'selected':''}`} style={{'--swatch':c} as React.CSSProperties} aria-label={name} aria-pressed={colour===c&&mode==='paint'} onClick={()=>chooseColour(c)}/>) }
        </nav>
        <button className="dock-handle colour-handle" style={{'--swatch':colour} as React.CSSProperties} aria-label="Show paint colours" aria-expanded={coloursOpen} aria-controls="colour-palette" onClick={toggleColours}>
          <span className="handle-face" aria-hidden="true"/><i className="chev" aria-hidden="true"/>
        </button>
      </div>
    </div>

    <div className="app-version" aria-label={`App version ${packageJson.version}, build ${BUILD_NUMBER}`}>v{packageJson.version} · build {BUILD_NUMBER}</div>

    {sheet&&<div className="scrim" role="presentation" onPointerDown={e=>{if(e.target===e.currentTarget)setSheet(null);}}>
      <section className="sheet" role="dialog" aria-modal="true" aria-label={sheet==='brushes'?'Choose a brush':sheet==='stickers'?'Choose a sticker':sheet==='pictures'?'Choose a picture':'Grown-up controls'}>
        <div className="sheet-title"><h2>{sheet==='brushes'?'Pick a brush':sheet==='stickers'?'Pick a sticker':sheet==='pictures'?'Pick a picture':'Grown-ups'}</h2><button className="close" aria-label="Close" onClick={()=>setSheet(null)}>×</button></div>
        {sheet==='brushes'&&<div className="brush-grid">{BRUSHES.map(item=><button key={item.kind} className={brush===item.kind?'chosen':''} aria-label={item.label} aria-pressed={brush===item.kind} onClick={()=>{setBrush(item.kind);setMode('paint');setPending(null);setSheet(null);sound();}}><span className={`brush-preview ${item.kind}`} aria-hidden="true"><i/></span><b>{item.label}</b></button>)}</div>}
        {sheet==='stickers'&&<div className="choice-grid">{STICKERS.map(s=><button key={s.kind} aria-label={s.label} onClick={()=>{setPending(s.kind);setMode('paint');setSheet(null);}}><span>{s.image?<img src={s.image} alt=""/>:s.emoji}</span></button>)}</div>}
        {sheet==='pictures'&&<div className="choice-grid pictures">{BACKGROUNDS.map(b=><button key={b.id} className={scene.backgroundId===b.id?'chosen':''} aria-label={b.label} onClick={()=>chooseBackground(b.id)}><span>{b.image?<img src={b.image} alt=""/>:b.emoji}</span></button>)}</div>}
        {sheet==='parent'&&<><div className="parent-grid">
          <button onClick={newBlank}><span>📄</span>New blank</button><button onClick={()=>setSheet('pictures')}><span>🖼️</span>Change picture</button>
          <button onClick={clearArtwork}><span>🧹</span>Clear painting</button><button onClick={exportPng}><span>⬇️</span>Download PNG</button>
          <button aria-pressed={scene.preferences.sound} onClick={()=>setScene({...scene,preferences:{sound:!scene.preferences.sound}})}><span>{scene.preferences.sound?'🔊':'🔇'}</span>Sound {scene.preferences.sound?'on':'off'}</button>
        </div>
        {/* Back to the other KidMindPath games. Behind the hold-to-open
            grown-up gate on purpose: this app opens straight onto the canvas,
            so a link that leaves mid-drawing must not be somewhere a toddler
            can reach. Absolute URL because the app is also served from
            hifistereo.github.io/Paint/, where "/" is a different site. */}
        <a className="kmp-home parent-hub" href="https://www.kidmindpath.com/"><span aria-hidden="true">←</span> KidMindPath</a></>}
      </section>
    </div>}
  </main>;
}

declare global { interface Window { webkitAudioContext?: typeof AudioContext } }
