export type ToolMode = 'paint' | 'erase';
export type StickerKind = 'sun' | 'cloud' | 'star' | 'heart' | 'tree' | 'car' | 'cat' | 'dog';
export type BackgroundId = 'blank' | 'animal' | 'car' | 'house' | 'flower' | 'dinosaur' | 'friend';

export interface Point { x: number; y: number }
export interface Stroke {
  id: string;
  points: Point[];
  colour: string;
  width: number;
  mode: ToolMode;
}
export interface StickerInstance {
  id: string;
  kind: StickerKind;
  x: number;
  y: number;
  size: number;
}
export interface ArtworkScene {
  version: 1;
  logicalWidth: number;
  logicalHeight: number;
  backgroundId: BackgroundId;
  strokes: Stroke[];
  stickers: StickerInstance[];
  preferences: { sound: boolean };
}

export const makeBlankScene = (sound = false): ArtworkScene => ({
  version: 1,
  logicalWidth: 1000,
  logicalHeight: 700,
  backgroundId: 'blank',
  strokes: [],
  stickers: [],
  preferences: { sound },
});

export const isArtworkScene = (value: unknown): value is ArtworkScene => {
  if (!value || typeof value !== 'object') return false;
  const scene = value as Partial<ArtworkScene>;
  return scene.version === 1 && typeof scene.logicalWidth === 'number' &&
    typeof scene.logicalHeight === 'number' && typeof scene.backgroundId === 'string' &&
    Array.isArray(scene.strokes) && Array.isArray(scene.stickers) &&
    !!scene.preferences && typeof scene.preferences.sound === 'boolean';
};

export const cloneScene = (scene: ArtworkScene): ArtworkScene => structuredClone(scene);
