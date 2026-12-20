import * as THREE from 'three';

export interface CoreRig {
  group: THREE.Group;
  knot: THREE.Mesh<THREE.TorusKnotGeometry, THREE.MeshPhysicalMaterial>;
  glassShell: THREE.Mesh<THREE.IcosahedronGeometry, THREE.MeshPhysicalMaterial>;
  innerOrb: THREE.Mesh<THREE.OctahedronGeometry, THREE.MeshStandardMaterial>;
  ringPrimary: THREE.Mesh<THREE.TorusGeometry, THREE.MeshPhysicalMaterial>;
  ringSecondary: THREE.Mesh<THREE.TorusGeometry, THREE.MeshPhysicalMaterial>;
  ringArc: THREE.Mesh<THREE.TorusGeometry, THREE.MeshStandardMaterial>;
  anchors: THREE.InstancedMesh<THREE.CylinderGeometry, THREE.MeshStandardMaterial>;
  shards: THREE.InstancedMesh<THREE.OctahedronGeometry, THREE.MeshPhysicalMaterial>;
  shardData: Array<{
    angle: number;
    radius: number;
    height: number;
    speed: number;
    scale: number;
    phase: number;
  }>;
  dispose: () => void;
}

export interface WaveRig {
  group: THREE.Group;
  gridMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>;
  nodes: THREE.InstancedMesh<THREE.OctahedronGeometry, THREE.MeshStandardMaterial>;
  cols: number;
  rows: number;
  spacing: number;
  dispose: () => void;
}

export interface ShardsRig {
  group: THREE.Group;
  shards: THREE.InstancedMesh<THREE.OctahedronGeometry, THREE.MeshPhysicalMaterial>;
  rings: Array<THREE.Mesh<THREE.TorusGeometry, THREE.MeshStandardMaterial>>;
  shardData: Array<{
    angle: number;
    radius: number;
    y: number;
    speed: number;
    scale: number;
    tilt: number;
  }>;
  dispose: () => void;
}

export function createBrushedBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y++) {
      const shade = 112 + Math.floor((Math.sin(y * 0.7) * 0.5 + 0.5) * 28);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, 256, 1);
    }
    for (let i = 0; i < 650; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const w = 16 + Math.random() * 48;
      const v = 90 + Math.floor(Math.random() * 75);
      ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
      ctx.fillRect(x, y, w, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

export function createDustTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.45, 'rgba(200,220,255,0.65)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function attachLiquidDisplacement(material: THREE.MeshPhysicalMaterial): {
  time: { value: number };
  distortion: { value: number };
} {
  const shaderState = {
    time: { value: 0 },
    distortion: { value: 0.085 },
  };
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = shaderState.time;
    shader.uniforms.uDistortion = shaderState.distortion;
    shader.vertexShader =
      `uniform float uTime;\nuniform float uDistortion;\n` + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      float wave = sin(position.x * 2.7 + uTime * 1.15)
                 * cos(position.y * 2.4 - uTime * 0.9)
                 + sin(position.z * 3.1 + uTime * 0.75) * 0.5;
      transformed += normal * wave * uDistortion;
      `,
    );
  };
  return shaderState;
}

export function buildCoreRig(
  isSoftwareGl: boolean,
  brushedBump: THREE.CanvasTexture,
): CoreRig {
  const group = new THREE.Group();

  // 1. Primary sculptural morphing liquid-chrome torus knot
  const knotGeo = new THREE.TorusKnotGeometry(1.12, 0.34, 144, 28, 2, 3);
  const knotMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#272b58'),
    metalness: 0.92,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    iridescence: 1.0,
    iridescenceIOR: 1.65,
    bumpMap: brushedBump,
    bumpScale: 0.008,
    emissive: new THREE.Color('#18193d'),
    emissiveIntensity: 0.45,
  });
  const knotShader = attachLiquidDisplacement(knotMat);
  const knot = new THREE.Mesh(knotGeo, knotMat);
  knot.userData.shaderState = knotShader;
  knot.castShadow = !isSoftwareGl;
  group.add(knot);

  // 2. Inner luminous faceted crystal core
  const innerOrbGeo = new THREE.OctahedronGeometry(0.42, 1);
  const innerOrbMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#4f46e5'),
    emissive: new THREE.Color('#6366f1'),
    emissiveIntensity: 1.85,
    roughness: 0.2,
    metalness: 0.65,
    wireframe: false,
    transparent: true,
    opacity: 0.88,
  });
  const innerOrb = new THREE.Mesh(innerOrbGeo, innerOrbMat);
  group.add(innerOrb);

  // 3. Outer faceted optical glass shell
  const shellGeo = new THREE.IcosahedronGeometry(2.02, 1);
  const shellMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#c7d2fe'),
    metalness: 0.1,
    roughness: 0.08,
    wireframe: true,
    transparent: true,
    opacity: isSoftwareGl ? 0.22 : 0.28,
    depthWrite: false,
  });
  const glassShell = new THREE.Mesh(shellGeo, shellMat);
  glassShell.renderOrder = 2;
  group.add(glassShell);

  // 4. Primary equatorial gimbal ring (brushed titanium)
  const ringPrimaryGeo = new THREE.TorusGeometry(2.48, 0.036, 16, 112);
  const ringPrimaryMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#818cf8'),
    metalness: 0.94,
    roughness: 0.24,
    clearcoat: 0.85,
    emissive: new THREE.Color('#312e81'),
    emissiveIntensity: 0.5,
  });
  const ringPrimary = new THREE.Mesh(ringPrimaryGeo, ringPrimaryMat);
  ringPrimary.rotation.x = Math.PI * 0.42;
  group.add(ringPrimary);

  // 5. Secondary tilted outer orbital ring (matte cobalt steel)
  const ringSecondaryGeo = new THREE.TorusGeometry(2.96, 0.022, 14, 112);
  const ringSecondaryMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#94a3b8'),
    metalness: 0.88,
    roughness: 0.42,
    emissive: new THREE.Color('#0c4a6e'),
    emissiveIntensity: 0.35,
  });
  const ringSecondary = new THREE.Mesh(ringSecondaryGeo, ringSecondaryMat);
  ringSecondary.rotation.x = -Math.PI * 0.28;
  ringSecondary.rotation.y = Math.PI * 0.18;
  group.add(ringSecondary);

  // 6. Tertiary partial precision arc
  const ringArcGeo = new THREE.TorusGeometry(2.18, 0.018, 12, 84, Math.PI * 1.4);
  const ringArcMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#38bdf8'),
    metalness: 0.82,
    roughness: 0.28,
    emissive: new THREE.Color('#38bdf8'),
    emissiveIntensity: 0.85,
  });
  const ringArc = new THREE.Mesh(ringArcGeo, ringArcMat);
  ringArc.rotation.y = Math.PI * 0.3;
  ringArc.rotation.z = Math.PI * 0.16;
  group.add(ringArc);

  // 7. Instanced machined anchor nodes along the primary ring
  const anchorCount = 12;
  const anchorGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.16, 12);
  const anchorMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#e2e8f0'),
    metalness: 0.95,
    roughness: 0.22,
  });
  const anchors = new THREE.InstancedMesh(anchorGeo, anchorMat, anchorCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < anchorCount; i++) {
    const a = (i / anchorCount) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 2.48, Math.sin(a) * 2.48, 0);
    dummy.rotation.set(0, 0, a + Math.PI * 0.5);
    dummy.scale.setScalar(i % 3 === 0 ? 1.35 : 0.85);
    dummy.updateMatrix();
    anchors.setMatrixAt(i, dummy.matrix);
  }
  anchors.instanceMatrix.needsUpdate = true;
  anchors.computeBoundingSphere();
  ringPrimary.add(anchors);

  // 8. Instanced orbiting geometric glass shards
  const shardCount = 26;
  const shardGeo = new THREE.OctahedronGeometry(0.18, 0);
  const shardMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#cbd5e1'),
    metalness: 0.3,
    roughness: 0.12,
    clearcoat: 1.0,
    transparent: true,
    opacity: isSoftwareGl ? 0.55 : 0.72,
    iridescence: 0.9,
  });
  const shards = new THREE.InstancedMesh(shardGeo, shardMat, shardCount);
  const shardData: CoreRig['shardData'] = [];
  const tint = new THREE.Color();
  for (let i = 0; i < shardCount; i++) {
    const data = {
      angle: (i / shardCount) * Math.PI * 2,
      radius: 2.35 + (i % 5) * 0.34,
      height: Math.sin(i * 1.9) * 1.55,
      speed: 0.16 + (i % 4) * 0.06,
      scale: 0.65 + (i % 5) * 0.2,
      phase: i * 0.83,
    };
    shardData.push(data);
    tint.setHSL(0.62 + (i % 4) * 0.05, 0.55, 0.76);
    shards.setColorAt(i, tint);
    dummy.position.set(
      Math.cos(data.angle) * data.radius,
      data.height,
      Math.sin(data.angle) * data.radius,
    );
    dummy.scale.set(data.scale, data.scale * 1.55, data.scale * 0.6);
    dummy.updateMatrix();
    shards.setMatrixAt(i, dummy.matrix);
  }
  shards.instanceMatrix.needsUpdate = true;
  if (shards.instanceColor) shards.instanceColor.needsUpdate = true;
  shards.frustumCulled = false;
  group.add(shards);

  return {
    group,
    knot,
    glassShell,
    innerOrb,
    ringPrimary,
    ringSecondary,
    ringArc,
    anchors,
    shards,
    shardData,
    dispose: () => {
      knotGeo.dispose();
      knotMat.dispose();
      innerOrbGeo.dispose();
      innerOrbMat.dispose();
      shellGeo.dispose();
      shellMat.dispose();
      ringPrimaryGeo.dispose();
      ringPrimaryMat.dispose();
      ringSecondaryGeo.dispose();
      ringSecondaryMat.dispose();
      ringArcGeo.dispose();
      ringArcMat.dispose();
      anchorGeo.dispose();
      anchorMat.dispose();
      shardGeo.dispose();
      shardMat.dispose();
    },
  };
}

export function buildWaveRig(): WaveRig {
  const group = new THREE.Group();
  const cols = 22;
  const rows = 14;
  const spacing = 0.44;

  const planeGeo = new THREE.PlaneGeometry(
    (cols - 1) * spacing,
    (rows - 1) * spacing,
    cols - 1,
    rows - 1,
  );
  const planeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#6366f1'),
    emissive: new THREE.Color('#1e1b4b'),
    emissiveIntensity: 0.75,
    wireframe: true,
    roughness: 0.35,
    metalness: 0.7,
    transparent: true,
    opacity: 0.68,
  });
  const gridMesh = new THREE.Mesh(planeGeo, planeMat);
  gridMesh.rotation.x = -Math.PI * 0.36;
  group.add(gridMesh);

  const nodeCount = cols * rows;
  const nodeGeo = new THREE.OctahedronGeometry(0.045, 0);
  const nodeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#38bdf8'),
    emissive: new THREE.Color('#6366f1'),
    emissiveIntensity: 0.9,
    metalness: 0.85,
    roughness: 0.25,
  });
  const nodes = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
  nodes.frustumCulled = false;
  gridMesh.add(nodes);

  return {
    group,
    gridMesh,
    nodes,
    cols,
    rows,
    spacing,
    dispose: () => {
      planeGeo.dispose();
      planeMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
    },
  };
}

export function buildShardsRig(isSoftwareGl: boolean): ShardsRig {
  const group = new THREE.Group();

  const shardCount = 46;
  const shardGeo = new THREE.OctahedronGeometry(0.32, 0);
  const shardMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#e2e8f0'),
    metalness: 0.55,
    roughness: 0.14,
    clearcoat: 1.0,
    iridescence: 1.0,
    transparent: true,
    opacity: isSoftwareGl ? 0.68 : 0.86,
  });
  const shards = new THREE.InstancedMesh(shardGeo, shardMat, shardCount);
  const shardData: ShardsRig['shardData'] = [];
  const tint = new THREE.Color();
  const dummy = new THREE.Object3D();

  for (let i = 0; i < shardCount; i++) {
    const data = {
      angle: (i / shardCount) * Math.PI * 2,
      radius: 1.15 + (i % 6) * 0.42,
      y: ((i % 7) - 3) * 0.46,
      speed: 0.12 + (i % 5) * 0.045,
      scale: 0.55 + (i % 4) * 0.28,
      tilt: (i * 0.61) % Math.PI,
    };
    shardData.push(data);
    tint.setHSL(0.58 + (i % 6) * 0.035, 0.55, 0.72);
    shards.setColorAt(i, tint);
    dummy.position.set(
      Math.cos(data.angle) * data.radius,
      data.y,
      Math.sin(data.angle) * data.radius,
    );
    dummy.rotation.set(data.tilt, data.angle, data.tilt * 0.5);
    dummy.scale.set(data.scale * 0.7, data.scale * 1.9, data.scale * 0.45);
    dummy.updateMatrix();
    shards.setMatrixAt(i, dummy.matrix);
  }
  shards.instanceMatrix.needsUpdate = true;
  if (shards.instanceColor) shards.instanceColor.needsUpdate = true;
  shards.frustumCulled = false;
  group.add(shards);

  const rings: ShardsRig['rings'] = [];
  const ringConfigs = [
    { radius: 1.55, tube: 0.025, color: '#6366f1', rotX: 0.5, rotY: 0.3 },
    { radius: 2.25, tube: 0.022, color: '#38bdf8', rotX: -0.65, rotY: 0.8 },
    { radius: 2.85, tube: 0.018, color: '#ec4899', rotX: 1.1, rotY: -0.4 },
    { radius: 3.35, tube: 0.014, color: '#cbd5e1', rotX: -0.25, rotY: -0.7 },
  ];
  for (const cfg of ringConfigs) {
    const geo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 14, 112);
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(cfg.color),
      emissive: new THREE.Color(cfg.color),
      emissiveIntensity: 0.9,
      metalness: 0.82,
      roughness: 0.25,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.set(cfg.rotX, cfg.rotY, 0);
    group.add(mesh);
    rings.push(mesh);
  }

  return {
    group,
    shards,
    rings,
    shardData,
    dispose: () => {
      shardGeo.dispose();
      shardMat.dispose();
      for (const ring of rings) {
        ring.geometry.dispose();
        ring.material.dispose();
      }
    },
  };
}
