import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

// ============================================================================
// 1. Scene, Camera, Renderer & Balanced Post-Processing (Midnight Ice Night)
// ============================================================================
const container = document.getElementById('canvas-container');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x030b1f);
scene.fog = new THREE.FogExp2(0x030b1f, 0.014);

const camera = new THREE.PerspectiveCamera(
  48,
  window.innerWidth / window.innerHeight,
  0.1,
  200
);
camera.position.set(0, 5.8, 23.5);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
container.appendChild(renderer.domElement);

const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.72,
  0.46,
  0.44
);
composer.addPass(bloomPass);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.target.set(0, 5.4, 0);
controls.minDistance = 8;
controls.maxDistance = 42;
controls.maxPolarAngle = Math.PI * 0.54;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.42;

// ============================================================================
// 2. Main Morphable Ice-Blue Particle Tree (85,000 Ultra-Dense Radiant Particles!)
// ============================================================================
const PARTICLE_COUNT = 85000;
const TREE_HEIGHT = 11.8;
const TREE_BASE_Y = 0.45; // leaves clean room for visible sapphire trunk + snowy ground
const TREE_TOP_Y = TREE_BASE_Y + TREE_HEIGHT;

const shapes = {
  ambient: new Float32Array(PARTICLE_COUNT * 3),
  nebula: new Float32Array(PARTICLE_COUNT * 3),
  heart: new Float32Array(PARTICLE_COUNT * 3),
  snowflake: new Float32Array(PARTICLE_COUNT * 3),
  tree: new Float32Array(PARTICLE_COUNT * 3),
};

const colors = new Float32Array(PARTICLE_COUNT * 3);
const sizes = new Float32Array(PARTICLE_COUNT);
const randoms = new Float32Array(PARTICLE_COUNT * 3);
const tendrilFlag = new Float32Array(PARTICLE_COUNT);

// Bright Luminous Sapphire & Electric-Cyan Canopy + Pure Snow Edges
const cDeepNavy = new THREE.Color('#1850d6');
const cSapphire = new THREE.Color('#2988ff');
const cElectricBlue = new THREE.Color('#52c6ff');
const cIceCyan = new THREE.Color('#9cf4ff');
const cFrostWhite = new THREE.Color('#f6fdff');
const cPureSnow = new THREE.Color('#ffffff');

function generateShapes() {
  const tmpColor = new THREE.Color();

  // Dedicated 5-layer ultra-dense allocation (85,000 total):
  // 1. Lush Blue Pine Canopy (50,000 particles — dense radiant royal/electric-blue fronds)
  // 2. Crisp Snow-Frosted Branch Edges (9,500 particles — fluffy white snow rim on every tier!)
  // 3. Vertical Clustered Hanging Wisps / "竖着的一簇一簇的须须" (18,200 particles — 130 multi-strand tufts!)
  // 4. Sparkling Sapphire Tree Trunk (2,800 particles)
  // 5. Subtle Frost Mist Floor (4,500 particles)
  const CANOPY_END = 50000;
  const SNOW_EDGE_END = CANOPY_END + 9500;
  const CLUSTER_COUNT = 130;
  const STRANDS_PER_CLUSTER = 5;
  const TOTAL_STRANDS = CLUSTER_COUNT * STRANDS_PER_CLUSTER; // 650 vertical strands grouped into 130 tufts!
  const TENDRIL_PARTICLES = 18200; // 28 particles per vertical strand
  const TENDRIL_END = SNOW_EDGE_END + TENDRIL_PARTICLES;
  const TRUNK_END = TENDRIL_END + 2800;

  const TIERS = 9.0;

  // Build 95 rich vertical clusters ("一簇一簇"), each with 5 closely bundled vertical drooping wisps
  const strands = [];
  for (let cIdx = 0; cIdx < CLUSTER_COUNT; cIdx++) {
    // Concentrate clusters nicely across lower-to-upper middle of the tree
    const hNorm = 0.06 + Math.pow(Math.random(), 0.88) * 0.82;
    const tierIdx = Math.floor(hNorm * TIERS);
    const tierPhase = (hNorm * TIERS) % 1.0;
    const tierFlare = 0.48 + 0.58 * Math.pow(1.0 - tierPhase, 0.72);
    const coneProfile = Math.pow(1.0 - hNorm * 0.95, 1.12);
    const maxR = coneProfile * 5.75 * tierFlare;

    const radial = 0.48 + Math.random() * 0.52;
    const baseAngle = Math.random() * Math.PI * 2;
    const boughClusters = 9.0 + Math.floor((1.0 - hNorm) * 5.0);
    const boughWave = 1.0 + 0.16 * Math.sin(baseAngle * boughClusters + tierIdx * 1.4);

    const cx = Math.cos(baseAngle) * maxR * radial * boughWave;
    const cy = TREE_BASE_Y + hNorm * TREE_HEIGHT;
    const cz = Math.sin(baseAngle) * maxR * radial * boughWave;
    const baseLen = (0.95 + Math.random() * 1.35) * (1.0 - hNorm * 0.35);

    for (let s = 0; s < STRANDS_PER_CLUSTER; s++) {
      // Bundle 5 vertical strands tightly together in a tuft, staggered in length (center longest!)
      const localA = (s / STRANDS_PER_CLUSTER) * Math.PI * 2 + Math.random() * 0.4;
      const offsetR = s === 0 ? 0.03 : 0.10 + Math.random() * 0.14;
      const lenFactor = s === 0 ? 1.15 : 0.65 + Math.random() * 0.42;
      strands.push({
        x: cx + Math.cos(localA) * offsetR,
        y: cy + (Math.random() - 0.5) * 0.16,
        z: cz + Math.sin(localA) * offsetR,
        length: baseLen * lenFactor,
        driftX: Math.cos(localA) * (0.04 + Math.random() * 0.08),
        driftZ: Math.sin(localA) * (0.04 + Math.random() * 0.08),
        brightTip: Math.random() < 0.65,
      });
    }
  }

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const i3 = i * 3;
    randoms[i3] = Math.random();
    randoms[i3 + 1] = Math.random();
    randoms[i3 + 2] = Math.random();
    tendrilFlag[i] = 0.0;

    // Shape 0: Ambient Floating Frost Dust (Intro)
    shapes.ambient[i3] = (Math.random() - 0.5) * 38.0;
    shapes.ambient[i3 + 1] = Math.random() * 22.0 - 3.0;
    shapes.ambient[i3 + 2] = (Math.random() - 0.5) * 28.0;

    // Shape A: Swirling Cosmic Nebula
    const arm = i % 3;
    const radiusNeb = 2.0 + Math.pow(Math.random(), 0.72) * 14.5;
    const spinAngle = radiusNeb * 0.55 + (arm * Math.PI * 2) / 3;
    const scatter = (Math.random() - 0.5) * (1.2 + radiusNeb * 0.25);
    shapes.nebula[i3] = Math.cos(spinAngle) * radiusNeb + scatter;
    shapes.nebula[i3 + 1] =
      5.2 +
      (Math.random() - 0.5) * 6.5 * Math.exp(-radiusNeb * 0.08) +
      (Math.random() - 0.5) * 1.4;
    shapes.nebula[i3 + 2] =
      Math.sin(spinAngle) * radiusNeb + (Math.random() - 0.5) * (1.2 + radiusNeb * 0.25);

    // Shape B: 3D Volumetric Heart
    const tHeart = Math.random() * Math.PI * 2;
    const fillHeart = Math.pow(Math.random(), 0.42);
    const hx = 16 * Math.pow(Math.sin(tHeart), 3);
    const hy =
      13 * Math.cos(tHeart) -
      5 * Math.cos(2 * tHeart) -
      2 * Math.cos(3 * tHeart) -
      Math.cos(4 * tHeart);
    const hz = (Math.random() - 0.5) * 7.5 * Math.sqrt(Math.max(0.05, 1 - fillHeart * 0.5));
    const scaleH = 0.29 * fillHeart;
    shapes.heart[i3] = hx * scaleH;
    shapes.heart[i3 + 1] = hy * scaleH + 5.8;
    shapes.heart[i3 + 2] = hz * scaleH * 1.15;

    // Shape C: 6-Fold Crystalline Snowflake
    const branch = Math.floor(Math.random() * 6);
    const branchAngle = (branch * Math.PI) / 3;
    const distSnow = Math.pow(Math.random(), 0.75) * 6.8;
    let sx = Math.cos(branchAngle) * distSnow;
    let sy = Math.sin(branchAngle) * distSnow;
    if (Math.random() < 0.52 && distSnow > 1.2) {
      const side = Math.random() < 0.5 ? 1 : -1;
      const twigAngle = branchAngle + side * (Math.PI / 3);
      const twigLen = Math.random() * (6.8 - distSnow) * 0.55;
      sx += Math.cos(twigAngle) * twigLen;
      sy += Math.sin(twigAngle) * twigLen;
    } else {
      const jitter = (Math.random() - 0.5) * 0.35;
      sx += -Math.sin(branchAngle) * jitter;
      sy += Math.cos(branchAngle) * jitter;
    }
    const sz = (Math.random() - 0.5) * 0.75 * (1 - distSnow / 8.0);
    shapes.snowflake[i3] = sx;
    shapes.snowflake[i3 + 1] = sy + 5.8;
    shapes.snowflake[i3 + 2] = sz;

    // ---------------------------------------------------------
    // Shape D: Rich Blue Canopy + Crisp Snow Edges + Ground Reflection
    // ---------------------------------------------------------
    if (i < CANOPY_END) {
      // 1. Rich Sapphire & Electric-Blue Particle Canopy ("蓝色粒子树冠")
      const hNorm = Math.pow(Math.random(), 0.86);
      const yBase = TREE_BASE_Y + hNorm * TREE_HEIGHT;

      const tierIndex = Math.floor(hNorm * TIERS);
      const tierPhase = (hNorm * TIERS) % 1.0;
      const tierFlare = 0.45 + 0.62 * Math.pow(1.0 - tierPhase, 0.72);
      const coneProfile = Math.pow(1.0 - hNorm * 0.96, 1.12);
      const maxR = coneProfile * 5.75 * tierFlare;

      const radialShell = 0.38 + 0.62 * Math.pow(Math.random(), 0.42);
      const r = maxR * radialShell;
      const angle = Math.random() * Math.PI * 2;

      const boughClusters = 9.0 + Math.floor((1.0 - hNorm) * 5.0);
      const boughWave = 1.0 + 0.16 * Math.sin(angle * boughClusters + tierIndex * 1.4);
      const droop = -0.45 * radialShell * (1.0 - hNorm * 0.55) + Math.pow(radialShell, 4.0) * 0.12;

      shapes.tree[i3] = Math.cos(angle) * r * boughWave;
      shapes.tree[i3 + 1] = yBase + droop;
      shapes.tree[i3 + 2] = Math.sin(angle) * r * boughWave;

      if (radialShell < 0.62) {
        tmpColor.copy(cDeepNavy).lerp(cSapphire, Math.random());
        sizes[i] = 0.58 + Math.pow(Math.random(), 2.8) * 1.15;
      } else if (radialShell > 0.85 && Math.random() < 0.4) {
        tmpColor.copy(cElectricBlue).lerp(cIceCyan, 0.45 + Math.random() * 0.55);
        sizes[i] = 0.65 + Math.pow(Math.random(), 2.5) * 1.35;
      } else {
        tmpColor.copy(cSapphire).lerp(cElectricBlue, 0.3 + radialShell * 0.7);
        sizes[i] = 0.62 + Math.pow(Math.random(), 2.8) * 1.3;
      }
    } else if (i < SNOW_EDGE_END) {
      // 2. Sculpted Fluffy Pure-White Snow-Frosted Branch Edges ("积雪边缘")!
      // Distributed explicitly along the scalloped outer upper ridge of all 9 pine tiers
      const tierIdx = Math.floor(Math.pow(Math.random(), 0.78) * TIERS);
      const hNorm = Math.min(0.96, (tierIdx + 0.04 + Math.random() * 0.11) / TIERS);
      const tierPhase = (hNorm * TIERS) % 1.0;
      const tierFlare = 0.45 + 0.62 * Math.pow(1.0 - tierPhase, 0.72);
      const coneProfile = Math.pow(1.0 - hNorm * 0.96, 1.12);
      const maxR = coneProfile * 5.75 * tierFlare;

      // Concentrate thickly along the outer snow-draped lip (0.78 -> 1.04)
      const radialShell = 0.78 + Math.random() * 0.26;
      const angle = Math.random() * Math.PI * 2;
      const boughClusters = 9.0 + Math.floor((1.0 - hNorm) * 5.0);
      const boughWave = 1.0 + 0.16 * Math.sin(angle * boughClusters + tierIdx * 1.4);
      const droop = -0.45 * Math.min(1.0, radialShell) * (1.0 - hNorm * 0.55) + 0.22; // sits right ON TOP of each bough!

      const puff = (Math.random() - 0.5) * 0.18;
      shapes.tree[i3] = Math.cos(angle) * maxR * radialShell * boughWave + puff;
      shapes.tree[i3 + 1] = TREE_BASE_Y + hNorm * TREE_HEIGHT + droop + (Math.random() - 0.3) * 0.18;
      shapes.tree[i3 + 2] = Math.sin(angle) * maxR * radialShell * boughWave + puff;

      tmpColor.copy(cPureSnow).lerp(cFrostWhite, Math.random() * 0.35);
      sizes[i] = 0.88 + Math.random() * 1.05;
    } else if (i < TENDRIL_END) {
      // 3. Vertical Clustered Hanging Wisps ("竖着的一簇一簇的须须状")
      const localIdx = i - SNOW_EDGE_END;
      const st = strands[localIdx % TOTAL_STRANDS];
      const step = Math.floor(localIdx / TOTAL_STRANDS) / (TENDRIL_PARTICLES / TOTAL_STRANDS);
      // Taper slightly narrower toward the vertical tip
      const jitter = (Math.random() - 0.5) * (0.045 * (1.0 - step * 0.5));

      shapes.tree[i3] = st.x + st.driftX * step + jitter;
      shapes.tree[i3 + 1] = Math.max(TREE_BASE_Y - 0.15, st.y - step * st.length);
      shapes.tree[i3 + 2] = st.z + st.driftZ * step + jitter;

      tendrilFlag[i] = 0.12 + step * 0.88;

      // Vertical color gradient: deep sapphire root -> electric ice-cyan -> glowing frost-white tip!
      tmpColor.copy(cSapphire).lerp(cElectricBlue, Math.min(1.0, step * 1.2));
      if (step > 0.5) {
        tmpColor.lerp(cIceCyan, (step - 0.5) * 1.7);
      }
      if (step > 0.82 && st.brightTip) {
        tmpColor.lerp(cPureSnow, 0.78);
        sizes[i] = 0.9 + Math.random() * 0.5;
      } else {
        sizes[i] = 0.55 + (1.0 - step * 0.3) * 0.42;
      }
    } else if (i < TRUNK_END) {
      // 4. Sparkling Sapphire Tree Trunk
      const hT = Math.random();
      const flareRoot = Math.pow(1.0 - hT, 2.6) * 1.25;
      const trunkR = (0.58 + flareRoot) * (0.45 + 0.55 * Math.sqrt(Math.random()));
      const aT = Math.random() * Math.PI * 2;
      shapes.tree[i3] = Math.cos(aT) * trunkR;
      shapes.tree[i3 + 1] = -1.25 + hT * 2.55;
      shapes.tree[i3 + 2] = Math.sin(aT) * trunkR;

      if (hT < 0.2) {
        tmpColor.copy(cIceCyan).lerp(cPureSnow, 0.72);
      } else {
        tmpColor.copy(cDeepNavy).lerp(cElectricBlue, 0.35 + Math.random() * 0.55);
        if (Math.random() < 0.25) tmpColor.lerp(cFrostWhite, 0.6);
      }
      sizes[i] = 0.55 + Math.random() * 0.85;
    } else {
      // 5. Subtle Outer Frost-Mist Floor Particles (kept soft & understated)
      const rFloor = 0.6 + Math.pow(Math.random(), 0.78) * 14.5;
      const aFloor = Math.random() * Math.PI * 2;
      shapes.tree[i3] = Math.cos(aFloor) * rFloor;
      shapes.tree[i3 + 1] = -1.45 + (Math.random() - 0.5) * 0.08;
      shapes.tree[i3 + 2] = Math.sin(aFloor) * rFloor;

      if (rFloor < 2.2) {
        tmpColor.copy(cIceCyan).lerp(cFrostWhite, 0.45);
        sizes[i] = 0.45 + Math.random() * 0.55;
      } else {
        tmpColor.copy(cDeepNavy).lerp(cSapphire, Math.random() * 0.75);
        sizes[i] = 0.32 + Math.random() * 0.55;
      }
    }

    colors[i3] = tmpColor.r;
    colors[i3 + 1] = tmpColor.g;
    colors[i3 + 2] = tmpColor.b;
  }
}

generateShapes();

const geometry = new THREE.BufferGeometry();
const currentPositions = new Float32Array(shapes.ambient);
const targetPositions = new Float32Array(shapes.ambient);

geometry.setAttribute('position', new THREE.BufferAttribute(currentPositions, 3));
geometry.setAttribute('aTarget', new THREE.BufferAttribute(targetPositions, 3));
geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
geometry.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 3));
geometry.setAttribute('aTendril', new THREE.BufferAttribute(tendrilFlag, 1));

const particleMaterial = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uMorph: { value: 1.0 },
    uAmbientDim: { value: 1.0 },
    uBurstMode: { value: 0.0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    uPointer: { value: new THREE.Vector3(999, 999, 999) },
    uPointerActive: { value: 0.0 },
    uShockwave: { value: -10.0 },
    uShockOrigin: { value: new THREE.Vector3(0, TREE_TOP_Y + 0.75, 0) },
    uAudioPulse: { value: 0.0 },
    uRadiantAfterglow: { value: 0.0 }, // silky slow fade-out glow right after tree forms
  },
  vertexShader: /* glsl */ `
    uniform float uTime;
    uniform float uMorph;
    uniform float uAmbientDim;
    uniform float uBurstMode;
    uniform float uPixelRatio;
    uniform vec3 uPointer;
    uniform float uPointerActive;
    uniform float uShockwave;
    uniform vec3 uShockOrigin;
    uniform float uAudioPulse;
    uniform float uRadiantAfterglow;

    attribute vec3 aTarget;
    attribute vec3 aColor;
    attribute float aSize;
    attribute vec3 aRandom;
    attribute float aTendril;

    varying vec3 vColor;
    varying float vAlpha;
    varying float vSparkle;

    float easeInOutCubic(float t) {
      return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
    }

    float easeOutExpo(float t) {
      return t >= 1.0 ? 1.0 : 1.0 - pow(2.0, -9.0 * t);
    }

    void main() {
      float delay = aRandom.x * 0.24;
      float localT = clamp((uMorph - delay) / (1.0 - delay), 0.0, 1.0);
      float eased = mix(easeInOutCubic(localT), easeOutExpo(localT), uBurstMode);

      vec3 pos = mix(position, aTarget, eased);

      float midArc = sin(eased * 3.14159265);
      if (uBurstMode > 0.5) {
        vec3 burstDir = normalize(aTarget - vec3(0.0, 5.5, 0.0) + vec3(0.001));
        pos += burstDir * midArc * (2.6 + aRandom.y * 3.8);
        pos.y += midArc * (aRandom.z - 0.2) * 3.2;
      } else {
        float swirlAngle = midArc * (1.8 + aRandom.y * 2.4) * (aRandom.z > 0.5 ? 1.0 : -1.0);
        float cs = cos(swirlAngle);
        float sn = sin(swirlAngle);
        vec2 rotatedXZ = vec2(pos.x * cs - pos.z * sn, pos.x * sn + pos.z * cs);
        pos.x = mix(pos.x, rotatedXZ.x, midArc * 0.65);
        pos.z = mix(pos.z, rotatedXZ.y, midArc * 0.65);
        pos.y += midArc * (aRandom.y - 0.3) * 2.2;
      }

      float driftAmp = mix(0.035, 0.55, uAmbientDim);
      pos.x += cos(uTime * (0.45 + aRandom.y * 0.4) + aRandom.y * 6.28) * driftAmp;
      pos.y += sin(uTime * (0.65 + aRandom.x * 0.5) + aRandom.x * 6.28) * driftAmp + uAudioPulse * 0.16 * aRandom.y;
      pos.z += sin(uTime * (0.50 + aRandom.z * 0.4) + aRandom.z * 6.28) * driftAmp;

      if (aTendril > 0.01 && uAmbientDim < 0.5) {
        float sway = sin(uTime * 1.6 + pos.x * 0.9 + pos.z * 0.9) * 0.11 * aTendril;
        pos.x += sway;
        pos.z += cos(uTime * 1.35 + pos.y * 0.7) * 0.07 * aTendril;
      }

      if (uPointerActive > 0.01) {
        vec3 diff = pos - uPointer;
        float dist = length(diff);
        float radius = 3.2;
        if (dist < radius && dist > 0.001) {
          float force = pow(1.0 - dist / radius, 2.0) * uPointerActive;
          pos += normalize(diff) * force * 1.85;
          pos.y += force * 0.55;
        }
      }

      float shockBoost = 0.0;
      if (uShockwave > 0.0 && uShockwave < 24.0) {
        float dShock = length(pos - uShockOrigin);
        float ring = exp(-pow((dShock - uShockwave) * 1.15, 2.0));
        shockBoost = ring;
        vec3 pushDir = normalize(pos - uShockOrigin + vec3(0.0001));
        pos += pushDir * ring * 0.75;
      }

      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      gl_Position = projectionMatrix * mvPosition;

      float twinkle = 0.6 + 0.4 * sin(uTime * (2.2 + aRandom.y * 3.5) + aRandom.x * 31.4);
      vSparkle = pow(max(0.0, sin(uTime * 2.8 + aRandom.z * 50.0)), 8.0);

      float introKeep = mix(1.0, step(0.76, aRandom.z) * 0.85, uAmbientDim);

      float sizeFinal = aSize * (0.86 + twinkle * 0.28 + shockBoost * 1.05);
      gl_PointSize = sizeFinal * uPixelRatio * (27.5 / -mvPosition.z) * introKeep;
      gl_PointSize = clamp(gl_PointSize, 0.0, 11.5);

      vec3 col = aColor;
      col = mix(col, vec3(0.97, 0.99, 1.0), shockBoost * 0.25 + vSparkle * 0.52 + uRadiantAfterglow * 0.28);
      vColor = col * (1.68 + uRadiantAfterglow * 0.55);

      float baseAlpha = clamp(0.56 + twinkle * 0.28 + vSparkle * 0.36 + uRadiantAfterglow * 0.22, 0.0, 1.0);
      baseAlpha += aTendril * 0.18;
      vAlpha = baseAlpha * mix(1.0, 0.65, uAmbientDim);
    }
  `,
  fragmentShader: /* glsl */ `
    varying vec3 vColor;
    varying float vAlpha;
    varying float vSparkle;

    void main() {
      vec2 uv = gl_PointCoord - vec2(0.5);
      float d = length(uv);
      if (d > 0.5) discard;

      float core = exp(-d * d * 28.0);
      float starH = exp(-abs(uv.y) * 30.0) * exp(-abs(uv.x) * 7.5);
      float starV = exp(-abs(uv.x) * 30.0) * exp(-abs(uv.y) * 7.5);
      float flare = (starH + starV) * 0.45 * vSparkle;

      float intensity = core + flare;
      gl_FragColor = vec4(vColor, intensity * vAlpha);
    }
  `,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});

const particleSystem = new THREE.Points(geometry, particleMaterial);
particleSystem.renderOrder = 2;
scene.add(particleSystem);

// Slimmer dark navy inner pine occlusion cone: blocks only far back-side particles
// while letting all lush mid-layer front blue canopy particles shine through!
const coreConeGeo = new THREE.ConeGeometry(2.75, TREE_HEIGHT * 0.90, 32, 1, true);
const coreConeMat = new THREE.MeshBasicMaterial({
  color: 0x030c24,
  transparent: true,
  opacity: 0.0,
  depthWrite: true,
});
const coreCone = new THREE.Mesh(coreConeGeo, coreConeMat);
coreCone.position.set(0, TREE_BASE_Y + TREE_HEIGHT * 0.48, 0);
coreCone.renderOrder = 1;
scene.add(coreCone);

// ============================================================================
// Subtle Concentric Particle Rings + Soft Center Glow + Mirrored Tree Reflection
// ============================================================================
const FLOOR_Y = -1.42;

// 1. Delicate Faint Spiral of Fine Particles on the Mirror Floor (4,200 particles)
const RING_PARTICLES = 4200;
const FLOOR_SPIRAL_TURNS = 7.5;
const floorRingGeo = new THREE.BufferGeometry();
const frPos = new Float32Array(RING_PARTICLES * 3);
const frCol = new Float32Array(RING_PARTICLES * 3);
const frRadius = new Float32Array(RING_PARTICLES);
const frRand = new Float32Array(RING_PARTICLES);

for (let i = 0; i < RING_PARTICLES; i++) {
  const t = i / (RING_PARTICLES - 1);
  // Graceful logarithmic-like spiral winding outward from center (0.45 -> 12.8)
  const baseR = 0.45 + Math.pow(t, 1.15) * 12.35;
  const r = baseR + (Math.random() - 0.5) * (0.09 + t * 0.22);
  const a = t * Math.PI * 2 * FLOOR_SPIRAL_TURNS + (Math.random() - 0.5) * 0.08;
  frPos[i * 3] = Math.cos(a) * r;
  frPos[i * 3 + 1] = FLOOR_Y;
  frPos[i * 3 + 2] = Math.sin(a) * r;
  frRadius[i] = r;
  frRand[i] = Math.random();

  // Whisper-soft ice-blue spiral with a faint pale glow near the center
  const centerFactor = Math.exp(-r * r * 0.18);
  const c = new THREE.Color('#0f3d96')
    .lerp(new THREE.Color('#42b8f5'), 0.22 + centerFactor * 0.48)
    .lerp(new THREE.Color('#d8f4ff'), centerFactor * 0.55);
  frCol[i * 3] = c.r;
  frCol[i * 3 + 1] = c.g;
  frCol[i * 3 + 2] = c.b;
}
floorRingGeo.setAttribute('position', new THREE.BufferAttribute(frPos, 3));
floorRingGeo.setAttribute('aColor', new THREE.BufferAttribute(frCol, 3));
floorRingGeo.setAttribute('aRadius', new THREE.BufferAttribute(frRadius, 1));
floorRingGeo.setAttribute('aRand', new THREE.BufferAttribute(frRand, 1));

const floorRingMat = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uOpacity: { value: 0.0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
  },
  vertexShader: /* glsl */ `
    uniform float uTime;
    uniform float uPixelRatio;
    attribute vec3 aColor;
    attribute float aRadius;
    attribute float aRand;
    varying vec3 vColor;
    varying float vAlpha;

    void main() {
      vec3 p = position;
      // Subtle gentle ripple pulse traveling outward along the concentric rings
      float wave = sin(aRadius * 1.65 - uTime * 1.45);
      p.y += wave * 0.025;

      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;

      float centerGlow = exp(-aRadius * aRadius * 0.14);
      float outerFade = smoothstep(13.8, 2.5, aRadius);
      float twinkle = 0.72 + 0.28 * sin(uTime * 2.2 + aRand * 30.0);

      // Faint, understated spiral reflection: subtle center shimmer, whisper-soft outer turns
      vAlpha = (0.075 + centerGlow * 0.20 + (wave * 0.5 + 0.5) * 0.045) * outerFade * twinkle;
      vColor = aColor;
      float sz = (0.46 + centerGlow * 0.36 + aRand * 0.26);
      gl_PointSize = sz * uPixelRatio * (20.0 / -mv.z);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uOpacity;
    varying vec3 vColor;
    varying float vAlpha;
    void main() {
      vec2 uv = gl_PointCoord - 0.5;
      float d = length(uv);
      if (d > 0.5) discard;
      float core = exp(-d * d * 32.0);
      gl_FragColor = vec4(vColor, core * vAlpha * uOpacity);
    }
  `,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const floorRingPoints = new THREE.Points(floorRingGeo, floorRingMat);
floorRingPoints.renderOrder = 1;
scene.add(floorRingPoints);

// 2. Soft Mirrored Particle Reflection of the Christmas Tree beneath the Ice Plane!
const MIRROR_COUNT = 6500;
const mirrorGeo = new THREE.BufferGeometry();
const mirPos = new Float32Array(MIRROR_COUNT * 3);
const mirCol = new Float32Array(MIRROR_COUNT * 3);
const mirDepth = new Float32Array(MIRROR_COUNT);
const mirRand = new Float32Array(MIRROR_COUNT);

const TREE_SRC_LIMIT = 80500; // sample from canopy, snow edges, tendrils & trunk
for (let i = 0; i < MIRROR_COUNT; i++) {
  const srcIdx = Math.floor((i / MIRROR_COUNT) * TREE_SRC_LIMIT);
  const s3 = srcIdx * 3;
  const sx = shapes.tree[s3];
  const sy = shapes.tree[s3 + 1];
  const sz = shapes.tree[s3 + 2];

  const heightAboveFloor = Math.max(0.02, sy - FLOOR_Y);
  mirPos[i * 3] = sx;
  mirPos[i * 3 + 1] = FLOOR_Y - heightAboveFloor * 0.72; // subtly compressed perspective reflection
  mirPos[i * 3 + 2] = sz;
  mirDepth[i] = heightAboveFloor;
  mirRand[i] = Math.random();

  // Slightly cooler, softer mirrored reflection colors
  mirCol[i * 3] = colors[s3] * 0.72;
  mirCol[i * 3 + 1] = colors[s3 + 1] * 0.82;
  mirCol[i * 3 + 2] = Math.min(1.0, colors[s3 + 2] * 0.95);
}
mirrorGeo.setAttribute('position', new THREE.BufferAttribute(mirPos, 3));
mirrorGeo.setAttribute('aColor', new THREE.BufferAttribute(mirCol, 3));
mirrorGeo.setAttribute('aDepth', new THREE.BufferAttribute(mirDepth, 1));
mirrorGeo.setAttribute('aRand', new THREE.BufferAttribute(mirRand, 1));

const mirrorMat = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uOpacity: { value: 0.0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
  },
  vertexShader: /* glsl */ `
    uniform float uTime;
    uniform float uPixelRatio;
    attribute vec3 aColor;
    attribute float aDepth;
    attribute float aRand;
    varying vec3 vColor;
    varying float vAlpha;

    void main() {
      vec3 p = position;
      // Gentle liquid-mirror horizontal shimmer increases with reflection depth
      float ripple = sin(aDepth * 2.2 - uTime * 1.8 + aRand * 6.28) * 0.09 * min(1.0, aDepth * 0.2);
      p.x += ripple;
      p.z += cos(aDepth * 1.9 - uTime * 1.5 + aRand * 6.28) * 0.07 * min(1.0, aDepth * 0.2);

      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;

      // Smooth fade out as reflection goes deeper beneath the ice surface
      float depthFade = exp(-aDepth * 0.26);
      vAlpha = depthFade * (0.26 + 0.1 * sin(uTime * 2.0 + aRand * 20.0));
      vColor = aColor;
      gl_PointSize = (0.58 + aRand * 0.35) * uPixelRatio * (22.0 / -mv.z);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uOpacity;
    varying vec3 vColor;
    varying float vAlpha;
    void main() {
      vec2 uv = gl_PointCoord - 0.5;
      float d = length(uv);
      if (d > 0.5) discard;
      float core = exp(-d * d * 28.0);
      gl_FragColor = vec4(vColor, core * vAlpha * uOpacity);
    }
  `,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const mirrorTreePoints = new THREE.Points(mirrorGeo, mirrorMat);
mirrorTreePoints.renderOrder = 0;
scene.add(mirrorTreePoints);

// 3. Very subtle, restrained center-point floor glow right under the trunk base
const centerGlowGeo = new THREE.PlaneGeometry(7.5, 7.5);
const centerGlowMat = new THREE.ShaderMaterial({
  uniforms: {
    uOpacity: { value: 0.0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uOpacity;
    varying vec2 vUv;
    void main() {
      vec2 p = (vUv - 0.5) * 2.0;
      float r = length(p);
      if (r > 1.0) discard;
      float glow = exp(-r * r * 7.5);
      vec3 col = mix(vec3(0.18, 0.62, 1.0), vec3(0.88, 0.97, 1.0), glow);
      gl_FragColor = vec4(col, glow * 0.18 * uOpacity);
    }
  `,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const centerGlowMesh = new THREE.Mesh(centerGlowGeo, centerGlowMat);
centerGlowMesh.rotation.x = -Math.PI / 2;
centerGlowMesh.position.set(0, FLOOR_Y + 0.01, 0);
centerGlowMesh.renderOrder = 1;
scene.add(centerGlowMesh);

// 4. Dense Pure-White Particle Lollipop Spiral Ring at Tree Base
//    Unfurls outward with a spinning lollipop motion when the Christmas tree blooms!
const LOLLIPOP_COUNT = 7200;
const lollipopGeo = new THREE.BufferGeometry();
const lolPos = new Float32Array(LOLLIPOP_COUNT * 3);
const lolProg = new Float32Array(LOLLIPOP_COUNT);
const lolRand = new Float32Array(LOLLIPOP_COUNT);

const LOLLIPOP_TURNS = 3.6;
const LOLLIPOP_MAX_R = 9.6;
for (let i = 0; i < LOLLIPOP_COUNT; i++) {
  const t = i / (LOLLIPOP_COUNT - 1);
  // First 60%: lush dense lollipop spiral winding out from center -> 9.6
  // Last 40%: wide, dense outer pure-white halo ring at r = 9.6
  let r, angle;
  if (t < 0.60) {
    const s = t / 0.60;
    r = 0.25 + s * (LOLLIPOP_MAX_R - 0.25) + (Math.random() - 0.5) * 0.22;
    angle = s * Math.PI * 2 * LOLLIPOP_TURNS + (Math.random() - 0.5) * 0.035;
  } else {
    const s = (t - 0.60) / 0.40;
    r = LOLLIPOP_MAX_R + (Math.random() - 0.5) * 0.26;
    angle = LOLLIPOP_TURNS * Math.PI * 2 + s * Math.PI * 2;
  }
  lolPos[i * 3] = Math.cos(angle) * r;
  lolPos[i * 3 + 1] = FLOOR_Y + 0.03 + (Math.random() - 0.5) * 0.05;
  lolPos[i * 3 + 2] = Math.sin(angle) * r;
  lolProg[i] = t;
  lolRand[i] = Math.random();
}
lollipopGeo.setAttribute('position', new THREE.BufferAttribute(lolPos, 3));
lollipopGeo.setAttribute('aProg', new THREE.BufferAttribute(lolProg, 1));
lollipopGeo.setAttribute('aRand', new THREE.BufferAttribute(lolRand, 1));

const lollipopMat = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uReveal: { value: 0.0 },   // 0 -> 1.0: lollipop spiral unfurl progress
    uOpacity: { value: 0.0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
  },
  vertexShader: /* glsl */ `
    uniform float uTime;
    uniform float uReveal;
    uniform float uPixelRatio;
    attribute float aProg;
    attribute float aRand;
    varying float vAlpha;

    void main() {
      // Smoothly reveal along the spiral from center outward like an unwinding lollipop
      float vis = smoothstep(uReveal + 0.015, uReveal - 0.06, aProg);
      // Spin faster while unfurling, then settle into a gentle continuous rotation
      float unfurlSpin = (1.0 - smoothstep(0.0, 1.0, uReveal)) * 4.5;
      float rot = uTime * 0.35 - unfurlSpin;
      float cs = cos(rot);
      float sn = sin(rot);

      // Slight radial pop-out as the lollipop unwinds
      float scaleOut = 0.25 + 0.75 * smoothstep(0.0, 1.0, uReveal);
      vec3 p = position;
      p.x = (position.x * cs - position.z * sn) * scaleOut;
      p.z = (position.x * sn + position.z * cs) * scaleOut;

      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;

      float headSpark = exp(-pow((aProg - uReveal) * 16.0, 2.0)) * step(uReveal, 0.99);
      float twinkle = 0.75 + 0.25 * sin(uTime * 3.0 + aRand * 36.0);
      vAlpha = vis * (0.76 * twinkle + headSpark * 0.55);

      float sz = (0.55 + aRand * 0.36 + headSpark * 0.72);
      gl_PointSize = sz * uPixelRatio * (26.0 / -mv.z) * step(0.01, vis);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uOpacity;
    varying float vAlpha;
    void main() {
      vec2 uv = gl_PointCoord - 0.5;
      float d = length(uv);
      if (d > 0.5) discard;
      float core = exp(-d * d * 38.0);
      gl_FragColor = vec4(vec3(0.97, 0.99, 1.0), core * vAlpha * uOpacity);
    }
  `,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const lollipopRingPoints = new THREE.Points(lollipopGeo, lollipopMat);
lollipopRingPoints.renderOrder = 2;
lollipopRingPoints.visible = false;
scene.add(lollipopRingPoints);
let lollipopReveal = 0.0;

// 5. 3D Stardust Particle "Merry Christmas" Text at Bottom Center
//    Gradually materializes from left to right via swirling stardust after the tree blooms!
const merryTextMat = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uReveal: { value: -0.12 }, // sweeps -0.12 -> 1.18 from left to right
    uOpacity: { value: 0.0 },
    uTextDone: { value: 0.0 }, // 0 while writing (completely still), 1 after fully written
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
  },
  vertexShader: /* glsl */ `
    uniform float uTime;
    uniform float uReveal;
    uniform float uTextDone;
    uniform float uPixelRatio;
    attribute float aCharX;
    attribute vec3 aColor;
    attribute vec3 aRand;
    varying vec3 vColor;
    varying float vAlpha;

    void main() {
      // Smooth left-to-right per-particle reveal progress (0 -> 1)
      float p = clamp((uReveal - aCharX) / 0.14, 0.0, 1.0);
      float ease = 1.0 - pow(1.0 - p, 3.0);
      float writingEdge = sin(ease * 3.14159265);

      // Before settling into crisp letter strokes, particles drift in from airy stardust motes
      vec3 pos = position;
      float scatter = (1.0 - ease);
      pos.x += (aRand.x - 0.5) * 1.1 * scatter;
      pos.y += (aRand.y - 0.35) * 1.25 * scatter + sin(uTime * 1.8 + aRand.z * 25.0) * 0.015 * uTextDone;
      pos.z += (aRand.z - 0.5) * 1.1 * scatter;

      vec4 mv = modelViewMatrix * vec4(pos, 1.0);
      gl_Position = projectionMatrix * mv;

      float twinkle = 0.76 + 0.24 * sin(uTime * (2.5 + aRand.y * 2.5) + aRand.x * 40.0);
      vColor = mix(aColor, vec3(1.0, 1.0, 1.0), writingEdge * 0.85);
      vAlpha = ease * (0.88 * twinkle + writingEdge * 0.5);

      float sz = (0.32 + aRand.y * 0.18 + writingEdge * 0.45);
      gl_PointSize = sz * uPixelRatio * (20.0 / -mv.z) * step(0.01, ease);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uOpacity;
    varying vec3 vColor;
    varying float vAlpha;
    void main() {
      vec2 uv = gl_PointCoord - 0.5;
      float d = length(uv);
      if (d > 0.5) discard;
      float core = exp(-d * d * 32.0);
      gl_FragColor = vec4(vColor * 1.15, core * vAlpha * uOpacity);
    }
  `,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});

const merryTextGroup = new THREE.Group();
merryTextGroup.position.set(0, -0.15, 7.4);
merryTextGroup.rotation.x = -0.04;
merryTextGroup.visible = false;
scene.add(merryTextGroup);

const merryTextGeo = new THREE.BufferGeometry();
const merryTextPoints = new THREE.Points(merryTextGeo, merryTextMat);
merryTextPoints.renderOrder = 6;
merryTextGroup.add(merryTextPoints);

// Solid Glowing Fluorescent White Line Tracing Through the Center of the Letters
const merryStrokeMat = new THREE.ShaderMaterial({
  uniforms: {
    uMap: { value: null },
    uReveal: { value: -0.12 },
    uOpacity: { value: 0.0 },
    uMinU: { value: 0.1 },
    uMaxU: { value: 0.9 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D uMap;
    uniform float uReveal;
    uniform float uOpacity;
    uniform float uMinU;
    uniform float uMaxU;
    varying vec2 vUv;

    void main() {
      vec4 tex = texture2D(uMap, vUv);
      if (tex.a < 0.02) discard;

      // Sync exact left-to-right sweep with the stardust particles!
      float normX = clamp((vUv.x - uMinU) / max(0.01, uMaxU - uMinU), 0.0, 1.0);
      float vis = smoothstep(uReveal + 0.015, uReveal - 0.10, normX);
      if (vis < 0.01) discard;

      // Pure fluorescent white core with subtle icy-cyan halo
      vec3 col = mix(vec3(0.75, 0.96, 1.0), vec3(1.0, 1.0, 1.0), tex.a);
      gl_FragColor = vec4(col * 1.25, tex.a * vis * 0.92 * uOpacity);
    }
  `,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});

const merryStrokeMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(10.6, 10.6 * (280 / 1280)),
  merryStrokeMat
);
merryStrokeMesh.position.z = 0.01;
merryStrokeMesh.renderOrder = 7;
merryTextGroup.add(merryStrokeMesh);

let merryTextReveal = -0.12;
let merryTextCompleted = false;
let merryStrokeTex = null;

function buildMerryChristmasParticles() {
  const w = 1280;
  const h = 280;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  // Fine, slender fluorescent white calligraphic lettering (no heavy stroke/blur)
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '300 italic 124px "Great Vibes", "Snell Roundhand", "Georgia", serif';

  ctx.save();
  ctx.shadowColor = 'rgba(130, 232, 255, 0.8)';
  ctx.shadowBlur = 5;
  ctx.fillStyle = '#ffffff';
  // 有照片版显示 “Yii Merry Christmas”，无照片版（?nophotos=1）去掉 Yii 显示 “Merry Christmas”
  // 用户通过「编辑祝福语」自定义后优先使用 customMerryLabel
  const merryLabel = window.customMerryLabel
    || (new URLSearchParams(window.location.search).has('nophotos')
      ? 'Merry Christmas'
      : 'Yii Merry Christmas');
  ctx.fillText(merryLabel, w / 2, h / 2 + 6);
  ctx.restore();

  // Update solid fluorescent line texture
  if (merryStrokeTex) merryStrokeTex.dispose();
  merryStrokeTex = new THREE.CanvasTexture(c);
  merryStrokeTex.anisotropy = 4;
  merryStrokeMat.uniforms.uMap.value = merryStrokeTex;

  const imgData = ctx.getImageData(0, 0, w, h).data;
  const pts = [];
  const step = 3;
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const a = imgData[(y * w + x) * 4 + 3];
      if (a > 145) {
        pts.push({ x, y });
      }
    }
  }

  const stride = Math.max(1, Math.floor(pts.length / 4200));
  const sampled = [];
  for (let i = 0; i < pts.length; i += stride) {
    sampled.push(pts[i]);
  }

  let minX = w;
  let maxX = 0;
  sampled.forEach((p) => {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
  });
  const spanX = Math.max(1, maxX - minX);
  merryStrokeMat.uniforms.uMinU.value = minX / w;
  merryStrokeMat.uniforms.uMaxU.value = maxX / w;

  const count = sampled.length;
  const posArr = new Float32Array(count * 3);
  const charXArr = new Float32Array(count);
  const colArr = new Float32Array(count * 3);
  const randArr = new Float32Array(count * 3);

  const worldW = 10.6;
  const scale = worldW / w;

  for (let i = 0; i < count; i++) {
    const p = sampled[i];
    const i3 = i * 3;
    posArr[i3] = (p.x - w / 2) * scale + (Math.random() - 0.5) * 0.02;
    posArr[i3 + 1] = -(p.y - h / 2) * scale + (Math.random() - 0.5) * 0.02;
    posArr[i3 + 2] = (Math.random() - 0.5) * 0.06;

    charXArr[i] = (p.x - minX) / spanX;

    const col = new THREE.Color('#eefaff').lerp(new THREE.Color('#80e8ff'), Math.random() * 0.35);
    colArr[i3] = col.r;
    colArr[i3 + 1] = col.g;
    colArr[i3 + 2] = col.b;

    randArr[i3] = Math.random();
    randArr[i3 + 1] = Math.random();
    randArr[i3 + 2] = Math.random();
  }

  merryTextGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
  merryTextGeo.setAttribute('aCharX', new THREE.BufferAttribute(charXArr, 1));
  merryTextGeo.setAttribute('aColor', new THREE.BufferAttribute(colArr, 3));
  merryTextGeo.setAttribute('aRand', new THREE.BufferAttribute(randArr, 3));
  merryTextGeo.computeBoundingSphere();
}

buildMerryChristmasParticles();
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => buildMerryChristmasParticles());
}

// ============================================================================
// 3. Crystalline 6-Fold Diamond Snowflake Hero & Topper (Image 2 — PURE, NO CLUTTER!)
// ============================================================================
function createCrystalSnowflakeTexture() {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.translate(cx, cy);

  // Helper to draw a faceted diamond crystal segment
  function drawCrystalSegment(x1, y1, x2, y2, width, alpha = 0.92) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);

    ctx.save();
    ctx.translate(x1, y1);
    ctx.rotate(angle);

    // Upper bright ice facet
    const g1 = ctx.createLinearGradient(0, -width, len, 0);
    g1.addColorStop(0, `rgba(235, 249, 255, ${alpha})`);
    g1.addColorStop(0.55, `rgba(155, 224, 255, ${alpha * 0.92})`);
    g1.addColorStop(1, `rgba(255, 255, 255, ${alpha})`);
    ctx.fillStyle = g1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(len * 0.72, -width);
    ctx.lineTo(len, 0);
    ctx.closePath();
    ctx.fill();

    // Lower sapphire-tinted crystal facet for 3D ice refraction
    const g2 = ctx.createLinearGradient(0, 0, len, width);
    g2.addColorStop(0, `rgba(110, 190, 255, ${alpha * 0.85})`);
    g2.addColorStop(0.6, `rgba(70, 145, 240, ${alpha * 0.82})`);
    g2.addColorStop(1, `rgba(215, 245, 255, ${alpha * 0.95})`);
    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(len * 0.72, width);
    ctx.lineTo(len, 0);
    ctx.closePath();
    ctx.fill();

    // Crisp central specular ice ridge
    ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.95})`;
    ctx.lineWidth = Math.max(1.0, width * 0.24);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(len, 0);
    ctx.stroke();

    ctx.restore();
  }

  // Draw 6 intricate secondary intermediate crystal arms (at 30°, 90°, ...)
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3 + Math.PI / 6);
    const armLen = 152;
    drawCrystalSegment(18, 0, armLen, 0, 5.5, 0.86);

    // Feathery ice dendrites along secondary arm
    const subStops = [
      [52, 34, 4.2],
      [82, 38, 4.0],
      [112, 28, 3.4],
    ];
    for (const [pos, len, w] of subStops) {
      drawCrystalSegment(pos, 0, pos + len * 0.55, -len * 0.84, w, 0.82);
      drawCrystalSegment(pos, 0, pos + len * 0.55, len * 0.84, w, 0.82);
    }
    ctx.restore();
  }

  // Draw 6 grand primary crystal arms with diamond spear tips (at 0°, 60°, ...)
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3 - Math.PI / 2);
    const armLen = 216;
    drawCrystalSegment(12, 0, armLen, 0, 8.2, 0.98);

    // Layered crystalline side ferns along primary arm (matching Image 2!)
    const branches = [
      [56, 56, 6.2],
      [92, 68, 6.0],
      [128, 52, 5.2],
      [160, 34, 4.4],
      [184, 20, 3.6],
    ];
    for (const [pos, len, w] of branches) {
      const bx = pos + len * 0.56;
      const by = len * 0.82;
      drawCrystalSegment(pos, 0, bx, -by, w, 0.94);
      drawCrystalSegment(pos, 0, bx, by, w, 0.94);
      // Tiny tertiary ice needles on larger branches
      if (len > 45) {
        const mx = pos + len * 0.28;
        const my = len * 0.41;
        drawCrystalSegment(mx, -my, mx + 14, -my - 12, 2.4, 0.82);
        drawCrystalSegment(mx, my, mx + 14, my + 12, 2.4, 0.82);
      }
    }

    // Faceted diamond spearhead tip at the end of each primary arm
    drawCrystalSegment(armLen - 28, 0, armLen + 14, 0, 11.5, 1.0);
    ctx.restore();
  }

  // Central luminous hexagonal ice-star burst (matches Image 2's radiant center)
  const coreGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, 82);
  coreGlow.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
  coreGlow.addColorStop(0.22, 'rgba(220, 246, 255, 0.92)');
  coreGlow.addColorStop(0.55, 'rgba(115, 205, 255, 0.38)');
  coreGlow.addColorStop(1, 'rgba(60, 150, 255, 0)');
  ctx.fillStyle = coreGlow;
  ctx.beginPath();
  ctx.arc(0, 0, 82, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

const heroSnowflakeGroup = new THREE.Group();
scene.add(heroSnowflakeGroup);

const crystalSnowflakeTex = createCrystalSnowflakeTexture();
const flakePlaneGeo = new THREE.PlaneGeometry(2.35, 2.35);
const flakePlaneMat = new THREE.MeshBasicMaterial({
  map: crystalSnowflakeTex,
  transparent: true,
  depthWrite: false,
  side: THREE.DoubleSide,
  blending: THREE.AdditiveBlending,
});

// Two subtly crossed planes give crisp 3D presence from any orbit angle, with ZERO clutter around it!
const flakeFront = new THREE.Mesh(flakePlaneGeo, flakePlaneMat);
const flakeDepth = new THREE.Mesh(flakePlaneGeo, flakePlaneMat.clone());
flakeDepth.material.opacity = 0.55;
flakeDepth.rotation.y = Math.PI * 0.22;

heroSnowflakeGroup.add(flakeFront, flakeDepth);
heroSnowflakeGroup.renderOrder = 6;

// ============================================================================
// 3-Layer Frozen Magic Trail behind the Hero Snowflake (Matches Reference!)
//   Layer A: 5 Silky Luminous Ice-Blue Light Filaments
//   Layer B: 650 Glittering Frost-Dust & 4-Point Star Sparkles
//   Layer C: 65 Floating Mini Crystal Snowflakes Drifting in the Wake
// ============================================================================
const heroTrailGroup = new THREE.Group();
scene.add(heroTrailGroup);

const HISTORY_LEN = 85;
const heroTrailHistory = Array.from({ length: HISTORY_LEN }, () => new THREE.Vector3(-20, 0, 0));

// Layer A: 5 Silky Sweeping Light Filaments
const STRAND_COUNT = 5;
const strandOffsets = [
  { oy: 0.0, oz: 0.0, spread: 0.06, opacity: 0.95, core: true },
  { oy: 0.16, oz: 0.12, spread: 0.42, opacity: 0.65, core: false },
  { oy: -0.15, oz: -0.1, spread: 0.45, opacity: 0.65, core: false },
  { oy: 0.28, oz: -0.18, spread: 0.72, opacity: 0.42, core: false },
  { oy: -0.26, oz: 0.2, spread: 0.75, opacity: 0.42, core: false },
];

const trailStrands = strandOffsets.map((cfg) => {
  const sGeo = new THREE.BufferGeometry();
  const sPos = new Float32Array(HISTORY_LEN * 3);
  const sCol = new Float32Array(HISTORY_LEN * 3);
  for (let i = 0; i < HISTORY_LEN; i++) {
    const t = i / (HISTORY_LEN - 1);
    const fade = Math.pow(1.0 - t, 1.55);
    const c = cfg.core
      ? new THREE.Color('#ffffff').lerp(new THREE.Color('#5ee7ff'), t * 0.85)
      : new THREE.Color('#9beeff').lerp(new THREE.Color('#1d78ff'), t * 0.9);
    sCol[i * 3] = c.r * fade;
    sCol[i * 3 + 1] = c.g * fade;
    sCol[i * 3 + 2] = c.b * fade;
  }
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  sGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
  const sMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: cfg.opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const line = new THREE.Line(sGeo, sMat);
  line.renderOrder = 4;
  heroTrailGroup.add(line);
  return { line, geo: sGeo, cfg };
});

// Layer B: 650 Glittering Frost-Dust & 4-Point Star Sparkle Particles
const DUST_TRAIL_COUNT = 650;
const dtGeo = new THREE.BufferGeometry();
const dtPos = new Float32Array(DUST_TRAIL_COUNT * 3);
const dtVel = new Float32Array(DUST_TRAIL_COUNT * 3);
const dtLife = new Float32Array(DUST_TRAIL_COUNT); // 0..1 (1 = dead)
const dtSize = new Float32Array(DUST_TRAIL_COUNT);
const dtSpark = new Float32Array(DUST_TRAIL_COUNT);
const dtCol = new Float32Array(DUST_TRAIL_COUNT * 3);

for (let i = 0; i < DUST_TRAIL_COUNT; i++) {
  dtLife[i] = 1.0;
  dtPos[i * 3] = -999;
  dtSize[i] = 0.65 + Math.pow(Math.random(), 2.2) * 1.6;
  dtSpark[i] = Math.random() < 0.16 ? 1.0 : 0.0;
  const c = dtSpark[i] > 0.5
    ? new THREE.Color('#ffffff')
    : new THREE.Color('#5ce1ff').lerp(new THREE.Color('#e8f9ff'), Math.random() * 0.75);
  dtCol[i * 3] = c.r;
  dtCol[i * 3 + 1] = c.g;
  dtCol[i * 3 + 2] = c.b;
}
dtGeo.setAttribute('position', new THREE.BufferAttribute(dtPos, 3));
dtGeo.setAttribute('aColor', new THREE.BufferAttribute(dtCol, 3));
dtGeo.setAttribute('aLife', new THREE.BufferAttribute(dtLife, 1));
dtGeo.setAttribute('aSize', new THREE.BufferAttribute(dtSize, 1));
dtGeo.setAttribute('aSpark', new THREE.BufferAttribute(dtSpark, 1));

const dtMat = new THREE.ShaderMaterial({
  uniforms: {
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
  },
  vertexShader: /* glsl */ `
    uniform float uPixelRatio;
    attribute vec3 aColor;
    attribute float aLife;
    attribute float aSize;
    attribute float aSpark;
    varying vec3 vColor;
    varying float vAlpha;
    varying float vSpark;

    void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * mv;
      float alive = clamp(1.0 - aLife, 0.0, 1.0);
      vColor = aColor;
      vAlpha = pow(alive, 1.35) * 0.92;
      vSpark = aSpark;
      float sz = aSize * (0.55 + alive * 0.65) * (aSpark > 0.5 ? 1.6 : 1.0);
      gl_PointSize = sz * uPixelRatio * (38.0 / -mv.z) * step(0.01, alive);
    }
  `,
  fragmentShader: /* glsl */ `
    varying vec3 vColor;
    varying float vAlpha;
    varying float vSpark;

    void main() {
      vec2 uv = gl_PointCoord - 0.5;
      float d = length(uv);
      if (d > 0.5) discard;
      float core = exp(-d * d * 28.0);
      float flare = 0.0;
      if (vSpark > 0.5) {
        float h = exp(-abs(uv.y) * 26.0) * exp(-abs(uv.x) * 5.0);
        float v = exp(-abs(uv.x) * 26.0) * exp(-abs(uv.y) * 5.0);
        flare = (h + v) * 0.85;
      }
      gl_FragColor = vec4(vColor, (core + flare) * vAlpha);
    }
  `,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const dustTrailPoints = new THREE.Points(dtGeo, dtMat);
dustTrailPoints.renderOrder = 5;
heroTrailGroup.add(dustTrailPoints);
let dustCursor = 0;

// Layer C: 65 Floating Mini Crystal Snowflakes Drifting in the Wake!
const MINI_FLAKE_COUNT = 65;
const mfGeo = new THREE.BufferGeometry();
const mfPos = new Float32Array(MINI_FLAKE_COUNT * 3);
const mfVel = new Float32Array(MINI_FLAKE_COUNT * 3);
const mfLife = new Float32Array(MINI_FLAKE_COUNT);
for (let i = 0; i < MINI_FLAKE_COUNT; i++) {
  mfLife[i] = 1.0;
  mfPos[i * 3] = -999;
}
mfGeo.setAttribute('position', new THREE.BufferAttribute(mfPos, 3));
mfGeo.setAttribute('aLife', new THREE.BufferAttribute(mfLife, 1));

const mfMat = new THREE.ShaderMaterial({
  uniforms: {
    uMap: { value: crystalSnowflakeTex },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
  },
  vertexShader: /* glsl */ `
    uniform float uPixelRatio;
    attribute float aLife;
    varying float vAlpha;
    void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * mv;
      float alive = clamp(1.0 - aLife, 0.0, 1.0);
      vAlpha = pow(alive, 1.1) * 0.92;
      gl_PointSize = (0.85 + alive * 0.6) * uPixelRatio * (145.0 / -mv.z) * step(0.01, alive);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D uMap;
    varying float vAlpha;
    void main() {
      vec4 tex = texture2D(uMap, gl_PointCoord);
      if (tex.a < 0.04) discard;
      gl_FragColor = vec4(tex.rgb, tex.a * vAlpha);
    }
  `,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const miniFlakePoints = new THREE.Points(mfGeo, mfMat);
miniFlakePoints.renderOrder = 5;
heroTrailGroup.add(miniFlakePoints);
let miniFlakeCursor = 0;
let miniFlakeSpawnAcc = 0;

function resetHeroTrail(startPt) {
  heroTrailGroup.visible = true;
  for (let i = 0; i < HISTORY_LEN; i++) {
    heroTrailHistory[i].copy(startPt);
  }
  for (let s = 0; s < STRAND_COUNT; s++) {
    const arr = trailStrands[s].geo.attributes.position.array;
    for (let i = 0; i < HISTORY_LEN; i++) {
      arr[i * 3] = startPt.x;
      arr[i * 3 + 1] = startPt.y;
      arr[i * 3 + 2] = startPt.z;
    }
    trailStrands[s].geo.attributes.position.needsUpdate = true;
  }
  for (let i = 0; i < DUST_TRAIL_COUNT; i++) {
    dtLife[i] = 1.0;
    dtPos[i * 3] = -999;
  }
  for (let i = 0; i < MINI_FLAKE_COUNT; i++) {
    mfLife[i] = 1.0;
    mfPos[i * 3] = -999;
  }
  miniFlakeSpawnAcc = 0;
  dtGeo.attributes.aLife.needsUpdate = true;
  dtGeo.attributes.position.needsUpdate = true;
  mfGeo.attributes.aLife.needsUpdate = true;
  mfGeo.attributes.position.needsUpdate = true;
}

// ============================================================================
// Frozen-Water Concentric Ripples + Rim Ice-Crystal Splash (Matches Reference!)
// ============================================================================
const bounceRipples = [];
const ripplePlaneGeo = new THREE.PlaneGeometry(8.5, 8.5);

function createWaterRippleMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uAge: { value: 0.0 },
      uDuration: { value: 1.85 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uAge;
      uniform float uDuration;
      varying vec2 vUv;

      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        if (r > 1.0) discard;

        float t = clamp(uAge / uDuration, 0.0, 1.0);
        // Expanding outer wave radius (0.04 -> 0.96)
        float front = 0.04 + pow(t, 0.68) * 0.92;
        if (r > front + 0.05) discard;

        // 5 concentric liquid-ice wave crests trailing inside the expanding front
        float wavePhase = (front - r) * 34.0;
        float concentric = pow(max(0.0, cos(wavePhase)), 5.0);
        // Stronger on the outer leading crest, softer inner echo rings
        float envelope = smoothstep(0.0, 0.12, r) * smoothstep(front + 0.04, front - 0.02, r);
        float innerDecay = exp(-(front - r) * 3.2);

        // Crisp specular leading rim + shimmering angular caustics
        float angle = atan(p.y, p.x);
        float caustic = 0.78 + 0.22 * sin(angle * 8.0 + uAge * 5.0) * cos(r * 24.0 - uAge * 9.0);
        float leadingRim = exp(-pow((r - front) * 24.0, 2.0));

        // Central icy impact sheen
        float centerFlash = exp(-r * r * 18.0) * max(0.0, 1.0 - t * 2.4);

        float waterFill = smoothstep(front + 0.02, front - 0.25, r) * 0.22 * (1.0 - t);
        float intensity = (concentric * innerDecay * 0.95 + leadingRim * 1.15 + centerFlash * 0.9 + waterFill) * envelope * caustic;

        // Sapphire-blue trough -> electric ice-blue -> pure white frost crest
        vec3 col = mix(vec3(0.14, 0.56, 0.98), vec3(0.55, 0.92, 1.0), concentric);
        col = mix(col, vec3(0.96, 0.99, 1.0), clamp(leadingRim * 0.85 + centerFlash, 0.0, 1.0));

        float fadeOut = pow(1.0 - t, 1.25);
        gl_FragColor = vec4(col * 1.25, intensity * fadeOut);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
}

function spawnBounceRipple(x, y, z) {
  // 1. Concentric frozen water ripple plane
  const mat = createWaterRippleMaterial();
  const mesh = new THREE.Mesh(ripplePlaneGeo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.renderOrder = 3;
  scene.add(mesh);

  // 2. Frosted ice-crystal splash droplets riding the outer wave rim!
  const SPLASH_COUNT = 160;
  const sGeo = new THREE.BufferGeometry();
  const sPos = new Float32Array(SPLASH_COUNT * 3);
  const sVel = new Float32Array(SPLASH_COUNT * 3);
  const sCol = new Float32Array(SPLASH_COUNT * 3);

  for (let i = 0; i < SPLASH_COUNT; i++) {
    const i3 = i * 3;
    const a = (i / SPLASH_COUNT) * Math.PI * 2 + (Math.random() - 0.5) * 0.12;
    const initR = 0.12 + Math.random() * 0.18;
    sPos[i3] = x + Math.cos(a) * initR;
    sPos[i3 + 1] = y + 0.04;
    sPos[i3 + 2] = z + Math.sin(a) * initR;

    const radialSpeed = 1.9 + Math.random() * 1.5;
    sVel[i3] = Math.cos(a) * radialSpeed;
    sVel[i3 + 1] = 0.65 + Math.random() * 1.55; // delicate upward ice splash crown
    sVel[i3 + 2] = Math.sin(a) * radialSpeed;

    const c = Math.random() < 0.55 ? cPureSnow : cIceCyan;
    sCol[i3] = c.r;
    sCol[i3 + 1] = c.g;
    sCol[i3 + 2] = c.b;
  }

  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  sGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
  const sMat = new THREE.PointsMaterial({
    size: 0.16,
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const splashPoints = new THREE.Points(sGeo, sMat);
  splashPoints.renderOrder = 4;
  scene.add(splashPoints);

  bounceRipples.push({
    mesh,
    mat,
    splashPoints,
    sGeo,
    sMat,
    sVel,
    baseY: y,
    age: 0,
    duration: 1.85,
  });
}

// ============================================================================
// 4. Firework Burst + Expanding Ice-Blue Particle Lightwave at Tree Top
// ============================================================================
const BURST_COUNT = 1600;
const burstGeo = new THREE.BufferGeometry();
const burstPos = new Float32Array(BURST_COUNT * 3);
const burstVel = new Float32Array(BURST_COUNT * 3);
const burstCol = new Float32Array(BURST_COUNT * 3);

for (let i = 0; i < BURST_COUNT; i++) {
  const col = new THREE.Color('#3db8ff').lerp(
    Math.random() < 0.55 ? cPureSnow : cIceCyan,
    Math.random() * 0.78
  );
  burstCol[i * 3] = col.r;
  burstCol[i * 3 + 1] = col.g;
  burstCol[i * 3 + 2] = col.b;
}
burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
burstGeo.setAttribute('color', new THREE.BufferAttribute(burstCol, 3));
const burstMat = new THREE.PointsMaterial({
  size: 0.14,
  vertexColors: true,
  transparent: true,
  opacity: 0.0,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const burstPoints = new THREE.Points(burstGeo, burstMat);
burstPoints.renderOrder = 5;
scene.add(burstPoints);

const LIGHTWAVE_COUNT = 1800;
const lwGeo = new THREE.BufferGeometry();
const lwDirs = new Float32Array(LIGHTWAVE_COUNT * 3);
const lwPos = new Float32Array(LIGHTWAVE_COUNT * 3);
const lwCol = new Float32Array(LIGHTWAVE_COUNT * 3);

for (let i = 0; i < LIGHTWAVE_COUNT; i++) {
  const i3 = i * 3;
  if (i < 950) {
    const a = (i / 950) * Math.PI * 2 + (Math.random() - 0.5) * 0.04;
    const jitterR = 0.92 + Math.random() * 0.16;
    lwDirs[i3] = Math.cos(a) * jitterR;
    lwDirs[i3 + 1] = (Math.random() - 0.5) * 0.14;
    lwDirs[i3 + 2] = Math.sin(a) * jitterR;
  } else {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const jitterR = 0.94 + Math.random() * 0.12;
    lwDirs[i3] = Math.sin(phi) * Math.cos(theta) * jitterR;
    lwDirs[i3 + 1] = Math.cos(phi) * jitterR;
    lwDirs[i3 + 2] = Math.sin(phi) * Math.sin(theta) * jitterR;
  }
  const col = new THREE.Color('#70e8ff').lerp(cPureSnow, Math.random() * 0.65);
  lwCol[i3] = col.r;
  lwCol[i3 + 1] = col.g;
  lwCol[i3 + 2] = col.b;
}
lwGeo.setAttribute('position', new THREE.BufferAttribute(lwPos, 3));
lwGeo.setAttribute('color', new THREE.BufferAttribute(lwCol, 3));
const lwMat = new THREE.PointsMaterial({
  size: 0.16,
  vertexColors: true,
  transparent: true,
  opacity: 0.0,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const lightwavePoints = new THREE.Points(lwGeo, lwMat);
lightwavePoints.renderOrder = 6;
scene.add(lightwavePoints);

let lightwaveAge = 99;
const lightwaveOrigin = new THREE.Vector3(0, TREE_TOP_Y + 0.85, 0);
let burstAge = 99;

function triggerTopBurst(origin) {
  burstAge = 0;
  burstMat.opacity = 1.0;
  lightwaveAge = 0;
  lightwaveOrigin.copy(origin);
  lwMat.opacity = 1.0;

  for (let i = 0; i < BURST_COUNT; i++) {
    const i3 = i * 3;
    burstPos[i3] = origin.x;
    burstPos[i3 + 1] = origin.y;
    burstPos[i3 + 2] = origin.z;

    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const speed = 3.5 + Math.pow(Math.random(), 0.65) * 11.5;
    burstVel[i3] = Math.sin(phi) * Math.cos(theta) * speed;
    burstVel[i3 + 1] = Math.cos(phi) * speed * 0.85 + 1.2;
    burstVel[i3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;
  }
  burstGeo.attributes.position.needsUpdate = true;
}

// ============================================================================
// 5. Spiral Path Helper + Solid Fluorescent Tube Track Surrounded by White Particles
// ============================================================================
const SPIRAL_TURNS = 4.6;
function getSpiralPoint(t) {
  const angle = t * Math.PI * 2 * SPIRAL_TURNS;
  const y = -0.8 + t * (TREE_TOP_Y + 1.35);
  const radius = Math.pow(1.0 - t * 0.94, 1.05) * 6.3 + 0.22;
  return new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
}

// Solid Fluorescent 3D Spiral Track + Surrounding White Stardust Group
const fluorescentTrackGroup = new THREE.Group();
scene.add(fluorescentTrackGroup);

const trackCurvePoints = [];
const TRACK_SAMPLES = 150;
const TRACK_TURNS = 4.2;
for (let i = 0; i <= TRACK_SAMPLES; i++) {
  const t = i / TRACK_SAMPLES;
  const angle = t * Math.PI * 2 * TRACK_TURNS;
  const y = TREE_BASE_Y + 0.2 + t * (TREE_HEIGHT - 0.7);
  const coneProfile = Math.pow(1.0 - t * 0.94, 1.1);
  const radius = coneProfile * 5.95 + 0.32;
  trackCurvePoints.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
}
const trackCurve = new THREE.CatmullRomCurve3(trackCurvePoints);

// 1. Sleek Fine Solid Glowing Fluorescent Tube Mesh (unravels progressively along track on disperse!)
const trackTubeGeo = new THREE.TubeGeometry(trackCurve, 260, 0.022, 10, false);
const trackTubeMat = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uOpacity: { value: 0.0 },
    uDisperse: { value: 0.0 }, // 0 = intact, 0 -> 1.25 = unravels progressively along the spiral!
  },
  vertexShader: /* glsl */ `
    uniform float uDisperse;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vViewDir;
    varying float vLocalDisp;

    void main() {
      vUv = uv;
      // Progressive wave sweeping along the spiral from bottom (0) to top (1)
      float localD = clamp((uDisperse - uv.x) / 0.22, 0.0, 1.0);
      vLocalDisp = localD;

      vec3 pos = position;
      if (localD > 0.001) {
        // Flare outward radially right as the dissolving front sweeps past this segment!
        vec3 radialOut = normalize(vec3(pos.x, 0.2, pos.z) + vec3(0.0001));
        pos += radialOut * (localD * localD * 1.45);
        pos.y += localD * 0.45;
      }

      vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
      vNormal = normalize(normalMatrix * normal);
      vViewDir = normalize(-mvPos.xyz);
      gl_Position = projectionMatrix * mvPos;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    uniform float uOpacity;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vViewDir;
    varying float vLocalDisp;

    void main() {
      if (vLocalDisp >= 0.99) discard;

      float endFade = smoothstep(0.0, 0.07, vUv.x) * smoothstep(1.0, 0.93, vUv.x);
      float flow = 0.78 + 0.22 * sin(vUv.x * 26.0 - uTime * 3.2);
      float facing = abs(dot(vNormal, vViewDir));

      // Bright sparkling flash right at the unraveling front edge!
      float edgeFlash = sin(vLocalDisp * 3.14159265);
      float dissolveAlpha = 1.0 - smoothstep(0.15, 0.98, vLocalDisp);

      vec3 col = mix(vec3(0.22, 0.82, 1.0), vec3(0.95, 0.99, 1.0), clamp(pow(facing, 1.4) + edgeFlash * 0.65, 0.0, 1.0));
      col *= (1.15 + flow * 0.35 + edgeFlash * 0.55);

      gl_FragColor = vec4(col, endFade * dissolveAlpha * 0.92 * uOpacity);
    }
  `,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const trackTubeMesh = new THREE.Mesh(trackTubeGeo, trackTubeMat);
trackTubeMesh.renderOrder = 3;
fluorescentTrackGroup.add(trackTubeMesh);

// 2. 1,600 Fine Pure-White Stardust Particles Surrounding the Fluorescent Track
//    (Burst & scatter outward progressively along the spiral trajectory when dispersing!)
const TRACK_WHITE_COUNT = 1600;
const twGeo = new THREE.BufferGeometry();
const twPos = new Float32Array(TRACK_WHITE_COUNT * 3);
const twSize = new Float32Array(TRACK_WHITE_COUNT);
const twRand = new Float32Array(TRACK_WHITE_COUNT);
const twTrackT = new Float32Array(TRACK_WHITE_COUNT);
const twScatterDir = new Float32Array(TRACK_WHITE_COUNT * 3);

for (let i = 0; i < TRACK_WHITE_COUNT; i++) {
  const t = Math.random();
  const pt = trackCurve.getPointAt(t);
  const tan = trackCurve.getTangentAt(t);
  const spread = 0.05 + Math.pow(Math.random(), 1.3) * 0.28;
  const a1 = Math.random() * Math.PI * 2;
  const a2 = Math.random() * Math.PI * 2;
  twPos[i * 3] = pt.x + Math.cos(a1) * Math.sin(a2) * spread;
  twPos[i * 3 + 1] = pt.y + Math.cos(a2) * spread * 0.85;
  twPos[i * 3 + 2] = pt.z + Math.sin(a1) * Math.sin(a2) * spread;
  twSize[i] = 0.45 + Math.pow(Math.random(), 2.2) * 1.15;
  twRand[i] = Math.random();
  twTrackT[i] = t;

  // Outward + tangential scatter vector along the spiral trajectory!
  const outR = new THREE.Vector3(pt.x, 0, pt.z).normalize();
  const scatter = outR
    .multiplyScalar(2.4 + Math.random() * 4.5)
    .addScaledVector(tan, 1.4 + Math.random() * 2.5);
  scatter.y += (Math.random() - 0.35) * 3.8;
  twScatterDir[i * 3] = scatter.x;
  twScatterDir[i * 3 + 1] = scatter.y;
  twScatterDir[i * 3 + 2] = scatter.z;
}
twGeo.setAttribute('position', new THREE.BufferAttribute(twPos, 3));
twGeo.setAttribute('aSize', new THREE.BufferAttribute(twSize, 1));
twGeo.setAttribute('aRand', new THREE.BufferAttribute(twRand, 1));
twGeo.setAttribute('aTrackT', new THREE.BufferAttribute(twTrackT, 1));
twGeo.setAttribute('aScatterDir', new THREE.BufferAttribute(twScatterDir, 3));

const twMat = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uOpacity: { value: 0.0 },
    uDisperse: { value: 0.0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
  },
  vertexShader: /* glsl */ `
    uniform float uTime;
    uniform float uDisperse;
    uniform float uPixelRatio;
    attribute float aSize;
    attribute float aRand;
    attribute float aTrackT;
    attribute vec3 aScatterDir;
    varying float vAlpha;

    void main() {
      // Progressive scatter wave sweeps along the spiral track (aTrackT: 0 -> 1)
      float localD = clamp((uDisperse - aTrackT) / 0.34, 0.0, 1.0);
      float easeD = 1.0 - pow(1.0 - localD, 2.2);

      vec3 p = position;
      p.y += sin(uTime * 2.0 + aRand * 25.0) * 0.04;
      // Scatter outward & along tangent as the disperse front passes this particle!
      p += aScatterDir * easeD;

      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;

      float twinkle = 0.55 + 0.45 * sin(uTime * (2.6 + aRand * 3.0) + aRand * 40.0);
      float dispFade = 1.0 - smoothstep(0.45, 1.0, localD);
      float burstBoost = sin(localD * 3.14159265) * 0.45;
      vAlpha = (twinkle * 0.92 + burstBoost) * dispFade;
      gl_PointSize = aSize * (0.85 + twinkle * 0.3 + burstBoost) * uPixelRatio * (24.0 / -mv.z) * step(0.01, dispFade);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uOpacity;
    varying float vAlpha;
    void main() {
      vec2 uv = gl_PointCoord - 0.5;
      float d = length(uv);
      if (d > 0.5) discard;
      float core = exp(-d * d * 34.0);
      gl_FragColor = vec4(vec3(0.96, 0.99, 1.0), core * vAlpha * uOpacity);
    }
  `,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const trackWhitePoints = new THREE.Points(twGeo, twMat);
trackWhitePoints.renderOrder = 4;
fluorescentTrackGroup.add(trackWhitePoints);
fluorescentTrackGroup.visible = false;
let trackDisperseProgress = 0.0;

// ============================================================================
// 5.5 User-Added Upright Black-Framed Photos — 1 Photo = 1 Translucent Gold Gift Box!
//     (Each added photo spawns its own translucent champagne-gold gift box around the tree;
//      clicking a gift box bursts golden particles & reveals that photo!)
// ============================================================================
const photoOrbitGroup = new THREE.Group();
scene.add(photoOrbitGroup);

// Warm lights so the translucent champagne-gold gift boxes catch delicate highlights
const giftKeyLight = new THREE.DirectionalLight(0xfff4d4, 2.0);
giftKeyLight.position.set(6, 12, 14);
scene.add(giftKeyLight);
scene.add(new THREE.AmbientLight(0xffe8c2, 0.7));

const photoFrames = []; // each item has { id, url, opened, group, giftGroup, frameGroup, photoMesh, giftMeshes, ... }
const photoClickableMeshes = [];
const giftClickableMeshes = [];
let nextPhotoId = 1;
let activeLightboxPhotoId = null;

// Shared geometries & translucent materials for lightweight, airy crystal-gold gift boxes
const gBodyGeo = new THREE.BoxGeometry(0.92, 0.80, 0.92);
const gBodyEdgesGeo = new THREE.EdgesGeometry(gBodyGeo);
const gLidGeo = new THREE.BoxGeometry(0.98, 0.18, 0.98);
const gLidEdgesGeo = new THREE.EdgesGeometry(gLidGeo);
const gRib1Geo = new THREE.BoxGeometry(1.0, 1.0, 0.14);
const gRib2Geo = new THREE.BoxGeometry(0.14, 1.0, 1.0);
const gBowLoopGeo = new THREE.TorusGeometry(0.18, 0.052, 10, 20);
const gBowKnotGeo = new THREE.SphereGeometry(0.085, 12, 12);

const giftBodyMat = new THREE.MeshStandardMaterial({
  color: 0xffdf96,
  metalness: 0.25,
  roughness: 0.22,
  emissive: 0xd9a13b,
  emissiveIntensity: 0.26,
  transparent: true,
  opacity: 0.26, // airy, crystal-translucent body!
  depthWrite: false,
});
const giftEdgeMat = new THREE.LineBasicMaterial({
  color: 0xffe8b0,
  transparent: true,
  opacity: 0.72,
});
const giftRibbonMat = new THREE.MeshStandardMaterial({
  color: 0xffefc6,
  metalness: 0.45,
  roughness: 0.2,
  emissive: 0xebb44c,
  emissiveIntensity: 0.35,
  transparent: true,
  opacity: 0.58, // delicate translucent silk ribbon
  depthWrite: false,
});

function createTranslucentGiftBox(photoId) {
  const gGroup = new THREE.Group();
  const clickables = [];

  const body = new THREE.Mesh(gBodyGeo, giftBodyMat);
  body.userData = { giftPhotoId: photoId };
  gGroup.add(body, new THREE.LineSegments(gBodyEdgesGeo, giftEdgeMat));
  clickables.push(body);

  const lid = new THREE.Mesh(gLidGeo, giftBodyMat);
  lid.position.y = 0.44;
  lid.userData = { giftPhotoId: photoId };
  const lidEdges = new THREE.LineSegments(gLidEdgesGeo, giftEdgeMat);
  lidEdges.position.y = 0.44;
  gGroup.add(lid, lidEdges);
  clickables.push(lid);

  const rib1 = new THREE.Mesh(gRib1Geo, giftRibbonMat);
  rib1.position.y = 0.04;
  rib1.userData = { giftPhotoId: photoId };
  const rib2 = new THREE.Mesh(gRib2Geo, giftRibbonMat);
  rib2.position.y = 0.04;
  rib2.userData = { giftPhotoId: photoId };
  gGroup.add(rib1, rib2);
  clickables.push(rib1, rib2);

  const bowLeft = new THREE.Mesh(gBowLoopGeo, giftRibbonMat);
  bowLeft.position.set(-0.17, 0.62, 0);
  bowLeft.rotation.set(0.2, 0.25, 0.45);
  bowLeft.scale.set(1.22, 0.84, 0.68);
  bowLeft.userData = { giftPhotoId: photoId };

  const bowRight = new THREE.Mesh(gBowLoopGeo, giftRibbonMat);
  bowRight.position.set(0.17, 0.62, 0);
  bowRight.rotation.set(0.2, -0.25, -0.45);
  bowRight.scale.set(1.22, 0.84, 0.68);
  bowRight.userData = { giftPhotoId: photoId };

  const bowKnot = new THREE.Mesh(gBowKnotGeo, giftRibbonMat);
  bowKnot.position.set(0, 0.58, 0);
  bowKnot.userData = { giftPhotoId: photoId };

  gGroup.add(bowLeft, bowRight, bowKnot);
  clickables.push(bowLeft, bowRight, bowKnot);

  return { giftGroup: gGroup, giftMeshes: clickables };
}

// Dedicated Champagne-Gold Particle Burst when clicking any Gift Box!
const GIFT_BURST_COUNT = 850;
const gbGeo = new THREE.BufferGeometry();
const gbPos = new Float32Array(GIFT_BURST_COUNT * 3);
const gbVel = new Float32Array(GIFT_BURST_COUNT * 3);
const gbCol = new Float32Array(GIFT_BURST_COUNT * 3);

for (let i = 0; i < GIFT_BURST_COUNT; i++) {
  const c = new THREE.Color('#ffd87a').lerp(
    Math.random() < 0.45 ? cPureSnow : new THREE.Color('#80e8ff'),
    Math.random() * 0.6
  );
  gbCol[i * 3] = c.r;
  gbCol[i * 3 + 1] = c.g;
  gbCol[i * 3 + 2] = c.b;
}
gbGeo.setAttribute('position', new THREE.BufferAttribute(gbPos, 3));
gbGeo.setAttribute('color', new THREE.BufferAttribute(gbCol, 3));
const gbMat = new THREE.PointsMaterial({
  size: 0.15,
  vertexColors: true,
  transparent: true,
  opacity: 0.0,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const giftBurstPoints = new THREE.Points(gbGeo, gbMat);
giftBurstPoints.renderOrder = 6;
scene.add(giftBurstPoints);
let giftBurstAge = 99;

function triggerGiftBurst(origin) {
  giftBurstAge = 0;
  gbMat.opacity = 1.0;
  for (let i = 0; i < GIFT_BURST_COUNT; i++) {
    const i3 = i * 3;
    gbPos[i3] = origin.x;
    gbPos[i3 + 1] = origin.y;
    gbPos[i3 + 2] = origin.z;

    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const speed = 2.4 + Math.pow(Math.random(), 0.7) * 7.8;
    gbVel[i3] = Math.sin(phi) * Math.cos(theta) * speed;
    gbVel[i3 + 1] = Math.cos(phi) * speed * 0.9 + 1.5;
    gbVel[i3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;
  }
  gbGeo.attributes.position.needsUpdate = true;
}

function openSingleGiftBox(photoId) {
  const item = photoFrames.find((f) => f.id === photoId);
  if (!item || item.opened) return;
  item.opened = true;

  // Burst champagne-gold & ice-white particles right at this gift box!
  const worldPos = new THREE.Vector3();
  item.group.getWorldPosition(worldPos);
  triggerGiftBurst(worldPos);
  triggerShockwave(worldPos);

  // Remove this gift box's meshes from raycast targets so clicks now hit the revealed photo
  item.giftMeshes.forEach((m) => {
    const idx = giftClickableMeshes.indexOf(m);
    if (idx !== -1) giftClickableMeshes.splice(idx, 1);
  });
  if (hoveredGiftId === photoId) hoveredGiftId = null;

  // Reveal the upright black-framed photo with a pop-in!
  item.frameGroup.visible = true;
  item.frameGroup.scale.setScalar(0.05);
}

const btnManagePhotos = document.getElementById('btn-manage-photos');
const photoCountLabel = document.getElementById('photo-count-label');
const photoManagerEl = document.getElementById('photo-manager');
const pmGrid = document.getElementById('pm-grid');

function refreshPhotoManagerUI() {
  const count = photoFrames.length;
  btnManagePhotos.classList.toggle('hidden', count === 0);
  photoCountLabel.textContent = `照片 (${count})`;
  if (count === 0) {
    photoManagerEl.classList.add('hidden');
  }

  pmGrid.innerHTML = '';
  photoFrames.forEach((item) => {
    const cell = document.createElement('div');
    cell.className = 'pm-thumb';

    const imgEl = document.createElement('img');
    imgEl.src = item.url;
    imgEl.alt = '照片';
    imgEl.addEventListener('click', () => {
      openPhotoLightbox(item.id, item.url);
    });

    const delBtn = document.createElement('button');
    delBtn.className = 'pm-thumb-del';
    delBtn.title = '删除这张照片';
    delBtn.textContent = '×';
    delBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      removeUserPhotoFrame(item.id);
    });

    cell.appendChild(imgEl);
    cell.appendChild(delBtn);
    pmGrid.appendChild(cell);
  });
}

function layoutPhotoFrames() {
  const n = photoFrames.length;
  if (n === 0) return;

  photoFrames.forEach((item, idx) => {
    const hNorm = n === 1 ? 0.36 : 0.14 + (idx / Math.max(1, n - 1)) * 0.62;
    const angle = idx * 2.399963 + 0.4; // golden-angle spacing so frames never overlap
    const coneProfile = Math.pow(1.0 - hNorm * 0.95, 1.12);
    const radius = coneProfile * 5.75 + 0.88;
    const y = TREE_BASE_Y + hNorm * TREE_HEIGHT;

    item.basePos.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    // Scattered 3D floating position when tree disperses (Open Palm gesture!)
    const dispR = 7.5 + (idx % 4) * 2.4;
    const dispA = angle + 0.9;
    item.dispersedPos.set(
      Math.cos(dispA) * dispR,
      2.2 + ((idx * 1.9) % 8.5),
      Math.sin(dispA) * dispR
    );

    if (currentMode === 'tree') {
      item.group.position.copy(item.basePos);
    }
    // Keep every photo frame strictly upright (vertical, zero tilt) facing outward!
    item.group.rotation.set(0, Math.atan2(Math.cos(angle), Math.sin(angle)), 0);
  });
}

function disposeFrameOnly(frameGroup) {
  frameGroup.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      if (obj.material.map) obj.material.map.dispose();
      obj.material.dispose();
    }
  });
}

function removeUserPhotoFrame(id) {
  const idx = photoFrames.findIndex((f) => f.id === id);
  if (idx === -1) return;
  const [removed] = photoFrames.splice(idx, 1);

  photoOrbitGroup.remove(removed.group);
  disposeFrameOnly(removed.frameGroup);

  const cIdx = photoClickableMeshes.indexOf(removed.mesh);
  if (cIdx !== -1) photoClickableMeshes.splice(cIdx, 1);
  removed.giftMeshes.forEach((m) => {
    const gIdx = giftClickableMeshes.indexOf(m);
    if (gIdx !== -1) giftClickableMeshes.splice(gIdx, 1);
  });

  if (hoveredPhoto === removed.mesh) hoveredPhoto = null;
  if (hoveredGiftId === id) hoveredGiftId = null;

  if (activeLightboxPhotoId === id) {
    photoLightbox.classList.add('hidden');
    activeLightboxPhotoId = null;
  }

  layoutPhotoFrames();
  refreshPhotoManagerUI();
}

function clearAllUserPhotos() {
  while (photoFrames.length > 0) {
    const removed = photoFrames.pop();
    photoOrbitGroup.remove(removed.group);
    disposeFrameOnly(removed.frameGroup);
  }
  photoClickableMeshes.length = 0;
  giftClickableMeshes.length = 0;
  hoveredPhoto = null;
  hoveredGiftId = null;
  activeLightboxPhotoId = null;
  photoLightbox.classList.add('hidden');
  refreshPhotoManagerUI();
}

function addUserPhotoFrame(dataUrl, autoMorph = true) {
  const img = new Image();
  img.onload = () => {
    const tex = new THREE.Texture(img);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;

    const aspect = img.width / Math.max(1, img.height);
    const maxDim = 1.22;
    let photoW = maxDim;
    let photoH = maxDim;
    if (aspect >= 1) {
      photoH = maxDim / aspect;
    } else {
      photoW = maxDim * aspect;
    }

    const border = 0.085;
    const frameW = photoW + border * 2;
    const frameH = photoH + border * 2;

    const photoId = nextPhotoId++;
    const slotGroup = new THREE.Group();

    // A. Upright matte-black photo frame (hidden until this item's gift box is clicked!)
    const frameGroup = new THREE.Group();

    const frameGeo = new THREE.BoxGeometry(frameW, frameH, 0.06);
    const frameMat = new THREE.MeshBasicMaterial({ color: 0x0b0e14 });
    frameGroup.add(new THREE.Mesh(frameGeo, frameMat));

    const edgeGeo = new THREE.EdgesGeometry(frameGeo);
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x3b485e,
      transparent: true,
      opacity: 0.85,
    });
    frameGroup.add(new THREE.LineSegments(edgeGeo, edgeMat));

    const backGeo = new THREE.PlaneGeometry(photoW + 0.02, photoH + 0.02);
    const backMat = new THREE.MeshBasicMaterial({ color: 0x07090d });
    const backMesh = new THREE.Mesh(backGeo, backMat);
    backMesh.position.set(0, 0, -0.032);
    backMesh.rotation.y = Math.PI;
    frameGroup.add(backMesh);

    const photoGeo = new THREE.PlaneGeometry(photoW, photoH);
    const photoMat = new THREE.MeshBasicMaterial({
      map: tex,
      color: new THREE.Color(0.76, 0.76, 0.76),
    });
    const photoMesh = new THREE.Mesh(photoGeo, photoMat);
    photoMesh.position.set(0, 0, 0.032);
    photoMesh.userData = { photoId, photoUrl: dataUrl };
    frameGroup.add(photoMesh);

    frameGroup.visible = false;
    frameGroup.scale.setScalar(0.001);
    slotGroup.add(frameGroup);

    // B. Individual translucent champagne-gold gift box for THIS photo!
    const { giftGroup, giftMeshes } = createTranslucentGiftBox(photoId);
    giftGroup.scale.setScalar(0.001);
    slotGroup.add(giftGroup);

    photoOrbitGroup.add(slotGroup);
    photoClickableMeshes.push(photoMesh);
    giftClickableMeshes.push(...giftMeshes);

    photoFrames.push({
      id: photoId,
      url: dataUrl,
      opened: false,
      group: slotGroup,
      giftGroup,
      frameGroup,
      mesh: photoMesh,
      giftMeshes,
      basePos: new THREE.Vector3(),
      dispersedPos: new THREE.Vector3(),
      phase: Math.random() * Math.PI * 2,
    });

    layoutPhotoFrames();
    refreshPhotoManagerUI();

    if (autoMorph && currentMode !== 'tree') {
      stopIntroHero(true);
      morphTo('tree', false);
      heroSnowflakeGroup.position.copy(TREE_TOP_FLAKE_POS);
      crownTreeTopSnowflake();
    }
  };
  img.src = dataUrl;
}

// ============================================================================
// 6. Midnight Starfield & Falling Ice Snowflakes
// ============================================================================
const BG_STARS = 1800;
const bgGeo = new THREE.BufferGeometry();
const bgPos = new Float32Array(BG_STARS * 3);
for (let i = 0; i < BG_STARS; i++) {
  const r = 28 + Math.random() * 65;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  bgPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  bgPos[i * 3 + 1] = r * Math.cos(phi);
  bgPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
}
bgGeo.setAttribute('position', new THREE.BufferAttribute(bgPos, 3));
scene.add(
  new THREE.Points(
    bgGeo,
    new THREE.PointsMaterial({
      color: 0xcbeeff,
      size: 0.15,
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  )
);

const SNOW_COUNT = 1600;
const snowGeo = new THREE.BufferGeometry();
const snowPos = new Float32Array(SNOW_COUNT * 3);
const snowVel = new Float32Array(SNOW_COUNT);
for (let i = 0; i < SNOW_COUNT; i++) {
  snowPos[i * 3] = (Math.random() - 0.5) * 34;
  snowPos[i * 3 + 1] = Math.random() * 24 - 2;
  snowPos[i * 3 + 2] = (Math.random() - 0.5) * 34;
  snowVel[i] = 0.004 + Math.random() * 0.009; // slow, peaceful winter snow drift
}
snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
const snowMat = new THREE.PointsMaterial({
  color: 0xe6f8ff,
  size: 0.095, // ultra-fine delicate winter snow particles
  transparent: true,
  opacity: 0.0, // hidden at intro; fades in when the Christmas tree blooms!
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const snowSystem = new THREE.Points(snowGeo, snowMat);
snowSystem.visible = false;
let snowEnabled = true;
let snowUnlocked = false; // becomes true only once the Christmas tree appears!
scene.add(snowSystem);

// ============================================================================
// 7. 3-Act Intro Choreography
//    Act 1: Pure Floating Frost Dust + Crystal Snowflake Bounces in from Left
//    Act 2: Accelerating Spiral Ascent Ring by Ring with Ribbon Trail
//    Act 3: Reaches Top -> Particle Lightwave Burst -> 1:1 Frozen Tree + Pure Snowflake Topper!
// ============================================================================
let currentMode = 'ambient';
let morphProgress = 1.0;
let ambientDimTarget = 1.0;
let heroSnowflakeCrowned = false;
let shockwaveActive = false;
let shockwaveRadius = -10.0;
let radiantAfterglow = 0.0;

const TREE_TOP_FLAKE_POS = new THREE.Vector3(0, TREE_TOP_Y + 1.05, 0);
const HERO_CAM_POS = new THREE.Vector3(0, 5.8, 23.5);
const HERO_CAM_TARGET = new THREE.Vector3(0, 5.4, 0);
const desiredCamPos = new THREE.Vector3();
const desiredCamTarget = new THREE.Vector3();
let cameraIntroTracking = false;

let introPhase = 'idle'; // 'bounce' | 'spiral' | 'done'
let introClock = 0.0;
let lastBounceIndex = -1;

function highlightCodeLine(action) {
  document.querySelectorAll('.code-line').forEach((el) => {
    el.classList.toggle('running', el.dataset.action === action);
  });
}

function updateModeButtons(mode) {
  document.querySelectorAll('.mode-btn[data-mode]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });
}

function morphTo(mode, isBurst = false) {
  if (!shapes[mode]) return;

  const posAttr = geometry.attributes.position;
  const tgtAttr = geometry.attributes.aTarget;
  const t = Math.min(1, Math.max(0, morphProgress));
  const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  for (let i = 0; i < PARTICLE_COUNT * 3; i++) {
    posAttr.array[i] = posAttr.array[i] + (tgtAttr.array[i] - posAttr.array[i]) * eased;
    tgtAttr.array[i] = shapes[mode][i];
  }
  posAttr.needsUpdate = true;
  tgtAttr.needsUpdate = true;

  currentMode = mode;
  morphProgress = 0.0;
  particleMaterial.uniforms.uMorph.value = 0.0;
  particleMaterial.uniforms.uBurstMode.value = isBurst ? 1.0 : 0.0;
  ambientDimTarget = mode === 'ambient' ? 1.0 : 0.0;

  const isTree = mode === 'tree';
  if (isTree) {
    lollipopReveal = 0.0;
    lollipopMat.uniforms.uReveal.value = 0.0;
    merryTextReveal = -0.12;
    merryTextCompleted = false;
    merryTextMat.uniforms.uReveal.value = -0.12;
    merryTextMat.uniforms.uTextDone.value = 0.0;
    merryStrokeMat.uniforms.uReveal.value = -0.12;
    if (isBurst) {
      radiantAfterglow = 1.0;
      particleMaterial.uniforms.uRadiantAfterglow.value = 1.0;
    }
  } else {
    heroSnowflakeCrowned = false;
    if (introPhase === 'done') heroSnowflakeGroup.visible = false;
  }

  if (mode !== 'ambient') updateModeButtons(mode);
  highlightCodeLine(isBurst ? 'burst' : mode);
}

function crownTreeTopSnowflake() {
  heroSnowflakeCrowned = true;
  heroSnowflakeGroup.visible = true;
  heroTrailGroup.visible = false;
  snowUnlocked = true;
}

function triggerShockwave(origin) {
  if (currentMode === 'tree') {
    crownTreeTopSnowflake();
  }
  particleMaterial.uniforms.uShockOrigin.value.copy(
    origin || TREE_TOP_FLAKE_POS.clone()
  );
  shockwaveActive = true;
  shockwaveRadius = 0.01;
}

function playIntroSequence() {
  const posAttr = geometry.attributes.position;
  const tgtAttr = geometry.attributes.aTarget;
  for (let i = 0; i < PARTICLE_COUNT * 3; i++) {
    posAttr.array[i] = shapes.ambient[i];
    tgtAttr.array[i] = shapes.ambient[i];
  }
  posAttr.needsUpdate = true;
  tgtAttr.needsUpdate = true;

  currentMode = 'ambient';
  morphProgress = 1.0;
  particleMaterial.uniforms.uMorph.value = 1.0;
  particleMaterial.uniforms.uAmbientDim.value = 1.0;
  particleMaterial.uniforms.uBurstMode.value = 0.0;
  ambientDimTarget = 1.0;

  heroSnowflakeCrowned = false;
  coreConeMat.opacity = 0.0;
  coreCone.visible = false;

  // Instantly clear all previous tree floor, track, burst & ripple effects on replay!
  floorRingMat.uniforms.uOpacity.value = 0.0;
  mirrorMat.uniforms.uOpacity.value = 0.0;
  centerGlowMat.uniforms.uOpacity.value = 0.0;
  floorRingPoints.visible = false;
  mirrorTreePoints.visible = false;
  centerGlowMesh.visible = false;

  trackTubeMat.uniforms.uOpacity.value = 0.0;
  twMat.uniforms.uOpacity.value = 0.0;
  trackDisperseProgress = 0.0;
  trackTubeMat.uniforms.uDisperse.value = 0.0;
  twMat.uniforms.uDisperse.value = 0.0;
  fluorescentTrackGroup.visible = false;

  lollipopReveal = 0.0;
  lollipopMat.uniforms.uReveal.value = 0.0;
  lollipopMat.uniforms.uOpacity.value = 0.0;
  lollipopRingPoints.visible = false;

  merryTextReveal = -0.12;
  merryTextCompleted = false;
  merryTextMat.uniforms.uReveal.value = -0.12;
  merryTextMat.uniforms.uOpacity.value = 0.0;
  merryTextMat.uniforms.uTextDone.value = 0.0;
  merryStrokeMat.uniforms.uReveal.value = -0.12;
  merryStrokeMat.uniforms.uOpacity.value = 0.0;
  merryTextGroup.visible = false;

  burstAge = 99;
  burstMat.opacity = 0.0;
  lightwaveAge = 99;
  lwMat.opacity = 0.0;
  shockwaveActive = false;
  shockwaveRadius = -10.0;
  particleMaterial.uniforms.uShockwave.value = -10.0;
  radiantAfterglow = 0.0;
  particleMaterial.uniforms.uRadiantAfterglow.value = 0.0;

  while (bounceRipples.length > 0) {
    const r = bounceRipples.pop();
    scene.remove(r.mesh);
    r.mat.dispose();
    scene.remove(r.splashPoints);
    r.sGeo.dispose();
    r.sMat.dispose();
  }

  // Hide falling snow during intro until the Christmas tree blooms!
  snowUnlocked = false;
  snowMat.opacity = 0.0;
  snowSystem.visible = false;

  const startPt = new THREE.Vector3(-13.5, -0.8, 2.5);
  heroSnowflakeGroup.visible = true;
  heroSnowflakeGroup.scale.setScalar(0.78);
  heroSnowflakeGroup.position.copy(startPt);
  heroSnowflakeGroup.rotation.set(0, 0, 0);
  resetHeroTrail(startPt);

  // Set initial close-up tracking camera right beside the entering snowflake!
  cameraIntroTracking = true;
  controls.autoRotate = false;
  camera.position.set(startPt.x + 2.4, 2.8, startPt.z + 11.4);
  controls.target.set(startPt.x, -0.4, startPt.z);
  controls.update();

  introPhase = 'bounce';
  introClock = 0.0;
  lastBounceIndex = 0;

  updateModeButtons('tree');
  highlightCodeLine('spiral');
  playIntroCodeTyping();
}

// ============================================================================
// 8. Pointer Interaction (Fluid Stardust Breeze + Photo Click + Double-Click Lightwave)
// ============================================================================
const raycaster = new THREE.Raycaster();
const mouseNDC = new THREE.Vector2(999, 999);
const interactPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
const pointer3D = new THREE.Vector3(999, 999, 999);
let pointerEnergy = 0.0;
let hoveredPhoto = null;
let hoveredGiftId = null;

function updatePointer(clientX, clientY) {
  mouseNDC.x = (clientX / window.innerWidth) * 2 - 1;
  mouseNDC.y = -(clientY / window.innerHeight) * 2 + 1;

  const camDir = new THREE.Vector3();
  camera.getWorldDirection(camDir);
  interactPlane.setFromNormalAndCoplanarPoint(camDir, new THREE.Vector3(0, 5.4, 0));

  raycaster.setFromCamera(mouseNDC, camera);
  raycaster.ray.intersectPlane(interactPlane, pointer3D);
  pointerEnergy = 1.0;

  hoveredGiftId = null;
  hoveredPhoto = null;

  if (photoOrbitGroup.visible && giftClickableMeshes.length > 0) {
    const giftHits = raycaster.intersectObjects(giftClickableMeshes, false);
    if (giftHits.length > 0) {
      hoveredGiftId = giftHits[0].object.userData.giftPhotoId;
      renderer.domElement.style.cursor = 'pointer';
      return;
    }
  }

  if (photoOrbitGroup.visible && photoClickableMeshes.length > 0) {
    const openedMeshes = photoFrames.filter((f) => f.opened).map((f) => f.mesh);
    if (openedMeshes.length > 0) {
      const hits = raycaster.intersectObjects(openedMeshes, false);
      hoveredPhoto = hits.length > 0 ? hits[0].object : null;
      renderer.domElement.style.cursor = hoveredPhoto ? 'pointer' : 'grab';
      return;
    }
  }
  renderer.domElement.style.cursor = 'grab';
}

window.addEventListener('pointermove', (e) => updatePointer(e.clientX, e.clientY));
window.addEventListener('pointerleave', () => {
  pointerEnergy = 0.0;
  hoveredPhoto = null;
  hoveredGiftId = null;
});

let pointerDownPos = { x: 0, y: 0 };
renderer.domElement.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

const photoLightbox = document.getElementById('photo-lightbox');
const lightboxImg = document.getElementById('lightbox-img');

function openPhotoLightbox(photoId, url) {
  activeLightboxPhotoId = photoId;
  lightboxImg.src = url;
  photoLightbox.classList.remove('hidden');
}

document.getElementById('lightbox-close').addEventListener('click', () => {
  photoLightbox.classList.add('hidden');
  activeLightboxPhotoId = null;
});
photoLightbox.addEventListener('click', (e) => {
  if (e.target === photoLightbox) {
    photoLightbox.classList.add('hidden');
    activeLightboxPhotoId = null;
  }
});
document.getElementById('lightbox-delete').addEventListener('click', () => {
  if (activeLightboxPhotoId !== null) {
    removeUserPhotoFrame(activeLightboxPhotoId);
  }
});

renderer.domElement.addEventListener('pointerup', (e) => {
  const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (dist > 6) return;

  updatePointer(e.clientX, e.clientY);

  // 1. Check click on any unopened translucent gift box first!
  if (photoOrbitGroup.visible && giftClickableMeshes.length > 0) {
    const giftHits = raycaster.intersectObjects(giftClickableMeshes, false);
    if (giftHits.length > 0) {
      openSingleGiftBox(giftHits[0].object.userData.giftPhotoId);
      return;
    }
  }

  // 2. Check click on already-opened photo frames
  if (photoOrbitGroup.visible && photoClickableMeshes.length > 0) {
    const openedMeshes = photoFrames.filter((f) => f.opened).map((f) => f.mesh);
    if (openedMeshes.length > 0) {
      const hits = raycaster.intersectObjects(openedMeshes, false);
      if (hits.length > 0 && hits[0].object.userData.photoUrl) {
        openPhotoLightbox(hits[0].object.userData.photoId, hits[0].object.userData.photoUrl);
        return;
      }
    }
  }

  // 手机：单击空白处触发光波绽放（已避开礼物盒/照片，且拖拽不会触发）
  triggerShockwave(pointer3D.clone());
  triggerTopBurst(pointer3D.clone());
  playIceTapSound(0);
});

renderer.domElement.addEventListener('dblclick', (e) => {
  updatePointer(e.clientX, e.clientY);
  triggerShockwave(pointer3D.clone());
  triggerTopBurst(pointer3D.clone());
  playIceTapSound(0);
});

// ============================================================================
// 9. Built-in Web Audio API Celesta Music Box
// ============================================================================
let audioCtx = null;
let musicPlaying = true;
let musicTimer = null;
let noteIndex = 0;
let audioPulseValue = 0.0;

const MELODY = [
  [392.0, 380], [523.25, 380], [523.25, 220], [587.33, 220], [523.25, 220], [493.88, 220],
  [440.0, 380], [440.0, 380], [440.0, 380], [587.33, 380], [587.33, 220], [659.25, 220],
  [587.33, 220], [523.25, 220], [493.88, 380], [392.0, 380], [392.0, 380], [659.25, 380],
  [659.25, 220], [698.46, 220], [659.25, 220], [587.33, 220], [523.25, 380], [440.0, 380],
  [392.0, 220], [392.0, 220], [440.0, 380], [587.33, 380], [493.88, 380], [523.25, 760],
];

// Generate crisp in-memory WAV crystal chime clips (works reliably via HTMLAudio + WebAudio!)
function buildCrystalTapWavUrl(baseFreq) {
  const sampleRate = 44100;
  const duration = 0.75;
  const numSamples = Math.floor(sampleRate * duration);
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (off, s) => {
    for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const attack = Math.min(1, t / 0.003);
    const s1 = Math.sin(2 * Math.PI * baseFreq * t) * Math.exp(-t * 5.2) * 0.58;
    const s2 = Math.sin(2 * Math.PI * baseFreq * 2.756 * t) * Math.exp(-t * 11.5) * 0.26;
    const s3 = Math.sin(2 * Math.PI * baseFreq * 4.0 * t) * Math.exp(-t * 28.0) * 0.14;
    const val = Math.max(-1, Math.min(1, (s1 + s2 + s3) * attack));
    view.setInt16(44 + i * 2, Math.floor(val * 32767), true);
  }
  return URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }));
}

const iceTapWavUrls = [buildCrystalTapWavUrl(1046.5), buildCrystalTapWavUrl(1318.5)];

let soundEnabled = true;

function ensureAudioReady() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    return audioCtx.resume().catch(() => {});
  }
  return Promise.resolve();
}

function playIceTapSound(tapIndex = 0) {
  if (!soundEnabled) return;
  const url = iceTapWavUrls[tapIndex % iceTapWavUrls.length];
  const a = new Audio(url);
  a.volume = 0.85;
  a.play().catch(() => {});
}

const btnSound = document.getElementById('btn-sound');

function updateSoundUI() {
  if (soundEnabled) {
    btnSound.textContent = '🔊 声音 开';
    btnSound.classList.remove('muted');
  } else {
    btnSound.textContent = '🔇 声音 关';
    btnSound.classList.add('muted');
  }
}

function setSoundEnabled(on) {
  soundEnabled = on;
  musicPlaying = on;
  btnMusic.classList.toggle('active', on);
  updateSoundUI();
  if (on) {
    ensureAudioReady().then(startMusicIfIdle);
  } else {
    clearTimeout(musicTimer);
    musicTimer = null;
  }
}

btnSound.addEventListener('click', () => {
  setSoundEnabled(!soundEnabled);
});
updateSoundUI();

// Unlock audio on any user interaction
['pointerdown', 'click', 'keydown'].forEach((evt) => {
  window.addEventListener(evt, () => {
    ensureAudioReady().then(startMusicIfIdle);
  });
});

function playMusicBoxNote(freq) {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const overtone = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  const overGain = audioCtx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);
  overtone.type = 'triangle';
  overtone.frequency.setValueAtTime(freq * 2, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.11, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

  overGain.gain.setValueAtTime(0.0001, now);
  overGain.gain.exponentialRampToValueAtTime(0.028, now + 0.015);
  overGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

  osc.connect(gain);
  overtone.connect(overGain);
  overGain.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(now);
  overtone.start(now);
  osc.stop(now + 1.5);
  overtone.stop(now + 0.6);

  audioPulseValue = 1.0;
}

function scheduleNextNote() {
  if (!musicPlaying) return;
  const [freq, dur] = MELODY[noteIndex % MELODY.length];
  playMusicBoxNote(freq);
  noteIndex++;
  musicTimer = setTimeout(scheduleNextNote, dur * 1.15);
}

function startMusicIfIdle() {
  if (audioCtx && audioCtx.state === 'running' && musicPlaying && musicTimer === null) {
    noteIndex = 0;
    scheduleNextNote();
  }
}

const btnMusic = document.getElementById('btn-music');
btnMusic.addEventListener('click', () => {
  setSoundEnabled(!soundEnabled);
});

// 八音盒默认开启：页面第一次交互后自动播放，之后可随时用按钮关闭
btnMusic.classList.add('active');
ensureAudioReady().then(startMusicIfIdle);

// ============================================================================
// 10. UI Event Bindings
// ============================================================================
function stopIntroHero(keepCrowned = false) {
  introPhase = 'done';
  cameraIntroTracking = false;
  controls.autoRotate = true;
  heroTrailGroup.visible = false;
  snowUnlocked = true;
  if (!keepCrowned) {
    heroSnowflakeCrowned = false;
    heroSnowflakeGroup.visible = false;
  }
}

document.querySelectorAll('.mode-btn[data-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.mode;
    stopIntroHero(mode === 'tree');
    morphTo(mode, false);
    if (mode === 'tree') {
      heroSnowflakeGroup.position.copy(TREE_TOP_FLAKE_POS);
      crownTreeTopSnowflake();
    }
  });
});

document.getElementById('btn-shockwave').addEventListener('click', () => {
  triggerShockwave(TREE_TOP_FLAKE_POS.clone());
  triggerTopBurst(TREE_TOP_FLAKE_POS.clone());
});

// Add & Manage Photos buttons
const btnAddPhoto = document.getElementById('btn-add-photo');
const photoInput = document.getElementById('photo-input');
btnAddPhoto.addEventListener('click', () => {
  photoInput.click();
});
btnManagePhotos.addEventListener('click', () => {
  photoManagerEl.classList.toggle('hidden');
});
document.getElementById('pm-add-more').addEventListener('click', () => {
  photoInput.click();
});
document.getElementById('pm-clear-all').addEventListener('click', () => {
  clearAllUserPhotos();
});
document.getElementById('pm-close').addEventListener('click', () => {
  photoManagerEl.classList.add('hidden');
});
photoInput.addEventListener('change', (e) => {
  const files = Array.from(e.target.files || []);
  files.forEach((file) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (ev.target && typeof ev.target.result === 'string') {
        addUserPhotoFrame(ev.target.result);
      }
    };
    reader.readAsDataURL(file);
  });
  photoInput.value = '';
});

document.getElementById('btn-replay').addEventListener('click', () => {
  ensureAudioReady();
  playIntroSequence();
});

const featureMenu = document.getElementById('feature-menu');
const btnMenuToggle = document.getElementById('btn-menu-toggle');
btnMenuToggle.addEventListener('click', (e) => {
  e.stopPropagation();
  const isHidden = featureMenu.classList.toggle('hidden');
  btnMenuToggle.classList.toggle('active', !isHidden);
});

// Close feature menu cleanly when clicking outside it
document.addEventListener('click', (e) => {
  if (
    !featureMenu.classList.contains('hidden') &&
    !featureMenu.contains(e.target) &&
    !btnMenuToggle.contains(e.target)
  ) {
    featureMenu.classList.add('hidden');
    btnMenuToggle.classList.remove('active');
  }
});

const codePanel = document.getElementById('code-panel');
const btnCodeToggle = document.getElementById('btn-code-toggle');
btnCodeToggle.addEventListener('click', () => {
  const isCollapsed = codePanel.classList.toggle('collapsed');
  btnCodeToggle.classList.toggle('active', !isCollapsed);
});

document.querySelectorAll('.code-line.clickable').forEach((line) => {
  line.addEventListener('click', () => {
    const action = line.dataset.action;
    if (action === 'spiral') {
      playIntroSequence();
    } else if (action === 'burst') {
      stopIntroHero(true);
      heroSnowflakeGroup.position.copy(TREE_TOP_FLAKE_POS);
      triggerTopBurst(TREE_TOP_FLAKE_POS.clone());
      triggerShockwave(TREE_TOP_FLAKE_POS.clone());
      morphTo('tree', true);
      crownTreeTopSnowflake();
    } else if (action === 'starTip') {
      stopIntroHero(true);
      if (currentMode !== 'tree') morphTo('tree');
      heroSnowflakeGroup.position.copy(TREE_TOP_FLAKE_POS);
      crownTreeTopSnowflake();
      triggerShockwave();
      highlightCodeLine('starTip');
    } else if (['nebula', 'heart', 'snowflake'].includes(action)) {
      stopIntroHero(false);
      morphTo(action);
    } else if (action === 'snow') {
      snowEnabled = !snowEnabled;
      snowSystem.visible = snowEnabled;
      highlightCodeLine('snow');
    }
  });
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
  const pr = Math.min(window.devicePixelRatio, 2);
  particleMaterial.uniforms.uPixelRatio.value = pr;
  dtMat.uniforms.uPixelRatio.value = pr;
  mfMat.uniforms.uPixelRatio.value = pr;
  floorRingMat.uniforms.uPixelRatio.value = pr;
  mirrorMat.uniforms.uPixelRatio.value = pr;
  twMat.uniforms.uPixelRatio.value = pr;
  lollipopMat.uniforms.uPixelRatio.value = pr;
  merryTextMat.uniforms.uPixelRatio.value = pr;
});

// ============================================================================
// 11. Main Animation Loop
// ============================================================================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  // Fade out the opening code typewriter once the tree is formed
  if (introPhase === 'done' && !introCodeFaded) {
    fadeOutIntroCode();
  }

  // Choreographed Hero Snowflake Intro (2 Crisp Bounces -> Accelerating Spiral Up -> Top Lightwave Burst!)
  if (introPhase === 'bounce') {
    introClock += dt;
    const BOUNCE_DURATION = 1.95;
    const u = Math.min(1.0, introClock / BOUNCE_DURATION);

    const entryPt = getSpiralPoint(0.0);
    const bounces = 2.0;
    const bPhase = u * bounces;
    const bIndex = Math.floor(bPhase);
    const localB = bPhase - bIndex;

    if (bIndex > lastBounceIndex && bIndex > 0 && bIndex < 2) {
      lastBounceIndex = bIndex;
      const landU = bIndex / bounces;
      const landX = THREE.MathUtils.lerp(-13.5, entryPt.x, landU);
      const landZ =
        THREE.MathUtils.lerp(2.5, entryPt.z, landU) + Math.sin(landU * Math.PI) * 1.4;
      spawnBounceRipple(landX, -1.15, landZ);
      playIceTapSound(0);
    }

    const x = THREE.MathUtils.lerp(-13.5, entryPt.x, u);
    const z = THREE.MathUtils.lerp(2.5, entryPt.z, u) + Math.sin(u * Math.PI) * 1.4;
    const arcHeight = (3.6 - bIndex * 1.1) * Math.sin(localB * Math.PI);
    const y = -0.8 + Math.max(0, arcHeight);

    heroSnowflakeGroup.position.set(x, y, z);

    // Cinematic camera smoothly tracks the bouncing snowflake & its frozen ripples!
    if (cameraIntroTracking) {
      desiredCamTarget.set(x, Math.max(-0.4, y * 0.45), z);
      desiredCamPos.set(x + 2.4, 2.8 + Math.max(0, y) * 0.35, z + 11.4);
      controls.target.lerp(desiredCamTarget, Math.min(1, dt * 4.5));
      camera.position.lerp(desiredCamPos, Math.min(1, dt * 3.8));
    }

    if (u >= 1.0) {
      spawnBounceRipple(entryPt.x, -1.15, entryPt.z);
      playIceTapSound(1);
      introPhase = 'spiral';
      introClock = 0.0;
    }
  } else if (introPhase === 'spiral') {
    introClock += dt;
    const SPIRAL_DURATION = 3.6;
    const u = Math.min(1.0, introClock / SPIRAL_DURATION);
    // Stronger accelerating spiral climb: starts graceful at bottom, whips rapidly to the top!
    const easedU = Math.pow(u, 2.75);

    const pt = getSpiralPoint(easedU);
    heroSnowflakeGroup.position.copy(pt);

    // Camera smoothly pulls back & rises from close-up into the full grand tree framing!
    if (cameraIntroTracking) {
      const pullEase = 1.0 - Math.pow(1.0 - u, 2.2);
      desiredCamTarget.set(
        THREE.MathUtils.lerp(pt.x * 0.25, HERO_CAM_TARGET.x, pullEase),
        THREE.MathUtils.lerp(Math.max(1.2, pt.y * 0.65), HERO_CAM_TARGET.y, pullEase),
        THREE.MathUtils.lerp(pt.z * 0.25, HERO_CAM_TARGET.z, pullEase)
      );
      desiredCamPos.set(
        THREE.MathUtils.lerp(pt.x * 0.3, HERO_CAM_POS.x, pullEase),
        THREE.MathUtils.lerp(3.8 + pt.y * 0.22, HERO_CAM_POS.y, pullEase),
        THREE.MathUtils.lerp(15.5, HERO_CAM_POS.z, pullEase)
      );
      controls.target.lerp(desiredCamTarget, Math.min(1, dt * 3.5));
      camera.position.lerp(desiredCamPos, Math.min(1, dt * 3.2));
    }

    if (u >= 1.0) {
      introPhase = 'done';
      cameraIntroTracking = false;
      // Keep camera steady while "Merry Christmas" writes out; autoRotate starts once text finishes!
      controls.autoRotate = false;
      crownTreeTopSnowflake();

      triggerTopBurst(TREE_TOP_FLAKE_POS.clone());
      triggerShockwave(TREE_TOP_FLAKE_POS.clone());

      morphTo('tree', true);
      highlightCodeLine('starTip');
    }
  }

  // Update Hero Crystal Snowflake orientation, scale & comet trail
  if (heroSnowflakeGroup.visible) {
    if (heroSnowflakeCrowned) {
      heroSnowflakeGroup.position.lerp(TREE_TOP_FLAKE_POS, Math.min(1, dt * 6.0));
      const pulse = 1.18 + Math.sin(elapsed * 2.4) * 0.04 + audioPulseValue * 0.16;
      const s = heroSnowflakeGroup.scale.x + (pulse - heroSnowflakeGroup.scale.x) * dt * 4.5;
      heroSnowflakeGroup.scale.setScalar(s);
      // Gentle elegant rotation facing viewer so all 6 crystalline arms stay clearly visible
      heroSnowflakeGroup.rotation.y = Math.sin(elapsed * 0.55) * 0.35;
      heroSnowflakeGroup.rotation.z = Math.sin(elapsed * 0.35) * 0.08;
    } else {
      heroSnowflakeGroup.rotation.z = elapsed * 2.4;
      heroSnowflakeGroup.rotation.y = elapsed * 1.6;

      // 1. Push latest position into history & update 5 silky light filaments
      const head = heroSnowflakeGroup.position;
      heroTrailHistory.pop();
      heroTrailHistory.unshift(head.clone());

      for (let s = 0; s < STRAND_COUNT; s++) {
        const st = trailStrands[s];
        const arr = st.geo.attributes.position.array;
        for (let i = 0; i < HISTORY_LEN; i++) {
          const frac = i / (HISTORY_LEN - 1);
          const pt = heroTrailHistory[i];
          const wave = Math.sin(elapsed * 4.0 - i * 0.28 + s * 1.4) * st.cfg.spread * frac;
          arr[i * 3] = pt.x + Math.cos(i * 0.2 + s) * st.cfg.spread * frac * 0.65;
          arr[i * 3 + 1] = pt.y + st.cfg.oy * (0.25 + frac * 1.8) + wave * 0.55;
          arr[i * 3 + 2] = pt.z + st.cfg.oz * (0.25 + frac * 1.8) + wave * 0.45;
        }
        st.geo.attributes.position.needsUpdate = true;
      }

      // 2. Emit 14 glittering frost-dust & 4-point star sparkle particles per frame
      for (let k = 0; k < 14; k++) {
        const idx = dustCursor % DUST_TRAIL_COUNT;
        dustCursor++;
        const i3 = idx * 3;
        dtPos[i3] = head.x + (Math.random() - 0.5) * 0.45;
        dtPos[i3 + 1] = head.y + (Math.random() - 0.5) * 0.45;
        dtPos[i3 + 2] = head.z + (Math.random() - 0.5) * 0.45;
        dtVel[i3] = (Math.random() - 0.5) * 1.1;
        dtVel[i3 + 1] = (Math.random() - 0.45) * 0.9;
        dtVel[i3 + 2] = (Math.random() - 0.5) * 1.1;
        dtLife[idx] = 0.0;
      }

      // Update frost-dust particles
      for (let i = 0; i < DUST_TRAIL_COUNT; i++) {
        if (dtLife[i] < 1.0) {
          dtLife[i] = Math.min(1.0, dtLife[i] + dt * 0.85);
          const i3 = i * 3;
          dtPos[i3] += dtVel[i3] * dt;
          dtPos[i3 + 1] += dtVel[i3 + 1] * dt;
          dtPos[i3 + 2] += dtVel[i3 + 2] * dt;
          dtVel[i3] *= 0.96;
          dtVel[i3 + 1] *= 0.96;
          dtVel[i3 + 2] *= 0.96;
        }
      }
      dtGeo.attributes.position.needsUpdate = true;
      dtGeo.attributes.aLife.needsUpdate = true;

      // 3. Emit floating mini crystal snowflakes along the wake
      miniFlakeSpawnAcc += dt * 18.0;
      while (miniFlakeSpawnAcc >= 1.0) {
        miniFlakeSpawnAcc -= 1.0;
        const idx = miniFlakeCursor % MINI_FLAKE_COUNT;
        miniFlakeCursor++;
        const i3 = idx * 3;
        mfPos[i3] = head.x + (Math.random() - 0.5) * 0.65;
        mfPos[i3 + 1] = head.y + (Math.random() - 0.5) * 0.65;
        mfPos[i3 + 2] = head.z + (Math.random() - 0.5) * 0.65;
        mfVel[i3] = (Math.random() - 0.5) * 0.85;
        mfVel[i3 + 1] = (Math.random() - 0.5) * 0.75;
        mfVel[i3 + 2] = (Math.random() - 0.5) * 0.85;
        mfLife[idx] = 0.0;
      }

      for (let i = 0; i < MINI_FLAKE_COUNT; i++) {
        if (mfLife[i] < 1.0) {
          mfLife[i] = Math.min(1.0, mfLife[i] + dt * 0.62);
          const i3 = i * 3;
          mfPos[i3] += mfVel[i3] * dt;
          mfPos[i3 + 1] += mfVel[i3 + 1] * dt;
          mfPos[i3 + 2] += mfVel[i3 + 2] * dt;
        }
      }
      mfGeo.attributes.position.needsUpdate = true;
      mfGeo.attributes.aLife.needsUpdate = true;
    }
  }

  // Concentric frozen-water ripples + ice-crystal splash droplets
  for (let i = bounceRipples.length - 1; i >= 0; i--) {
    const r = bounceRipples[i];
    r.age += dt;
    r.mat.uniforms.uAge.value = r.age;

    const pArr = r.sGeo.attributes.position.array;
    const count = pArr.length / 3;
    for (let j = 0; j < count; j++) {
      const j3 = j * 3;
      pArr[j3] += r.sVel[j3] * dt;
      pArr[j3 + 1] += r.sVel[j3 + 1] * dt;
      pArr[j3 + 2] += r.sVel[j3 + 2] * dt;
      // Air drag & gentle gravity back onto the ice surface
      r.sVel[j3] *= 0.975;
      r.sVel[j3 + 2] *= 0.975;
      r.sVel[j3 + 1] -= 2.6 * dt;
      if (pArr[j3 + 1] < r.baseY) {
        pArr[j3 + 1] = r.baseY;
        r.sVel[j3 + 1] = 0;
      }
    }
    r.sGeo.attributes.position.needsUpdate = true;
    r.sMat.opacity = Math.max(0, Math.pow(1.0 - r.age / r.duration, 1.3));

    if (r.age >= r.duration) {
      scene.remove(r.mesh);
      r.mat.dispose();
      scene.remove(r.splashPoints);
      r.sGeo.dispose();
      r.sMat.dispose();
      bounceRipples.splice(i, 1);
    }
  }

  // Top firework burst particles — long, silky smooth fade-out (~4.8s)
  if (burstAge < 4.8) {
    burstAge += dt;
    const arr = burstGeo.attributes.position.array;
    for (let i = 0; i < BURST_COUNT; i++) {
      const i3 = i * 3;
      arr[i3] += burstVel[i3] * dt;
      arr[i3 + 1] += burstVel[i3 + 1] * dt;
      arr[i3 + 2] += burstVel[i3 + 2] * dt;
      burstVel[i3] *= 0.972;
      burstVel[i3 + 1] = burstVel[i3 + 1] * 0.972 - 1.6 * dt;
      burstVel[i3 + 2] *= 0.972;
    }
    burstGeo.attributes.position.needsUpdate = true;
    const bp = Math.min(1.0, burstAge / 4.8);
    burstMat.opacity = Math.pow(1.0 - bp, 1.8);
  }

  // Expanding outward particle lightwave — smooth, unhurried fade-out (~4.0s)
  if (lightwaveAge < 4.0) {
    lightwaveAge += dt;
    const progress = Math.min(1.0, lightwaveAge / 4.0);
    const radius = 0.4 + Math.pow(progress, 0.65) * 28.0;
    const arr = lwGeo.attributes.position.array;
    for (let i = 0; i < LIGHTWAVE_COUNT; i++) {
      const i3 = i * 3;
      arr[i3] = lightwaveOrigin.x + lwDirs[i3] * radius;
      arr[i3 + 1] = lightwaveOrigin.y + lwDirs[i3 + 1] * radius;
      arr[i3 + 2] = lightwaveOrigin.z + lwDirs[i3 + 2] * radius;
    }
    lwGeo.attributes.position.needsUpdate = true;
    lwMat.opacity = Math.pow(1.0 - progress, 1.85) * 0.92;
  }

  // Silky slow exponential decay of the tree's focused bloom afterglow (~5.5s smooth settle)
  if (radiantAfterglow > 0.001) {
    radiantAfterglow *= Math.exp(-dt * 0.45);
    if (radiantAfterglow < 0.002) radiantAfterglow = 0.0;
    particleMaterial.uniforms.uRadiantAfterglow.value = radiantAfterglow;
  }

  if (morphProgress < 1.0) {
    const speed = particleMaterial.uniforms.uBurstMode.value > 0.5 ? 0.58 : 0.48;
    morphProgress = Math.min(1.0, morphProgress + dt * speed);
    particleMaterial.uniforms.uMorph.value = morphProgress;
  }

  particleMaterial.uniforms.uAmbientDim.value +=
    (ambientDimTarget - particleMaterial.uniforms.uAmbientDim.value) * dt * 4.5;

  pointerEnergy = Math.max(0.0, pointerEnergy - dt * 1.4);
  particleMaterial.uniforms.uPointer.value.lerp(pointer3D, 0.18);
  particleMaterial.uniforms.uPointerActive.value = pointerEnergy;

  audioPulseValue = Math.max(0.0, audioPulseValue - dt * 2.4);
  particleMaterial.uniforms.uAudioPulse.value = audioPulseValue;

  if (shockwaveActive) {
    shockwaveRadius += dt * 14.5;
    particleMaterial.uniforms.uShockwave.value = shockwaveRadius;
    if (shockwaveRadius > 24.0) {
      shockwaveActive = false;
      particleMaterial.uniforms.uShockwave.value = -10.0;
    }
  }

  particleMaterial.uniforms.uTime.value = elapsed;

  // Keep inner coreCone permanently off so the tree never dims down after blooming!
  coreConeMat.opacity = 0.0;
  coreCone.visible = false;

  // Smoothly fade concentric particle rings, subtle center glow & mirrored tree reflection
  floorRingMat.uniforms.uTime.value = elapsed;
  mirrorMat.uniforms.uTime.value = elapsed;
  const targetGroundOp = currentMode === 'tree' && morphProgress > 0.25 ? 1.0 : 0.0;
  floorRingMat.uniforms.uOpacity.value +=
    (targetGroundOp - floorRingMat.uniforms.uOpacity.value) * dt * 2.2;
  mirrorMat.uniforms.uOpacity.value = floorRingMat.uniforms.uOpacity.value;
  centerGlowMat.uniforms.uOpacity.value = floorRingMat.uniforms.uOpacity.value;

  const showFloor = floorRingMat.uniforms.uOpacity.value > 0.01;
  floorRingPoints.visible = showFloor;
  mirrorTreePoints.visible = showFloor;
  centerGlowMesh.visible = showFloor;

  // Fine white lollipop spiral ring unfurls from center when the Christmas tree blooms!
  lollipopMat.uniforms.uTime.value = elapsed;
  if (currentMode === 'tree' && introPhase === 'done') {
    lollipopReveal = Math.min(1.08, lollipopReveal + dt * 0.48);
    lollipopMat.uniforms.uReveal.value = lollipopReveal;
    lollipopMat.uniforms.uOpacity.value += (0.88 - lollipopMat.uniforms.uOpacity.value) * dt * 3.5;
  } else {
    lollipopMat.uniforms.uOpacity.value += (0.0 - lollipopMat.uniforms.uOpacity.value) * dt * 4.0;
  }
  lollipopRingPoints.visible = lollipopMat.uniforms.uOpacity.value > 0.01;

  // Gradually write "Merry Christmas" from left to right (completely still until fully written!)
  merryTextMat.uniforms.uTime.value = elapsed;
  if (currentMode === 'tree' && introPhase === 'done' && morphProgress > 0.45) {
    merryTextReveal = Math.min(1.18, merryTextReveal + dt * 0.36);
    merryTextMat.uniforms.uReveal.value = merryTextReveal;
    merryStrokeMat.uniforms.uReveal.value = merryTextReveal;
    merryTextMat.uniforms.uOpacity.value += (0.95 - merryTextMat.uniforms.uOpacity.value) * dt * 2.5;
    merryStrokeMat.uniforms.uOpacity.value = merryTextMat.uniforms.uOpacity.value;

    if (!merryTextCompleted) {
      // Smoothly finish settling camera straight-on while text is being written
      camera.position.lerp(HERO_CAM_POS, Math.min(1, dt * 3.5));
      controls.target.lerp(HERO_CAM_TARGET, Math.min(1, dt * 3.5));
      if (merryTextReveal >= 1.15) {
        merryTextCompleted = true;
        merryTextMat.uniforms.uTextDone.value = 1.0;
        if (!(gestureEnabled && gestureHandDetected)) {
          controls.autoRotate = true;
        }
      }
    }
  } else {
    merryTextMat.uniforms.uOpacity.value += (0.0 - merryTextMat.uniforms.uOpacity.value) * dt * 4.0;
    merryStrokeMat.uniforms.uOpacity.value = merryTextMat.uniforms.uOpacity.value;
  }
  merryTextGroup.visible = merryTextMat.uniforms.uOpacity.value > 0.01;

  // Solid fluorescent spiral track + surrounding white stardust particles
  // Unravels & scatters progressively ALONG the spiral track on disperse (not a flat fade-out!)
  trackTubeMat.uniforms.uTime.value = elapsed;
  twMat.uniforms.uTime.value = elapsed;

  if (currentMode === 'tree' && introPhase === 'done' && morphProgress > 0.35) {
    trackDisperseProgress = Math.max(0.0, trackDisperseProgress - dt * 1.35);
    trackTubeMat.uniforms.uOpacity.value += (1.0 - trackTubeMat.uniforms.uOpacity.value) * dt * 3.0;
    twMat.uniforms.uOpacity.value = trackTubeMat.uniforms.uOpacity.value;
  } else if (introPhase === 'done') {
    // Disperse progressively along the spiral curve (0 -> 1.38) while keeping opacity full!
    trackDisperseProgress = Math.min(1.38, trackDisperseProgress + dt * 0.92);
  }

  trackTubeMat.uniforms.uDisperse.value = trackDisperseProgress;
  twMat.uniforms.uDisperse.value = trackDisperseProgress;
  fluorescentTrackGroup.visible =
    trackTubeMat.uniforms.uOpacity.value > 0.01 && trackDisperseProgress < 1.36;
  if (fluorescentTrackGroup.visible) {
    fluorescentTrackGroup.rotation.y += dt * 0.16;
  }

  // Update Champagne-Gold Gift Box burst particles
  if (giftBurstAge < 2.2) {
    giftBurstAge += dt;
    const arr = gbGeo.attributes.position.array;
    for (let i = 0; i < GIFT_BURST_COUNT; i++) {
      const i3 = i * 3;
      arr[i3] += gbVel[i3] * dt;
      arr[i3 + 1] += gbVel[i3 + 1] * dt;
      arr[i3 + 2] += gbVel[i3 + 2] * dt;
      gbVel[i3] *= 0.965;
      gbVel[i3 + 1] = gbVel[i3 + 1] * 0.965 - 3.4 * dt;
      gbVel[i3 + 2] *= 0.965;
    }
    gbGeo.attributes.position.needsUpdate = true;
    gbMat.opacity = Math.max(0, 1.0 - giftBurstAge / 2.0);
  }

  // Animate per-photo translucent gift boxes & opened upright black photo frames around the tree
  const showOrbitItems =
    photoFrames.length > 0 &&
    (currentMode === 'tree' || currentMode === 'nebula') &&
    introPhase === 'done';
  photoOrbitGroup.visible = showOrbitItems;

  if (showOrbitItems) {
    const isDispersed = currentMode === 'nebula';
    photoOrbitGroup.rotation.y += dt * (isDispersed ? 0.08 : 0.14);

    photoFrames.forEach((item) => {
      const anchor = isDispersed ? item.dispersedPos : item.basePos;
      const bobAmp = isDispersed ? 0.28 : 0.09;
      item.group.position.x += (anchor.x - item.group.position.x) * Math.min(1, dt * 3.8);
      item.group.position.z += (anchor.z - item.group.position.z) * Math.min(1, dt * 3.8);
      const targetY = anchor.y + Math.sin(elapsed * 1.4 + item.phase) * bobAmp;
      item.group.position.y += (targetY - item.group.position.y) * Math.min(1, dt * 3.8);

      if (!item.opened) {
        // Unopened -> show floating translucent champagne-gold gift box
        item.giftGroup.visible = true;
        const gTarget = hoveredGiftId === item.id ? 1.22 : 1.0 + Math.sin(elapsed * 2.6 + item.phase) * 0.04;
        const gCur = item.giftGroup.scale.x + (gTarget - item.giftGroup.scale.x) * Math.min(1, dt * 6.0);
        item.giftGroup.scale.setScalar(gCur);
        item.giftGroup.rotation.y = elapsed * 0.65 + item.phase;
        item.frameGroup.visible = false;
      } else {
        // Opened -> shrink gift box away & pop in upright black-framed photo!
        if (item.giftGroup.visible) {
          const gCur = item.giftGroup.scale.x + (0.001 - item.giftGroup.scale.x) * Math.min(1, dt * 11.0);
          item.giftGroup.scale.setScalar(gCur);
          if (gCur < 0.02) item.giftGroup.visible = false;
        }
        item.frameGroup.visible = true;
        const pTarget = item.mesh === hoveredPhoto ? 1.18 : 1.0;
        const pCur = item.frameGroup.scale.x + (pTarget - item.frameGroup.scale.x) * Math.min(1, dt * 6.5);
        item.frameGroup.scale.setScalar(pCur);
      }
    });
  } else {
    photoFrames.forEach((item) => {
      item.giftGroup.scale.setScalar(0.001);
      item.frameGroup.scale.setScalar(0.001);
    });
  }

  // Smoothly apply AI hand-gesture camera rotation & pitch when hand is tracked
  if (gestureEnabled && gestureHandDetected && introPhase === 'done') {
    const offset = camera.position.clone().sub(controls.target);
    const sph = new THREE.Spherical().setFromVector3(offset);
    sph.theta += (gestureTargetTheta - sph.theta) * Math.min(1, dt * 5.0);
    sph.phi += (gestureTargetPhi - sph.phi) * Math.min(1, dt * 5.0);
    offset.setFromSpherical(sph);
    camera.position.copy(controls.target).add(offset);
  }

  // Smoothly fade in fine falling snow ONLY once the Christmas tree has appeared!
  const targetSnowOp = snowUnlocked && snowEnabled ? 0.78 : 0.0;
  snowMat.opacity += (targetSnowOp - snowMat.opacity) * dt * 2.2;
  snowSystem.visible = snowMat.opacity > 0.01;

  if (snowSystem.visible) {
    const sPos = snowGeo.attributes.position.array;
    for (let i = 0; i < SNOW_COUNT; i++) {
      sPos[i * 3 + 1] -= snowVel[i];
      sPos[i * 3] += Math.sin(elapsed * 0.6 + i) * 0.004;
      if (sPos[i * 3 + 1] < -2.2) {
        sPos[i * 3 + 1] = 20.0;
        sPos[i * 3] = (Math.random() - 0.5) * 34;
        sPos[i * 3 + 2] = (Math.random() - 0.5) * 34;
      }
    }
    snowGeo.attributes.position.needsUpdate = true;
  }

  controls.update();
  composer.render();
}

// ============================================================================
// 12. AI Webcam Hand-Gesture Control (MediaPipe HandLandmarker)
//     🖐 Open Palm -> Disperse (Tree & Photos burst into starry space)
//     ✊ Closed Fist -> Assemble (Re-assemble into the Christmas Tree)
//     ✌ Peace Sign -> Open one gift box
//     👋 Move Left/Right -> Rotate View | Move Up/Down -> Pitch View
// ============================================================================
let gestureEnabled = false;
let gestureHandDetected = false;
let gestureTargetTheta = 0.0;
let gestureTargetPhi = Math.PI * 0.44;
let handLandmarker = null;
let gestureStream = null;
let gestureRafId = null;
let lastVideoTime = -1;
let palmHoldFrames = 0;
let fistHoldFrames = 0;
let peaceHoldFrames = 0;
let peaceLatched = false;

const btnGesture = document.getElementById('btn-gesture');
const btnDebug = document.getElementById('btn-debug');
const debugPanel = document.getElementById('gesture-debug-panel');
const gdDot = document.getElementById('gd-dot');
const gdLabel = document.getElementById('gd-gesture-label');
const gestureVideo = document.getElementById('gesture-video');
const gestureCanvas = document.getElementById('gesture-canvas');
const gestureCtx = gestureCanvas.getContext('2d');

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

function lmDist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0));
}

function classifyHandGesture(lm) {
  const wrist = lm[0];
  // Index (8 vs 6), Middle (12 vs 10), Ring (16 vs 14), Pinky (20 vs 18)
  const fingerPairs = [[8, 6], [12, 10], [16, 14], [20, 18]];
  const fingers = fingerPairs.map(([tip, pip]) =>
    lmDist(lm[tip], wrist) > lmDist(lm[pip], wrist) * 1.14
  );
  const [index, middle, ring, pinky] = fingers;
  if (index && middle && !ring && !pinky) return 'peace';

  let extended = fingers.filter(Boolean).length;
  // Thumb (4 vs 3 relative to pinky MCP 17)
  if (lmDist(lm[4], lm[17]) > lmDist(lm[3], lm[17]) * 1.12) {
    extended++;
  }

  if (extended >= 4) return 'open';
  if (extended <= 1) return 'fist';
  return 'neutral';
}

function drawHandDebug(lm) {
  const w = gestureCanvas.width;
  const h = gestureCanvas.height;
  gestureCtx.clearRect(0, 0, w, h);
  if (!lm) return;

  gestureCtx.strokeStyle = 'rgba(76, 201, 255, 0.85)';
  gestureCtx.lineWidth = 2;
  for (const [a, b] of HAND_CONNECTIONS) {
    gestureCtx.beginPath();
    gestureCtx.moveTo(lm[a].x * w, lm[a].y * h);
    gestureCtx.lineTo(lm[b].x * w, lm[b].y * h);
    gestureCtx.stroke();
  }

  for (let i = 0; i < lm.length; i++) {
    gestureCtx.fillStyle = i === 9 ? '#ffffff' : '#7ce8ff';
    gestureCtx.beginPath();
    gestureCtx.arc(lm[i].x * w, lm[i].y * h, i === 9 ? 4.5 : 3, 0, Math.PI * 2);
    gestureCtx.fill();
  }
}

function runGestureLoop() {
  if (!gestureEnabled) return;
  gestureRafId = requestAnimationFrame(runGestureLoop);

  if (!handLandmarker || gestureVideo.readyState < 2) return;
  if (gestureVideo.currentTime === lastVideoTime) return;
  lastVideoTime = gestureVideo.currentTime;

  if (gestureCanvas.width !== gestureVideo.videoWidth) {
    gestureCanvas.width = gestureVideo.videoWidth || 320;
    gestureCanvas.height = gestureVideo.videoHeight || 240;
  }

  const results = handLandmarker.detectForVideo(gestureVideo, performance.now());
  const lm = results.landmarks && results.landmarks.length > 0 ? results.landmarks[0] : null;
  drawHandDebug(lm);

  const g = lm ? classifyHandGesture(lm) : 'neutral';
  if (g !== 'peace') {
    peaceHoldFrames = peaceLatched ? Math.max(0, peaceHoldFrames - 1) : 0;
    if (peaceHoldFrames === 0) peaceLatched = false;
  }

  if (!lm) {
    gestureHandDetected = false;
    palmHoldFrames = 0;
    fistHoldFrames = 0;
    gdLabel.textContent = '等待手掌进入画面...';
    if (introPhase === 'done') controls.autoRotate = true;
    return;
  }

  gestureHandDetected = true;
  if (introPhase === 'done') controls.autoRotate = false;

  // 1. Hand Position -> Smooth Camera Rotation (Left/Right) & Pitch (Up/Down)
  // Mirrored X so moving hand left rotates tree left, moving hand right rotates right
  const mirroredX = 1.0 - lm[9].x; // 0 (left) -> 1 (right)
  const handY = lm[9].y;           // 0 (top)  -> 1 (bottom)
  gestureTargetTheta = (mirroredX - 0.5) * Math.PI * 2.2;
  // Hand up (small handY) -> higher camera elevation (smaller polar phi)
  gestureTargetPhi = THREE.MathUtils.clamp(0.45 + handY * 1.15, 0.38, Math.PI * 0.52);

  // 2. Recognize a stable pose before triggering its action
  if (g === 'peace') {
    palmHoldFrames = 0;
    fistHoldFrames = 0;
    if (!peaceLatched) {
      gdLabel.textContent = '✌ 剪刀手 · 准备拆礼物';
      if (++peaceHoldFrames === 4) {
        peaceLatched = true;
        const gift = photoFrames.find((item) => !item.opened);
        if (!gift) {
          gdLabel.textContent = '✌ 没有待拆的礼物';
        } else if (!photoOrbitGroup.visible) {
          gdLabel.textContent = '✌ 请先切换到圣诞树或星海';
        } else {
          openSingleGiftBox(gift.id);
          gdLabel.textContent = '✌ 礼物已打开';
        }
      }
    } else {
      peaceHoldFrames = 4;
      gdLabel.textContent = '✌ 松开手势后可再拆';
    }
  } else if (g === 'open') {
    palmHoldFrames++;
    fistHoldFrames = 0;
    gdLabel.textContent = '🖐 张开手掌 · 散开';
    if (palmHoldFrames === 4 && currentMode !== 'nebula') {
      stopIntroHero(false);
      morphTo('nebula', true);
    }
  } else if (g === 'fist') {
    fistHoldFrames++;
    palmHoldFrames = 0;
    gdLabel.textContent = '✊ 握紧拳头 · 聚合';
    if (fistHoldFrames === 4 && currentMode !== 'tree') {
      stopIntroHero(true);
      morphTo('tree', false);
      heroSnowflakeGroup.position.copy(TREE_TOP_FLAKE_POS);
      crownTreeTopSnowflake();
      triggerShockwave(TREE_TOP_FLAKE_POS.clone());
    }
  } else {
    palmHoldFrames = 0;
    fistHoldFrames = 0;
    gdLabel.textContent = '👋 手势追踪中 · 移动控视角';
  }
}

async function startGestureControl() {
  if (gestureEnabled) return;
  gestureEnabled = true;
  btnGesture.classList.add('active');
  gdDot.className = 'gd-status-dot';
  gdLabel.textContent = '正在加载 AI 手势模型...';

  try {
    gestureStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: 320, height: 240 },
      audio: false,
    });
    gestureVideo.srcObject = gestureStream;
    await gestureVideo.play();

    if (!handLandmarker) {
      const vision = await import(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/vision_bundle.mjs'
      );
      const fileset = await vision.FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm'
      );
      handLandmarker = await vision.HandLandmarker.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numHands: 1,
      });
    }

    gdDot.className = 'gd-status-dot live';
    gdLabel.textContent = 'AI 手势已就绪';
    runGestureLoop();
  } catch (err) {
    console.error('Gesture control init failed:', err);
    gdDot.className = 'gd-status-dot error';
    gdLabel.textContent = '摄像头未授权或模型加载失败';
    gestureEnabled = false;
    btnGesture.classList.remove('active');
  }
}

function stopGestureControl() {
  gestureEnabled = false;
  gestureHandDetected = false;
  peaceHoldFrames = 0;
  peaceLatched = false;
  btnGesture.classList.remove('active');
  if (gestureRafId) cancelAnimationFrame(gestureRafId);
  if (gestureStream) {
    gestureStream.getTracks().forEach((t) => t.stop());
    gestureStream = null;
  }
  gestureVideo.srcObject = null;
  gestureCtx.clearRect(0, 0, gestureCanvas.width, gestureCanvas.height);
  gdDot.className = 'gd-status-dot';
  gdLabel.textContent = '手势控制已关闭';
  if (introPhase === 'done') controls.autoRotate = true;
}

btnGesture.addEventListener('click', () => {
  if (gestureEnabled) {
    stopGestureControl();
    debugPanel.classList.add('hidden');
    btnDebug.classList.remove('active');
  } else {
    debugPanel.classList.remove('hidden');
    btnDebug.classList.add('active');
    startGestureControl();
  }
});

btnDebug.addEventListener('click', () => {
  const willShow = debugPanel.classList.contains('hidden');
  debugPanel.classList.toggle('hidden', !willShow);
  btnDebug.classList.toggle('active', willShow);
  if (willShow && !gestureEnabled) {
    startGestureControl();
  }
});

document.getElementById('gd-close').addEventListener('click', () => {
  debugPanel.classList.add('hidden');
  btnDebug.classList.remove('active');
});

// ============================================================================
// Opening code typewriter overlay (semi-transparent; fades out once the tree forms)
// ============================================================================
const introCodeEl = document.getElementById('intro-code');
const introCodeLinesEl = document.getElementById('intro-code-lines');
let introCodeFaded = false;
let introCodeTimer = null;

const INTRO_CODE_LINES = [
  '// Silent Night · Crystal Frost',
  'const frost = new IceCrystal();',
  'await snow.bounceAndSpiralUp();',
  'frost.bloom(tree);',
  (new URLSearchParams(window.location.search).has('nophotos') ? 'miss u' : 'SendWish For yii'),
  'await frost.burstInto(tree);',
  'tree.top = crystalSnowflake();',
  'dust.glow("cyan", 0.9);',
  'await dust.morph("heart");',
];

function renderIntroCode(text) {
  const lines = text.split('\n');
  const frag = document.createDocumentFragment();
  lines.forEach((ln, i) => {
    const div = document.createElement('div');
    div.className = 'intro-code-line' + (i === lines.length - 1 ? ' typing' : '');
    div.textContent = ln;
    frag.appendChild(div);
  });
  introCodeLinesEl.innerHTML = '';
  introCodeLinesEl.appendChild(frag);
}

function playIntroCodeTyping() {
  if (introCodeTimer) clearTimeout(introCodeTimer);
  introCodeFaded = false;
  introCodeEl.classList.remove('fade-out');
  const full = INTRO_CODE_LINES.join('\n');
  let typed = 0;
  const speed = 30;

  function step() {
    if (introCodeFaded) return;
    typed = Math.min(full.length, typed + 1);
    renderIntroCode(full.slice(0, typed));
    if (typed < full.length) {
      introCodeTimer = setTimeout(step, speed);
    }
  }
  step();
}

function fadeOutIntroCode() {
  introCodeFaded = true;
  if (introCodeTimer) clearTimeout(introCodeTimer);
  introCodeEl.classList.add('fade-out');
}

animate();
playIntroSequence();

// ============================================================================
// Preload the built-in photos placed in ./photos (loaded without skipping the intro)
// ============================================================================
const BUILTIN_PHOTOS = [
  'photos/photo1.jpg',
  'photos/photo2.jpg',
  'photos/photo3.jpg',
  'photos/photo4.jpg',
  'photos/photo5.jpg',
  'photos/photo6.jpg',
];

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

async function preloadBuiltinPhotos() {
  for (const src of BUILTIN_PHOTOS) {
    try {
      const res = await fetch(src);
      if (!res.ok) {
        console.warn('预置照片加载失败:', src, res.status);
        continue;
      }
      const dataUrl = await blobToDataUrl(await res.blob());
      addUserPhotoFrame(dataUrl, false);
    } catch (err) {
      console.warn('预置照片加载失败:', src, err);
    }
  }
}

// 通过 URL 参数 ?nophotos=1 生成“无照片”版本
const sharedUrlParams = new URLSearchParams(window.location.search);
if (!sharedUrlParams.has('nophotos')) {
  preloadBuiltinPhotos();
}

// ============================================================================
// 「接收礼物」入口：点击后解锁音频并从头重播开场剧情（不破坏手势/照片/炸开等功能）
// ============================================================================
(function () {
  const su = document.getElementById('sound-unlock');
  const suOk = document.getElementById('su-ok');
  function start() {
    // 1) 立即解锁音频并开启八音盒音乐（关键：先 resume，再确保 musicPlaying 开启并起播）
    try {
      ensureAudioReady().then(function () {
        if (typeof setSoundEnabled === 'function') { setSoundEnabled(true); }
        if (typeof startMusicIfIdle === 'function') { startMusicIfIdle(); }
        // 兜底：确保第一声即刻响起
        try { playMusicBoxNote(523.25); } catch (e) {}
      });
    } catch (e) {}
    // 2) 从头重播开场剧情
    try {
      const rp = document.getElementById('btn-replay');
      if (rp) { rp.click(); }
    } catch (e) {}
    // 3) 关闭提示遮罩
    if (su) { su.style.display = 'none'; }
  }
  if (suOk) { suOk.addEventListener('click', function (e) { e.stopPropagation(); start(); }); }
  if (su) { su.addEventListener('click', start); }
})();

// ============================================================================
// 「编辑祝福语」：功能菜单入口，弹输入框修改树下粒子文字并即时重建
// ============================================================================
(function () {
  const btn = document.getElementById('btn-edit-text');
  const dialog = document.getElementById('text-edit-dialog');
  const input = document.getElementById('text-edit-input');
  const ok = document.getElementById('text-edit-ok');
  const cancel = document.getElementById('text-edit-cancel');
  if (!btn || !dialog || !input || !ok || !cancel) return;

  function openDialog() {
    input.value = window.customMerryLabel || '';
    dialog.classList.remove('hidden');
    setTimeout(function () { input.focus(); }, 50);
  }
  function closeDialog() {
    dialog.classList.add('hidden');
  }
  function apply() {
    const text = input.value.trim();
    if (!text) { closeDialog(); return; }
    window.customMerryLabel = text;
    try { buildMerryChristmasParticles(); } catch (e) { console.warn(e); }
    // 重置书写进度：让新文字从头完整显示（无需重播整个开场）
    try {
      merryTextReveal = 1.2;
      merryTextCompleted = true;
      merryStrokeMat.uniforms.uReveal.value = 1.2;
      merryStrokeMat.uniforms.uOpacity.value = 1.0;
      merryTextMat.uniforms.uOpacity.value = 1.0;
      merryTextGroup.visible = true;
    } catch (e) { console.warn(e); }
    closeDialog();
  }
  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    openDialog();
  });
  ok.addEventListener('click', apply);
  cancel.addEventListener('click', closeDialog);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') apply();
    if (e.key === 'Escape') closeDialog();
  });
})();
