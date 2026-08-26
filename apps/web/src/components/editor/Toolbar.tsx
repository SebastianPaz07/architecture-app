import { useEditorStore, TransformMode } from '@/stores/editorStore';
import { PieceType, PIECE_NAMES } from '@/types/furniture';
import clsx from 'clsx';

// Iconos simples con SVG
const icons = {
  board: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <rect x="3" y="10" width="18" height="4" rx="1" />
    </svg>
  ),
  leg: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <rect x="10" y="3" width="4" height="18" rx="1" />
    </svg>
  ),
  shelf: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <rect x="2" y="8" width="20" height="3" rx="1" />
      <rect x="4" y="11" width="2" height="10" />
      <rect x="18" y="11" width="2" height="10" />
    </svg>
  ),
  drawer: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <rect x="3" y="6" width="18" height="12" rx="1" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <rect x="10" y="10" width="4" height="2" rx="0.5" />
    </svg>
  ),
  door: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <rect x="5" y="3" width="14" height="18" rx="1" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <circle cx="15" cy="12" r="1.5" />
    </svg>
  ),
  translate: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M12 2l3 3-3 3V5H5v7H2l3 3 3-3H5v-7h7V2zM22 12l-3-3-3 3h3v7h-7v3l3-3 3 3v-3h7v-7h-3z" />
    </svg>
  ),
  rotate: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z" />
    </svg>
  ),
  scale: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M21 15h2v2h-2v-2zm0-4h2v2h-2v-2zm2 8h-2v2c1 0 2-1 2-2zM13 3h2v2h-2V3zm8 4h2v2h-2V7zm0-4v2h2c0-1-1-2-2-2zM1 7h2v2H1V7zm16-4h2v2h-2V3zm0 16h2v2h-2v-2zM3 3C2 3 1 4 1 5h2V3zm6 0h2v2H9V3zM5 3h2v2H5V3zm-4 8v8c0 1.1.9 2 2 2h12V11H1zm2 8l2.5-3.21 1.79 2.15 2.5-3.22L13 19H3z" />
    </svg>
  ),
  undo: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M12.5 8c-2.65 0-5.05 1.04-6.83 2.73L3 8v9h9l-3.01-3.01c1.32-1.24 3.06-2 4.99-2 3.37 0 6.23 2.25 7.12 5.33l1.9-.64C21.87 12.95 17.68 8 12.5 8z" />
    </svg>
  ),
  redo: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M18.4 10.73C16.62 9.04 14.22 8 11.5 8c-5.18 0-9.37 4.95-8.5 10.33l1.9.64c-.89-3.08 1.97-5.33 5.34-5.33 1.93 0 3.67.76 4.99 2L12 19h9V8l-2.6 2.73z" />
    </svg>
  ),
  grid: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M20 2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM8 20H4v-4h4v4zm0-6H4v-4h4v4zm0-6H4V4h4v4zm6 12h-4v-4h4v4zm0-6h-4v-4h4v4zm0-6h-4V4h4v4zm6 12h-4v-4h4v4zm0-6h-4v-4h4v4zm0-6h-4V4h4v4z" />
    </svg>
  ),
  delete: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
    </svg>
  ),
  duplicate: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z" />
    </svg>
  ),
};

export function Toolbar() {
  const addPiece = useEditorStore((s) => s.addPiece);
  const removePiece = useEditorStore((s) => s.removePiece);
  const duplicatePiece = useEditorStore((s) => s.duplicatePiece);
  const selectedPieceId = useEditorStore((s) => s.selectedPieceId);
  const transformMode = useEditorStore((s) => s.transformMode);
  const setTransformMode = useEditorStore((s) => s.setTransformMode);
  const showGrid = useEditorStore((s) => s.showGrid);
  const toggleGrid = useEditorStore((s) => s.toggleGrid);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const canUndo = useEditorStore((s) => s.canUndo);
  const canRedo = useEditorStore((s) => s.canRedo);

  const pieceTypes: PieceType[] = ['board', 'leg', 'shelf', 'drawer', 'door'];
  const transformModes: { mode: TransformMode; label: string }[] = [
    { mode: 'translate', label: 'Mover' },
    { mode: 'rotate', label: 'Rotar' },
    { mode: 'scale', label: 'Escalar' },
  ];

  return (
    <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
      {/* Agregar piezas */}
      <div className="panel">
        <div className="panel-header text-sm">Agregar Pieza</div>
        <div className="p-2 flex flex-wrap gap-1 max-w-[200px]">
          {pieceTypes.map((type) => (
            <button
              key={type}
              onClick={() => addPiece(type)}
              className="btn-icon flex flex-col items-center gap-1 p-2 w-[60px]"
              title={PIECE_NAMES[type]}
            >
              {icons[type]}
              <span className="text-xs">{PIECE_NAMES[type]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Transformaciones */}
      <div className="panel">
        <div className="panel-header text-sm">Transformar</div>
        <div className="p-2 flex gap-1">
          {transformModes.map(({ mode, label }) => (
            <button
              key={mode}
              onClick={() => setTransformMode(mode)}
              className={clsx(
                'btn-icon p-2',
                transformMode === mode && 'bg-blue-100 text-blue-600'
              )}
              title={label}
            >
              {icons[mode]}
            </button>
          ))}
        </div>
      </div>

      {/* Acciones */}
      <div className="panel">
        <div className="p-2 flex gap-1">
          <button
            onClick={undo}
            disabled={!canUndo()}
            className="btn-icon p-2 disabled:opacity-30"
            title="Deshacer (Ctrl+Z)"
          >
            {icons.undo}
          </button>
          <button
            onClick={redo}
            disabled={!canRedo()}
            className="btn-icon p-2 disabled:opacity-30"
            title="Rehacer (Ctrl+Y)"
          >
            {icons.redo}
          </button>
          <div className="w-px bg-gray-300 mx-1" />
          <button
            onClick={toggleGrid}
            className={clsx('btn-icon p-2', showGrid && 'bg-blue-100 text-blue-600')}
            title="Mostrar/Ocultar Grid"
          >
            {icons.grid}
          </button>
          <div className="w-px bg-gray-300 mx-1" />
          <button
            onClick={() => selectedPieceId && duplicatePiece(selectedPieceId)}
            disabled={!selectedPieceId}
            className="btn-icon p-2 disabled:opacity-30"
            title="Duplicar"
          >
            {icons.duplicate}
          </button>
          <button
            onClick={() => selectedPieceId && removePiece(selectedPieceId)}
            disabled={!selectedPieceId}
            className="btn-icon p-2 text-red-600 disabled:opacity-30"
            title="Eliminar"
          >
            {icons.delete}
          </button>
        </div>
      </div>
    </div>
  );
}
