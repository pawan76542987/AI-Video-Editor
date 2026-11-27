/**
 * Deterministic GLSL shader factories for Dark Precision Tech 3D scenes.
 * All shaders are purely driven by `uTime` uniform (zero internal clocks) and NaN-safe.
 */

export function createDataFlowShaderMaterial(THREE, opts = {}) {
  const {
    baseColor = 0x1e293b,
    pulseColor = 0x22d3ee,
    coreColor = 0xffffff,
    accentColor = 0x6366f1,
    speed = 0.65,
    pulseCount = 3.0,
    pulseWidth = 0.16,
    baseOpacity = 0.28,
    glowIntensity = 2.4,
    phaseOffset = 0.0,
  } = opts;

  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uSpeed: { value: speed },
      uPulseCount: { value: pulseCount },
      uPulseWidth: { value: Math.max(0.02, pulseWidth) },
      uBaseOpacity: { value: baseOpacity },
      uGlow: { value: glowIntensity },
      uPhase: { value: phaseOffset },
      uBaseColor: { value: new THREE.Color(baseColor) },
      uPulseColor: { value: new THREE.Color(pulseColor) },
      uAccentColor: { value: new THREE.Color(accentColor) },
      uCoreColor: { value: new THREE.Color(coreColor) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uSpeed;
      uniform float uPulseCount;
      uniform float uPulseWidth;
      uniform float uBaseOpacity;
      uniform float uGlow;
      uniform float uPhase;
      uniform vec3 uBaseColor;
      uniform vec3 uPulseColor;
      uniform vec3 uAccentColor;
      uniform vec3 uCoreColor;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;

      void main() {
        float flow = fract(vUv.x * uPulseCount - uTime * uSpeed + uPhase);
        float d = min(flow, 1.0 - flow);
        float pulse = exp(-pow(d / max(0.015, uPulseWidth), 2.0));
        float tail = smoothstep(0.45, 0.0, flow) * 0.45;
        float rim = 1.0 - abs(dot(normalize(vNormalView), normalize(vViewPos)));
        rim = pow(clamp(rim, 0.0, 1.0), 1.4);

        vec3 streamCol = mix(uAccentColor, uPulseColor, clamp(pulse * 1.2 + tail * 0.5, 0.0, 1.0));
        vec3 col = uBaseColor * (0.45 + 0.45 * rim) + streamCol * (pulse + tail) * uGlow + uCoreColor * pow(pulse, 4.0) * (uGlow * 0.85);
        float alpha = clamp(uBaseOpacity + pulse * 0.92 + tail * 0.45, 0.0, 1.0);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

export function createTechGridShaderMaterial(THREE, opts = {}) {
  const {
    bgColor = 0x09090b,
    lineColor = 0x27272a,
    accentColor = 0x6366f1,
    signalColor = 0x22d3ee,
    gridScale = 1.5,
    fadeRadius = 18.0,
  } = opts;

  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uBgColor: { value: new THREE.Color(bgColor) },
      uLineColor: { value: new THREE.Color(lineColor) },
      uAccentColor: { value: new THREE.Color(accentColor) },
      uSignalColor: { value: new THREE.Color(signalColor) },
      uScale: { value: gridScale },
      uFadeRadius: { value: Math.max(1.0, fadeRadius) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vWorldPos = world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uBgColor;
      uniform vec3 uLineColor;
      uniform vec3 uAccentColor;
      uniform vec3 uSignalColor;
      uniform float uScale;
      uniform float uFadeRadius;
      varying vec3 vWorldPos;

      float gridLine(vec2 coord, float width) {
        vec2 g = abs(fract(coord - 0.5) - 0.5) / max(vec2(1e-4), fwidth(coord) * width);
        return 1.0 - min(min(g.x, g.y), 1.0);
      }

      void main() {
        vec2 p = vWorldPos.xz * uScale;
        float minor = gridLine(p, 1.0) * 0.38;
        float major = gridLine(p * 0.25, 1.35) * 0.72;
        float dist = length(vWorldPos.xz);
        float radialFade = exp(-pow(dist / uFadeRadius, 2.0));

        // Deterministic radial telemetry ring pulse
        float ringRadius = mod(uTime * 2.8, uFadeRadius * 0.9);
        float ring = exp(-pow((dist - ringRadius) / 0.85, 2.0)) * 0.55;

        vec3 glowCol = mix(uAccentColor, uSignalColor, clamp(ring * 1.4, 0.0, 1.0));
        vec3 col = uLineColor * (minor + major) + glowCol * ring * (minor * 0.9 + major * 1.4 + 0.08);
        float alpha = clamp((minor + major + ring * 0.35) * radialFade, 0.0, 0.85);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

export function createFresnelGlassMaterial(THREE, opts = {}) {
  const {
    baseColor = 0x18181b,
    rimColor = 0x6366f1,
    signalColor = 0x22d3ee,
    opacity = 0.88,
    rimPower = 2.6,
    sheenSpeed = 0.45,
  } = opts;

  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uBaseColor: { value: new THREE.Color(baseColor) },
      uRimColor: { value: new THREE.Color(rimColor) },
      uSignalColor: { value: new THREE.Color(signalColor) },
      uOpacity: { value: opacity },
      uRimPower: { value: rimPower },
      uSheenSpeed: { value: sheenSpeed },
      uHighlight: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewDir = normalize(-mvPos.xyz);
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uBaseColor;
      uniform vec3 uRimColor;
      uniform vec3 uSignalColor;
      uniform float uOpacity;
      uniform float uRimPower;
      uniform float uSheenSpeed;
      uniform float uHighlight;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      void main() {
        float ndv = clamp(abs(dot(normalize(vNormalView), normalize(vViewDir))), 0.0, 1.0);
        float fresnel = pow(1.0 - ndv, uRimPower);

        float sweepPos = fract(uTime * uSheenSpeed) * 2.2 - 0.6;
        float diag = (vUv.x * 0.7 + vUv.y * 0.3);
        float sheen = exp(-pow((diag - sweepPos) / 0.14, 2.0)) * 0.35;

        vec3 rim = mix(uRimColor, uSignalColor, clamp(fresnel * 0.8 + uHighlight * 0.6, 0.0, 1.0));
        vec3 col = uBaseColor + rim * (fresnel * (1.1 + uHighlight * 1.4)) + uSignalColor * sheen * (0.4 + uHighlight);
        float alpha = clamp(uOpacity + fresnel * 0.12, 0.0, 1.0);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}
