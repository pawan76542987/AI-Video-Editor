/**
 * Scene 4 Background Stage — Voice to Video 3D Ambient Engine (10.75s - 14.42s, dur = 3.67s)
 * Provides a perspective 3D precision grid, animated vertical 3D waveform pillars along
 * the flanks, and sweeping 3D particle conduits synchronized to the 6 pipeline stages.
 */
import {
  THREE,
  RoundedBoxGeometry,
  EffectComposer,
  RenderPass,
  UnrealBloomPass,
  OutputPass,
} from "../vendor/three-kit.mjs";
import { createThreeStage, easeInOutCubic, smoothstep } from "../vendor/hf-motion-kit.mjs";
import { createDataFlowShaderMaterial, createTechGridShaderMaterial } from "../vendor/hf-shaders.mjs";
import { addPrecisionLighting, createSeededParticleField } from "./scene-utils.mjs";

export function mountVoicePipeline3D({ canvas, timeline, duration = 3.67 }) {
  const camera = new THREE.PerspectiveCamera(36, 1080 / 1920, 0.1, 100);
  camera.position.set(0, 2.2, 11.5);
  camera.lookAt(0, -0.35, 0);

  return createThreeStage(
    THREE,
    { EffectComposer, RenderPass, UnrealBloomPass, OutputPass },
    {
      canvas,
      width: 1080,
      height: 1920,
      readyKey: "voice_pipe_3d",
      clearColor: 0x09090b,
      exposure: 1.0,
      bloom: { strength: 0.34, radius: 0.3, threshold: 0.8 },
      camera,
      seed: 4044,
      duration,
      timeline,
      buildScene: ({ scene }) => {
        addPrecisionLighting(scene);

        const gridMat = createTechGridShaderMaterial(THREE, {
          gridScale: 0.95,
          fadeRadius: 15.0,
        });
        const floor = new THREE.Mesh(new THREE.PlaneGeometry(42, 42), gridMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.set(0, -3.2, 0);
        scene.add(floor);

        // Subtle curved 3D data conduits sweeping in deep Z behind the 6-stage pipeline
        const arcSpecs = [
          { x0: -2.4, x1: 2.2, z: -2.6, col: 0x6366f1 },
          { x0: 2.4, x1: -2.2, z: -3.2, col: 0x22d3ee },
          { x0: -1.8, x1: 1.8, z: -3.8, col: 0x10b981 },
        ];
        const arcMats = arcSpecs.map((as, idx) => {
          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(as.x0, 2.8, as.z),
            new THREE.Vector3(as.x0 * 0.3, 0.9, as.z + 0.8),
            new THREE.Vector3(as.x1 * 0.4, -0.8, as.z + 0.5),
            new THREE.Vector3(as.x1, -2.6, as.z),
          ]);
          const mat = createDataFlowShaderMaterial(THREE, {
            pulseColor: as.col,
            accentColor: 0x6366f1,
            speed: 0.72 + idx * 0.14,
            pulseCount: 2.5,
            pulseWidth: 0.16,
            baseOpacity: 0.12,
            glowIntensity: 1.05,
            phaseOffset: idx * 0.33,
          });
          scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.018, 8, false), mat));
          return mat;
        });

        // Subtle 3D audio equalizer columns cleanly inside frame margins
        const eqGeo = new RoundedBoxGeometry(0.1, 0.55, 0.1, 2, 0.02);
        const eqBars = [];
        for (let i = 0; i < 10; i++) {
          const side = i < 5 ? -1 : 1;
          const k = i % 5;
          const mat = new THREE.MeshStandardMaterial({
            color: side < 0 ? 0x22d3ee : 0x6366f1,
            emissive: side < 0 ? 0x22d3ee : 0x6366f1,
            emissiveIntensity: 0.4,
            roughness: 0.5,
            transparent: true,
            opacity: 0.55,
          });
          const bar = new THREE.Mesh(eqGeo, mat);
          bar.position.set(side * (1.25 + k * 0.16), -2.55, -1.6 - k * 0.24);
          scene.add(bar);
          eqBars.push({ bar, idx: i });
        }

        const particles = createSeededParticleField(110, {
          seed: 4411,
          radiusX: 4.0,
          radiusY: 4.5,
          radiusZ: 3.5,
          size: 0.045,
          opacity: 0.62,
        });
        scene.add(particles.points);

        return function poseAt(t) {
          gridMat.uniforms.uTime.value = t;
          particles.update(t);

          const drift = easeInOutCubic(smoothstep(0, duration, t));
          camera.position.set(Math.sin(drift * Math.PI) * 0.65, 2.2 - drift * 0.35, 11.5 - drift * 0.8);
          camera.lookAt(0, -0.35, 0);

          arcMats.forEach((m) => {
            m.uniforms.uTime.value = t;
          });
          eqBars.forEach(({ bar, idx }) => {
            const s = 0.35 + 0.95 * (0.5 + 0.5 * Math.sin(t * 7.5 + idx * 0.85));
            bar.scale.y = s;
          });
        };
      },
    },
  );
}
