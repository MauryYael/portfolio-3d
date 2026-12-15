import { useSyncExternalStore } from 'react';
import { WebGLRenderer, type WebGLRendererParameters } from 'three';

/**
 * L'appareil dessine-t-il la 3D avec une carte graphique ?
 *
 * Sans pilote graphique utilisable (machine virtuelle, carte trop ancienne, accélération matérielle coupée, robots
 * d'analyse comme PageSpeed), le navigateur dessine la 3D avec le processeur. Une seule image de l'île prend alors
 * 100 à 300 ms, pendant lesquelles la page ne répond plus. Voir RestWhenIdle.tsx pour ce qu'on fait dans ce cas.
 *
 * La réponse est lue sur le moteur de rendu de l'île, dès sa création, avant la première image : ouvrir un contexte
 * 3D rien que pour poser la question coûterait cher, justement sur ces appareils.
 */
export type Rendering = 'unknown' | 'hardware' | 'software';

const SOFTWARE_RENDERERS = /swiftshader|llvmpipe|softpipe|software|basic render/i;

let rendering: Rendering = 'unknown';
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function readRendering() {
  return rendering;
}

/** Le nom du moteur de rendu, quand le navigateur le donne (Firefox ne donne qu'un nom simplifié). */
function rendererName(context: WebGLRenderingContext | WebGL2RenderingContext) {
  const info = context.getExtension('WEBGL_debug_renderer_info');
  return String(context.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : context.RENDERER) ?? '');
}

/**
 * À passer au Canvas (`gl={createSceneRenderer}`) : crée le moteur de rendu comme R3F le ferait, et note au passage
 * s'il tourne sans carte graphique.
 */
export function createSceneRenderer(defaults: WebGLRendererParameters) {
  const renderer = new WebGLRenderer(defaults);
  rendering = SOFTWARE_RENDERERS.test(rendererName(renderer.getContext())) ? 'software' : 'hardware';
  for (const listener of listeners) listener();
  return renderer;
}

/** `unknown` tant que le moteur de rendu n'existe pas, puis `hardware` ou `software`. */
export function useRendering() {
  return useSyncExternalStore(subscribe, readRendering);
}
