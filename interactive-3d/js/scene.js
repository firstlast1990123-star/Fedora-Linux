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
    detailText: 'DPR ≤ 1.25 · Tắt shadow pass · Giữ nguyên 11 khối 3D & luồng dữ liệu'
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

/**
 * Tạo procedural studio light-box environment map một lần lúc khởi tạo
 * để các vật liệu kim loại, gốm kỹ thuật và kính bán trong suốt có chiều sâu phản xạ
 * mà không cần tải thêm HDR texture bên ngoài.
 */
function buildStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#0b1220');

  const topMat = new THREE.MeshBasicMaterial({ color: '#eef6ff' });
  const sideBlueMat = new THREE.MeshBasicMaterial({ color: '#51a2da' });
  const sideWarmMat = new THREE.MeshBasicMaterial({ color: '#cbd5e1' });
  const floorMat = new THREE.MeshBasicMaterial({ color: '#111827' });

  const panelGeo = new THREE.PlaneGeometry(14, 14);

  const topPanel = new THREE.Mesh(panelGeo, topMat);
  topPanel.position.set(0, 10, 0);
  topPanel.rotation.x = Math.PI / 2;
  envScene.add(topPanel);

  const leftPanel = new THREE.Mesh(panelGeo, sideBlueMat);
  leftPanel.position.set(-10, 2, 0);
  leftPanel.rotation.y = Math.PI / 2;
  envScene.add(leftPanel);

  const rightPanel = new THREE.Mesh(panelGeo, sideWarmMat);
  rightPanel.position.set(10, 3, 2);
  rightPanel.rotation.y = -Math.PI / 2;
  envScene.add(rightPanel);

  const bottomPanel = new THREE.Mesh(panelGeo, floorMat);
  bottomPanel.position.set(0, -10, 0);
  bottomPanel.rotation.x = -Math.PI / 2;
  envScene.add(bottomPanel);

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  panelGeo.dispose();
  topMat.dispose();
  sideBlueMat.dispose();
  sideWarmMat.dispose();
  floorMat.dispose();

  return envRT;
}

export function createSceneContext(canvas) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#090f19');
  scene.fog = new THREE.FogExp2('#090f19', 0.014);

  const width = canvas.clientWidth || window.innerWidth;
  const height = canvas.clientHeight || window.innerHeight;

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
  camera.position.set(9.5, 6.2, 10.8);

  // Single WebGL context; antialias is set once at context creation time.
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setSize(width, height, false);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, QUALITY_PROFILES.standard.maxPixelRatio));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  // Keep shadowMap.enabled and keyLight.castShadow constant across profiles
  // so WebGL never recompiles shaders on quality switches.
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const envRT = buildStudioEnvironment(renderer);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.85;

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 3.2, 0.05);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 3.0;
  controls.maxDistance = 30;
  controls.maxPolarAngle = Math.PI * 0.88;
  controls.update();

  // Studio-calibrated 3-point + hemisphere lighting
  const hemiLight = new THREE.HemisphereLight('#d6e9ff', '#0f172a', 0.68);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#ffffff', 1.55);
  keyLight.position.set(7.5, 13.5, 8.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 32;
  const d = 8.5;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#51a2da', 0.82);
  rimLight.position.set(-8.5, 6.5, -7.5);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight('#93c5fd', 0.35);
  fillLight.position.set(4.0, 2.5, -6.5);
  scene.add(fillLight);

  // Matte grounded shadow stage + precision architectural grid
  const stageDisc = new THREE.Mesh(
    new THREE.CircleGeometry(10.5, 48),
    new THREE.MeshStandardMaterial({
      color: '#0b121e',
      roughness: 0.9,
      metalness: 0.1
    })
  );
  stageDisc.rotation.x = -Math.PI / 2;
  stageDisc.position.y = -2.05;
  stageDisc.receiveShadow = true;
  scene.add(stageDisc);

  const grid = new THREE.GridHelper(22, 22, '#294172', '#152033');
  grid.position.y = -2.04;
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
