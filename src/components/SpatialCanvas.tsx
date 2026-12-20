import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  ACCENT_PALETTES,
  type SceneSettings,
  computeScrollProgress,
  dampValue,
  evaluateScrollPose,
} from '../utils/choreography';
import {
  buildCoreRig,
  buildShardsRig,
  buildWaveRig,
  createBrushedBumpTexture,
  createDustTexture,
} from '../utils/sceneFactory';

interface SpatialCanvasProps {
  settings: SceneSettings;
}

const _dummy = new THREE.Object3D();
const _targetPrimary = new THREE.Color();
const _targetSecondary = new THREE.Color();
const _targetRim = new THREE.Color();
const _targetFill = new THREE.Color();
const _targetBase = new THREE.Color();

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function SpatialCanvas({ settings }: SpatialCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef<SceneSettings>(settings);
  const [fallbackActive, setFallbackActive] = useState(false);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setFallbackActive(true);
      return;
    }

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setFallbackActive(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x050508, 1);

    const canvas = renderer.domElement;
    canvas.setAttribute('data-testid', 'spatial-webgl-canvas');
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    mount.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#050508');
    scene.fog = new THREE.FogExp2(0x050508, 0.045);

    const camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      80,
    );
    camera.position.set(0, 0.2, 8.6);

    // Mandatory Studio Environment IBL on all devices
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Balanced 3-point warm/cool + accent studio rig
    const hemiLight = new THREE.HemisphereLight('#93c5fd', '#090912', 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff2e0', 2.0);
    keyLight.position.set(6, 7, 7);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#6366f1', 2.8);
    rimLight.position.set(-7, 4, -5);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight('#38bdf8', 18, 28, 1.6);
    fillLight.position.set(4, -3.5, 4.5);
    scene.add(fillLight);

    let softbox: THREE.RectAreaLight | null = null;
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      softbox = new THREE.RectAreaLight('#c7d2fe', 4.5, 8, 3);
      softbox.position.set(3, 5, 4);
      softbox.lookAt(0, 0, 0);
      scene.add(softbox);
    }

    // Procedural textures
    const brushedBump = createBrushedBumpTexture();
    brushedBump.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const dustTexture = createDustTexture();

    // Build all three scene mode rigs once so mode switching is instant and leak-free
    const stageRoot = new THREE.Group();
    scene.add(stageRoot);

    const coreRig = buildCoreRig(isSoftwareGl, brushedBump);
    const waveRig = buildWaveRig();
    const shardsRig = buildShardsRig(isSoftwareGl);
    waveRig.group.visible = false;
    shardsRig.group.visible = false;

    stageRoot.add(coreRig.group);
    stageRoot.add(waveRig.group);
    stageRoot.add(shardsRig.group);

    // Ambient depth-layered particle dust field
    const dustCount = 300;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 26;
      dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 18;
      dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 16 - 2;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      size: 0.14,
      map: dustTexture,
      color: new THREE.Color('#a5b4fc'),
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    dustPoints.frustumCulled = false;
    scene.add(dustPoints);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Smooth input & scroll state
    const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };
    const poseState = {
      x: 2.35,
      y: 0.08,
      z: 0,
      rotX: 0.22,
      rotY: -0.35,
      rotZ: 0.08,
      scale: 1,
      ringSpread: 0.08,
      rimIntensity: 2.8,
    };

    let simTime = 0;
    let lastStamp = performance.now();
    let frameId = 0;
    let disposed = false;
    let contextLost = false;
    let scrollTarget = computeScrollProgress(
      window.scrollY,
      document.documentElement.scrollHeight,
      window.innerHeight,
    );

    const onScroll = () => {
      scrollTarget = computeScrollProgress(
        window.scrollY,
        document.documentElement.scrollHeight,
        window.innerHeight,
      );
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.targetX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointer.targetY = -(e.clientY / Math.max(1, window.innerHeight)) * 2 + 1;
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.setSize(w, h);
      onScroll();
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      setFallbackActive(true);
    };

    const onContextRestored = () => {
      contextLost = false;
      setFallbackActive(false);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize);
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const scheduleAfterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const scheduleNext = () => {
      if (disposed) return;
      if (isSoftwareGl) {
        scheduleAfterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const tick = () => {
      if (disposed) return;
      if (document.hidden || contextLost) {
        frameId = window.setTimeout(tick, 250);
        return;
      }

      const now = performance.now();
      const dt = Math.min((now - lastStamp) / 1000, 0.1);
      lastStamp = now;

      const s = settingsRef.current;
      const palette = ACCENT_PALETTES[s.accent];

      if (!s.paused) {
        simTime += dt * s.motionSpeed;
      }

      // Smooth pointer parallax
      pointer.x = dampValue(pointer.x, pointer.targetX, 4.2, dt);
      pointer.y = dampValue(pointer.y, pointer.targetY, 4.2, dt);

      camera.position.x = dampValue(camera.position.x, pointer.x * 0.48, 3.2, dt);
      camera.position.y = dampValue(camera.position.y, 0.16 + pointer.y * 0.28, 3.2, dt);
      camera.lookAt(0, 0, -0.5);

      // Smooth scroll choreography interpolation
      const aspect = window.innerWidth / Math.max(1, window.innerHeight);
      const targetPose = evaluateScrollPose(scrollTarget, aspect, s.explode);
      const lambda = 4.6;
      poseState.x = dampValue(poseState.x, targetPose.x, lambda, dt);
      poseState.y = dampValue(poseState.y, targetPose.y, lambda, dt);
      poseState.z = dampValue(poseState.z, targetPose.z, lambda, dt);
      poseState.rotX = dampValue(poseState.rotX, targetPose.rotX, lambda, dt);
      poseState.rotY = dampValue(poseState.rotY, targetPose.rotY, lambda, dt);
      poseState.rotZ = dampValue(poseState.rotZ, targetPose.rotZ, lambda, dt);
      poseState.scale = dampValue(poseState.scale, targetPose.scale, lambda, dt);
      poseState.ringSpread = dampValue(poseState.ringSpread, targetPose.ringSpread, lambda, dt);
      poseState.rimIntensity = dampValue(poseState.rimIntensity, targetPose.rimIntensity, lambda, dt);

      stageRoot.position.set(poseState.x, poseState.y, poseState.z);
      stageRoot.rotation.set(
        poseState.rotX + pointer.y * 0.12,
        poseState.rotY + pointer.x * 0.18,
        poseState.rotZ,
      );
      stageRoot.scale.setScalar(poseState.scale);

      // Smooth color transitions toward active accent palette
      _targetPrimary.set(palette.primaryHex);
      _targetSecondary.set(palette.secondaryHex);
      _targetRim.set(palette.rimHex);
      _targetFill.set(palette.fillHex);
      _targetBase.set(palette.baseHex);

      const cRate = Math.min(1, dt * 4.5);
      rimLight.color.lerp(_targetRim, cRate);
      rimLight.intensity = poseState.rimIntensity;
      fillLight.color.lerp(_targetFill, cRate);
      dustMat.color.lerp(_targetRim, cRate);

      // Toggle visible mode rig
      coreRig.group.visible = s.mode === 'core';
      waveRig.group.visible = s.mode === 'wave';
      shardsRig.group.visible = s.mode === 'shards';

      // Animate active rig
      if (s.mode === 'core') {
        const spread = poseState.ringSpread;
        const shaderState = coreRig.knot.userData.shaderState as
          | { time: { value: number }; distortion: { value: number } }
          | undefined;
        if (shaderState) {
          shaderState.time.value = simTime;
          shaderState.distortion.value = 0.065 + spread * 0.095;
        }
        coreRig.knot.material.emissive.lerp(_targetBase, cRate);
        coreRig.innerOrb.material.color.lerp(_targetPrimary, cRate);
        coreRig.innerOrb.material.emissive.lerp(_targetPrimary, cRate);
        coreRig.ringPrimary.material.color.lerp(_targetRim, cRate);
        coreRig.ringArc.material.color.lerp(_targetFill, cRate);
        coreRig.ringArc.material.emissive.lerp(_targetFill, cRate);

        coreRig.knot.rotation.y = simTime * 0.24;
        coreRig.knot.rotation.x = Math.sin(simTime * 0.35) * 0.16;
        coreRig.innerOrb.rotation.y = -simTime * 0.48;
        coreRig.innerOrb.rotation.x = simTime * 0.32;
        coreRig.glassShell.rotation.y = -simTime * 0.12;
        coreRig.glassShell.rotation.z = simTime * 0.08;
        coreRig.glassShell.scale.setScalar(1 + spread * 0.28);

        coreRig.ringPrimary.rotation.z = simTime * 0.22;
        coreRig.ringPrimary.scale.setScalar(1 + spread * 0.22);
        coreRig.ringSecondary.rotation.z = -simTime * 0.16;
        coreRig.ringSecondary.scale.setScalar(1 + spread * 0.38);
        coreRig.ringArc.rotation.z = simTime * 0.35;
        coreRig.ringArc.scale.setScalar(1 + spread * 0.15);

        const sData = coreRig.shardData;
        for (let i = 0; i < sData.length; i++) {
          const d = sData[i];
          const a = d.angle + simTime * d.speed;
          const r = d.radius + spread * 1.45;
          _dummy.position.set(
            Math.cos(a) * r,
            d.height + Math.sin(simTime * 0.9 + d.phase) * 0.24,
            Math.sin(a) * r,
          );
          _dummy.rotation.set(simTime * 0.6 + d.phase, a, d.phase);
          _dummy.scale.set(d.scale, d.scale * 1.55, d.scale * 0.6);
          _dummy.updateMatrix();
          coreRig.shards.setMatrixAt(i, _dummy.matrix);
        }
        coreRig.shards.instanceMatrix.needsUpdate = true;
      } else if (s.mode === 'wave') {
        waveRig.gridMesh.material.color.lerp(_targetPrimary, cRate);
        waveRig.nodes.material.color.lerp(_targetFill, cRate);
        waveRig.nodes.material.emissive.lerp(_targetPrimary, cRate);

        const posAttr = waveRig.gridMesh.geometry.attributes.position as THREE.BufferAttribute;
        const amp = 0.55 + poseState.ringSpread * 0.65;
        const { cols, rows, spacing } = waveRig;
        let idx = 0;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const lx = (c - (cols - 1) * 0.5) * spacing;
            const ly = (r - (rows - 1) * 0.5) * spacing;
            const distCursor = Math.hypot(lx - pointer.x * 3.2, ly - pointer.y * 2.2);
            const ripple = Math.sin(distCursor * 2.2 - simTime * 2.4) * Math.exp(-distCursor * 0.28);
            const z =
              Math.sin(lx * 0.72 + simTime * 1.1) *
                Math.cos(ly * 0.85 + simTime * 0.9) *
                amp +
              ripple * 0.62;
            posAttr.setZ(idx, z);
            _dummy.position.set(lx, ly, z);
            _dummy.rotation.set(simTime * 0.5 + idx * 0.05, simTime * 0.4, 0);
            const sc = 0.72 + Math.max(0, z) * 0.65;
            _dummy.scale.setScalar(sc);
            _dummy.updateMatrix();
            waveRig.nodes.setMatrixAt(idx, _dummy.matrix);
            idx++;
          }
        }
        posAttr.needsUpdate = true;
        waveRig.nodes.instanceMatrix.needsUpdate = true;
        waveRig.gridMesh.rotation.z = Math.sin(simTime * 0.25) * 0.14;
      } else {
        const spread = poseState.ringSpread;
        const sData = shardsRig.shardData;
        for (let i = 0; i < sData.length; i++) {
          const d = sData[i];
          const a = d.angle + simTime * d.speed;
          const r = d.radius + spread * 1.5;
          _dummy.position.set(
            Math.cos(a) * r,
            d.y * (1 + spread * 0.65) + Math.sin(simTime + d.tilt) * 0.22,
            Math.sin(a) * r,
          );
          _dummy.rotation.set(d.tilt + simTime * 0.35, a, simTime * 0.2);
          _dummy.scale.set(d.scale * 0.7, d.scale * 1.9, d.scale * 0.45);
          _dummy.updateMatrix();
          shardsRig.shards.setMatrixAt(i, _dummy.matrix);
        }
        shardsRig.shards.instanceMatrix.needsUpdate = true;

        shardsRig.rings.forEach((ring, i) => {
          const dir = i % 2 === 0 ? 1 : -1;
          ring.rotation.z = simTime * (0.2 + i * 0.07) * dir;
          ring.scale.setScalar(1 + spread * (0.14 + i * 0.12));
          if (i === 0) ring.material.emissive.lerp(_targetPrimary, cRate);
          if (i === 1) ring.material.emissive.lerp(_targetFill, cRate);
          if (i === 2) ring.material.emissive.lerp(_targetSecondary, cRate);
        });
      }

      // Gentle ambient dust drift
      dustPoints.rotation.y = simTime * 0.025 + pointer.x * 0.04;
      dustPoints.rotation.x = pointer.y * 0.02;

      renderer.render(scene, camera);
      scheduleNext();
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      coreRig.dispose();
      waveRig.dispose();
      shardsRig.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      brushedBump.dispose();
      dustTexture.dispose();
      envTarget.dispose();
      if (softbox) softbox.dispose();
      renderer.dispose();
      if (mount.contains(canvas)) mount.removeChild(canvas);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#050508]"
      aria-hidden="true"
    >
      <div
        ref={mountRef}
        className="w-full h-full"
        data-scene-mode={settings.mode}
        data-scene-accent={settings.accent}
        data-scene-paused={settings.paused ? 'true' : 'false'}
      />
      {fallbackActive && <div className="fallback-orb absolute inset-0" />}
      <div className="hero-vignette absolute inset-0" />
    </div>
  );
}
