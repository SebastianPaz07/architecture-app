import { Canvas3D, Toolbar, PropertiesPanel } from '@/components/editor';
import { ARViewer } from '@/components/ar';
import { MobileToolbar, MobilePropertiesDrawer } from '@/components/ui';
import { useEditorStore } from '@/stores/editorStore';
import { useAppStore } from '@/stores/appStore';
import { createModelURL, downloadGLB } from '@/lib/gltfExporter';
import { useState, useEffect } from 'react';

// Hook para detectar si es móvil
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return isMobile;
}

function EditorView() {
  const isMobile = useIsMobile();
  const pieces = useEditorStore((s) => s.pieces);
  const selectedPieceId = useEditorStore((s) => s.selectedPieceId);
  const setView = useAppStore((s) => s.setView);
  const setModelUrl = useAppStore((s) => s.setModelUrl);
  const setExporting = useAppStore((s) => s.setExporting);
  const setExportError = useAppStore((s) => s.setExportError);
  const isExporting = useAppStore((s) => s.isExporting);

  const handleViewInAR = async () => {
    if (pieces.length === 0) {
      alert('Agrega al menos una pieza para ver en AR');
      return;
    }

    try {
      setExporting(true);
      setExportError(null);

      const url = await createModelURL(pieces);
      setModelUrl(url);
      setView('ar-preview');
    } catch (error) {
      console.error('Error al exportar:', error);
      setExportError('Error al exportar el modelo');
    } finally {
      setExporting(false);
    }
  };

  const handleDownloadGLB = async () => {
    if (pieces.length === 0) {
      alert('Agrega al menos una pieza para descargar');
      return;
    }

    try {
      setExporting(true);
      await downloadGLB(pieces, 'mi-mueble.glb');
    } catch (error) {
      console.error('Error al descargar:', error);
      alert('Error al descargar el modelo');
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      {/* Header */}
      <header className="h-14 bg-white border-b border-gray-200 flex items-center px-4 shrink-0 z-30">
        <h1 className="text-lg font-semibold text-gray-800">
          Muebles AR
        </h1>

        <div className="flex-1" />

        {/* Contador de piezas */}
        <span className="text-sm text-gray-500 mr-2 md:mr-4">
          {pieces.length} {pieces.length === 1 ? 'pieza' : 'piezas'}
        </span>

        {/* Botón descargar - solo en desktop */}
        {!isMobile && (
          <button
            onClick={handleDownloadGLB}
            disabled={pieces.length === 0 || isExporting}
            className="btn btn-secondary text-sm mr-2 disabled:opacity-50"
          >
            Descargar GLB
          </button>
        )}

        {/* Botón AR */}
        <button
          onClick={handleViewInAR}
          disabled={pieces.length === 0 || isExporting}
          className="btn btn-primary text-sm flex items-center gap-2 disabled:opacity-50"
        >
          {isExporting ? (
            <>
              <LoadingSpinner />
              <span className="hidden sm:inline">Exportando...</span>
            </>
          ) : (
            <>
              <ARIconSmall />
              <span className="hidden sm:inline">Ver en AR</span>
              <span className="sm:hidden">AR</span>
            </>
          )}
        </button>
      </header>

      {/* Main content */}
      <main className="flex-1 relative overflow-hidden">
        {/* Canvas 3D - siempre visible */}
        <Canvas3D />

        {/* Desktop: Toolbar y PropertiesPanel */}
        {!isMobile && (
          <>
            <Toolbar />
            <PropertiesPanel />
          </>
        )}

        {/* Mobile: Componentes móviles */}
        {isMobile && (
          <>
            <MobileToolbar />
            {selectedPieceId && <MobilePropertiesDrawer />}
          </>
        )}

        {/* Instrucciones - solo desktop */}
        {!isMobile && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/70 text-white px-4 py-2 rounded-lg text-sm">
            Click en una pieza para seleccionarla | Arrastra para mover | Scroll para zoom
          </div>
        )}
      </main>
    </>
  );
}

function ARPreviewView() {
  const modelUrl = useAppStore((s) => s.modelUrl);
  const setView = useAppStore((s) => s.setView);

  const handleBack = () => {
    setView('editor');
  };

  if (!modelUrl) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">No hay modelo para mostrar</p>
          <button onClick={handleBack} className="btn btn-primary">
            Volver al editor
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Header */}
      <header className="h-14 bg-white border-b border-gray-200 flex items-center px-4 shrink-0">
        <button
          onClick={handleBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
        >
          <BackIcon />
          <span className="hidden sm:inline">Volver al editor</span>
        </button>

        <div className="flex-1" />

        <h1 className="text-lg font-semibold text-gray-800">
          Vista AR
        </h1>

        <div className="flex-1" />
        <div className="w-10" />
      </header>

      {/* AR Viewer - pantalla completa en móvil */}
      <main className="flex-1 flex flex-col bg-gray-100 overflow-hidden">
        <div className="flex-1 relative">
          <ARViewer
            modelUrl={modelUrl}
            title="Mi Mueble"
          />
        </div>

        {/* Instrucciones compactas */}
        <div className="bg-white p-4 border-t">
          <p className="text-sm text-gray-600 text-center">
            Toca <strong>"Ver en tu espacio"</strong> y apunta la cámara al piso
          </p>
        </div>
      </main>
    </>
  );
}

function App() {
  const currentView = useAppStore((s) => s.currentView);

  return (
    <div className="h-screen w-screen flex flex-col bg-gray-100 overflow-hidden">
      {currentView === 'editor' && <EditorView />}
      {currentView === 'ar-preview' && <ARPreviewView />}
    </div>
  );
}

// Iconos
function ARIconSmall() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M3 4v6h2V6h4V4H3zm18 0h-6v2h4v4h2V4zM5 18H3v6h6v-2H5v-4zm14 0v4h-4v2h6v-6h-2z" />
      <path d="M12 8l-4 6h3v4h2v-4h3l-4-6z" />
    </svg>
  );
}

function BackIcon() {
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
    </svg>
  );
}

function LoadingSpinner() {
  return (
    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

export default App;
