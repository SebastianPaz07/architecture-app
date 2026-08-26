import { create } from 'zustand';
import {
  Piece,
  PieceType,
  Position,
  Rotation,
  Dimensions,
  PieceMaterial,
  DEFAULT_DIMENSIONS,
  DEFAULT_MATERIAL,
  PIECE_NAMES,
} from '@/types/furniture';

// Modos de transformación
export type TransformMode = 'translate' | 'rotate' | 'scale';

// Estado del editor
interface EditorState {
  // Piezas del mueble
  pieces: Piece[];

  // Pieza seleccionada
  selectedPieceId: string | null;

  // Modo de transformación actual
  transformMode: TransformMode;

  // Configuración de UI
  showGrid: boolean;
  showMeasurements: boolean;
  snapEnabled: boolean;
  snapValue: number; // en cm

  // Historial para undo/redo
  history: Piece[][];
  historyIndex: number;

  // Acciones
  addPiece: (type: PieceType) => string;
  removePiece: (id: string) => void;
  updatePiece: (id: string, updates: Partial<Piece>) => void;
  updatePieceDimensions: (id: string, dimensions: Partial<Dimensions>) => void;
  updatePieceMaterial: (id: string, material: Partial<PieceMaterial>) => void;
  updatePiecePosition: (id: string, position: Position) => void;
  updatePieceRotation: (id: string, rotation: Rotation) => void;
  duplicatePiece: (id: string) => string;
  selectPiece: (id: string | null) => void;
  setTransformMode: (mode: TransformMode) => void;
  toggleGrid: () => void;
  toggleMeasurements: () => void;
  toggleSnap: () => void;
  setSnapValue: (value: number) => void;

  // Undo/Redo
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;

  // Serialización
  clearScene: () => void;
  getSelectedPiece: () => Piece | undefined;
}

// Generar ID único
const generateId = () => crypto.randomUUID();

// Guardar estado en historial
const saveToHistory = (state: EditorState): Partial<EditorState> => {
  const newHistory = state.history.slice(0, state.historyIndex + 1);
  newHistory.push(JSON.parse(JSON.stringify(state.pieces)));

  // Limitar historial a 50 estados
  if (newHistory.length > 50) {
    newHistory.shift();
  }

  return {
    history: newHistory,
    historyIndex: newHistory.length - 1,
  };
};

export const useEditorStore = create<EditorState>((set, get) => ({
  // Estado inicial
  pieces: [],
  selectedPieceId: null,
  transformMode: 'translate',
  showGrid: true,
  showMeasurements: true,
  snapEnabled: true,
  snapValue: 1,
  history: [[]],
  historyIndex: 0,

  // Agregar nueva pieza
  addPiece: (type: PieceType) => {
    const id = generateId();
    const state = get();
    const pieceCount = state.pieces.filter(p => p.type === type).length + 1;

    const newPiece: Piece = {
      id,
      type,
      name: `${PIECE_NAMES[type]} ${pieceCount}`,
      dimensions: { ...DEFAULT_DIMENSIONS[type] },
      position: [0, DEFAULT_DIMENSIONS[type].height / 2, 0], // Centrado en Y
      rotation: [0, 0, 0],
      material: { ...DEFAULT_MATERIAL },
    };

    set((state) => ({
      pieces: [...state.pieces, newPiece],
      selectedPieceId: id,
      ...saveToHistory({ ...state, pieces: [...state.pieces, newPiece] }),
    }));

    return id;
  },

  // Eliminar pieza
  removePiece: (id: string) => {
    set((state) => {
      const newPieces = state.pieces.filter(p => p.id !== id);
      return {
        pieces: newPieces,
        selectedPieceId: state.selectedPieceId === id ? null : state.selectedPieceId,
        ...saveToHistory({ ...state, pieces: newPieces }),
      };
    });
  },

  // Actualizar pieza
  updatePiece: (id: string, updates: Partial<Piece>) => {
    set((state) => {
      const newPieces = state.pieces.map(p =>
        p.id === id ? { ...p, ...updates } : p
      );
      return {
        pieces: newPieces,
        ...saveToHistory({ ...state, pieces: newPieces }),
      };
    });
  },

  // Actualizar dimensiones
  updatePieceDimensions: (id: string, dimensions: Partial<Dimensions>) => {
    set((state) => {
      const newPieces = state.pieces.map(p =>
        p.id === id ? { ...p, dimensions: { ...p.dimensions, ...dimensions } } : p
      );
      return {
        pieces: newPieces,
        ...saveToHistory({ ...state, pieces: newPieces }),
      };
    });
  },

  // Actualizar material
  updatePieceMaterial: (id: string, material: Partial<PieceMaterial>) => {
    set((state) => {
      const newPieces = state.pieces.map(p =>
        p.id === id ? { ...p, material: { ...p.material, ...material } } : p
      );
      return {
        pieces: newPieces,
        ...saveToHistory({ ...state, pieces: newPieces }),
      };
    });
  },

  // Actualizar posición (sin guardar en historial para movimientos en tiempo real)
  updatePiecePosition: (id: string, position: Position) => {
    set((state) => ({
      pieces: state.pieces.map(p =>
        p.id === id ? { ...p, position } : p
      ),
    }));
  },

  // Actualizar rotación
  updatePieceRotation: (id: string, rotation: Rotation) => {
    set((state) => ({
      pieces: state.pieces.map(p =>
        p.id === id ? { ...p, rotation } : p
      ),
    }));
  },

  // Duplicar pieza
  duplicatePiece: (id: string) => {
    const state = get();
    const piece = state.pieces.find(p => p.id === id);
    if (!piece) return '';

    const newId = generateId();
    const newPiece: Piece = {
      ...JSON.parse(JSON.stringify(piece)),
      id: newId,
      name: `${piece.name} (copia)`,
      position: [
        piece.position[0] + 10,
        piece.position[1],
        piece.position[2],
      ] as Position,
    };

    set((state) => ({
      pieces: [...state.pieces, newPiece],
      selectedPieceId: newId,
      ...saveToHistory({ ...state, pieces: [...state.pieces, newPiece] }),
    }));

    return newId;
  },

  // Seleccionar pieza
  selectPiece: (id: string | null) => {
    set({ selectedPieceId: id });
  },

  // Cambiar modo de transformación
  setTransformMode: (mode: TransformMode) => {
    set({ transformMode: mode });
  },

  // Toggles
  toggleGrid: () => set((state) => ({ showGrid: !state.showGrid })),
  toggleMeasurements: () => set((state) => ({ showMeasurements: !state.showMeasurements })),
  toggleSnap: () => set((state) => ({ snapEnabled: !state.snapEnabled })),
  setSnapValue: (value: number) => set({ snapValue: value }),

  // Undo
  undo: () => {
    const state = get();
    if (state.historyIndex > 0) {
      const newIndex = state.historyIndex - 1;
      set({
        pieces: JSON.parse(JSON.stringify(state.history[newIndex])),
        historyIndex: newIndex,
        selectedPieceId: null,
      });
    }
  },

  // Redo
  redo: () => {
    const state = get();
    if (state.historyIndex < state.history.length - 1) {
      const newIndex = state.historyIndex + 1;
      set({
        pieces: JSON.parse(JSON.stringify(state.history[newIndex])),
        historyIndex: newIndex,
        selectedPieceId: null,
      });
    }
  },

  canUndo: () => get().historyIndex > 0,
  canRedo: () => get().historyIndex < get().history.length - 1,

  // Limpiar escena
  clearScene: () => {
    set((state) => ({
      pieces: [],
      selectedPieceId: null,
      ...saveToHistory({ ...state, pieces: [] }),
    }));
  },

  // Obtener pieza seleccionada
  getSelectedPiece: () => {
    const state = get();
    return state.pieces.find(p => p.id === state.selectedPieceId);
  },
}));
