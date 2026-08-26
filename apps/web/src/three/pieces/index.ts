export { BoardPiece } from './BoardPiece';
export { LegPiece } from './LegPiece';

// Mapeo de tipo de pieza a componente
import { BoardPiece } from './BoardPiece';
import { LegPiece } from './LegPiece';
import { PieceType } from '@/types/furniture';
import { ComponentType } from 'react';
import { Piece } from '@/types/furniture';

interface PieceComponentProps {
  piece: Piece;
  isSelected: boolean;
  onClick: () => void;
}

export const PIECE_COMPONENTS: Record<PieceType, ComponentType<PieceComponentProps>> = {
  board: BoardPiece,
  leg: LegPiece,
  // Por ahora, usamos BoardPiece para los demás tipos
  // Se implementarán componentes específicos después
  shelf: BoardPiece,
  drawer: BoardPiece,
  door: BoardPiece,
};
