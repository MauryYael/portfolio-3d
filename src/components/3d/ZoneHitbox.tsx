import { useMemo, useState } from 'react';
import { useCursor } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import { DoubleSide } from 'three';
import { ZONE_LAYOUT } from './zoneLayout';
import type { Zone } from '../../types/zone';
import { createGroundRing } from './utils/terrain';
import { ZoneLabel } from './ZoneLabel';

type Vec3 = [number, number, number];

interface ExtraBox {
  position: Vec3;
  size: Vec3;
  rotation?: number;
}

interface ZoneHitboxProps {
  zone: Zone;
  position: Vec3;
  size: Vec3;
  rotation?: number;
  extras?: ExtraBox[];
  labelHeight: number;
  ringRadius: number;
  isActive: boolean;
  isLabelHidden: boolean;
  onSelect: (zone: Zone) => void;
}

const CLICK_TOLERANCE = 6;

export function ZoneHitbox({
  zone,
  position,
  size,
  rotation = 0,
  extras = [],
  labelHeight,
  ringRadius,
  isActive,
  isLabelHidden,
  onSelect,
}: ZoneHitboxProps) {
  const [isHovered, setIsHovered] = useState(false);
  const layout = ZONE_LAYOUT[zone];

  const [centerX, , centerZ] = position;
  const ring = useMemo(() => createGroundRing(centerX, centerZ, ringRadius), [centerX, centerZ, ringRadius]);

  useCursor(isHovered);

  function handlePointerOver(event: ThreeEvent<PointerEvent>) {
    event.stopPropagation();
    setIsHovered(true);
  }

  function handlePointerOut() {
    setIsHovered(false);
  }

  function handleClick(event: ThreeEvent<MouseEvent>) {
    event.stopPropagation();
    if (event.delta > CLICK_TOLERANCE) return;
    onSelect(zone);
  }

  const isHighlighted = isHovered || isActive;

  return (
    <>
      {extras.map((extra, index) => (
        <mesh
          key={index}
          position={[extra.position[0], extra.position[1] + extra.size[1] / 2, extra.position[2]]}
          rotation-y={extra.rotation ?? 0}
          onClick={handleClick}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
        >
          <boxGeometry args={extra.size} />
          <meshBasicMaterial visible={false} transparent opacity={0.3} depthWrite={false} color="#ff00aa" />
        </mesh>
      ))}
      <group position={position}>
        <mesh
          position={[0, size[1] / 2, 0]}
          rotation-y={rotation}
          onClick={handleClick}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
        >
          <boxGeometry args={size} />
          <meshBasicMaterial visible={false} transparent opacity={0.3} depthWrite={false} color="#ff00aa" />
        </mesh>

        <mesh geometry={ring} visible={isHovered && !isActive}>
          <meshBasicMaterial color={layout.color} transparent opacity={0.8} depthWrite={false} side={DoubleSide} />
        </mesh>

        <ZoneLabel
          zone={zone}
          position={[0, labelHeight, 0]}
          isHighlighted={isHighlighted}
          showCallToAction={isHovered && !isActive}
          isHidden={isLabelHidden}
        />
      </group>
    </>
  );
}
