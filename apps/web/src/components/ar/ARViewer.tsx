import { useEffect, useRef, useState } from 'react';
import '@google/model-viewer';

// Declaración de tipos para model-viewer
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          src?: string;
          'ios-src'?: string;
          alt?: string;
          ar?: boolean;
          'ar-modes'?: string;
          'ar-scale'?: string;
          'camera-controls'?: boolean;
          'touch-action'?: string;
          'shadow-intensity'?: string;
          'shadow-softness'?: string;
          'auto-rotate'?: boolean;
          'rotation-per-second'?: string;
          exposure?: string;
          poster?: string;
          loading?: 'auto' | 'lazy' | 'eager';
          reveal?: 'auto' | 'manual' | 'interaction';
          'environment-image'?: string;
          'skybox-image'?: string;
          'camera-orbit'?: string;
          'min-camera-orbit'?: string;
          'max-camera-orbit'?: string;
          'field-of-view'?: string;
        },
        HTMLElement
      >;
    }
  }
}

interface ARViewerProps {
  modelUrl: string;
  title?: string;
  poster?: string;
  onARStatusChange?: (status: 'not-presenting' | 'session-started' | 'object-placed') => void;
}

export function ARViewer({
  modelUrl,
  title = 'Mueble 3D',
  poster,
  onARStatusChange,
}: ARViewerProps) {
  const modelViewerRef = useRef<HTMLElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [arSupported, setArSupported] = useState<boolean | null>(null);

  useEffect(() => {
    const modelViewer = modelViewerRef.current;
    if (!modelViewer) return;

    const handleLoad = () => {
      setIsLoading(false);
      setError(null);
    };

    const handleError = () => {
      setError('Error al cargar el modelo 3D');
      setIsLoading(false);
    };

    const handleARStatus = (event: Event) => {
      const status = (event as CustomEvent).detail.status;
      onARStatusChange?.(status);
    };

    // Detectar soporte AR
    const checkARSupport = async () => {
      // @ts-ignore - model-viewer expone canActivateAR
      if (modelViewer.canActivateAR !== undefined) {
        // @ts-ignore
        setArSupported(modelViewer.canActivateAR);
      } else {
        // Fallback: detectar por user agent
        const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
        const isAndroid = /Android/.test(navigator.userAgent);
        setArSupported(isIOS || isAndroid);
      }
    };

    modelViewer.addEventListener('load', handleLoad);
    modelViewer.addEventListener('error', handleError);
    modelViewer.addEventListener('ar-status', handleARStatus);

    // Verificar soporte AR cuando el modelo cargue
    modelViewer.addEventListener('load', checkARSupport);

    return () => {
      modelViewer.removeEventListener('load', handleLoad);
      modelViewer.removeEventListener('error', handleError);
      modelViewer.removeEventListener('ar-status', handleARStatus);
      modelViewer.removeEventListener('load', checkARSupport);
    };
  }, [onARStatusChange]);

  return (
    <div className="relative w-full h-full min-h-[400px] bg-gradient-to-b from-gray-100 to-gray-200 rounded-lg overflow-hidden">
      {/* Loading indicator */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center z-10 bg-white/80">
          <div className="flex flex-col items-center gap-3">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent" />
            <span className="text-gray-600">Cargando modelo 3D...</span>
          </div>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center z-10 bg-red-50">
          <div className="text-center p-4">
            <div className="text-red-600 text-lg mb-2">{error}</div>
            <p className="text-gray-600 text-sm">
              Intenta exportar el modelo nuevamente
            </p>
          </div>
        </div>
      )}

      {/* Model Viewer */}
      <model-viewer
        ref={modelViewerRef}
        src={modelUrl}
        alt={title}
        ar
        ar-modes="webxr scene-viewer quick-look"
        ar-scale="fixed"
        camera-controls
        touch-action="pan-y"
        shadow-intensity="1"
        shadow-softness="0.5"
        auto-rotate
        rotation-per-second="30deg"
        exposure="1"
        camera-orbit="45deg 55deg 150%"
        min-camera-orbit="auto auto 50%"
        max-camera-orbit="auto auto 300%"
        field-of-view="30deg"
        poster={poster}
        loading="eager"
        style={{ width: '100%', height: '100%', minHeight: '400px' }}
      >
        {/* Botón AR personalizado */}
        <button
          slot="ar-button"
          className="absolute bottom-6 left-1/2 transform -translate-x-1/2
                     bg-blue-600 text-white px-8 py-4 rounded-full
                     font-semibold shadow-xl hover:bg-blue-700
                     active:scale-95 transition-all
                     flex items-center gap-3 text-lg"
        >
          <ARIcon />
          Ver en tu espacio
        </button>

        {/* Indicador de AR */}
        {arSupported !== null && (
          <div className="absolute top-4 right-4 flex items-center gap-2 bg-white/90 px-3 py-1.5 rounded-full text-sm shadow">
            {arSupported ? (
              <>
                <span className="w-2 h-2 bg-green-500 rounded-full" />
                <span className="text-gray-700">AR disponible</span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 bg-yellow-500 rounded-full" />
                <span className="text-gray-700">Solo vista 3D</span>
              </>
            )}
          </div>
        )}

        {/* Instrucciones */}
        <div className="absolute bottom-24 left-1/2 transform -translate-x-1/2
                        bg-black/60 text-white px-4 py-2 rounded-lg text-sm text-center">
          Arrastra para rotar | Pellizca para zoom
        </div>
      </model-viewer>
    </div>
  );
}

function ARIcon() {
  return (
    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
      <path d="M3 4v6h2V6h4V4H3zm18 0h-6v2h4v4h2V4zM5 18H3v6h6v-2H5v-4zm14 0v4h-4v2h6v-6h-2z" />
      <path d="M12 8l-4 6h3v4h2v-4h3l-4-6z" />
    </svg>
  );
}
