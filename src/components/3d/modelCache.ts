import { useGLTF } from '@react-three/drei';
import type { Texture } from 'three';

// Deux réserves partagées par tous les modèles de l'île.

const preloaded = new Set<string>();

/**
 * Lance le téléchargement de ces modèles dès l'ouverture de la page, tous en même temps.
 * À appeler au niveau du fichier qui les affiche, hors des composants.
 *
 * Sans cela, chaque modèle n'était demandé qu'au moment où React arrivait à lui : les téléchargements
 * partaient les uns après les autres, la barre de chargement repartait de zéro à chaque nouveau modèle,
 * et l'île apparaissait plus tard.
 */
export function preloadModels(...urls: string[]) {
  for (const url of urls) {
    if (preloaded.has(url)) continue;
    preloaded.add(url);
    useGLTF.preload(url);
  }
}

/** Le modèle a-t-il été annoncé par preloadModels ? (vérifié en développement, voir Model.tsx) */
export function isPreloaded(url: string) {
  return preloaded.has(url);
}

const kitTextures = new Map<string, Texture>();

/**
 * Les modèles d'un même kit Kenney partagent la même image de couleurs, mais chaque fichier la charge pour lui :
 * six bateaux, six copies identiques de 512 × 512 pixels envoyées à la carte graphique.
 * On garde la première de chaque kit et tous les modèles du kit s'en servent.
 */
export function sharedKitTexture(kit: string, texture: Texture) {
  const kept = kitTextures.get(kit);
  if (kept) return kept;
  kitTextures.set(kit, texture);
  return texture;
}
