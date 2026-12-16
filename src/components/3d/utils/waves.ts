const WAVES: [number, number, number, number][] = [
  [0.09, 0.35, 0, 0.9],
  [0.07, 0, 0.46, 1.1],
  [0.045, 0.9, 0.9, 1.7],
];

const CALM_SHORE = 0.22;
const CALM_FROM = 5;
const CALM_SPAN = 7;

export function waveHeight(x: number, z: number, time: number) {
  const distance = Math.hypot(x, z);
  const calm = CALM_SHORE + (1 - CALM_SHORE) * Math.min(1, Math.max(0, (distance - CALM_FROM) / CALM_SPAN));
  let height = 0;
  for (const [amplitude, alongX, alongZ, speed] of WAVES) {
    height += amplitude * Math.sin(alongX * x + alongZ * z + time * speed);
  }
  return calm * height;
}

function glsl(value: number) {
  return Number.isInteger(value) ? value.toFixed(1) : String(value);
}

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
