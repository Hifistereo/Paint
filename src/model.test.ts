import { BrushKind, isArtworkScene, makeBlankScene, migrateArtworkScene, Stroke } from './model';
import { canvasPoint, drawStroke, hitSticker } from './rendering';

const recordingContext = () => {
  const calls:unknown[]=[];
  const methods:Record<string,(...args:unknown[])=>unknown>={};
  for(const name of ['save','restore','beginPath','arc','fill','stroke','moveTo','lineTo']) methods[name]=(...args)=>calls.push([name,...args]);
  methods.createRadialGradient=(...args)=>{calls.push(['gradient',...args]);return{addColorStop:(...stop:unknown[])=>calls.push(['stop',...stop])};};
  return {calls,ctx:new Proxy(methods,{set:(target,key,value)=>{calls.push(['set',String(key),typeof value==='object'?'[object]':value]);Reflect.set(target,key,value);return true;}}) as unknown as CanvasRenderingContext2D};
};

describe('scene model', () => {
  it('creates and validates a versioned blank scene', () => {
    const scene=makeBlankScene();
    expect(scene).toMatchObject({version:2,backgroundId:'blank',strokes:[],stickers:[],preferences:{sound:false}});
    expect(isArtworkScene(scene)).toBe(true);
  });
  it('rejects corrupted saved data', () => {
    expect(isArtworkScene({version:1,strokes:'broken'})).toBe(false);
    expect(isArtworkScene(null)).toBe(false);
  });
  it('migrates version 1 strokes to the solid brush', () => {
    const legacy={...makeBlankScene(),version:1,strokes:[{id:'old',points:[{x:.2,y:.3}],colour:'#2878e8',width:.045,mode:'paint'}]};
    const migrated=migrateArtworkScene(legacy);
    expect(migrated).toMatchObject({version:2,strokes:[{id:'old',brush:'solid'}]});
    expect(isArtworkScene(migrated)).toBe(true);
  });
  it('normalizes and clamps pointer coordinates', () => {
    const element={getBoundingClientRect:()=>({left:10,top:20,width:200,height:100})} as HTMLElement;
    expect(canvasPoint(element,110,70)).toEqual({x:.5,y:.5});
    expect(canvasPoint(element,-20,500)).toEqual({x:0,y:1});
  });
  it('hit-tests the topmost sticker', () => {
    const scene=makeBlankScene();scene.stickers=[{id:'a',kind:'asset-alien',x:.5,y:.5,size:.2},{id:'b',kind:'asset-car',x:.5,y:.5,size:.2}];
    expect(hitSticker(scene,{x:.5,y:.5})).toBe('b');
    expect(hitSticker(scene,{x:.05,y:.05})).toBeUndefined();
  });
  it('renders every brush deterministically and keeps erasing solid', () => {
    const brushes:BrushKind[]=['solid','marker','soft','fog','watercolor','crayon'];
    for(const brush of brushes){
      const stroke:Stroke={id:'repeatable',points:[{x:.2,y:.3},{x:.7,y:.6}],colour:'#2878e8',width:.06,mode:'paint',brush};
      const first=recordingContext(),second=recordingContext();drawStroke(first.ctx,stroke,500,350);drawStroke(second.ctx,stroke,500,350);
      expect(first.calls).toEqual(second.calls);
    }
    const erased=recordingContext();drawStroke(erased.ctx,{id:'erase',points:[{x:.5,y:.5}],colour:'#fff',width:.045,mode:'erase',brush:'fog'},500,350);
    expect(erased.calls.some(call=>Array.isArray(call)&&call[0]==='gradient')).toBe(false);
  });
});
