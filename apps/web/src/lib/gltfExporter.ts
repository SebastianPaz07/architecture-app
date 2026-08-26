import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { Piece, WOOD_COLORS, WoodType } from '@/types/furniture';

/**
 * Construye una escena Three.js a partir de las piezas del editor
 */
export function buildSceneFromPieces(pieces: Piece[]): THREE.Scene {
  const scene = new THREE.Scene();
  scene.background = null; // Fondo transparente para AR

  pieces.forEach((piece) => {
    const { width, height, depth } = piece.dimensions;

    // Crear geometría
    const geometry = new THREE.BoxGeometry(width, height, depth);

    // Obtener color del material
    let color = piece.material.color;
    if (piece.material.type === 'wood' && piece.material.woodType) {
      color = WOOD_COLORS[piece.material.woodType as WoodType];
    }

    // Crear material PBR
    const material = new THREE.MeshStandardMaterial({
      color: new THREE.Color(color),
      roughness: piece.material.roughness,
      metalness: piece.material.metalness,
    });

    // Crear mesh
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...piece.position);
    mesh.rotation.set(...piece.rotation);
    mesh.name = piece.name;
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    scene.add(mesh);
  });

  // Agregar luz ambiental para que el modelo se vea bien en AR
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight.position.set(100, 200, 100);
  scene.add(directionalLight);

  return scene;
}

/**
 * Exporta las piezas a formato GLB (binario GLTF)
 */
export async function exportToGLB(pieces: Piece[]): Promise<Blob> {
  const scene = buildSceneFromPieces(pieces);
  const exporter = new GLTFExporter();

  return new Promise((resolve, reject) => {
    exporter.parse(
      scene,
      (result) => {
        // result es ArrayBuffer cuando binary: true
        const blob = new Blob([result as ArrayBuffer], {
          type: 'model/gltf-binary',
        });
        resolve(blob);
      },
      (error) => {
        reject(error);
      },
      {
        binary: true, // Exportar como GLB
        maxTextureSize: 2048,
      }
    );
  });
}

/**
 * Descarga el archivo GLB
 */
export async function downloadGLB(pieces: Piece[], filename: string = 'mueble.glb'): Promise<void> {
  const blob = await exportToGLB(pieces);
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

/**
 * Crea una URL temporal del blob para usar en model-viewer
 */
export async function createModelURL(pieces: Piece[]): Promise<string> {
  const blob = await exportToGLB(pieces);
  return URL.createObjectURL(blob);
}

/**
 * Genera un thumbnail de la escena como imagen base64
 */
export async function generateThumbnail(
  pieces: Piece[],
  width: number = 400,
  height: number = 400
): Promise<string> {
  const scene = buildSceneFromPieces(pieces);

  // Crear renderer temporal
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(1);

  // Crear cámara
  const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);

  // Calcular bounding box de toda la escena
  const box = new THREE.Box3().setFromObject(scene);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z);

  // Posicionar cámara
  const distance = maxDim * 2;
  camera.position.set(
    center.x + distance * 0.7,
    center.y + distance * 0.5,
    center.z + distance * 0.7
  );
  camera.lookAt(center);

  // Renderizar
  renderer.render(scene, camera);

  // Obtener imagen
  const dataURL = renderer.domElement.toDataURL('image/png');

  // Limpiar
  renderer.dispose();

  return dataURL;
}
