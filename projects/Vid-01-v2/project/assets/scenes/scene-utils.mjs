/**
 * Shared deterministic 3D motion-graphics builders for Vid-01-v2.
 * All geometries/textures adhere to Dark Precision Tech (#09090B / #18181B / #6366F1 / #22D3EE).
 */
import { THREE, RoundedBoxGeometry } from "../vendor/three-kit.mjs";
import { mulberry32 } from "../vendor/hf-motion-kit.mjs";
import { createFresnelGlassMaterial } from "../vendor/hf-shaders.mjs";

export function roundRectPath(g, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  g.beginPath();
  g.moveTo(x + rad, y);
  g.arcTo(x + w, y, x + w, y + h, rad);
  g.arcTo(x + w, y + h, x, y + h, rad);
  g.arcTo(x, y + h, x, y, rad);
  g.arcTo(x, y, x + w, y, rad);
  g.closePath();
}

export function createCanvasTexture(width, height, drawFn) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return { canvas, ctx, tex };
}

/**
 * Creates a deterministic, drifting 3D particle cloud (no Math.random).
 */
export function createSeededParticleField(count, opts = {}) {
  const {
    seed = 777,
    radiusX = 5.5,
    radiusY = 6.5,
    radiusZ = 5.5,
    centerY = 0,
    size = 0.06,
    colorA = 0x22d3ee,
    colorB = 0x6366f1,
    opacity = 0.72,
  } = opts;

  const rng = mulberry32(seed);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const basePos = [];
  const cA = new THREE.Color(colorA);
  const cB = new THREE.Color(colorB);

  for (let i = 0; i < count; i++) {
    const x = (rng() * 2 - 1) * radiusX;
    const y = centerY + (rng() * 2 - 1) * radiusY;
    const z = (rng() * 2 - 1) * radiusZ;
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    const mix = rng();
    const c = cA.clone().lerp(cB, mix);
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;

    basePos.push({
      x,
      y,
      z,
      speed: 0.4 + rng() * 0.9,
      amp: 0.08 + rng() * 0.16,
      phase: rng() * Math.PI * 2,
    });
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size,
    vertexColors: true,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geo, mat);

  function update(t) {
    const attr = geo.getAttribute("position");
    const arr = attr.array;
    for (let i = 0; i < count; i++) {
      const b = basePos[i];
      arr[i * 3] = b.x + Math.sin(t * b.speed + b.phase) * b.amp;
      arr[i * 3 + 1] = b.y + Math.cos(t * b.speed * 0.85 + b.phase) * b.amp;
      arr[i * 3 + 2] = b.z + Math.sin(t * b.speed * 0.65 - b.phase) * b.amp;
    }
    attr.needsUpdate = true;
  }

  return { points, mat, update };
}

/**
 * Faint architectural wireframe neural constellation in deep background Z (Ref 1 ambiance).
 */
export function createWireframeConstellation(opts = {}) {
  const {
    seed = 909,
    nodeCount = 16,
    spreadX = 5.2,
    spreadY = 5.8,
    spreadZ = 2.2,
    maxDist = 2.6,
    lineOpacity = 0.2,
    nodeColor = 0x22d3ee,
    lineColor = 0x6366f1,
  } = opts;

  const rng = mulberry32(seed);
  const group = new THREE.Group();
  const pts = [];
  const nodeGeo = new THREE.SphereGeometry(0.036, 10, 10);
  const nodeMat = new THREE.MeshBasicMaterial({
    color: nodeColor,
    transparent: true,
    opacity: 0.65,
  });

  for (let i = 0; i < nodeCount; i++) {
    const p = new THREE.Vector3(
      (rng() * 2 - 1) * spreadX,
      (rng() * 2 - 1) * spreadY,
      (rng() * 2 - 1) * spreadZ,
    );
    pts.push(p);
    const m = new THREE.Mesh(nodeGeo, nodeMat);
    m.position.copy(p);
    group.add(m);
  }

  const lineVerts = [];
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      if (pts[i].distanceTo(pts[j]) <= maxDist) {
        lineVerts.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z);
      }
    }
  }

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(lineVerts, 3));
  const lineMat = new THREE.LineBasicMaterial({
    color: lineColor,
    transparent: true,
    opacity: lineOpacity,
  });
  group.add(new THREE.LineSegments(lineGeo, lineMat));

  return group;
}

/**
 * Faint floating wireframe blueprint cards in background Z (Ref 1 technical depth).
 */
export function createBlueprintPlanes(seed = 505) {
  const rng = mulberry32(seed);
  const group = new THREE.Group();
  const specs = [
    { x: -3.2, y: 2.3, z: -5.2, w: 2.2, h: 1.5, ry: 0.36 },
    { x: 3.1, y: 1.9, z: -5.6, w: 2.4, h: 1.6, ry: -0.42 },
    { x: -3.0, y: -2.4, z: -5.0, w: 2.0, h: 1.3, ry: 0.28 },
    { x: 2.9, y: -2.2, z: -5.4, w: 2.3, h: 1.4, ry: -0.32 },
  ];

  for (const s of specs) {
    const { tex } = createCanvasTexture(512, 340, (g, W, H) => {
      g.clearRect(0, 0, W, H);
      g.strokeStyle = "rgba(34, 211, 238, 0.22)";
      g.lineWidth = 2;
      g.strokeRect(8, 8, W - 16, H - 16);
      g.strokeStyle = "rgba(99, 102, 241, 0.14)";
      g.lineWidth = 1;
      for (let gx = 48; gx < W; gx += 48) {
        g.beginPath();
        g.moveTo(gx, 8);
        g.lineTo(gx, H - 8);
        g.stroke();
      }
      for (let gy = 48; gy < H; gy += 48) {
        g.beginPath();
        g.moveTo(8, gy);
        g.lineTo(W - 8, gy);
        g.stroke();
      }
      // Faint schematic boxes and code lines
      g.strokeStyle = "rgba(34, 211, 238, 0.28)";
      g.strokeRect(32, 36, 170, 96);
      g.strokeRect(228, 36, 252, 148);
      g.fillStyle = "rgba(161, 161, 170, 0.22)";
      for (let ln = 0; ln < 5; ln++) {
        const lw = 90 + Math.floor(rng() * 140);
        g.fillRect(32, 168 + ln * 24, lw, 8);
      }
    });

    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(s.w, s.h),
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      }),
    );
    plane.position.set(s.x, s.y, s.z);
    plane.rotation.y = s.ry;
    group.add(plane);
  }
  return group;
}

/**
 * Reusable 3D Glass UI / Deck Slab with recessed bezel + Fresnel edge collar.
 */
export function createGlassSlab({
  width = 2.4,
  height = 0.16,
  depth = 2.4,
  radius = 0.06,
  rimColor = 0x6366f1,
  signalColor = 0x22d3ee,
  topTexture = null,
  emissiveIntensity = 0.08,
}) {
  const group = new THREE.Group();
  const bodyGeo = new RoundedBoxGeometry(width, height, depth, 4, radius);
  const sideMat = new THREE.MeshStandardMaterial({
    color: 0x141418,
    metalness: 0.42,
    roughness: 0.56,
  });
  const topMat = topTexture
    ? new THREE.MeshStandardMaterial({
        map: topTexture,
        metalness: 0.12,
        roughness: 0.55,
        emissive: new THREE.Color(signalColor),
        emissiveIntensity,
      })
    : sideMat;

  const mesh = new THREE.Mesh(bodyGeo, [
    sideMat,
    sideMat,
    topMat,
    sideMat,
    sideMat,
    sideMat,
  ]);
  group.add(mesh);

  const rimMat = createFresnelGlassMaterial(THREE, {
    baseColor: 0x111114,
    rimColor,
    signalColor,
    opacity: 0.34,
    rimPower: 2.3,
    sheenSpeed: 0.4,
  });
  const collar = new THREE.Mesh(
    new RoundedBoxGeometry(width + 0.05, height * 0.42, depth + 0.05, 3, radius),
    rimMat,
  );
  collar.position.y = 0.01;
  group.add(collar);

  return { group, mesh, rimMat, topMat };
}

/**
 * Standard balanced 3-point Dark Precision Tech lighting (no blown-out hotspots).
 */
export function addPrecisionLighting(scene) {
  scene.add(new THREE.AmbientLight(0xd4d4f8, 0.78));

  const keyLight = new THREE.DirectionalLight(0xf4f4f5, 1.55);
  keyLight.position.set(5.5, 9.5, 7.0);
  scene.add(keyLight);

  const rimCyan = new THREE.DirectionalLight(0x22d3ee, 1.25);
  rimCyan.position.set(-7.5, 4.5, -5.5);
  scene.add(rimCyan);

  const fillIndigo = new THREE.PointLight(0x6366f1, 7.5, 20);
  fillIndigo.position.set(-3.2, 2.5, 5.2);
  scene.add(fillIndigo);
}
