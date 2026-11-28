/**
 * Component 03 — Exploded Technology Architecture
 * Multi-tier isometric stack featuring circuit substrates, 3D server racks,
 * container clusters, neural discs, holographic spheres, floating glass UI tabs,
 * and piercing vertical data flow laser beams + animated luminous packets.
 */
import { THREE, RoundedBoxGeometry } from "../vendor/three-kit.mjs";
import { easeOutExpo, smoothstep } from "../vendor/hf-motion-kit.mjs";
import { createDataFlowShaderMaterial, createFresnelGlassMaterial } from "../vendor/hf-shaders.mjs";
import { createCanvasTexture, HEX, MATERIAL_PRESETS, resolveColorHex, roundRectPath } from "./core.mjs";

function makeTierPlateTexture(title, sub, hexStr) {
  return createCanvasTexture(768, 768, (g, W, H) => {
    g.fillStyle = "#101015";
    g.fillRect(0, 0, W, H);

    g.strokeStyle = "rgba(99, 102, 241, 0.22)";
    g.lineWidth = 2;
    for (let k = 64; k < W; k += 64) {
      g.beginPath();
      g.moveTo(k, 28);
      g.lineTo(k, H - 28);
      g.stroke();
      g.beginPath();
      g.moveTo(28, k);
      g.lineTo(W - 28, k);
      g.stroke();
    }

    g.strokeStyle = hexStr;
    g.lineWidth = 5;
    roundRectPath(g, 30, 30, W - 60, H - 60, 28);
    g.stroke();

    g.strokeStyle = "rgba(244, 244, 245, 0.16)";
    g.lineWidth = 3;
    roundRectPath(g, 196, 196, W - 392, H - 392, 24);
    g.stroke();

    g.fillStyle = hexStr;
    for (const [cx, cy] of [[58, 58], [W - 58, 58], [58, H - 58], [W - 58, H - 58]]) {
      g.beginPath();
      g.arc(cx, cy, 10, 0, Math.PI * 2);
      g.fill();
    }

    g.fillStyle = "#F4F4F5";
    g.font = '700 52px "Space Grotesk", sans-serif';
    g.fillText(title, 66, 614);

    g.fillStyle = hexStr;
    g.font = '700 28px "JetBrains Mono", monospace';
    g.fillText(sub, 66, 664);
  }).tex;
}

export function createExplodedTechArchitecture(opts = {}) {
  const {
    isPortrait = true,
    explodeWindow = [0.1, 1.25],
    tiers = [
      { title: "INFRA BASE", sub: "01 // GPU + AUDIO", color: "#10B981", accent: "#22D3EE", size: 2.45, yStart: -0.75, yEnd: -1.18, propKind: "racks" },
      { title: "ENGINE CORE", sub: "02 // RENDER BUS", color: "#6366F1", accent: "#22D3EE", size: 2.1, yStart: -0.35, yEnd: -0.38, propKind: "microservices" },
      { title: "AGENT MESH", sub: "03 // AI PLANNER", color: "#818CF8", accent: "#22D3EE", size: 1.78, yStart: 0.05, yEnd: 0.42, propKind: "router" },
      { title: "UI + OUTPUT", sub: "04 // 4K60 MP4", color: "#22D3EE", accent: "#6366F1", size: 1.44, yStart: 0.42, yEnd: 1.15, propKind: "holo-core" },
    ],
    beamCount = 5,
    scale = isPortrait ? 0.8 : 1.05,
  } = opts;

  const stack = new THREE.Group();
  stack.scale.setScalar(scale);
  const sideMat = MATERIAL_PRESETS.obsidianChassis();

  const tierGroups = tiers.map((cfg) => {
    const grp = new THREE.Group();
    const cHex = resolveColorHex(cfg.color, HEX.primary);
    const aHex = resolveColorHex(cfg.accent || "#22D3EE", HEX.signal);
    const topTex = makeTierPlateTexture(cfg.title, cfg.sub, cfg.color);
    const topMat = MATERIAL_PRESETS.screenFace(topTex, cHex, 0.08);

    const slab = new THREE.Mesh(
      new RoundedBoxGeometry(cfg.size, 0.15, cfg.size, 4, 0.045),
      [sideMat, sideMat, topMat, sideMat, sideMat, sideMat],
    );
    grp.add(slab);

    const glassMat = createFresnelGlassMaterial(THREE, {
      baseColor: 0x111116,
      rimColor: aHex,
      signalColor: cHex,
      opacity: 0.36,
      rimPower: 2.2,
    });
    const collar = new THREE.Mesh(
      new RoundedBoxGeometry(cfg.size + 0.06, 0.055, cfg.size + 0.06, 3, 0.04),
      glassMat,
    );
    collar.position.y = 0.015;
    grp.add(collar);

    // Tier-specific 3D hardware/software props
    if (cfg.propKind === "racks") {
      const rackGeo = new RoundedBoxGeometry(0.28, 0.56, 0.38, 2, 0.03);
      const ledGeo = new THREE.BoxGeometry(0.18, 0.025, 0.02);
      const ledMat = new THREE.MeshBasicMaterial({ color: aHex });
      for (const [rx, rz] of [[-0.86, -0.78], [0.86, -0.78], [-0.86, 0.78], [0.86, 0.78]]) {
        const rack = new THREE.Mesh(rackGeo, sideMat);
        rack.position.set(rx, 0.34, rz);
        grp.add(rack);
        for (let l = 0; l < 4; l++) {
          const led = new THREE.Mesh(ledGeo, ledMat);
          led.position.set(rx, 0.18 + l * 0.1, rz + 0.195);
          grp.add(led);
        }
      }
    } else if (cfg.propKind === "microservices") {
      const micro = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.32, 0.32),
        MATERIAL_PRESETS.wireframeSignal(aHex, 0.9),
      );
      micro.position.set(-0.52, 0.28, 0.42);
      grp.add(micro);

      const ctr = new THREE.Mesh(
        new RoundedBoxGeometry(0.46, 0.28, 0.32, 2, 0.03),
        MATERIAL_PRESETS.glowEmissive(cHex, 0.25),
      );
      ctr.position.set(0.46, 0.24, 0.42);
      grp.add(ctr);

      const db = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.2, 0.32, 18),
        MATERIAL_PRESETS.glowEmissive(aHex, 0.22),
      );
      db.position.set(0.48, 0.24, -0.48);
      grp.add(db);
    } else if (cfg.propKind === "router") {
      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34, 0.34, 0.12, 24),
        MATERIAL_PRESETS.glowEmissive(cHex, 0.35),
      );
      disc.position.set(0, 0.14, 0);
      grp.add(disc);
    } else if (cfg.propKind === "holo-core") {
      const holoCol = new THREE.Mesh(
        new THREE.BoxGeometry(0.52, 0.7, 0.52),
        createFresnelGlassMaterial(THREE, {
          baseColor: 0x0b2538,
          rimColor: aHex,
          signalColor: cHex,
          opacity: 0.48,
          rimPower: 1.7,
        }),
      );
      holoCol.position.set(0, 0.44, 0);
      grp.add(holoCol);

      const holoSphere = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.24, 1),
        MATERIAL_PRESETS.wireframeSignal(cHex, 0.9),
      );
      holoSphere.position.set(0, 0.48, 0);
      holoSphere.name = "holoSphere";
      grp.add(holoSphere);
    }

    grp.position.y = cfg.yStart;
    stack.add(grp);
    return { grp, glassMat, cfg };
  });

  const minY = Math.min(...tiers.map((t) => t.yEnd)) - 0.04;
  const maxY = Math.max(...tiers.map((t) => t.yEnd)) + 0.04;
  const baseBeamCoords = [
    { x: 0, z: 0, rad: 0.048, col: HEX.signal, speed: 1.2 },
    { x: -0.62, z: -0.62, rad: 0.028, col: HEX.primary, speed: 0.95 },
    { x: 0.62, z: -0.62, rad: 0.028, col: HEX.signal, speed: 1.05 },
    { x: -0.62, z: 0.62, rad: 0.028, col: HEX.signal, speed: 0.88 },
    { x: 0.62, z: 0.62, rad: 0.028, col: HEX.success, speed: 1.12 },
  ].slice(0, beamCount);

  const beams = baseBeamCoords.map((bc, idx) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(bc.x, minY, bc.z),
      new THREE.Vector3(bc.x, (minY + maxY) * 0.35, bc.z),
      new THREE.Vector3(bc.x, maxY, bc.z),
    ]);
    const mat = createDataFlowShaderMaterial(THREE, {
      pulseColor: bc.col,
      accentColor: HEX.primary,
      speed: bc.speed,
      pulseCount: 3.5,
      pulseWidth: 0.14,
      baseOpacity: 0.22,
      glowIntensity: 1.45,
      phaseOffset: idx * 0.2,
    });
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, bc.rad, 10, false), mat);
    stack.add(mesh);
    return { mesh, mat, curve };
  });

  const pktGeo = new THREE.SphereGeometry(0.06, 12, 12);
  const pktMat = new THREE.MeshBasicMaterial({ color: HEX.signal });
  const packets = beams.flatMap((b, bi) => [0, 0.5].map((k) => {
    const m = new THREE.Mesh(pktGeo, pktMat);
    stack.add(m);
    return { mesh: m, curve: b.curve, speed: 0.45 + bi * 0.07, offset: bi * 0.19 + k };
  }));

  function update(t) {
    const explode = easeOutExpo(smoothstep(explodeWindow[0], explodeWindow[1], t));
    const beamReveal = smoothstep(explodeWindow[0], explodeWindow[0] + 0.55, t);

    tierGroups.forEach(({ grp, glassMat, cfg }, idx) => {
      const tierExp = easeOutExpo(smoothstep(explodeWindow[0] + idx * 0.08, explodeWindow[1] + idx * 0.08, t));
      const floatY = Math.sin(t * 2.1 + idx * 1.1) * 0.03 * explode;
      grp.position.y = cfg.yStart + (cfg.yEnd - cfg.yStart) * tierExp + floatY;
      grp.rotation.y = Math.sin(t * 0.8 + idx * 0.4) * 0.04;
      glassMat.uniforms.uTime.value = t;
      glassMat.uniforms.uHighlight.value = 0.3 + 0.5 * explode;

      const holo = grp.getObjectByName("holoSphere");
      if (holo) {
        holo.rotation.y = t * 1.4;
        holo.rotation.x = t * 0.7;
      }
    });

    beams.forEach(({ mesh, mat }) => {
      mesh.scale.y = 0.45 + 0.55 * explode;
      mat.uniforms.uTime.value = t;
      mat.uniforms.uGlow.value = 1.45 * beamReveal;
    });

    packets.forEach((p) => {
      const u = (t * p.speed + p.offset) % 1;
      const pt = p.curve.getPointAt(u);
      p.mesh.position.set(pt.x, pt.y * (0.45 + 0.55 * explode), pt.z);
      p.mesh.scale.setScalar(0.75 + 0.35 * Math.sin(t * 8 + p.offset * 12));
    });
  }

  return { group: stack, tierGroups, beams, packets, update };
}
