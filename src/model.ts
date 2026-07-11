export type ToolMode = 'paint' | 'erase';
export type BrushKind = 'solid' | 'marker' | 'soft' | 'fog' | 'watercolor' | 'crayon';
export type StickerKind = 'sun' | 'cloud' | 'star' | 'heart' | 'tree' | 'car' | 'cat' | 'dog' |
  'asset-alien' | 'asset-car' | 'asset-cat' | 'asset-dino' | 'asset-dog' |
  'asset-island' | 'asset-mountain' | 'asset-plane' | 'asset-santa' | 'asset-train';
export type BackgroundId = 'blank' | 'animal' | 'car' | 'house' | 'flower' | 'dinosaur' | 'friend' |
  'canvas1' | 'canvas2' | 'canvas3' | 'canvas4' | 'canvas5' |
  'canvas6' | 'canvas7' | 'canvas8' | 'canvas9' | 'canvas10';

export interface Point { x: number; y: number }
export interface Stroke {
  id: string;
  points: Point[];
  colour: string;
  width: number;
  mode: ToolMode;
  brush: BrushKind;
}
export interface StickerInstance {
  id: string;
  kind: StickerKind;
  x: number;
  y: number;
  size: number;
}
export interface ArtworkScene {
  version: 2;
  logicalWidth: number;
  logicalHeight: number;
  backgroundId: BackgroundId;
  strokes: Stroke[];
  stickers: StickerInstance[];
  preferences: { sound: boolean };
}

export const makeBlankScene = (sound = false): ArtworkScene => ({
  version: 2,
  logicalWidth: 1000,
  logicalHeight: 700,
  backgroundId: 'blank',
  strokes: [],
  stickers: [],
  preferences: { sound },
});

const BRUSHES: BrushKind[] = ['solid','marker','soft','fog','watercolor','crayon'];

export const isArtworkScene = (value: unknown): value is ArtworkScene => {
  if (!value || typeof value !== 'object') return false;
  const scene = value as Partial<ArtworkScene>;
  return scene.version === 2 && typeof scene.logicalWidth === 'number' &&
    typeof scene.logicalHeight === 'number' && typeof scene.backgroundId === 'string' &&
    Array.isArray(scene.strokes) && scene.strokes.every(stroke =>
      !!stroke && typeof stroke === 'object' && BRUSHES.includes(stroke.brush)) &&
    Array.isArray(scene.stickers) &&
    !!scene.preferences && typeof scene.preferences.sound === 'boolean';
};

export function migrateArtworkScene(value: unknown): ArtworkScene | null {
  if (isArtworkScene(value)) return value;
  if (!value || typeof value !== 'object') return null;
  const scene = value as Record<string, unknown>;
  if (scene.version !== 1 || typeof scene.logicalWidth !== 'number' ||
      typeof scene.logicalHeight !== 'number' || typeof scene.backgroundId !== 'string' ||
      !Array.isArray(scene.strokes) || !Array.isArray(scene.stickers)) return null;
  const preferences = scene.preferences as Record<string, unknown> | undefined;
  if (!preferences || typeof preferences.sound !== 'boolean') return null;
  const strokes = scene.strokes.map(stroke => {
    if (!stroke || typeof stroke !== 'object') return null;
    return { ...(stroke as Record<string, unknown>), brush: 'solid' as BrushKind };
  });
  if (strokes.some(stroke => stroke === null)) return null;
  const migrated = { ...scene, version: 2, strokes };
  return isArtworkScene(migrated) ? migrated : null;
}

export const cloneScene = (scene: ArtworkScene): ArtworkScene => structuredClone(scene);
