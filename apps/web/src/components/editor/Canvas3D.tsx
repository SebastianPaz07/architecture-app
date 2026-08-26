import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, Environment, TransformControls } from '@react-three/drei';
import { useEditorStore } from '@/stores/editorStore';
import { PIECE_COMPONENTS } from '@/three/pieces';
import { useRef, useEffect } from 'react';
import * as THREE from 'three';

function Scene() {
  const pieces = useEditorStore((s) => s.pieces);
  const selectedPieceId = useEditorStore((s) => s.selectedPieceId);
  const transformMode = useEditorStore((s) => s.transformMode);
  const showGrid = useEditorStore((s) => s.showGrid);
  const selectPiece = useEditorStore((s) => s.selectPiece);
  const updatePiecePosition = useEditorStore((s) => s.updatePiecePosition);
  const updatePieceRotation = useEditorStore((s) => s.updatePieceRotation);

  const transformRef = useRef<any>(null);
  const selectedMeshRef = useRef<THREE.Mesh | null>(null);

  // Encontrar la pieza seleccionada
  const selectedPiece = pieces.find(p => p.id === selectedPieceId);

  // Manejar cambios de transformación
  useEffect(() => {
    if (!transformRef.current) return;

    const controls = transformRef.current;

    const handleChange = () => {
      if (!selectedMeshRef.current || !selectedPieceId) return;

      const position = selectedMeshRef.current.position;
      const rotation = selectedMeshRef.current.rotation;

      updatePiecePosition(selectedPieceId, [position.x, position.y, position.z]);
      updatePieceRotation(selectedPieceId, [rotation.x, rotation.y, rotation.z]);
    };

    controls.addEventListener('change', handleChange);
    return () => controls.removeEventListener('change', handleChange);
  }, [selectedPieceId, updatePiecePosition, updatePieceRotation]);

  return (
    <>
      {/* Iluminación */}
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[100, 200, 100]}
        intensity={1}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={500}
        shadow-camera-left={-200}
        shadow-camera-right={200}
        shadow-camera-top={200}
        shadow-camera-bottom={-200}
      />

      {/* Ambiente */}
      <Environment preset="apartment" />

      {/* Grid de referencia */}
      {showGrid && (
        <Grid
          args={[300, 300]}
          cellSize={10}
          cellThickness={0.5}
          cellColor="#888888"
          sectionSize={50}
          sectionThickness={1}
          sectionColor="#444444"
          fadeDistance={400}
          position={[0, 0, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      )}

      {/* Piso */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} receiveShadow>
        <planeGeometry args={[500, 500]} />
        <shadowMaterial opacity={0.3} />
      </mesh>

      {/* Renderizar piezas */}
      {pieces.map((piece) => {
        const PieceComponent = PIECE_COMPONENTS[piece.type];
        const isSelected = piece.id === selectedPieceId;

        return (
          <group key={piece.id}>
            <PieceComponent
              piece={piece}
              isSelected={isSelected}
              onClick={() => selectPiece(piece.id)}
            />
          </group>
        );
      })}

      {/* Transform Controls para pieza seleccionada */}
      {selectedPiece && (
        <TransformControls
          ref={transformRef}
          mode={transformMode}
          position={selectedPiece.position}
          rotation={selectedPiece.rotation}
          size={0.7}
          onMouseUp={() => {
            // Guardar posición final en historial aquí si es necesario
          }}
        />
      )}

      {/* Controles de órbita */}
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.05}
        minDistance={50}
        maxDistance={500}
        maxPolarAngle={Math.PI / 2 - 0.05}
      />
    </>
  );
}

export function Canvas3D() {
  const selectPiece = useEditorStore((s) => s.selectPiece);

  return (
    <div className="canvas-container w-full h-full">
      <Canvas
        shadows
        camera={{ position: [150, 120, 150], fov: 50 }}
        onPointerMissed={() => selectPiece(null)}
      >
        <Scene />
      </Canvas>
    </div>
  );
}
