import { BackSide, Color, Float32BufferAttribute, SphereGeometry } from 'three';

const RADIUS = 170;
/** Couleur de l'horizon : la même que le brouillard de la scène, pour que la mer s'y fonde. */
const HORIZON = new Color('#c4e8f2');
const MIDDLE = new Color('#8fd0ee');
const ZENITH = new Color('#4ea6e0');

/** Dôme du ciel : un dégradé peint sommet par sommet, de l'horizon clair au zénith plus bleu. */
function createSkyGeometry() {
  const geometry = new SphereGeometry(RADIUS, 32, 28);
  const position = geometry.attributes.position;
  const colors: number[] = [];
  const color = new Color();

  for (let index = 0; index < position.count; index += 1) {
    // 0 à l'horizon (et en dessous), 1 au zénith.
    const height = Math.max(0, position.getY(index) / RADIUS);
    if (height < 0.28) color.copy(HORIZON).lerp(MIDDLE, height / 0.28);
    else color.copy(MIDDLE).lerp(ZENITH, (height - 0.28) / 0.72);
    colors.push(color.r, color.g, color.b);
  }

  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  return geometry;
}

const SKY_GEOMETRY = createSkyGeometry();

/** Le ciel : une grande sphère vue de l'intérieur, sans brouillard ni éclairage. */
export function Sky() {
  return (
    <mesh geometry={SKY_GEOMETRY} renderOrder={-1}>
      <meshBasicMaterial vertexColors side={BackSide} fog={false} toneMapped={false} depthWrite={false} />
    </mesh>
  );
}
