import { create } from 'zustand';

export type AppView = 'editor' | 'ar-preview';

interface AppState {
  // Vista actual
  currentView: AppView;

  // URL del modelo para AR
  modelUrl: string | null;

  // Thumbnail del modelo
  thumbnail: string | null;

  // Estado de exportación
  isExporting: boolean;
  exportError: string | null;

  // Acciones
  setView: (view: AppView) => void;
  setModelUrl: (url: string | null) => void;
  setThumbnail: (thumbnail: string | null) => void;
  setExporting: (isExporting: boolean) => void;
  setExportError: (error: string | null) => void;

  // Limpiar modelo URL (liberar memoria)
  clearModelUrl: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  currentView: 'editor',
  modelUrl: null,
  thumbnail: null,
  isExporting: false,
  exportError: null,

  setView: (view) => set({ currentView: view }),

  setModelUrl: (url) => {
    // Limpiar URL anterior si existe
    const previousUrl = get().modelUrl;
    if (previousUrl) {
      URL.revokeObjectURL(previousUrl);
    }
    set({ modelUrl: url });
  },

  setThumbnail: (thumbnail) => set({ thumbnail }),

  setExporting: (isExporting) => set({ isExporting }),

  setExportError: (error) => set({ exportError: error }),

  clearModelUrl: () => {
    const url = get().modelUrl;
    if (url) {
      URL.revokeObjectURL(url);
    }
    set({ modelUrl: null });
  },
}));
