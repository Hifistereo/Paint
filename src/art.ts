import { BackgroundId, StickerKind } from './model';
import alienSticker from '../assets/alien.png';
import carSticker from '../assets/Car.png';
import catSticker from '../assets/cat.png';
import dinoSticker from '../assets/Dino.png';
import dogSticker from '../assets/dog.png';
import islandSticker from '../assets/island.png';
import mountainSticker from '../assets/mountain.png';
import planeSticker from '../assets/plane.png';
import santaSticker from '../assets/santa.png';
import trainSticker from '../assets/train.png';
import canvas1 from '../assets/canvas1.png';
import canvas2 from '../assets/canvas2.png';
import canvas3 from '../assets/canvas3.png';
import canvas4 from '../assets/canvas4.png';
import canvas5 from '../assets/canvas5.png';
import canvas6 from '../assets/canvas6.png';
import canvas7 from '../assets/canvas7.png';
import canvas8 from '../assets/canvas8.png';
import canvas9 from '../assets/canvas9.png';
import canvas10 from '../assets/canvas10.png';

export const BACKGROUNDS: { id: BackgroundId; label: string; emoji?: string; image?: string }[] = [
  { id: 'blank', label: 'Blank paper', emoji: '✨' },
  { id: 'canvas1', label: 'Car coloring picture', image: canvas1 },
  { id: 'canvas2', label: 'Airplane coloring picture', image: canvas2 },
  { id: 'canvas3', label: 'Rocket coloring picture', image: canvas3 },
  { id: 'canvas4', label: 'Dinosaur coloring picture', image: canvas4 },
  { id: 'canvas5', label: 'Puppy coloring picture', image: canvas5 },
  { id: 'canvas6', label: 'Kitten coloring picture', image: canvas6 },
  { id: 'canvas7', label: 'Mountain coloring picture', image: canvas7 },
  { id: 'canvas8', label: 'Island coloring picture', image: canvas8 },
  { id: 'canvas9', label: 'Train coloring picture', image: canvas9 },
  { id: 'canvas10', label: 'Spaceship coloring picture', image: canvas10 },
];

export const STICKERS: { kind: StickerKind; label: string; emoji?: string; image?: string }[] = [
  { kind: 'asset-alien', label: 'Alien spaceship', image: alienSticker },
  { kind: 'asset-car', label: 'Painted car', image: carSticker },
  { kind: 'asset-cat', label: 'Painted cat', image: catSticker },
  { kind: 'asset-dino', label: 'Painted dinosaur', image: dinoSticker },
  { kind: 'asset-dog', label: 'Painted dog', image: dogSticker },
  { kind: 'asset-island', label: 'Island', image: islandSticker },
  { kind: 'asset-mountain', label: 'Mountain', image: mountainSticker },
  { kind: 'asset-plane', label: 'Airplane', image: planeSticker },
  { kind: 'asset-santa', label: 'Rocket', image: santaSticker },
  { kind: 'asset-train', label: 'Train', image: trainSticker },
];

const stickerImages = new Map<StickerKind, HTMLImageElement>();
const pictureLineArt = new Map<BackgroundId, HTMLCanvasElement>();
let artPreload: Promise<void> | undefined;

const makeLineArt = (image: HTMLImageElement) => {
  const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
  const context=canvas.getContext('2d',{willReadFrequently:true})!;context.drawImage(image,0,0);
  const pixels=context.getImageData(0,0,canvas.width,canvas.height);
  for(let i=0;i<pixels.data.length;i+=4){
    const luminance=pixels.data[i]*.2126+pixels.data[i+1]*.7152+pixels.data[i+2]*.0722;
    const strength=Math.max(0,Math.min(1,(215-luminance)/75));
    pixels.data[i+3]=Math.round(pixels.data[i+3]*strength);
  }
  context.clearRect(0,0,canvas.width,canvas.height);context.putImageData(pixels,0,0);return canvas;
};

export function preloadArtAssets(): Promise<void> {
  if (typeof Image === 'undefined') return Promise.resolve();
  if(artPreload) return artPreload;
  const stickerLoads=STICKERS.filter(sticker => sticker.image).map(sticker => new Promise<void>(resolve => {
    const image = new Image();
    image.onload = () => resolve(); image.onerror = () => resolve(); image.src = sticker.image!;
    stickerImages.set(sticker.kind,image);
  }));
  const pictureLoads=BACKGROUNDS.filter(picture => picture.image).map(picture => new Promise<void>(resolve => {
    const image=new Image();image.onload=()=>{pictureLineArt.set(picture.id,makeLineArt(image));resolve();};image.onerror=()=>resolve();image.src=picture.image!;
  }));
  artPreload ??= Promise.all([...stickerLoads,...pictureLoads]).then(() => undefined);
  return artPreload;
}

const outline = (ctx: CanvasRenderingContext2D) => {
  ctx.strokeStyle = '#40546b'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(255,255,255,0)';
};

export function drawBackground(ctx: CanvasRenderingContext2D, id: BackgroundId, w: number, h: number, lineOnly=false) {
  ctx.save();
  if(lineOnly) ctx.clearRect(0,0,w,h); else {ctx.fillStyle = '#fffdf8';ctx.fillRect(0,0,w,h);}
  if (id === 'blank') { ctx.restore(); return; }
  const picture=pictureLineArt.get(id);
  if(BACKGROUNDS.some(item=>item.id===id&&item.image)){
    if(lineOnly&&picture){const scale=Math.min(w/picture.width,h/picture.height),dw=picture.width*scale,dh=picture.height*scale;ctx.drawImage(picture,(w-dw)/2,(h-dh)/2,dw,dh);}
    ctx.restore();return;
  }
  if(!lineOnly){ctx.restore();return;}
  // Every current BackgroundId is either 'blank' or a canvas illustration, both handled
  // above — this generic face only draws for a saved id from a removed picture (see
  // BACKGROUNDS), so an old drawing still opens instead of crashing.
  outline(ctx);
  const X = (n: number) => n * w; const Y = (n: number) => n * h;
  ctx.beginPath();ctx.arc(X(.5),Y(.5),Math.min(w,h)*.3,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.arc(X(.4),Y(.45),10,0,Math.PI*2);ctx.fillStyle='#40546b';ctx.fill();ctx.beginPath();ctx.arc(X(.6),Y(.45),10,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(X(.5),Y(.52),Math.min(w,h)*.13,.15,Math.PI-.15);ctx.stroke();
  ctx.restore();
}

export function drawSticker(ctx: CanvasRenderingContext2D, kind: StickerKind, x: number, y: number, size: number) {
  const sticker = STICKERS.find(s => s.kind === kind);
  const image = sticker?.image ? stickerImages.get(kind) : undefined;
  if (image?.complete && image.naturalWidth) {
    ctx.save();ctx.shadowColor='rgba(35,45,60,.22)';ctx.shadowBlur=size*.08;ctx.shadowOffsetY=size*.05;
    ctx.drawImage(image,x-size/2,y-size/2,size,size);ctx.restore();return;
  }
  const emoji = sticker?.emoji ?? '⭐';
  ctx.save(); ctx.font = `${size}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor='rgba(35,45,60,.22)'; ctx.shadowBlur=size*.08; ctx.shadowOffsetY=size*.05;
  ctx.fillText(emoji, x, y); ctx.restore();
}
