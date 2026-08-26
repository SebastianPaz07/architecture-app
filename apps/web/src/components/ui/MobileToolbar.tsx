import { useState } from 'react';
import { useEditorStore, TransformMode } from '@/stores/editorStore';
import { PieceType, PIECE_NAMES } from '@/types/furniture';
import clsx from 'clsx';

export function MobileToolbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'pieces' | 'transform'>('pieces');

  const addPiece = useEditorStore((s) => s.addPiece);
  const removePiece = useEditorStore((s) => s.removePiece);
  const selectedPieceId = useEditorStore((s) => s.selectedPieceId);
  const transformMode = useEditorStore((s) => s.transformMode);
  const setTransformMode = useEditorStore((s) => s.setTransformMode);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);

  const pieceTypes: PieceType[] = ['board', 'leg', 'shelf', 'drawer', 'door'];

  const handleAddPiece = (type: PieceType) => {
    addPiece(type);
    setIsOpen(false);
  };

  return (
    <>
      {/* Botón flotante para abrir toolbar */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={clsx(
          'fixed bottom-20 left-4 z-50 w-14 h-14 rounded-full shadow-lg',
          'flex items-center justify-center text-white text-2xl',
          'transition-all duration-200',
          isOpen ? 'bg-red-500 rotate-45' : 'bg-blue-600'
        )}
      >
        +
      </button>

      {/* Panel de herramientas */}
      {isOpen && (
        <div className="fixed bottom-36 left-4 z-50 bg-white rounded-xl shadow-xl p-4 w-64">
          {/* Tabs */}
          <div className="flex gap-2 mb-3">
            <button
              onClick={() => setActiveTab('pieces')}
              className={clsx(
                'flex-1 py-2 rounded-lg text-sm font-medium',
                activeTab === 'pieces' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100'
              )}
            >
              Agregar
            </button>
            <button
              onClick={() => setActiveTab('transform')}
              className={clsx(
                'flex-1 py-2 rounded-lg text-sm font-medium',
                activeTab === 'transform' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100'
              )}
            >
              Editar
            </button>
          </div>

          {/* Contenido de Agregar Piezas */}
          {activeTab === 'pieces' && (
            <div className="grid grid-cols-3 gap-2">
              {pieceTypes.map((type) => (
                <button
                  key={type}
                  onClick={() => handleAddPiece(type)}
                  className="flex flex-col items-center gap-1 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 active:bg-gray-200"
                >
                  <span className="text-2xl">{getPieceIcon(type)}</span>
                  <span className="text-xs">{PIECE_NAMES[type]}</span>
                </button>
              ))}
            </div>
          )}

          {/* Contenido de Transformar */}
          {activeTab === 'transform' && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {(['translate', 'rotate', 'scale'] as TransformMode[]).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setTransformMode(mode)}
                    className={clsx(
                      'py-3 rounded-lg text-sm',
                      transformMode === mode
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 hover:bg-gray-200'
                    )}
                  >
                    {mode === 'translate' && 'Mover'}
                    {mode === 'rotate' && 'Rotar'}
                    {mode === 'scale' && 'Escalar'}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={undo}
                  className="flex-1 py-2 bg-gray-100 rounded-lg text-sm hover:bg-gray-200"
                >
                  Deshacer
                </button>
                <button
                  onClick={redo}
                  className="flex-1 py-2 bg-gray-100 rounded-lg text-sm hover:bg-gray-200"
                >
                  Rehacer
                </button>
              </div>

              {selectedPieceId && (
                <button
                  onClick={() => removePiece(selectedPieceId)}
                  className="w-full py-2 bg-red-100 text-red-700 rounded-lg text-sm hover:bg-red-200"
                >
                  Eliminar pieza
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Overlay para cerrar */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}

function getPieceIcon(type: PieceType): string {
  const icons: Record<PieceType, string> = {
    board: '📋',
    leg: '🪵',
    shelf: '📚',
    drawer: '🗄️',
    door: '🚪',
  };
  return icons[type];
}
