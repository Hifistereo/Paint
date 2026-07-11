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
  { id: 'animal', label: 'Bunny picture', emoji: '🐰' },
  { id: 'car', label: 'Car picture', emoji: '🚗' },
  { id: 'house', label: 'House picture', emoji: '🏠' },
  { id: 'flower', label: 'Flower picture', emoji: '🌼' },
  { id: 'dinosaur', label: 'Dinosaur picture', emoji: '🦕' },
  { id: 'friend', label: 'Friendly face picture', emoji: '😊' },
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
  { kind: 'sun', label: 'Sun', emoji: '☀️' }, { kind: 'cloud', label: 'Cloud', emoji: '☁️' },
  { kind: 'star', label: 'Star', emoji: '⭐' }, { kind: 'heart', label: 'Heart', emoji: '❤️' },
  { kind: 'tree', label: 'Tree', emoji: '🌳' }, { kind: 'car', label: 'Car', emoji: '🚙' },
  { kind: 'cat', label: 'Cat', emoji: '🐱' }, { kind: 'dog', label: 'Dog', emoji: '🐶' },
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
  outline(ctx);
  const X = (n: number) => n * w; const Y = (n: number) => n * h;
  if (id === 'house') {
    ctx.beginPath(); ctx.rect(X(.27), Y(.38), X(.46), Y(.43)); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(X(.2),Y(.4)); ctx.lineTo(X(.5),Y(.13)); ctx.lineTo(X(.8),Y(.4)); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeRect(X(.44),Y(.58),X(.13),Y(.23)); ctx.strokeRect(X(.31),Y(.5),X(.1),Y(.12)); ctx.strokeRect(X(.6),Y(.5),X(.1),Y(.12));
  } else if (id === 'car') {
    ctx.beginPath(); ctx.moveTo(X(.16),Y(.63)); ctx.lineTo(X(.23),Y(.44)); ctx.lineTo(X(.38),Y(.42)); ctx.lineTo(X(.48),Y(.27)); ctx.lineTo(X(.68),Y(.27)); ctx.lineTo(X(.79),Y(.43)); ctx.lineTo(X(.87),Y(.48)); ctx.lineTo(X(.87),Y(.67)); ctx.lineTo(X(.16),Y(.67)); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(X(.43),Y(.42)); ctx.lineTo(X(.51),Y(.31)); ctx.lineTo(X(.65),Y(.31)); ctx.lineTo(X(.72),Y(.42)); ctx.closePath(); ctx.stroke();
    for (const x of [.31,.72]) { ctx.beginPath(); ctx.arc(X(x),Y(.68),Math.min(w,h)*.085,0,Math.PI*2); ctx.fill(); ctx.stroke(); }
  } else if (id === 'flower') {
    ctx.beginPath(); ctx.moveTo(X(.5),Y(.85)); ctx.quadraticCurveTo(X(.45),Y(.58),X(.51),Y(.39)); ctx.stroke();
    for (let a=0;a<Math.PI*2;a+=Math.PI/3) { ctx.beginPath(); ctx.ellipse(X(.5)+Math.cos(a)*w*.13,Y(.34)+Math.sin(a)*h*.17,w*.1,h*.13,a,0,Math.PI*2); ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(X(.5),Y(.34),Math.min(w,h)*.09,0,Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(X(.4),Y(.67),X(.1),Y(.06),-.5,0,Math.PI*2); ctx.stroke();
  } else if (id === 'animal') {
    ctx.beginPath(); ctx.ellipse(X(.42),Y(.26),X(.09),Y(.2),-.15,0,Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(X(.58),Y(.26),X(.09),Y(.2),.15,0,Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(X(.5),Y(.56),X(.25),Y(.3),0,0,Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(X(.42),Y(.52),9,0,Math.PI*2); ctx.fillStyle='#40546b';ctx.fill(); ctx.beginPath();ctx.arc(X(.58),Y(.52),9,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.moveTo(X(.47),Y(.62));ctx.quadraticCurveTo(X(.5),Y(.66),X(.53),Y(.62));ctx.stroke();
  } else if (id === 'dinosaur') {
    ctx.beginPath();ctx.moveTo(X(.16),Y(.67));ctx.quadraticCurveTo(X(.34),Y(.45),X(.5),Y(.54));ctx.quadraticCurveTo(X(.58),Y(.18),X(.78),Y(.23));ctx.quadraticCurveTo(X(.9),Y(.28),X(.81),Y(.39));ctx.lineTo(X(.7),Y(.43));ctx.lineTo(X(.67),Y(.72));ctx.lineTo(X(.56),Y(.72));ctx.lineTo(X(.55),Y(.58));ctx.quadraticCurveTo(X(.35),Y(.72),X(.16),Y(.67));ctx.closePath();ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.arc(X(.77),Y(.29),7,0,Math.PI*2);ctx.fillStyle='#40546b';ctx.fill();
  } else {
    ctx.beginPath();ctx.arc(X(.5),Y(.5),Math.min(w,h)*.3,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.arc(X(.4),Y(.45),10,0,Math.PI*2);ctx.fillStyle='#40546b';ctx.fill();ctx.beginPath();ctx.arc(X(.6),Y(.45),10,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.arc(X(.5),Y(.52),Math.min(w,h)*.13,.15,Math.PI-.15);ctx.stroke();
  }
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
