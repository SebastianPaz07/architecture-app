// Tipos de piezas disponibles
export type PieceType = 'board' | 'leg' | 'shelf' | 'drawer' | 'door';

// Tipos de materiales
export type MaterialType = 'wood' | 'metal' | 'fabric' | 'glass';

// Tipos de madera predefinidos
export type WoodType = 'oak' | 'pine' | 'walnut' | 'mdf' | 'melamine';

// Dimensiones de una pieza (en centímetros)
export interface Dimensions {
  width: number;   // X axis
  height: number;  // Y axis
  depth: number;   // Z axis
}

// Propiedades del material
export interface PieceMaterial {
  type: MaterialType;
  woodType?: WoodType;
  color: string;       // Hex color
  roughness: number;   // 0-1
  metalness: number;   // 0-1
  textureUrl?: string;
}

// Posición 3D
export type Position = [number, number, number];
export type Rotation = [number, number, number];

// Pieza individual de un mueble
export interface Piece {
  id: string;
  type: PieceType;
  name: string;
  dimensions: Dimensions;
  position: Position;
  rotation: Rotation;
  material: PieceMaterial;
}

// Configuración de pieza por defecto según tipo
export const DEFAULT_DIMENSIONS: Record<PieceType, Dimensions> = {
  board: { width: 60, height: 2, depth: 40 },     // Tablero horizontal
  leg: { width: 5, height: 70, depth: 5 },        // Pata vertical
  shelf: { width: 80, height: 2, depth: 30 },     // Repisa
  drawer: { width: 40, height: 15, depth: 35 },   // Cajón
  door: { width: 40, height: 60, depth: 2 },      // Puerta
};

// Material por defecto: Roble natural
export const DEFAULT_MATERIAL: PieceMaterial = {
  type: 'wood',
  woodType: 'oak',
  color: '#C19A6B',
  roughness: 0.7,
  metalness: 0.0,
};

// Colores predefinidos para maderas
export const WOOD_COLORS: Record<WoodType, string> = {
  oak: '#C19A6B',
  pine: '#E8D4B8',
  walnut: '#5D432C',
  mdf: '#F5F5F5',
  melamine: '#9CA3AF',
};

// Nombres en español
export const PIECE_NAMES: Record<PieceType, string> = {
  board: 'Tablero',
  leg: 'Pata',
  shelf: 'Repisa',
  drawer: 'Cajón',
  door: 'Puerta',
};

export const WOOD_NAMES: Record<WoodType, string> = {
  oak: 'Roble Natural',
  pine: 'Pino Blanqueado',
  walnut: 'Nogal Oscuro',
  mdf: 'MDF Blanco',
  melamine: 'Melamina Gris',
};
