import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export type TerrainMode = 'hybrid' | 'pointcloud' | 'mesh';

interface LidarTerrainCanvasProps {
  mode: TerrainMode;
  interactive?: boolean;
}

// Paftanın renkleri — styles/index.css içindeki değişkenlerle aynı tutulmalı.
const BLUEPRINT = 0x144a9e;
const BLUEPRINT_LOW = 0x0d3a82;
const LINE = 0xf2f6ff;
const SIGNAL = 0xff6a2b;

const TERRAIN_SIZE = 14;
const TERRAIN_RADIUS = TERRAIN_SIZE / 2;
const FLIGHT_ALTITUDE = 4.1;
const ORBIT_X = 3.7;
const ORBIT_Z = 2.8;

// Shader'a ham sRGB değerleri gönderiyoruz; böylece tuval CSS renkleriyle birebir eşleşir.
const srgb = (hex: number) =>
  new THREE.Vector3(((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255);

// Sabit arazi: tepe, sırtlar ve bir derin kazı çukuru.
function elevationAt(x: number, z: number): number {
  const ridge1 = Math.sin(x * 0.42) * Math.cos(z * 0.36) * 1.45;
  const ridge2 = Math.sin((x + z) * 0.25) * 0.85;
  const peak = Math.exp(-((x - 1.2) ** 2 + (z + 0.8) ** 2) * 0.14) * 2.25;
  const excavation = -Math.exp(-((x + 2.1) ** 2 + (z - 1.5) ** 2) * 0.28) * 1.35;
  const detail = Math.cos(x * 1.15 - z * 0.9) * 0.18;
  return ridge1 + ridge2 + peak + excavation + detail;
}

const SURFACE_VERTEX = /* glsl */ `
  varying vec3 vPos;
  varying vec3 vNormal;
  void main() {
    vPos = position;
    vNormal = normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SURFACE_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform vec3 uBase;
  uniform vec3 uLow;
  uniform vec3 uLine;
  uniform vec3 uSignal;
  uniform float uInterval;
  uniform float uCell;
  uniform float uRadius;
  uniform float uReveal;
  uniform float uFront;
  uniform float uFoot;
  uniform vec2 uDrone;
  uniform float uContour;
  uniform float uMesh;
  varying vec3 vPos;
  varying vec3 vNormal;

  float isoLine(float v, float width) {
    float w = fwidth(v);
    float l = 1.0 - smoothstep(0.0, width, abs(fract(v - 0.5) - 0.5) / max(w, 1e-5));
    return l * (1.0 - smoothstep(0.3, 0.55, w));
  }

  void main() {
    float edge = 1.0 - smoothstep(uRadius * 0.62, uRadius * 0.98, length(vPos.xz));
    float revealed = 1.0 - smoothstep(uReveal - 0.04, uReveal + 0.04, vPos.x);
    float alpha = edge * revealed;
    if (alpha < 0.004) discard;

    // Hafif kabartma gölgesi: alçak kotlar koyu, ışık alan yamaçlar açık.
    float light = dot(normalize(vNormal), normalize(vec3(-0.55, 0.75, 0.35)));
    float hNorm = clamp((vPos.y + 1.8) / 4.8, 0.0, 1.0);
    vec3 col = mix(uLow, uBase, 0.3 + 0.7 * hNorm);
    col *= 0.84 + 0.26 * light;

    // Eş yükselti eğrileri (her beşincisi ana eğri).
    float h = vPos.y / uInterval;
    float contour = max(isoLine(h, 1.15) * 0.5, isoLine(h / 5.0, 1.9)) * uContour;

    // Üçgen ağ.
    float mesh = max(
      max(isoLine(vPos.x / uCell, 1.1), isoLine(vPos.z / uCell, 1.1)),
      isoLine((vPos.x + vPos.z) / uCell, 1.1)
    ) * 0.62 * uMesh;

    float line = clamp(max(contour, mesh), 0.0, 1.0);

    // Tarama cephesi ve İHA ayak izi turuncu yanar.
    float front = (1.0 - smoothstep(0.0, 1.1, uReveal - vPos.x)) * uFront;
    float foot = (1.0 - smoothstep(0.2, 1.7, length(vPos.xz - uDrone))) * uFoot;
    float sig = clamp(front + foot, 0.0, 1.0);

    col = mix(col, mix(uLine, uSignal, sig), line);
    float frontEdge = (1.0 - smoothstep(0.0, 0.07, abs(uReveal - vPos.x))) * uFront;
    col = mix(col, uSignal, frontEdge);

    gl_FragColor = vec4(col, alpha);
  }
`;

const POINTS_VERTEX = /* glsl */ `
  uniform float uSize;
  uniform float uRadius;
  uniform float uReveal;
  uniform float uFront;
  uniform float uFoot;
  uniform float uPoints;
  uniform vec2 uDrone;
  attribute float aSeed;
  varying float vAlpha;
  varying float vSig;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float edge = 1.0 - smoothstep(uRadius * 0.62, uRadius * 0.98, length(position.xz));
    float revealed = step(position.x, uReveal);
    float front = (1.0 - smoothstep(0.0, 1.1, uReveal - position.x)) * uFront;
    float foot = (1.0 - smoothstep(0.2, 1.7, length(position.xz - uDrone))) * uFoot;
    vSig = clamp(front + foot, 0.0, 1.0);
    vAlpha = edge * revealed * uPoints * (0.4 + 0.6 * aSeed);
    gl_PointSize = uSize * (1.0 + vSig * 0.9) * (14.0 / -mv.z);
  }
`;

const POINTS_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform vec3 uLine;
  uniform vec3 uSignal;
  varying float vAlpha;
  varying float vSig;
  void main() {
    float a = (1.0 - smoothstep(0.32, 0.5, length(gl_PointCoord - 0.5))) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(mix(uLine, uSignal, vSig), a);
  }
`;

const MODE_TARGETS: Record<TerrainMode, { contour: number; mesh: number; points: number }> = {
  hybrid: { contour: 1, mesh: 0, points: 0.38 },
  pointcloud: { contour: 0, mesh: 0, points: 1 },
  mesh: { contour: 0, mesh: 1, points: 0 },
};

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export const LidarTerrainCanvas: React.FC<LidarTerrainCanvasProps> = ({ mode, interactive = true }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef<TerrainMode>(mode);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 360;
    const pixelRatio = Math.min(window.devicePixelRatio, 2);

    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 9.2, 15.5);
    camera.lookAt(0, 0.1, 0);

    const group = new THREE.Group();
    group.rotation.y = -0.62;
    scene.add(group);

    const shared = {
      uLine: { value: srgb(LINE) },
      uSignal: { value: srgb(SIGNAL) },
      uRadius: { value: TERRAIN_RADIUS },
      uReveal: { value: -TERRAIN_RADIUS - 1 },
      uFront: { value: 1 },
      uFoot: { value: 0 },
      uDrone: { value: new THREE.Vector2(ORBIT_X, 0) },
    };

    // 1. Arazi yüzeyi: dolgu + eş yükselti eğrileri / üçgen ağ tek shader'da
    const segs = 150;
    const surfaceGeom = new THREE.PlaneGeometry(TERRAIN_SIZE, TERRAIN_SIZE, segs, segs);
    surfaceGeom.rotateX(-Math.PI / 2);
    const surfacePos = surfaceGeom.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < surfacePos.count; i++) {
      surfacePos.setY(i, elevationAt(surfacePos.getX(i), surfacePos.getZ(i)));
    }
    surfaceGeom.computeVertexNormals();

    const surfaceMat = new THREE.ShaderMaterial({
      vertexShader: SURFACE_VERTEX,
      fragmentShader: SURFACE_FRAGMENT,
      transparent: true,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
      uniforms: {
        ...shared,
        uBase: { value: srgb(BLUEPRINT) },
        uLow: { value: srgb(BLUEPRINT_LOW) },
        uInterval: { value: 0.16 },
        uCell: { value: TERRAIN_SIZE / 26 },
        uContour: { value: MODE_TARGETS[modeRef.current].contour },
        uMesh: { value: MODE_TARGETS[modeRef.current].mesh },
      },
    });
    group.add(new THREE.Mesh(surfaceGeom, surfaceMat));

    // 2. LiDAR nokta bulutu: hafif düzensiz örnekleme
    const perSide = 120;
    const pointCount = perSide * perSide;
    const pointPositions = new Float32Array(pointCount * 3);
    const pointSeeds = new Float32Array(pointCount);
    let seed = 7;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    const step = TERRAIN_SIZE / perSide;
    for (let i = 0; i < pointCount; i++) {
      const x = -TERRAIN_RADIUS + ((i % perSide) + rand()) * step;
      const z = -TERRAIN_RADIUS + (Math.floor(i / perSide) + rand()) * step;
      pointPositions[i * 3] = x;
      pointPositions[i * 3 + 1] = elevationAt(x, z) + 0.03;
      pointPositions[i * 3 + 2] = z;
      pointSeeds[i] = rand();
    }
    const pointsGeom = new THREE.BufferGeometry();
    pointsGeom.setAttribute('position', new THREE.BufferAttribute(pointPositions, 3));
    pointsGeom.setAttribute('aSeed', new THREE.BufferAttribute(pointSeeds, 1));
    const pointsMat = new THREE.ShaderMaterial({
      vertexShader: POINTS_VERTEX,
      fragmentShader: POINTS_FRAGMENT,
      transparent: true,
      depthWrite: false,
      uniforms: {
        ...shared,
        uSize: { value: 2.6 * pixelRatio },
        uPoints: { value: MODE_TARGETS[modeRef.current].points },
      },
    });
    const pointCloud = new THREE.Points(pointsGeom, pointsMat);
    pointCloud.frustumCulled = false;
    group.add(pointCloud);

    // 3. İHA: dört pervaneli sade bir gövde, uçuş rotası ve zemine inen lazer hattı
    const drone = new THREE.Group();
    drone.rotation.order = 'YXZ';
    const droneParts: { geom: THREE.BufferGeometry; mat: THREE.MeshBasicMaterial; base: number }[] = [];
    const addPart = (geom: THREE.BufferGeometry, color: number, base: number) => {
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: base === 1,
      });
      const mesh = new THREE.Mesh(geom, mat);
      drone.add(mesh);
      droneParts.push({ geom, mat, base });
      return mesh;
    };

    const ARM = 0.29;
    addPart(new THREE.BoxGeometry(0.22, 0.075, 0.14), SIGNAL, 1); // gövde
    addPart(new THREE.SphereGeometry(0.042, 12, 8), LINE, 1).position.y = -0.065; // kamera
    const blades: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + (i * Math.PI) / 2;
      const x = Math.cos(a) * ARM;
      const z = Math.sin(a) * ARM;
      const arm = addPart(new THREE.BoxGeometry(ARM, 0.024, 0.032), LINE, 1);
      arm.position.set(x / 2, 0, z / 2);
      arm.rotation.y = -a;
      // Dönen pervanenin bıraktığı iz + pervanenin kendisi
      const disc = addPart(new THREE.CircleGeometry(0.125, 28), LINE, 0.26);
      disc.rotation.x = -Math.PI / 2;
      disc.position.set(x, 0.04, z);
      const blade = addPart(new THREE.BoxGeometry(0.24, 0.008, 0.028), LINE, 0.9);
      blade.position.set(x, 0.042, z);
      blades.push(blade);
    }
    drone.scale.setScalar(1.45);
    group.add(drone);

    const pathPoints: THREE.Vector3[] = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      pathPoints.push(new THREE.Vector3(Math.cos(a) * ORBIT_X, FLIGHT_ALTITUDE, Math.sin(a) * ORBIT_Z));
    }
    const pathGeom = new THREE.BufferGeometry().setFromPoints(pathPoints);
    const pathMat = new THREE.LineDashedMaterial({
      color: LINE,
      dashSize: 0.16,
      gapSize: 0.14,
      transparent: true,
      opacity: 0,
    });
    const flightPath = new THREE.Line(pathGeom, pathMat);
    flightPath.computeLineDistances();
    group.add(flightPath);

    const beamGeom = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const beamMat = new THREE.LineBasicMaterial({ color: SIGNAL, transparent: true, opacity: 0 });
    const beam = new THREE.Line(beamGeom, beamMat);
    beam.frustumCulled = false;
    group.add(beam);
    const beamPos = beamGeom.attributes.position as THREE.BufferAttribute;

    // Etkileşim: fareyle hafif paralaks, sürükleyerek döndürme
    let hoverYaw = 0;
    let hoverPitch = 0;
    let dragYaw = 0;
    let dragPitch = 0;
    let dragging = false;
    let prevX = 0;
    let prevY = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (dragging) {
        dragYaw += (e.clientX - prevX) * 0.007;
        dragPitch = THREE.MathUtils.clamp(dragPitch + (e.clientY - prevY) * 0.003, -0.28, 0.3);
        prevX = e.clientX;
        prevY = e.clientY;
      } else if (e.pointerType === 'mouse') {
        const rect = container.getBoundingClientRect();
        hoverYaw = (((e.clientX - rect.left) / rect.width) * 2 - 1) * 0.12;
        hoverPitch = (((e.clientY - rect.top) / rect.height) * 2 - 1) * 0.05;
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      container.setPointerCapture(e.pointerId);
      container.style.cursor = 'grabbing';
    };
    const onPointerUp = (e: PointerEvent) => {
      dragging = false;
      if (container.hasPointerCapture(e.pointerId)) container.releasePointerCapture(e.pointerId);
      container.style.cursor = 'grab';
    };
    const onPointerLeave = () => {
      hoverYaw = 0;
      hoverPitch = 0;
    };

    if (interactive) {
      container.addEventListener('pointermove', onPointerMove);
      container.addEventListener('pointerdown', onPointerDown);
      container.addEventListener('pointerup', onPointerUp);
      container.addEventListener('pointercancel', onPointerUp);
      container.addEventListener('pointerleave', onPointerLeave);
    }

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          // Dar ekranda arazi kadraja sığsın diye kamerayı geri çek.
          const fit = 1.14 * Math.max(1, 1.05 / camera.aspect);
          camera.position.set(0, 9.2 * fit, 15.5 * fit);
          camera.lookAt(0, 0.1, 0);
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    // Görünür değilken çizimi durdur.
    let onScreen = true;
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
    });
    visibilityObserver.observe(container);

    const REVEAL_DELAY = 0.45;
    const REVEAL_DURATION = 2.9;
    const baseYaw = group.rotation.y;
    let elapsed = reducedMotion ? REVEAL_DELAY + REVEAL_DURATION + 2 : 0;
    let last = performance.now();
    let animId = 0;

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!onScreen) return;
      if (!reducedMotion) elapsed += dt;

      // Açılış: tarama cephesi araziyi soldan sağa ortaya çıkarır.
      const p = THREE.MathUtils.clamp((elapsed - REVEAL_DELAY) / REVEAL_DURATION, 0, 1);
      const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      const afterReveal = elapsed - REVEAL_DELAY - REVEAL_DURATION;
      const settled = smooth(-0.2, 0.9, afterReveal);
      shared.uReveal.value = -TERRAIN_RADIUS - 1 + eased * (TERRAIN_SIZE + 2);
      shared.uFront.value = 1 - smooth(-0.5, 0.2, afterReveal);
      shared.uFoot.value = settled;
      droneParts.forEach((part) => {
        part.mat.opacity = settled * part.base;
      });
      beamMat.opacity = settled * 0.75;
      pathMat.opacity = settled * 0.5;

      // Görünüm modları arasında yumuşak geçiş.
      const target = MODE_TARGETS[modeRef.current];
      const k = 1 - Math.exp(-dt * 7);
      surfaceMat.uniforms.uContour.value += (target.contour - surfaceMat.uniforms.uContour.value) * k;
      surfaceMat.uniforms.uMesh.value += (target.mesh - surfaceMat.uniforms.uMesh.value) * k;
      pointsMat.uniforms.uPoints.value += (target.points - pointsMat.uniforms.uPoints.value) * k;

      // İHA yörüngesi ve altındaki lazer hattı.
      const angle = Math.max(0, afterReveal) * 0.3;
      const dx = Math.cos(angle) * ORBIT_X;
      const dz = Math.sin(angle) * ORBIT_Z;
      const altitude = FLIGHT_ALTITUDE + Math.sin(elapsed * 1.7) * 0.05;
      drone.position.set(dx, altitude, dz);
      // Burun uçuş yönüne bakar; ileri doğru hafif eğim ve dönüşe yatış
      drone.rotation.y = -Math.atan2(Math.cos(angle) * ORBIT_Z, -Math.sin(angle) * ORBIT_X);
      drone.rotation.z = -0.12;
      drone.rotation.x = 0.1;
      blades.forEach((blade, i) => {
        blade.rotation.y = elapsed * (i % 2 ? -31 : 31);
      });
      shared.uDrone.value.set(dx, dz);
      beamPos.setXYZ(0, dx, altitude - 0.09, dz);
      beamPos.setXYZ(1, dx, elevationAt(dx, dz), dz);
      beamPos.needsUpdate = true;

      const follow = 1 - Math.exp(-dt * 5);
      const wantedYaw = baseYaw + (reducedMotion ? 0 : elapsed * 0.035) + hoverYaw + dragYaw;
      group.rotation.y += (wantedYaw - group.rotation.y) * follow;
      group.rotation.x += (hoverPitch + dragPitch - group.rotation.x) * follow;

      renderer.render(scene, camera);
    };
    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      if (interactive) {
        container.removeEventListener('pointermove', onPointerMove);
        container.removeEventListener('pointerdown', onPointerDown);
        container.removeEventListener('pointerup', onPointerUp);
        container.removeEventListener('pointercancel', onPointerUp);
        container.removeEventListener('pointerleave', onPointerLeave);
      }
      surfaceGeom.dispose();
      surfaceMat.dispose();
      pointsGeom.dispose();
      pointsMat.dispose();
      droneParts.forEach((part) => {
        part.geom.dispose();
        part.mat.dispose();
      });
      pathGeom.dispose();
      pathMat.dispose();
      beamGeom.dispose();
      beamMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [interactive]);

  return (
    <div
      ref={mountRef}
      role="img"
      aria-label="İHA ile taranan bir arazinin üç boyutlu eş yükselti modeli"
      style={{
        width: '100%',
        height: '100%',
        cursor: interactive ? 'grab' : 'default',
        touchAction: 'pan-y',
      }}
    />
  );
};
