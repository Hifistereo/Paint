import { KeyboardEvent, PointerEvent, useRef, useState } from 'react';

export default function HoldButton({ onComplete }: { onComplete: () => void }) {
  const timer=useRef<number|undefined>(undefined); const [holding,setHolding]=useState(false);
  const start=()=>{ if(holding)return;setHolding(true);timer.current=window.setTimeout(()=>{setHolding(false);onComplete();},3000); };
  const stop=()=>{window.clearTimeout(timer.current);setHolding(false);};
  const keyDown=(e:KeyboardEvent)=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)start();};
  const keyUp=(e:KeyboardEvent)=>{if(e.key===' '||e.key==='Enter')stop();};
  return <button className={`tool-button grownup ${holding?'holding':''}`} aria-label="Hold for grown-up controls"
    onPointerDown={(e:PointerEvent)=>{e.currentTarget.setPointerCapture(e.pointerId);start();}} onPointerUp={stop} onPointerCancel={stop} onPointerLeave={stop}
    onKeyDown={keyDown} onKeyUp={keyUp}><span>🔒</span><i/></button>;
}
