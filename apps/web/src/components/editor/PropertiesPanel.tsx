import { useEditorStore } from '@/stores/editorStore';
import { WOOD_NAMES, WOOD_COLORS, WoodType, PIECE_NAMES } from '@/types/furniture';

export function PropertiesPanel() {
  const selectedPieceId = useEditorStore((s) => s.selectedPieceId);
  const pieces = useEditorStore((s) => s.pieces);
  const updatePiece = useEditorStore((s) => s.updatePiece);
  const updatePieceDimensions = useEditorStore((s) => s.updatePieceDimensions);
  const updatePieceMaterial = useEditorStore((s) => s.updatePieceMaterial);

  const selectedPiece = pieces.find(p => p.id === selectedPieceId);

  if (!selectedPiece) {
    return (
      <div className="absolute top-4 right-4 z-10 w-72">
        <div className="panel">
          <div className="panel-header">Propiedades</div>
          <div className="panel-content text-gray-500 text-sm">
            Selecciona una pieza para editar sus propiedades
          </div>
        </div>
      </div>
    );
  }

  const woodTypes: WoodType[] = ['oak', 'pine', 'walnut', 'mdf', 'melamine'];

  return (
    <div className="absolute top-4 right-4 z-10 w-72 max-h-[calc(100vh-2rem)] overflow-y-auto">
      <div className="panel">
        <div className="panel-header flex items-center justify-between">
          <span>Propiedades</span>
          <span className="text-xs font-normal text-gray-500">
            {PIECE_NAMES[selectedPiece.type]}
          </span>
        </div>

        <div className="panel-content space-y-4">
          {/* Nombre */}
          <div className="input-group">
            <label className="input-label">Nombre</label>
            <input
              type="text"
              value={selectedPiece.name}
              onChange={(e) => updatePiece(selectedPiece.id, { name: e.target.value })}
              className="input-field"
            />
          </div>

          {/* Dimensiones */}
          <div>
            <label className="input-label mb-2 block">Dimensiones (cm)</label>
            <div className="grid grid-cols-3 gap-2">
              <div className="input-group">
                <label className="text-xs text-gray-500">Ancho</label>
                <input
                  type="number"
                  value={selectedPiece.dimensions.width}
                  onChange={(e) => updatePieceDimensions(selectedPiece.id, {
                    width: Math.max(1, parseFloat(e.target.value) || 1)
                  })}
                  min="1"
                  step="1"
                  className="input-field text-center"
                />
              </div>
              <div className="input-group">
                <label className="text-xs text-gray-500">Alto</label>
                <input
                  type="number"
                  value={selectedPiece.dimensions.height}
                  onChange={(e) => updatePieceDimensions(selectedPiece.id, {
                    height: Math.max(1, parseFloat(e.target.value) || 1)
                  })}
                  min="1"
                  step="1"
                  className="input-field text-center"
                />
              </div>
              <div className="input-group">
                <label className="text-xs text-gray-500">Profundidad</label>
                <input
                  type="number"
                  value={selectedPiece.dimensions.depth}
                  onChange={(e) => updatePieceDimensions(selectedPiece.id, {
                    depth: Math.max(1, parseFloat(e.target.value) || 1)
                  })}
                  min="1"
                  step="1"
                  className="input-field text-center"
                />
              </div>
            </div>
          </div>

          {/* Posición */}
          <div>
            <label className="input-label mb-2 block">Posición (cm)</label>
            <div className="grid grid-cols-3 gap-2">
              <div className="input-group">
                <label className="text-xs text-gray-500">X</label>
                <input
                  type="number"
                  value={Math.round(selectedPiece.position[0])}
                  onChange={(e) => {
                    const newPos = [...selectedPiece.position] as [number, number, number];
                    newPos[0] = parseFloat(e.target.value) || 0;
                    updatePiece(selectedPiece.id, { position: newPos });
                  }}
                  step="1"
                  className="input-field text-center"
                />
              </div>
              <div className="input-group">
                <label className="text-xs text-gray-500">Y</label>
                <input
                  type="number"
                  value={Math.round(selectedPiece.position[1])}
                  onChange={(e) => {
                    const newPos = [...selectedPiece.position] as [number, number, number];
                    newPos[1] = parseFloat(e.target.value) || 0;
                    updatePiece(selectedPiece.id, { position: newPos });
                  }}
                  step="1"
                  className="input-field text-center"
                />
              </div>
              <div className="input-group">
                <label className="text-xs text-gray-500">Z</label>
                <input
                  type="number"
                  value={Math.round(selectedPiece.position[2])}
                  onChange={(e) => {
                    const newPos = [...selectedPiece.position] as [number, number, number];
                    newPos[2] = parseFloat(e.target.value) || 0;
                    updatePiece(selectedPiece.id, { position: newPos });
                  }}
                  step="1"
                  className="input-field text-center"
                />
              </div>
            </div>
          </div>

          {/* Separador */}
          <div className="border-t border-gray-200 pt-4">
            <label className="input-label mb-2 block">Material</label>

            {/* Tipo de madera */}
            <div className="grid grid-cols-5 gap-1 mb-3">
              {woodTypes.map((wood) => (
                <button
                  key={wood}
                  onClick={() => updatePieceMaterial(selectedPiece.id, {
                    woodType: wood,
                    color: WOOD_COLORS[wood],
                  })}
                  className={`
                    w-full aspect-square rounded-md border-2 transition-all
                    ${selectedPiece.material.woodType === wood
                      ? 'border-blue-500 ring-2 ring-blue-200'
                      : 'border-gray-300 hover:border-gray-400'
                    }
                  `}
                  style={{ backgroundColor: WOOD_COLORS[wood] }}
                  title={WOOD_NAMES[wood]}
                />
              ))}
            </div>

            {/* Nombre del material seleccionado */}
            <p className="text-sm text-gray-600 mb-3">
              {selectedPiece.material.woodType
                ? WOOD_NAMES[selectedPiece.material.woodType as WoodType]
                : 'Color personalizado'}
            </p>

            {/* Propiedades del material */}
            <div className="space-y-3">
              <div className="input-group">
                <label className="input-label flex justify-between">
                  <span>Rugosidad</span>
                  <span className="text-gray-500">{selectedPiece.material.roughness.toFixed(1)}</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={selectedPiece.material.roughness}
                  onChange={(e) => updatePieceMaterial(selectedPiece.id, {
                    roughness: parseFloat(e.target.value)
                  })}
                  className="w-full"
                />
              </div>

              <div className="input-group">
                <label className="input-label flex justify-between">
                  <span>Metalizado</span>
                  <span className="text-gray-500">{selectedPiece.material.metalness.toFixed(1)}</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={selectedPiece.material.metalness}
                  onChange={(e) => updatePieceMaterial(selectedPiece.id, {
                    metalness: parseFloat(e.target.value)
                  })}
                  className="w-full"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
