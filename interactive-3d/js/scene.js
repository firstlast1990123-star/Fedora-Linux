import * as THREE from 'three';
import { OrbitControls } from 'three/controls/OrbitControls.js';

export const QUALITY_PROFILES = {
  standard: {
    id: 'standard',
    label: 'Standard',
    maxPixelRatio: 1.5,
    shadows: true,
    secondaryDetails: true,
    flowStep: 1,
    detailText: 'DPR ≤ 1.5 · Bóng đổ mềm · Đầy đủ chi tiết phụ & luồng dữ liệu'
  },
  balanced: {
    id: 'balanced',
    label: 'Balanced',
    maxPixelRatio: 1.25,
    shadows: false,
    secondaryDetails: true,
    flowStep: 1,
    detailText: 'DPR ≤ 1.25 · Tắt shadow map · Giữ nguyên 11 khối 3D & luồng dữ liệu'
  },
  performance: {
    id: 'performance',
    label: 'Performance',
    maxPixelRatio: 1.0,
    shadows: false,
    secondaryDetails: false,
    flowStep: 2,
    detailText: 'DPR = 1.0 · Tắt shadow & vi chi tiết phụ · Giữ nguyên 11 khối 3D chính'
  }
};

export function createSceneContext(canvas) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0b111b');
  scene.fog = new THREE.FogExp2('#0b111b', 0.018);

  const width = canvas.clientWidth || window.innerWidth;
  const height = canvas.clientHeight || window.innerHeight;

  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  camera.position.set(10.4, 7.2, 11.2);

  // Single WebGL context; antialias is set once at context creation time.
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setSize(width, height, false);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, QUALITY_PROFILES.standard.maxPixelRatio));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  // Keep shadowMap.enabled and keyLight.castShadow constant across profiles
  // so WebGL never recompiles shaders on quality switches.
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 3.6, 0.2);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 3.2;
  controls.maxDistance = 32;
  controls.maxPolarAngle = Math.PI * 0.88;
  controls.update();

  // Three-point + hemisphere lighting
  const hemiLight = new THREE.HemisphereLight('#bfdfff', '#131c2e', 0.85);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#ffffff', 1.45);
  keyLight.position.set(8, 14, 9);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 32;
  const d = 9;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#51a2da', 0.65);
  rimLight.position.set(-9, 7, -8);
  scene.add(rimLight);

  const underFill = new THREE.DirectionalLight('#38bdf8', 0.25);
  underFill.position.set(0, -6, 4);
  scene.add(underFill);

  // Reference floor grid beneath Hardware/UEFI boundary
  const grid = new THREE.GridHelper(22, 22, '#294172', '#172236');
  grid.position.y = -1.25;
  scene.add(grid);

  function applyQualityProfile(profileId, secondaryObjects = []) {
    const profile = QUALITY_PROFILES[profileId] || QUALITY_PROFILES.standard;
    const dpr = window.devicePixelRatio || 1;
    renderer.setPixelRatio(Math.min(dpr, profile.maxPixelRatio));
    // Toggle shadow pass via autoUpdate + uniform intensity to avoid shader recompilation
    renderer.shadowMap.autoUpdate = profile.shadows;
    renderer.shadowMap.needsUpdate = profile.shadows;
    keyLight.shadow.intensity = profile.shadows ? 1.0 : 0.0;
    for (const obj of secondaryObjects) {
      obj.visible = profile.secondaryDetails;
    }
    // Trigger resize update without resetting camera
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    return profile;
  }

  function precompileShaders() {
    renderer.compile(scene, camera);
  }

  function handleResize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  return {
    scene,
    camera,
    renderer,
    controls,
    isWebGL2: renderer.capabilities.isWebGL2,
    applyQualityProfile,
    precompileShaders,
    handleResize
  };
}
