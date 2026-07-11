import { isArtworkScene, makeBlankScene } from './model';
import { canvasPoint, hitSticker } from './rendering';

describe('scene model', () => {
  it('creates and validates a versioned blank scene', () => {
    const scene=makeBlankScene();
    expect(scene).toMatchObject({version:1,backgroundId:'blank',strokes:[],stickers:[],preferences:{sound:false}});
    expect(isArtworkScene(scene)).toBe(true);
  });
  it('rejects corrupted saved data', () => {
    expect(isArtworkScene({version:1,strokes:'broken'})).toBe(false);
    expect(isArtworkScene(null)).toBe(false);
  });
  it('normalizes and clamps pointer coordinates', () => {
    const element={getBoundingClientRect:()=>({left:10,top:20,width:200,height:100})} as HTMLElement;
    expect(canvasPoint(element,110,70)).toEqual({x:.5,y:.5});
    expect(canvasPoint(element,-20,500)).toEqual({x:0,y:1});
  });
  it('hit-tests the topmost sticker', () => {
    const scene=makeBlankScene();scene.stickers=[{id:'a',kind:'sun',x:.5,y:.5,size:.2},{id:'b',kind:'star',x:.5,y:.5,size:.2}];
    expect(hitSticker(scene,{x:.5,y:.5})).toBe('b');
    expect(hitSticker(scene,{x:.05,y:.05})).toBeUndefined();
  });
});
