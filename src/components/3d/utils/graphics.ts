import { useSyncExternalStore } from 'react';
import { WebGLRenderer, type WebGLRendererParameters } from 'three';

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

function rendererName(context: WebGLRenderingContext | WebGL2RenderingContext) {
  const info = context.getExtension('WEBGL_debug_renderer_info');
  return String(context.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : context.RENDERER) ?? '');
}

export function createSceneRenderer(defaults: WebGLRendererParameters) {
  const renderer = new WebGLRenderer(defaults);
  rendering = SOFTWARE_RENDERERS.test(rendererName(renderer.getContext())) ? 'software' : 'hardware';
  for (const listener of listeners) listener();
  return renderer;
}

export function useRendering() {
  return useSyncExternalStore(subscribe, readRendering);
}
