import { useState } from 'react';
import { useEditorStore } from '@/stores/editorStore';
import { WOOD_NAMES, WOOD_COLORS, WoodType, PIECE_NAMES } from '@/types/furniture';
import clsx from 'clsx';

export function MobilePropertiesDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const selectedPieceId = useEditorStore((s) => s.selectedPieceId);
  const pieces = useEditorStore((s) => s.pieces);
  const updatePieceDimensions = useEditorStore((s) => s.updatePieceDimensions);
  const updatePieceMaterial = useEditorStore((s) => s.updatePieceMaterial);

  const selectedPiece = pieces.find(p => p.id === selectedPieceId);

  if (!selectedPiece) return null;

  const woodTypes: WoodType[] = ['oak', 'pine', 'walnut', 'mdf', 'melamine'];

  return (
    <>
      {/* Botón para abrir propiedades */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-20 right-4 z-50 w-14 h-14 rounded-full bg-green-600 shadow-lg
                   flex items-center justify-center text-white"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
        </svg>
      </button>

      {/* Drawer */}
      <div
        className={clsx(
          'fixed inset-x-0 bottom-0 z-50 bg-white rounded-t-2xl shadow-2xl',
          'transform transition-transform duration-300 ease-out',
          'max-h-[70vh] overflow-y-auto',
          isOpen ? 'translate-y-0' : 'translate-y-full'
        )}
      >
        {/* Handle */}
        <div
          className="sticky top-0 bg-white pt-3 pb-2 cursor-pointer"
          onClick={() => setIsOpen(false)}
        >
          <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto" />
        </div>

        <div className="px-4 pb-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">
              {selectedPiece.name}
            </h3>
            <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">
              {PIECE_NAMES[selectedPiece.type]}
            </span>
          </div>

          {/* Dimensiones */}
          <div className="mb-6">
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Dimensiones (cm)
            </label>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs text-gray-500">Ancho</label>
                <input
                  type="number"
                  value={selectedPiece.dimensions.width}
                  onChange={(e) => updatePieceDimensions(selectedPieceId!, {
                    width: Math.max(1, parseFloat(e.target.value) || 1)
                  })}
                  className="w-full px-3 py-2 border rounded-lg text-center text-lg"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500">Alto</label>
                <input
                  type="number"
                  value={selectedPiece.dimensions.height}
                  onChange={(e) => updatePieceDimensions(selectedPieceId!, {
                    height: Math.max(1, parseFloat(e.target.value) || 1)
                  })}
                  className="w-full px-3 py-2 border rounded-lg text-center text-lg"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500">Prof.</label>
                <input
                  type="number"
                  value={selectedPiece.dimensions.depth}
                  onChange={(e) => updatePieceDimensions(selectedPieceId!, {
                    depth: Math.max(1, parseFloat(e.target.value) || 1)
                  })}
                  className="w-full px-3 py-2 border rounded-lg text-center text-lg"
                />
              </div>
            </div>
          </div>

          {/* Material */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Material
            </label>
            <div className="grid grid-cols-5 gap-2">
              {woodTypes.map((wood) => (
                <button
                  key={wood}
                  onClick={() => updatePieceMaterial(selectedPieceId!, {
                    woodType: wood,
                    color: WOOD_COLORS[wood],
                  })}
                  className={clsx(
                    'aspect-square rounded-lg border-2 transition-all',
                    selectedPiece.material.woodType === wood
                      ? 'border-blue-500 ring-2 ring-blue-200 scale-110'
                      : 'border-gray-300'
                  )}
                  style={{ backgroundColor: WOOD_COLORS[wood] }}
                />
              ))}
            </div>
            <p className="text-sm text-gray-600 mt-2 text-center">
              {selectedPiece.material.woodType
                ? WOOD_NAMES[selectedPiece.material.woodType as WoodType]
                : 'Selecciona un material'}
            </p>
          </div>
        </div>
      </div>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
