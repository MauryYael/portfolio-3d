import { Block } from './Block';
import { Parasol } from './Parasol';

type Vec3 = [number, number, number];

interface BeachSpotProps {
  position: Vec3;
  rotation: number;
}

const ORANGE = '#e8791a';
const WHITE = '#fbf8f1';
const STRIPES = 6;
const TOWEL_LENGTH = 0.54;

/** Un coin de plage : parasol orange et blanc planté dans le sable, serviette rayée à côté. */
export function BeachSpot({ position, rotation }: BeachSpotProps) {
  return (
    <group position={position} rotation-y={rotation}>
      <Parasol position={[0, -0.04, 0]} table={false} colors={[ORANGE, WHITE]} tilt={0.14} />
      {Array.from({ length: STRIPES }, (_, index) => (
        <Block
          key={index}
          size={[0.27, 0.012, TOWEL_LENGTH / STRIPES]}
          position={[0.3, 0.012, (index - (STRIPES - 1) / 2) * (TOWEL_LENGTH / STRIPES)]}
          color={index % 2 === 0 ? '#12a594' : WHITE}
        />
      ))}
    </group>
  );
}
