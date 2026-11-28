/**
 * Scene 1 — Opening Hook (0.00s - 3.55s)
 * Cinematic 3D AI Processor surrounded by floating 3D video frames,
 * moving data particles, animated energy rings, and an engaging camera push-in.
 */
import {
  THREE,
  RoundedBoxGeometry,
  EffectComposer,
  RenderPass,
  UnrealBloomPass,
  OutputPass,
} from "../vendor/three-kit.mjs";
import {
  createThreeStage,
  easeInOutCubic,
  easeOutExpo,
  smoothstep,
} from "../vendor/hf-motion-kit.mjs";
import {
  createDataFlowShaderMaterial,
  createFresnelGlassMaterial,
  createTechGridShaderMaterial,
} from "../vendor/hf-shaders.mjs";
import {
  addPrecisionLighting,
  createCanvasTexture,
  createSeededParticleField,
  createWireframeConstellation,
  roundRectPath,
} from "./scene-utils.mjs";

function makeProcessorTexture() {
  return createCanvasTexture(768, 768, (g, W, H) => {
    g.fillStyle = "#111116";
    g.fillRect(0, 0, W, H);

    // Fine PCB trace grid
    g.strokeStyle = "rgba(99, 102, 241, 0.24)";
    g.lineWidth = 2;
    for (let k = 64; k < W; k += 64) {
      g.beginPath();
      g.moveTo(k, 40);
      g.lineTo(k, H - 40);
      g.stroke();
      g.beginPath();
      g.moveTo(40, k);
      g.lineTo(W - 40, k);
      g.stroke();
    }

    // Radial circuit leads from center socket
    g.strokeStyle = "rgba(34, 211, 238, 0.45)";
    g.lineWidth = 3;
    for (let i = -3; i <= 3; i++) {
      const off = i * 54;
      g.beginPath();
      g.moveTo(W / 2 + off, 70);
      g.lineTo(W / 2 + off, H - 70);
      g.stroke();
      g.beginPath();
      g.moveTo(70, H / 2 + off);
      g.lineTo(W - 70, H / 2 + off);
      g.stroke();
    }

    // Outer frame & pins
    g.strokeStyle = "#22D3EE";
    g.lineWidth = 6;
    roundRectPath(g, 42, 42, W - 84, H - 84, 34);
    g.stroke();

    // Inner die socket plate
    g.fillStyle = "#09090B";
    roundRectPath(g, 190, 190, W - 380, H - 380, 28);
    g.fill();
    g.strokeStyle = "#818CF8";
    g.lineWidth = 4;
    g.stroke();

    g.fillStyle = "#22D3EE";
    g.font = '700 34px "JetBrains Mono", monospace';
    g.fillText("AI-NPU // CORE", 232, 650);
  }).tex;
}

function makeVideoFrameTexture(spec) {
  return createCanvasTexture(512, 340, (g, W, H) => {
    g.fillStyle = "#111116";
    g.fillRect(0, 0, W, H);

    // Subtle header gradient
    const grad = g.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, "rgba(99, 102, 241, 0.25)");
    grad.addColorStop(1, "rgba(34, 211, 238, 0.16)");
    g.fillStyle = grad;
    g.fillRect(0, 0, W, 70);

    g.strokeStyle = spec.accent;
    g.lineWidth = 5;
    roundRectPath(g, 5, 5, W - 10, H - 10, 22);
    g.stroke();

    // Header badge
    g.fillStyle = spec.accent;
    g.font = '700 24px "JetBrains Mono", monospace';
    g.fillText(spec.code, 26, 44);

    g.fillStyle = "#F4F4F5";
    g.font = '700 30px "Space Grotesk", sans-serif';
    g.fillText(spec.title, 26, 122);

    // Mini timeline bars & waveform preview
    const bars = [0.45, 0.85, 0.65, 0.95, 0.55, 0.78];
    bars.forEach((v, i) => {
      g.fillStyle = i % 2 === 0 ? "#6366F1" : "#22D3EE";
      roundRectPath(g, 26 + i * 76, 165, 62, 26, 6);
      g.fill();
      g.fillStyle = "rgba(34, 211, 238, 0.45)";
      const wh = Math.round(v * 68);
      roundRectPath(g, 26 + i * 76, 294 - wh, 42, wh, 5);
      g.fill();
    });
  }).tex;
}

export function mountHook3D({ canvas, timeline, duration = 3.55 }) {
  const camera = new THREE.PerspectiveCamera(35, 1080 / 1920, 0.1, 100);
  camera.position.set(-2.8, 4.1, 14.4);
  camera.lookAt(0, -0.52, 0);

  return createThreeStage(
    THREE,
    { EffectComposer, RenderPass, UnrealBloomPass, OutputPass },
    {
      canvas,
      width: 1080,
      height: 1920,
      readyKey: "hook_3d",
      clearColor: 0x09090b,
      exposure: 1.04,
      bloom: { strength: 0.30, radius: 0.28, threshold: 0.80 },
      camera,
      seed: 1011,
      duration,
      timeline,
      buildScene: ({ scene }) => {
        addPrecisionLighting(scene);

        // Background precision floor grid + ambient constellation
        const gridMat = createTechGridShaderMaterial(THREE, {
          gridScale: 1.05,
          fadeRadius: 15.0,
        });
        const floor = new THREE.Mesh(new THREE.PlaneGeometry(42, 42), gridMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.set(0, -3.2, 0);
        scene.add(floor);

        const constellation = createWireframeConstellation({
          seed: 1102,
          nodeCount: 18,
          spreadX: 4.5,
          spreadY: 5.5,
          spreadZ: 2.4,
          lineOpacity: 0.16,
        });
        constellation.position.set(0, 0.2, -5.4);
        scene.add(constellation);

        // Hero processor rig shifted slightly lower so it projects cleanly into y: 500..1070
        const rig = new THREE.Group();
        rig.position.set(0, -0.34, 0);
        scene.add(rig);

        // 1. Processor substrate board
        const pcbTex = makeProcessorTexture();
        const pcbSideMat = new THREE.MeshStandardMaterial({
          color: 0x18181b,
          metalness: 0.5,
          roughness: 0.5,
        });
        const pcbTopMat = new THREE.MeshStandardMaterial({
          map: pcbTex,
          metalness: 0.2,
          roughness: 0.52,
          emissive: new THREE.Color(0x22d3ee),
          emissiveIntensity: 0.08,
        });
        const pcbGeo = new RoundedBoxGeometry(2.55, 0.18, 2.55, 4, 0.05);
        const pcb = new THREE.Mesh(pcbGeo, [
          pcbSideMat,
          pcbSideMat,
          pcbTopMat,
          pcbSideMat,
          pcbSideMat,
          pcbSideMat,
        ]);
        pcb.position.y = -0.38;
        rig.add(pcb);

        // Perimeter glowing I/O pins around the substrate
        const pinGeo = new THREE.BoxGeometry(0.09, 0.11, 0.16);
        const pinMatCyan = new THREE.MeshStandardMaterial({
          color: 0x22d3ee,
          emissive: 0x22d3ee,
          emissiveIntensity: 0.75,
          roughness: 0.48,
        });
        const pinMatIndigo = new THREE.MeshStandardMaterial({
          color: 0x818cf8,
          emissive: 0x6366f1,
          emissiveIntensity: 0.65,
          roughness: 0.48,
        });
        for (let i = -3; i <= 3; i++) {
          const offset = i * 0.31;
          for (const side of [-1, 1]) {
            const p1 = new THREE.Mesh(pinGeo, i % 2 === 0 ? pinMatCyan : pinMatIndigo);
            p1.position.set(offset, -0.35, side * 1.31);
            rig.add(p1);

            const p2 = new THREE.Mesh(pinGeo, i % 2 === 0 ? pinMatIndigo : pinMatCyan);
            p2.rotation.y = Math.PI / 2;
            p2.position.set(side * 1.31, -0.35, offset);
            rig.add(p2);
          }
        }

        // 2. Central AI Die Housing (Fresnel Glass Cube + Inner Tensor Core)
        const dieGlassMat = createFresnelGlassMaterial(THREE, {
          baseColor: 0x111118,
          rimColor: 0x6366f1,
          signalColor: 0x22d3ee,
          opacity: 0.56,
          rimPower: 2.1,
          sheenSpeed: 0.65,
        });
        const dieCube = new THREE.Mesh(
          new RoundedBoxGeometry(1.22, 0.92, 1.22, 4, 0.12),
          dieGlassMat,
        );
        dieCube.position.y = 0.16;
        rig.add(dieCube);

        // Inner rotating neural wireframe shell + luminous core
        const wireCore = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.42, 1),
          new THREE.MeshBasicMaterial({
            color: 0x22d3ee,
            wireframe: true,
            transparent: true,
            opacity: 0.85,
          }),
        );
        wireCore.position.y = 0.16;
        rig.add(wireCore);

        const innerNucleus = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.21, 0),
          new THREE.MeshStandardMaterial({
            color: 0x6366f1,
            emissive: 0x22d3ee,
            emissiveIntensity: 1.35,
            roughness: 0.4,
            metalness: 0.3,
          }),
        );
        innerNucleus.position.y = 0.16;
        rig.add(innerNucleus);

        // 3. Animated 3D Energy Rings (concentric tilted torus rings)
        const ringSpecs = [
          { r: 1.38, tube: 0.02, tiltX: 0.38, tiltZ: -0.24, col: 0x22d3ee, speed: 0.95 },
          { r: 1.66, tube: 0.017, tiltX: -0.45, tiltZ: 0.32, col: 0x818cf8, speed: -0.75 },
          { r: 1.92, tube: 0.014, tiltX: 0.22, tiltZ: 0.46, col: 0x22d3ee, speed: 0.55 },
        ];
        const rings = ringSpecs.map((rs) => {
          const mat = new THREE.MeshStandardMaterial({
            color: rs.col,
            emissive: rs.col,
            emissiveIntensity: 0.9,
            roughness: 0.45,
            metalness: 0.35,
            transparent: true,
            opacity: 0.88,
          });
          const mesh = new THREE.Mesh(new THREE.TorusGeometry(rs.r, rs.tube, 12, 96), mat);
          mesh.position.y = 0.14;
          mesh.rotation.set(rs.tiltX, 0, rs.tiltZ);
          rig.add(mesh);
          return { mesh, rs };
        });

        // 4. Floating 3D Video Frame Cards orbiting in depth + glowing data conduits
        const frameSpecs = [
          { code: "01 // HOOK", title: "Timeline Cut", accent: "#22D3EE", angle: -2.35, rad: 2.05, y: 0.72 },
          { code: "02 // SYNC", title: "Word Captions", accent: "#818CF8", angle: -0.68, rad: 2.12, y: 0.58 },
          { code: "03 // 3D FX", title: "Motion Mesh", accent: "#22D3EE", angle: 0.75, rad: 2.0, y: -0.48 },
          { code: "04 // AUDIO", title: "SFX + LUFS", accent: "#10B981", angle: 2.35, rad: 2.08, y: -0.42 },
          { code: "05 // MP4", title: "9:16 Master", accent: "#6366F1", angle: 3.1, rad: 2.18, y: 0.22 },
        ];

        const frameGeo = new RoundedBoxGeometry(1.18, 0.78, 0.07, 3, 0.04);
        const frameBackMat = new THREE.MeshStandardMaterial({
          color: 0x141418,
          metalness: 0.42,
          roughness: 0.55,
        });
        const packetGeo = new THREE.SphereGeometry(0.055, 12, 12);
        const packetMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });

        const frames = frameSpecs.map((fs, idx) => {
          const grp = new THREE.Group();
          const tex = makeVideoFrameTexture(fs);
          const faceMat = new THREE.MeshStandardMaterial({
            map: tex,
            metalness: 0.08,
            roughness: 0.52,
            emissive: new THREE.Color(fs.accent),
            emissiveIntensity: 0.08,
          });
          const card = new THREE.Mesh(frameGeo, [
            frameBackMat,
            frameBackMat,
            frameBackMat,
            frameBackMat,
            faceMat,
            frameBackMat,
          ]);
          grp.add(card);

          const x0 = Math.cos(fs.angle) * fs.rad;
          const z0 = Math.sin(fs.angle) * fs.rad;
          grp.position.set(x0, fs.y, z0);
          rig.add(grp);

          // Glowing data conduit from processor core to each floating video frame
          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0.14, 0),
            new THREE.Vector3(x0 * 0.45, fs.y * 0.45 + 0.35, z0 * 0.45),
            new THREE.Vector3(x0 * 0.92, fs.y, z0 * 0.92),
          ]);
          const flowMat = createDataFlowShaderMaterial(THREE, {
            pulseColor: new THREE.Color(fs.accent).getHex(),
            accentColor: 0x6366f1,
            speed: 0.9 + idx * 0.12,
            pulseCount: 2.0,
            pulseWidth: 0.15,
            baseOpacity: 0.22,
            glowIntensity: 1.9,
            phaseOffset: idx * 0.2,
          });
          const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.018, 8, false), flowMat);
          rig.add(tube);

          const pkt = new THREE.Mesh(packetGeo, packetMat);
          rig.add(pkt);

          return { grp, fs, curve, flowMat, pkt, idx };
        });

        // 5. Moving 3D Data Particle Field
        const particleField = createSeededParticleField(160, {
          seed: 1402,
          radiusX: 4.4,
          radiusY: 3.8,
          radiusZ: 4.4,
          centerY: 0.2,
          size: 0.055,
          opacity: 0.78,
        });
        rig.add(particleField.points);

        return function poseAt(t) {
          const push = easeInOutCubic(smoothstep(0.0, duration, t));
          const popReveal = easeOutExpo(smoothstep(1.15, 2.25, t));

          // Engaging camera push-in + smooth azimuth orbit
          const camAz = -0.32 + push * 0.48;
          const camDist = 14.4 - push * 3.1;
          camera.position.set(
            Math.sin(camAz) * camDist,
            4.1 - push * 0.75,
            Math.cos(camAz) * camDist,
          );
          camera.lookAt(0, -0.52 + push * 0.08, 0);

          gridMat.uniforms.uTime.value = t;
          particleField.update(t);

          // Processor core animation
          dieGlassMat.uniforms.uTime.value = t;
          dieGlassMat.uniforms.uHighlight.value = 0.25 + 0.65 * popReveal;
          wireCore.rotation.y = t * 1.15;
          wireCore.rotation.x = t * 0.55;
          innerNucleus.rotation.y = -t * 1.65;
          innerNucleus.scale.setScalar(0.92 + 0.18 * Math.sin(t * 4.5));

          // Energy rings rotate continuously
          rings.forEach(({ mesh, rs }, idx) => {
            mesh.rotation.y = t * rs.speed;
            mesh.rotation.x = rs.tiltX + Math.sin(t * 1.2 + idx) * 0.08;
            mesh.scale.setScalar(0.95 + 0.06 * popReveal);
          });

          // Floating video frames orbit gently and face the camera cleanly
          frames.forEach(({ grp, fs, curve, flowMat, pkt, idx }) => {
            const ang = fs.angle + t * 0.18;
            const r = fs.rad - popReveal * 0.25;
            const px = Math.cos(ang) * r;
            const pz = Math.sin(ang) * r;
            const py = fs.y + Math.sin(t * 2.1 + idx * 1.2) * 0.09;
            grp.position.set(px, py, pz);
            grp.lookAt(camera.position.x * 0.45, py + 0.5, camera.position.z * 0.85);

            flowMat.uniforms.uTime.value = t;
            const u = (t * (0.55 + idx * 0.06) + idx * 0.2) % 1;
            const pt = curve.getPointAt(u);
            pkt.position.copy(pt);
            pkt.scale.setScalar(0.75 + 0.35 * Math.sin(t * 8 + idx));
          });

          constellation.rotation.y = t * 0.06;
        };
      },
    },
  );
}
