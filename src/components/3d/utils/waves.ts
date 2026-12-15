/**
 * Hauteur de la houle en (x, z) à l'instant `time` : calme près de l'île pour ne pas noyer la plage.
 * Partagée par l'océan et par tout ce qui doit épouser sa surface (le sillage des bateaux).
 */
export function waveHeight(x: number, z: number, time: number) {
  const distance = Math.hypot(x, z);
  const calm = 0.22 + 0.78 * Math.min(1, Math.max(0, (distance - 5) / 7));
  return (
    calm *
    (0.09 * Math.sin(0.35 * x + time * 0.9) +
      0.07 * Math.sin(0.46 * z + time * 1.1) +
      0.045 * Math.sin(0.9 * (x + z) + time * 1.7))
  );
}
