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
          'ar-placement'?: string;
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
          'camera-orbit'?: string;
          'min-camera-orbit'?: string;
          'max-camera-orbit'?: string;
          'field-of-view'?: string;
          'auto-rotate-delay'?: string;
          'interaction-prompt'?: string;
          scale?: string;
        },
        HTMLElement
      >;
    }
  }
}

interface ARViewerProps {
  modelUrl: string;
  title?: string;
}

export function ARViewer({ modelUrl, title = 'Mueble 3D' }: ARViewerProps) {
  const modelViewerRef = useRef<HTMLElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);

  useEffect(() => {
    // Detectar plataforma
    const ua = navigator.userAgent;
    setIsIOS(/iPad|iPhone|iPod/.test(ua));
    setIsAndroid(/Android/.test(ua));
  }, []);

  useEffect(() => {
    const modelViewer = modelViewerRef.current;
    if (!modelViewer) return;

    const handleLoad = () => {
      setIsLoading(false);
      setError(null);
    };

    const handleError = () => {
      setError('Error al cargar el modelo');
      setIsLoading(false);
    };

    modelViewer.addEventListener('load', handleLoad);
    modelViewer.addEventListener('error', handleError);

    return () => {
      modelViewer.removeEventListener('load', handleLoad);
      modelViewer.removeEventListener('error', handleError);
    };
  }, [modelUrl]);

  const handleDownloadGLB = () => {
    const link = document.createElement('a');
    link.href = modelUrl;
    link.download = 'mueble.glb';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="absolute inset-0 bg-gradient-to-b from-gray-200 to-gray-300">
      {/* Loading */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center z-10 bg-white/90">
          <div className="flex flex-col items-center gap-3">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent" />
            <span className="text-gray-600">Cargando modelo...</span>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center z-10 bg-red-50">
          <div className="text-center p-4">
            <p className="text-red-600 text-lg mb-2">{error}</p>
            <p className="text-gray-600 text-sm">Intenta volver y exportar de nuevo</p>
          </div>
        </div>
      )}

      {/* Model Viewer */}
      <model-viewer
        ref={modelViewerRef}
        src={modelUrl}
        alt={title}
        ar
        ar-modes={isIOS ? "quick-look" : "scene-viewer webxr"}
        ar-scale="fixed"
        ar-placement="floor"
        camera-controls
        touch-action="pan-y"
        shadow-intensity="1"
        shadow-softness="1"
        auto-rotate
        rotation-per-second="20deg"
        auto-rotate-delay="0"
        exposure="1.2"
        camera-orbit="45deg 60deg auto"
        min-camera-orbit="auto auto 5%"
        max-camera-orbit="auto auto 500%"
        field-of-view="30deg"
        interaction-prompt="none"
        loading="eager"
        scale="0.01 0.01 0.01"
        style={{
          width: '100%',
          height: '100%',
          position: 'absolute',
          top: 0,
          left: 0,
        }}
      >
        {/* Botón AR - Solo para Android */}
        {!isIOS && (
          <button
            slot="ar-button"
            style={{
              position: 'absolute',
              bottom: '24px',
              left: '50%',
              transform: 'translateX(-50%)',
              backgroundColor: '#2563eb',
              color: 'white',
              padding: '16px 32px',
              borderRadius: '9999px',
              border: 'none',
              fontSize: '18px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              boxShadow: '0 10px 25px rgba(37, 99, 235, 0.4)',
              cursor: 'pointer',
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 4v6h2V6h4V4H3zm18 0h-6v2h4v4h2V4zM5 18H3v6h6v-2H5v-4zm14 0v4h-4v2h6v-6h-2z" />
              <path d="M12 8l-4 6h3v4h2v-4h3l-4-6z" />
            </svg>
            Ver en tu espacio
          </button>
        )}
      </model-viewer>

      {/* Panel para iOS */}
      {isIOS && !isLoading && (
        <div
          style={{
            position: 'absolute',
            bottom: '24px',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '16px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
            textAlign: 'center',
            maxWidth: '90%',
            width: '320px',
          }}
        >
          <p style={{ marginBottom: '12px', color: '#374151', fontSize: '14px' }}>
            <strong>iOS requiere formato USDZ</strong>
          </p>
          <p style={{ marginBottom: '16px', color: '#6b7280', fontSize: '13px' }}>
            Descarga el archivo GLB y ábrelo con una app como "Reality Converter" o "3D Scanner App"
          </p>
          <button
            onClick={handleDownloadGLB}
            style={{
              backgroundColor: '#2563eb',
              color: 'white',
              padding: '12px 24px',
              borderRadius: '9999px',
              border: 'none',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              width: '100%',
            }}
          >
            Descargar modelo GLB
          </button>
        </div>
      )}

      {/* Indicador de plataforma */}
      {!isLoading && (
        <div
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: 'rgba(255,255,255,0.95)',
            padding: '8px 16px',
            borderRadius: '9999px',
            fontSize: '14px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
          }}
        >
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: isAndroid ? '#22c55e' : '#eab308',
            }}
          />
          {isAndroid ? 'AR disponible' : isIOS ? 'Requiere USDZ' : 'Vista 3D'}
        </div>
      )}
    </div>
  );
}
