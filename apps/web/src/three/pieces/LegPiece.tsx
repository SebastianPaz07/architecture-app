import { useRef } from 'react';
import { Mesh } from 'three';
import { Piece, WOOD_COLORS, WoodType } from '@/types/furniture';

interface LegPieceProps {
  piece: Piece;
  isSelected: boolean;
  onClick: () => void;
}

export function LegPiece({ piece, isSelected, onClick }: LegPieceProps) {
  const meshRef = useRef<Mesh>(null);

  const { width, height, depth } = piece.dimensions;

  const getColor = () => {
    if (piece.material.type === 'wood' && piece.material.woodType) {
      return WOOD_COLORS[piece.material.woodType as WoodType];
    }
    return piece.material.color;
  };

  return (
    <mesh
      ref={meshRef}
      position={piece.position}
      rotation={piece.rotation}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[width, height, depth]} />
      <meshStandardMaterial
        color={getColor()}
        roughness={piece.material.roughness}
        metalness={piece.material.metalness}
        emissive={isSelected ? '#2563eb' : '#000000'}
        emissiveIntensity={isSelected ? 0.15 : 0}
      />
    </mesh>
  );
}
