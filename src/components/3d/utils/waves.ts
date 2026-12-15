// La houle autour de l'île. Elle est calculée à deux endroits, qui doivent rester identiques :
// - ici, en JavaScript, pour ce qui doit épouser la surface (bateaux, sillages, bouées, éclats de soleil) ;
// - sur la carte graphique, pour la mer elle-même (WAVE_GLSL, plus bas), qui a des milliers de sommets.
// Les deux sont écrits à partir des mêmes nombres : on ne règle la houle qu'à un seul endroit.

/** Les trois vagues qui s'additionnent : [hauteur, fréquence en x, fréquence en z, vitesse]. */
const WAVES: [number, number, number, number][] = [
  [0.09, 0.35, 0, 0.9],
  [0.07, 0, 0.46, 1.1],
  [0.045, 0.9, 0.9, 1.7],
];

/** Près de l'île, la houle est réduite à cette part (pour ne pas noyer la plage)… */
const CALM_SHORE = 0.22;
/** … jusqu'à cette distance du centre, puis elle grandit sur cette longueur jusqu'à sa pleine hauteur. */
const CALM_FROM = 5;
const CALM_SPAN = 7;

/** Hauteur de la houle en (x, z) à l'instant `time`. */
export function waveHeight(x: number, z: number, time: number) {
  const distance = Math.hypot(x, z);
  const calm = CALM_SHORE + (1 - CALM_SHORE) * Math.min(1, Math.max(0, (distance - CALM_FROM) / CALM_SPAN));
  let height = 0;
  for (const [amplitude, alongX, alongZ, speed] of WAVES) {
    height += amplitude * Math.sin(alongX * x + alongZ * z + time * speed);
  }
  return calm * height;
}

/** Un nombre écrit comme la carte graphique l'attend : toujours avec une virgule (« 0.0 » et non « 0 »). */
function glsl(value: number) {
  return Number.isInteger(value) ? value.toFixed(1) : String(value);
}

/**
 * La même houle, pour le programme de la carte graphique : `waveHeight(position.xz)`, avec l'heure dans
 * l'uniforme `waveTime`.
 */
export const WAVE_GLSL = `
uniform float waveTime;
float waveHeight(vec2 p) {
  float calm = ${glsl(CALM_SHORE)} + ${glsl(1 - CALM_SHORE)} * clamp((length(p) - ${glsl(CALM_FROM)}) / ${glsl(CALM_SPAN)}, 0.0, 1.0);
  return calm * (${WAVES.map(
    ([amplitude, alongX, alongZ, speed]) =>
      `${glsl(amplitude)} * sin(${glsl(alongX)} * p.x + ${glsl(alongZ)} * p.y + waveTime * ${glsl(speed)})`,
  ).join(' + ')});
}
`;
