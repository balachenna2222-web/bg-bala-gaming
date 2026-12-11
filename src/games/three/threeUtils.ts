import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function createStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene
): THREE.Texture {
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmremGenerator.dispose();
  return envTex;
}

export function createProceduralTunnelTexture(
  renderer: THREE.WebGLRenderer
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#090D18';
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 256; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(168, 85, 247, 0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, 248, 248);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 12);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return texture;
}

/**
 * Builds a composite 9-part procedural 3D Starfighter group
 * with varied PBR metalness & roughness across silhouette scales.
 */
export function buildStarfighterGroup(): {
  group: THREE.Group;
  thrusterLeft: THREE.Mesh;
  thrusterRight: THREE.Mesh;
  dispose: () => void;
} {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Materials with distinct PBR contrast (roughness delta >= 0.25)
  const silverHullMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xdbe4f0,
      metalness: 0.88,
      roughness: 0.22,
    })
  );
  const darkCarbonMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x161f33,
      metalness: 0.25,
      roughness: 0.68,
    })
  );
  const canopyMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      metalness: 0.15,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    })
  );
  const goldTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      metalness: 0.92,
      roughness: 0.18,
    })
  );
  const thrusterGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 2.2,
      roughness: 0.2,
      metalness: 0.1,
    })
  );

  // 1. Primary Fuselage (Beveled ExtrudeGeometry)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(0, 1.55);
  hullShape.lineTo(0.42, 0.2);
  hullShape.lineTo(0.36, -1.2);
  hullShape.lineTo(-0.36, -1.2);
  hullShape.lineTo(-0.42, 0.2);
  hullShape.closePath();

  const hullGeo = trackGeo(
    new THREE.ExtrudeGeometry(hullShape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 2,
    })
  );
  hullGeo.rotateX(Math.PI / 2);
  hullGeo.center();
  const fuselage = new THREE.Mesh(hullGeo, silverHullMat);
  fuselage.castShadow = true;
  group.add(fuselage);

  // 2 & 3. Swept Left & Right Delta Wings
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0.45);
  wingShape.lineTo(1.38, -0.55);
  wingShape.lineTo(1.22, -0.95);
  wingShape.lineTo(0, -0.75);
  wingShape.closePath();

  const wingGeo = trackGeo(
    new THREE.ExtrudeGeometry(wingShape, {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 1,
    })
  );
  wingGeo.rotateX(Math.PI / 2);

  const rightWing = new THREE.Mesh(wingGeo, darkCarbonMat);
  rightWing.position.set(0.26, -0.02, -0.05);
  rightWing.castShadow = true;
  group.add(rightWing);

  const leftWing = new THREE.Mesh(wingGeo, darkCarbonMat);
  leftWing.scale.x = -1;
  leftWing.position.set(-0.26, -0.02, -0.05);
  leftWing.castShadow = true;
  group.add(leftWing);

  // 4. Cockpit Canopy
  const canopyGeo = trackGeo(new THREE.CapsuleGeometry(0.2, 0.65, 6, 12));
  canopyGeo.rotateX(Math.PI / 2);
  const canopy = new THREE.Mesh(canopyGeo, canopyMat);
  canopy.position.set(0, 0.22, 0.12);
  canopy.scale.set(1, 0.72, 1);
  group.add(canopy);

  // 5 & 6. Twin Rear Engine Nacelles
  const nacelleGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.17, 0.75, 14));
  nacelleGeo.rotateX(Math.PI / 2);
  const nacelleL = new THREE.Mesh(nacelleGeo, darkCarbonMat);
  nacelleL.position.set(-0.34, 0.03, 0.92);
  group.add(nacelleL);

  const nacelleR = new THREE.Mesh(nacelleGeo, darkCarbonMat);
  nacelleR.position.set(0.34, 0.03, 0.92);
  group.add(nacelleR);

  // 7 & 8. Glowing Ion Thruster Cores
  const glowGeo = trackGeo(new THREE.CylinderGeometry(0.1, 0.05, 0.22, 12));
  glowGeo.rotateX(Math.PI / 2);
  const thrusterLeft = new THREE.Mesh(glowGeo, thrusterGlowMat);
  thrusterLeft.position.set(-0.34, 0.03, 1.32);
  group.add(thrusterLeft);

  const thrusterRight = new THREE.Mesh(glowGeo, thrusterGlowMat);
  thrusterRight.position.set(0.34, 0.03, 1.32);
  group.add(thrusterRight);

  // 9. Dorsal Gold Accent Fin
  const finGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.24, 0.72));
  const dorsalFin = new THREE.Mesh(finGeo, goldTrimMat);
  dorsalFin.position.set(0, 0.24, 0.72);
  group.add(dorsalFin);

  // 10 & 11. Wingtip Gold Rails
  const railGeo = trackGeo(new THREE.BoxGeometry(0.05, 0.07, 0.56));
  const railL = new THREE.Mesh(railGeo, goldTrimMat);
  railL.position.set(-1.5, -0.02, 0.65);
  group.add(railL);

  const railR = new THREE.Mesh(railGeo, goldTrimMat);
  railR.position.set(1.5, -0.02, 0.65);
  group.add(railR);

  return {
    group,
    thrusterLeft,
    thrusterRight,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
