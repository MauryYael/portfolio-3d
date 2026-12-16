import { useGLTF } from '@react-three/drei';
import type { Texture } from 'three';

const preloaded = new Set<string>();

export function preloadModels(...urls: string[]) {
  for (const url of urls) {
    if (preloaded.has(url)) continue;
    preloaded.add(url);
    useGLTF.preload(url);
  }
}

export function isPreloaded(url: string) {
  return preloaded.has(url);
}

const kitTextures = new Map<string, Texture>();

export function sharedKitTexture(kit: string, texture: Texture) {
  const kept = kitTextures.get(kit);
  if (kept) return kept;
  kitTextures.set(kit, texture);
  return texture;
}
