import * as THREE from 'three';
import { FEDORA_COMPONENTS, COMPONENT_CONNECTIONS } from './data/components.js';

function createRoundedRectShape(width, height, radius) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

function createChamferedBoardGeometry(width, height, depth, radius = 0.25, bevel = 0.04) {
  const shape = createRoundedRectShape(width, height, radius);
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 8
  });
  geom.rotateX(-Math.PI / 2);
  geom.center();
  return geom;
}

/**
 * Thư viện vật liệu có chủ đích: brushed metal, dark ceramic, matte polymer,
 * technical plastic, translucent glass và emissive trace tiết chế.
 */
function createMaterialPreset(kind, color, overrides = {}) {
  const presets = {
    brushedMetal: { roughness: 0.24, metalness: 0.88, envMapIntensity: 1.15 },
    anodizedAlloy: { roughness: 0.34, metalness: 0.72, envMapIntensity: 0.95 },
    darkCeramic: { roughness: 0.56, metalness: 0.14, envMapIntensity: 0.65 },
    mattePolymer: { roughness: 0.76, metalness: 0.06, envMapIntensity: 0.45 },
    technicalPlastic: { roughness: 0.4, metalness: 0.18, envMapIntensity: 0.75 },
    translucentGlass: {
      roughness: 0.14,
      metalness: 0.08,
      transparent: true,
      opacity: 0.26,
      envMapIntensity: 1.2,
      depthWrite: false
    },
    emissiveTrace: { roughness: 0.28, metalness: 0.45, envMapIntensity: 0.9 }
  };
  const base = presets[kind] || presets.technicalPlastic;
  return new THREE.MeshStandardMaterial({
    color,
    roughness: overrides.roughness ?? base.roughness,
    metalness: overrides.metalness ?? base.metalness,
    envMapIntensity: overrides.envMapIntensity ?? base.envMapIntensity,
    emissive: overrides.emissive ?? '#000000',
    emissiveIntensity: overrides.emissiveIntensity ?? 0,
    transparent: overrides.transparent ?? base.transparent ?? false,
    opacity: overrides.opacity ?? base.opacity ?? 1,
    depthWrite: overrides.depthWrite ?? base.depthWrite ?? true,
    side: overrides.side ?? THREE.FrontSide
  });
}

/**
 * Xây dựng mô hình 3D kiến trúc Fedora chuẩn kỹ thuật gồm 11 cụm tách biệt.
 */
export function buildFedoraArchitectureModel(scene) {
  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  const componentMap = new Map();
  const pickableMeshes = [];
  const secondaryDetailObjects = [];
  const animatedParts = [];

  // Build adjacency map for highlighting connected architectural peers
  const neighborMap = new Map(FEDORA_COMPONENTS.map((c) => [c.id, new Set()]));
  for (const [a, b] of COMPONENT_CONNECTIONS) {
    neighborMap.get(a)?.add(b);
    neighborMap.get(b)?.add(a);
  }

  function registerComponentGroup(def, group) {
    group.position.set(...def.basePosition);
    group.userData.componentId = def.id;

    group.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = !child.material?.transparent;
        child.receiveShadow = true;
        child.userData.componentId = def.id;
        if (child.material && !child.userData.materialCloned) {
          child.userData.baseColor = child.material.color.clone();
          child.userData.baseEmissive = child.material.emissive
            ? child.material.emissive.clone()
            : new THREE.Color(0x000000);
          child.userData.baseEmissiveIntensity = child.material.emissiveIntensity ?? 0;
        }
        pickableMeshes.push(child);
      }
      if (child.userData.isSecondaryDetail) {
        secondaryDetailObjects.push(child);
      }
    });

    rootGroup.add(group);
    componentMap.set(def.id, {
      def,
      group,
      basePosition: new THREE.Vector3(...def.basePosition),
      explodeOffset: new THREE.Vector3(...def.explodeOffset)
    });
  }

  for (const def of FEDORA_COMPONENTS) {
    const group = new THREE.Group();

    switch (def.id) {
      case 'hardware-uefi': {
        // 1. Hardware / UEFI (ngoài ranh giới Fedora)
        const basePlate = new THREE.Mesh(
          createChamferedBoardGeometry(7.3, 4.7, 0.22, 0.42, 0.05),
          createMaterialPreset('darkCeramic', '#141c2b')
        );
        group.add(basePlate);

        // Recessed brushed-metal chassis trim
        const topDeck = new THREE.Mesh(
          createChamferedBoardGeometry(6.75, 4.15, 0.06, 0.32, 0.02),
          createMaterialPreset('mattePolymer', '#1d2739')
        );
        topDeck.position.y = 0.14;
        group.add(topDeck);

        // CPU retention socket + nickel-plated IHS heat spreader
        const socketFrame = new THREE.Mesh(
          createChamferedBoardGeometry(1.9, 1.9, 0.14, 0.12, 0.03),
          createMaterialPreset('anodizedAlloy', '#334155')
        );
        socketFrame.position.set(-0.2, 0.23, 0);
        group.add(socketFrame);

        const ihsDie = new THREE.Mesh(
          createChamferedBoardGeometry(1.12, 1.12, 0.1, 0.08, 0.025),
          createMaterialPreset('brushedMetal', '#94a3b8', { emissive: '#1e3a5f', emissiveIntensity: 0.22 })
        );
        ihsDie.position.set(-0.2, 0.35, 0);
        group.add(ihsDie);

        // Instanced heatsink fin array beside CPU socket (1 draw call)
        const finGeo = new THREE.BoxGeometry(0.05, 0.34, 1.45);
        const finMat = createMaterialPreset('brushedMetal', '#64748b');
        const finInst = new THREE.InstancedMesh(finGeo, finMat, 9);
        const m4 = new THREE.Matrix4();
        for (let i = 0; i < 9; i++) {
          m4.makeTranslation(-2.35 + i * 0.11, 0.36, -0.8);
          finInst.setMatrixAt(i, m4);
        }
        finInst.userData.isSecondaryDetail = true;
        group.add(finInst);

        // UEFI / TPM shielded silicon module + gold contact pins
        const uefiShield = new THREE.Mesh(
          createChamferedBoardGeometry(0.95, 0.7, 0.14, 0.06, 0.02),
          createMaterialPreset('anodizedAlloy', '#1e293b', { emissive: '#d97706', emissiveIntensity: 0.24 })
        );
        uefiShield.position.set(-2.15, 0.24, 1.05);
        group.add(uefiShield);

        const uefiCap = new THREE.Mesh(
          createChamferedBoardGeometry(0.62, 0.42, 0.04, 0.04, 0.01),
          createMaterialPreset('brushedMetal', '#d97706', { emissive: '#b45309', emissiveIntensity: 0.18 })
        );
        uefiCap.position.set(-2.15, 0.33, 1.05);
        group.add(uefiCap);

        // Twin DIMM & NVMe modules with metallic latches
        const dimmMat = createMaterialPreset('technicalPlastic', '#273549');
        const contactMat = createMaterialPreset('brushedMetal', '#eab308');
        for (let i = 0; i < 2; i++) {
          const dimm = new THREE.Mesh(createChamferedBoardGeometry(1.75, 0.16, 0.26, 0.03, 0.012), dimmMat);
          dimm.position.set(2.0, 0.29, -0.58 + i * 0.48);
          group.add(dimm);

          const goldStripe = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.04, 0.06), contactMat);
          goldStripe.position.set(2.0, 0.43, -0.58 + i * 0.48);
          goldStripe.userData.isSecondaryDetail = true;
          group.add(goldStripe);
        }

        // Corner precision standoffs
        const standoffGeo = new THREE.CylinderGeometry(0.14, 0.16, 0.32, 12);
        const standoffMat = createMaterialPreset('brushedMetal', '#cbd5e1');
        for (const [sx, sz] of [[-3.15, -1.88], [3.15, -1.88], [-3.15, 1.88], [3.15, 1.88]]) {
          const s = new THREE.Mesh(standoffGeo, standoffMat);
          s.position.set(sx, 0.2, sz);
          s.userData.isSecondaryDetail = true;
          group.add(s);
        }

        // Dashed boundary marking Hardware/UEFI outside Fedora boundary
        const pts = [
          new THREE.Vector3(-4.05, 0.02, -2.7),
          new THREE.Vector3(4.05, 0.02, -2.7),
          new THREE.Vector3(4.05, 0.02, 2.7),
          new THREE.Vector3(-4.05, 0.02, 2.7),
          new THREE.Vector3(-4.05, 0.02, -2.7)
        ];
        const boundaryLine = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(pts),
          new THREE.LineDashedMaterial({ color: '#94a3b8', dashSize: 0.3, gapSize: 0.18 })
        );
        boundaryLine.computeLineDistances();
        boundaryLine.userData.isSecondaryDetail = true;
        group.add(boundaryLine);
        break;
      }

      case 'linux-kernel': {
        // 2. Linux Kernel: Lathe stepped Ring-0 manifold + faceted nucleus + 6 bus ports
        const nucleus = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.62, 1),
          createMaterialPreset('brushedMetal', '#3b82f6', { emissive: '#51a2da', emissiveIntensity: 0.36 })
        );
        group.add(nucleus);

        // Stepped machined lathe ring around nucleus
        const lathePts = [
          new THREE.Vector2(0.95, -0.18),
          new THREE.Vector2(1.26, -0.18),
          new THREE.Vector2(1.34, -0.09),
          new THREE.Vector2(1.34, 0.09),
          new THREE.Vector2(1.26, 0.18),
          new THREE.Vector2(0.95, 0.18),
          new THREE.Vector2(0.9, 0.09),
          new THREE.Vector2(0.9, -0.09),
          new THREE.Vector2(0.95, -0.18)
        ];
        const ringManifold = new THREE.Mesh(
          new THREE.LatheGeometry(lathePts, 28),
          createMaterialPreset('anodizedAlloy', '#294172', { emissive: '#1e3a8a', emissiveIntensity: 0.16 })
        );
        group.add(ringManifold);

        // Counter-rotating precision telemetry rings
        const gimbalA = new THREE.Mesh(
          new THREE.TorusGeometry(0.84, 0.042, 10, 32),
          createMaterialPreset('brushedMetal', '#7dd3fc', { emissive: '#38bdf8', emissiveIntensity: 0.35 })
        );
        gimbalA.rotation.x = Math.PI / 3;
        group.add(gimbalA);
        animatedParts.push({ mesh: gimbalA, type: 'spinY', speed: 0.4 });

        const gimbalB = new THREE.Mesh(
          new THREE.TorusGeometry(0.76, 0.03, 8, 28),
          createMaterialPreset('brushedMetal', '#94a3b8')
        );
        gimbalB.rotation.z = Math.PI / 4;
        gimbalB.userData.isSecondaryDetail = true;
        group.add(gimbalB);
        animatedParts.push({ mesh: gimbalB, type: 'spinX', speed: -0.32 });

        // 6 radial syscall / driver / DRM / LSM bus flanges with instanced metallic collars
        const flangeGeo = new THREE.CylinderGeometry(0.14, 0.21, 0.48, 8);
        const flangeMat = createMaterialPreset('darkCeramic', '#1e3a8a');
        const collarGeo = new THREE.TorusGeometry(0.16, 0.03, 8, 14);
        const collarMat = createMaterialPreset('brushedMetal', '#51a2da', { emissive: '#38bdf8', emissiveIntensity: 0.28 });
        const collarInst = new THREE.InstancedMesh(collarGeo, collarMat, 6);
        const _mCollar = new THREE.Matrix4();
        const _qCollar = new THREE.Quaternion();
        const _eCollar = new THREE.Euler();
        const _pCollar = new THREE.Vector3();
        const _sOne = new THREE.Vector3(1, 1, 1);

        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2;
          const fx = Math.cos(angle) * 1.48;
          const fz = Math.sin(angle) * 1.48;
          const flange = new THREE.Mesh(flangeGeo, flangeMat);
          flange.position.set(fx, 0, fz);
          flange.rotation.z = Math.PI / 2;
          flange.rotation.y = -angle;
          group.add(flange);

          _pCollar.set(Math.cos(angle) * 1.68, 0, Math.sin(angle) * 1.68);
          _eCollar.set(0, angle + Math.PI / 2, 0);
          _qCollar.setFromEuler(_eCollar);
          _mCollar.compose(_pCollar, _qCollar, _sOne);
          collarInst.setMatrixAt(i, _mCollar);
        }
        collarInst.userData.isSecondaryDetail = true;
        group.add(collarInst);
        break;
      }

      case 'systemd': {
        // 3. systemd: Octagonal stepped PID 1 chassis + 8 service unit cartridges + cgroups ring
        const chassis = new THREE.Mesh(
          new THREE.CylinderGeometry(1.22, 1.38, 0.34, 8),
          createMaterialPreset('darkCeramic', '#172554')
        );
        group.add(chassis);

        const topBezel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.95, 1.08, 0.1, 8),
          createMaterialPreset('anodizedAlloy', '#2563eb', { emissive: '#1d4ed8', emissiveIntensity: 0.2 })
        );
        topBezel.position.y = 0.2;
        group.add(topBezel);

        const cgroupRing = new THREE.Mesh(
          new THREE.TorusGeometry(1.42, 0.065, 10, 28),
          createMaterialPreset('brushedMetal', '#60a5fa', { emissive: '#3b82f6', emissiveIntensity: 0.3 })
        );
        cgroupRing.rotation.x = Math.PI / 2;
        group.add(cgroupRing);

        const podGeo = createChamferedBoardGeometry(0.34, 0.38, 0.22, 0.06, 0.02);
        const podMat = createMaterialPreset('technicalPlastic', '#3b82f6');
        const ledGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.05, 8);
        const ledMat = createMaterialPreset('emissiveTrace', '#93c5fd', { emissive: '#60a5fa', emissiveIntensity: 0.55 });
        const ledInst = new THREE.InstancedMesh(ledGeo, ledMat, 8);
        const _mLed = new THREE.Matrix4();
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2;
          const px = Math.cos(angle) * 1.62;
          const pz = Math.sin(angle) * 1.62;
          const unitPod = new THREE.Mesh(podGeo, podMat);
          unitPod.position.set(px, 0.04, pz);
          unitPod.rotation.y = -angle;
          group.add(unitPod);

          _mLed.makeTranslation(px, 0.18, pz);
          ledInst.setMatrixAt(i, _mLed);
        }
        ledInst.userData.isSecondaryDetail = true;
        group.add(ledInst);
        break;
      }

      case 'dnf5-rpm': {
        // 4. DNF5 / RPM (Traditional mutable deployment bay)
        const baseRail = new THREE.Mesh(
          createChamferedBoardGeometry(2.45, 1.38, 0.16, 0.16, 0.03),
          createMaterialPreset('darkCeramic', '#172554')
        );
        baseRail.position.y = -0.24;
        group.add(baseRail);

        const sideRailMat = createMaterialPreset('brushedMetal', '#94a3b8');
        for (const rz of [-0.58, 0.58]) {
          const guide = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.07), sideRailMat);
          guide.position.set(0, -0.1, rz);
          guide.userData.isSecondaryDetail = true;
          group.add(guide);
        }

        const rpmBodyGeo = createChamferedBoardGeometry(0.56, 0.82, 0.54, 0.08, 0.025);
        const rpmMat = createMaterialPreset('technicalPlastic', '#2563eb', { emissive: '#1d4ed8', emissiveIntensity: 0.14 });
        const latchMat = createMaterialPreset('anodizedAlloy', '#f59e0b', { emissive: '#d97706', emissiveIntensity: 0.25 });
        const spineMat = createMaterialPreset('brushedMetal', '#cbd5e1');

        for (let i = 0; i < 3; i++) {
          const cx = -0.72 + i * 0.72;
          const cartridge = new THREE.Mesh(rpmBodyGeo, rpmMat);
          cartridge.position.set(cx, 0.16, 0.1);
          group.add(cartridge);

          const latch = new THREE.Mesh(createChamferedBoardGeometry(0.34, 0.14, 0.08, 0.02, 0.01), latchMat);
          latch.position.set(cx, 0.46, 0.34);
          group.add(latch);

          const pinBar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.06), spineMat);
          pinBar.position.set(cx, 0.14, -0.34);
          pinBar.userData.isSecondaryDetail = true;
          group.add(pinBar);
        }

        // libdnf5 dependency solver core
        const solverPrism = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.32, 0),
          createMaterialPreset('brushedMetal', '#fbbf24', { emissive: '#f59e0b', emissiveIntensity: 0.35 })
        );
        solverPrism.position.set(0, 0.42, -0.45);
        group.add(solverPrism);
        animatedParts.push({ mesh: solverPrism, type: 'bob', baseY: 0.42, amp: 0.055, speed: 1.7 });
        break;
      }

      case 'ostree-rpm-ostree': {
        // 5. OSTree / rpm-ostree (Atomic immutable Git-like deployment tree)
        const spine = new THREE.Mesh(
          new THREE.CylinderGeometry(0.13, 0.16, 1.56, 12),
          createMaterialPreset('brushedMetal', '#94a3b8')
        );
        spine.position.set(-0.78, 0.2, 0);
        group.add(spine);

        const collarGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.1, 12);
        const collarMat = createMaterialPreset('anodizedAlloy', '#0284c7');
        const slabGeo = createChamferedBoardGeometry(1.78, 1.18, 0.14, 0.18, 0.03);
        const glassTrimGeo = createChamferedBoardGeometry(1.86, 1.26, 0.04, 0.2, 0.01);

        const slabSpecs = [
          { y: -0.22, col: '#0c4a6e', em: '#0369a1', ei: 0.14 },
          { y: 0.2, col: '#0284c7', em: '#38bdf8', ei: 0.24 },
          { y: 0.62, col: '#38bdf8', em: '#7dd3fc', ei: 0.38 }
        ];

        slabSpecs.forEach((cfg, idx) => {
          const slab = new THREE.Mesh(
            slabGeo,
            createMaterialPreset('anodizedAlloy', cfg.col, { emissive: cfg.em, emissiveIntensity: cfg.ei })
          );
          slab.position.set(0.12, cfg.y, 0);
          group.add(slab);

          const glassTrim = new THREE.Mesh(
            glassTrimGeo,
            createMaterialPreset('translucentGlass', '#bae6fd', { opacity: 0.22 })
          );
          glassTrim.position.set(0.12, cfg.y + 0.08, 0);
          glassTrim.userData.isSecondaryDetail = idx < 2;
          group.add(glassTrim);

          const collar = new THREE.Mesh(collarGeo, collarMat);
          collar.position.set(-0.78, cfg.y, 0);
          group.add(collar);

          const coupler = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.56, 8), spine.material);
          coupler.rotation.z = Math.PI / 2;
          coupler.position.set(-0.48, cfg.y, 0);
          group.add(coupler);
        });
        break;
      }

      case 'selinux': {
        // 6. SELinux: Cross-layer MAC via Linux Security Module (vertical arched perimeter + glass shields)
        const glassShieldMat = createMaterialPreset('translucentGlass', '#22c55e', {
          emissive: '#16a34a',
          emissiveIntensity: 0.22,
          opacity: 0.2,
          side: THREE.DoubleSide
        });
        const frameMat = createMaterialPreset('anodizedAlloy', '#4ade80', {
          emissive: '#16a34a',
          emissiveIntensity: 0.32
        });

        for (const ry of [-2.1, 1.25]) {
          const hexBand = new THREE.Mesh(new THREE.CylinderGeometry(2.54, 2.54, 0.22, 6, 1, true), glassShieldMat.clone());
          hexBand.position.y = ry;
          group.add(hexBand);

          const hexRim = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.032, 6, 6), frameMat);
          hexRim.rotation.x = Math.PI / 2;
          hexRim.rotation.z = Math.PI / 6;
          hexRim.position.y = ry + 0.11;
          hexRim.userData.isSecondaryDetail = true;
          group.add(hexRim);
        }

        const gateMat = createMaterialPreset('brushedMetal', '#86efac', { emissive: '#22c55e', emissiveIntensity: 0.42 });
        const gateGeo = new THREE.OctahedronGeometry(0.15, 0);
        const gateInst = new THREE.InstancedMesh(gateGeo, gateMat, 8);
        const _mGate = new THREE.Matrix4();
        for (let i = 0; i < 4; i++) {
          const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(Math.cos(angle) * 2.1, -2.3, Math.sin(angle) * 2.1),
            new THREE.Vector3(Math.cos(angle) * 2.74, -0.3, Math.sin(angle) * 2.74),
            new THREE.Vector3(Math.cos(angle) * 2.64, 2.2, Math.sin(angle) * 2.64)
          ]);
          const rib = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.048, 8, false), frameMat);
          group.add(rib);

          _mGate.makeTranslation(Math.cos(angle) * 2.74, -0.3, Math.sin(angle) * 2.74);
          gateInst.setMatrixAt(i * 2, _mGate);
          _mGate.makeTranslation(Math.cos(angle) * 2.67, 1.25, Math.sin(angle) * 2.67);
          gateInst.setMatrixAt(i * 2 + 1, _mGate);
        }
        group.add(gateInst);
        break;
      }

      case 'wayland': {
        // 7. Wayland: Display Protocol IPC waveguide + ring-buffer couplers
        const housing = new THREE.Mesh(
          createChamferedBoardGeometry(1.62, 0.58, 0.16, 0.14, 0.025),
          createMaterialPreset('darkCeramic', '#312e81')
        );
        group.add(housing);

        const pipeMat = createMaterialPreset('anodizedAlloy', '#6366f1', { emissive: '#4f46e5', emissiveIntensity: 0.3 });
        const ringMat = createMaterialPreset('brushedMetal', '#a5b4fc', { emissive: '#818cf8', emissiveIntensity: 0.35 });

        for (const offset of [-0.44, 0.44]) {
          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(offset, -0.58, -0.24),
            new THREE.Vector3(offset * 0.82, 0.0, 0.18),
            new THREE.Vector3(offset, 0.58, 0.04)
          ]);
          const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.082, 10, false), pipeMat);
          group.add(tube);

          const coupler = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.042, 8, 20), ringMat);
          coupler.position.set(offset * 0.84, 0, 0.14);
          coupler.rotation.x = Math.PI / 2;
          group.add(coupler);
        }
        break;
      }

      case 'gnome-kde': {
        // 8. GNOME (Mutter) / KDE (KWin): Hai cụm desktop & compositor phân biệt rõ ràng
        // Left: GNOME / Mutter
        const gnomeTray = new THREE.Mesh(
          createChamferedBoardGeometry(1.42, 1.18, 0.16, 0.32, 0.03),
          createMaterialPreset('mattePolymer', '#1e3a5f')
        );
        gnomeTray.position.set(-0.98, 0, 0);
        group.add(gnomeTray);

        const mutterCore = new THREE.Mesh(
          new THREE.SphereGeometry(0.24, 16, 12),
          createMaterialPreset('brushedMetal', '#51a2da', { emissive: '#3b82f6', emissiveIntensity: 0.3 })
        );
        mutterCore.position.set(-0.98, 0.24, 0.22);
        group.add(mutterCore);

        const gnomePane = new THREE.Mesh(
          createChamferedBoardGeometry(1.12, 0.68, 0.05, 0.12, 0.015),
          createMaterialPreset('translucentGlass', '#60a5fa', { opacity: 0.55, emissive: '#3b82f6', emissiveIntensity: 0.22 })
        );
        gnomePane.position.set(-0.98, 0.54, -0.14);
        gnomePane.rotation.x = Math.PI / 2.6;
        group.add(gnomePane);

        // Right: KDE / KWin
        const kdeTray = new THREE.Mesh(
          createChamferedBoardGeometry(1.42, 1.18, 0.16, 0.08, 0.03),
          createMaterialPreset('anodizedAlloy', '#0f4c81')
        );
        kdeTray.position.set(0.98, 0, 0);
        group.add(kdeTray);

        const kwinCore = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.3, 0),
          createMaterialPreset('brushedMetal', '#38bdf8', { emissive: '#0ea5e9', emissiveIntensity: 0.34 })
        );
        kwinCore.position.set(0.98, 0.42, 0.1);
        group.add(kwinCore);

        const plasmaDock = new THREE.Mesh(
          createChamferedBoardGeometry(1.15, 0.16, 0.06, 0.03, 0.01),
          createMaterialPreset('brushedMetal', '#bae6fd')
        );
        plasmaDock.position.set(0.98, 0.14, 0.42);
        plasmaDock.userData.isSecondaryDetail = true;
        group.add(plasmaDock);

        const kdePane = new THREE.Mesh(
          createChamferedBoardGeometry(1.02, 0.58, 0.05, 0.05, 0.01),
          createMaterialPreset('translucentGlass', '#7dd3fc', { opacity: 0.5, emissive: '#0284c7', emissiveIntensity: 0.2 })
        );
        kdePane.position.set(0.98, 0.66, -0.24);
        kdePane.rotation.x = Math.PI / 2.7;
        kdePane.userData.isSecondaryDetail = true;
        group.add(kdePane);
        break;
      }

      case 'pipewire': {
        // 9. PipeWire: Separated Media Graph Router
        const dspChassis = new THREE.Mesh(
          new THREE.CylinderGeometry(0.56, 0.62, 0.32, 8),
          createMaterialPreset('anodizedAlloy', '#c2410c', { emissive: '#9a3412', emissiveIntensity: 0.2 })
        );
        group.add(dspChassis);

        const centerCap = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, 0.36, 0.08, 8),
          createMaterialPreset('brushedMetal', '#fb923c')
        );
        centerCap.position.y = 0.2;
        group.add(centerCap);

        const waveRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.84, 0.042, 8, 28),
          createMaterialPreset('emissiveTrace', '#fb923c', { emissive: '#f97316', emissiveIntensity: 0.42 })
        );
        waveRing.rotation.x = Math.PI / 2;
        group.add(waveRing);
        animatedParts.push({ mesh: waveRing, type: 'pulseScale', speed: 2.2, amp: 0.055 });

        const nodeMat = createMaterialPreset('brushedMetal', '#fdba74', { emissive: '#ea580c', emissiveIntensity: 0.22 });
        const linkMat = createMaterialPreset('anodizedAlloy', '#fb923c');
        for (let i = 0; i < 4; i++) {
          const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
          const nx = Math.cos(angle) * 1.18;
          const nz = Math.sin(angle) * 1.18;
          const node = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), nodeMat);
          node.position.set(nx, 0.14, nz);
          group.add(node);

          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0.04, 0),
            new THREE.Vector3(nx * 0.55, 0.28, nz * 0.55),
            new THREE.Vector3(nx, 0.14, nz)
          ]);
          const link = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.032, 6, false), linkMat);
          link.userData.isSecondaryDetail = true;
          group.add(link);
        }
        break;
      }

      case 'podman-toolbx': {
        // 10. Podman / Toolbx: Daemonless OCI containers + MCS labeling (no central daemon tower)
        const baseManifold = new THREE.Mesh(
          createChamferedBoardGeometry(2.38, 1.4, 0.16, 0.2, 0.025),
          createMaterialPreset('darkCeramic', '#3b0764')
        );
        baseManifold.position.y = -0.32;
        group.add(baseManifold);

        const podSpecs = [
          [-0.72, 0.18, 0.14, '#7e22ce', '#a855f7'],
          [0.04, 0.24, -0.26, '#9333ea', '#c084fc'],
          [0.76, 0.18, 0.18, '#6b21a8', '#d946ef']
        ];
        const capMat = createMaterialPreset('brushedMetal', '#cbd5e1');
        const mcsMat = createMaterialPreset('emissiveTrace', '#4ade80', { emissive: '#22c55e', emissiveIntensity: 0.45 });

        for (const [px, py, pz, col, em] of podSpecs) {
          const pod = new THREE.Mesh(
            new THREE.CylinderGeometry(0.31, 0.34, 0.78, 6),
            createMaterialPreset('anodizedAlloy', col, { emissive: em, emissiveIntensity: 0.22 })
          );
          pod.position.set(px, py, pz);
          group.add(pod);

          const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.31, 0.07, 6), capMat);
          topCap.position.set(px, py + 0.42, pz);
          topCap.userData.isSecondaryDetail = true;
          group.add(topCap);

          // SELinux Container Labeling & MCS collar ring
          const mcsCollar = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.034, 8, 18), mcsMat);
          mcsCollar.rotation.x = Math.PI / 2;
          mcsCollar.position.set(px, py + 0.14, pz);
          group.add(mcsCollar);
        }
        break;
      }

      case 'flatpak': {
        // 11. Flatpak: Sandboxed GUI apps (Bubblewrap cages + XDG Desktop Portal arch)
        const runtimeTray = new THREE.Mesh(
          createChamferedBoardGeometry(2.08, 1.12, 0.15, 0.18, 0.025),
          createMaterialPreset('darkCeramic', '#115e59')
        );
        runtimeTray.position.y = -0.26;
        group.add(runtimeTray);

        const glassCageMat = createMaterialPreset('translucentGlass', '#2dd4bf', {
          opacity: 0.26,
          emissive: '#14b8a6',
          emissiveIntensity: 0.2
        });
        const appCoreMat = createMaterialPreset('brushedMetal', '#38bdf8', {
          emissive: '#0ea5e9',
          emissiveIntensity: 0.34
        });
        const wireMat = new THREE.LineBasicMaterial({ color: '#5eead4', transparent: true, opacity: 0.55 });
        const cageGeo = new THREE.IcosahedronGeometry(0.42, 0);
        const cageEdges = new THREE.EdgesGeometry(cageGeo);

        for (const ox of [-0.52, 0.52]) {
          const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 1), appCoreMat);
          core.position.set(ox, 0.18, 0);
          group.add(core);

          const glassShell = new THREE.Mesh(cageGeo, glassCageMat);
          glassShell.position.set(ox, 0.18, 0);
          group.add(glassShell);

          const wire = new THREE.LineSegments(cageEdges, wireMat);
          wire.position.set(ox, 0.18, 0);
          wire.userData.isSecondaryDetail = true;
          group.add(wire);
        }

        // XDG Desktop Portal bridge arch
        const portalArch = new THREE.Mesh(
          new THREE.TorusGeometry(0.32, 0.045, 8, 18, Math.PI),
          createMaterialPreset('brushedMetal', '#5eead4', { emissive: '#14b8a6', emissiveIntensity: 0.42 })
        );
        portalArch.position.set(-1.0, 0.02, 0);
        portalArch.rotation.y = Math.PI / 2;
        group.add(portalArch);
        break;
      }
    }

    registerComponentGroup(def, group);
  }

  // Dynamic architectural connection lines staying attached during Exploded View
  const connectionGroup = new THREE.Group();
  scene.add(connectionGroup);

  const connectionRecords = [];
  for (const [fromId, toId, color] of COMPONENT_CONNECTIONS) {
    const positions = new Float32Array(6);
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const line = new THREE.Line(
      geom,
      new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.52 })
    );
    connectionGroup.add(line);
    connectionRecords.push({ fromId, toId, baseColor: new THREE.Color(color), line, positions });
  }

  // Instanced data-flow pulses along connections
  const pulseCount = COMPONENT_CONNECTIONS.length;
  const pulseGeo = new THREE.SphereGeometry(0.058, 10, 8);
  const pulseMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const pulseInstanced = new THREE.InstancedMesh(pulseGeo, pulseMat, pulseCount);
  pulseInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const pulseColor = new THREE.Color();
  COMPONENT_CONNECTIONS.forEach(([, , color], idx) => {
    pulseColor.set(color);
    pulseInstanced.setColorAt(idx, pulseColor);
  });
  if (pulseInstanced.instanceColor) pulseInstanced.instanceColor.needsUpdate = true;
  scene.add(pulseInstanced);

  const _pA = new THREE.Vector3();
  const _pB = new THREE.Vector3();
  const _pMix = new THREE.Vector3();
  const _dummyMatrix = new THREE.Matrix4();
  const _quat = new THREE.Quaternion();
  const _scale = new THREE.Vector3(1, 1, 1);

  function updateExplodedPositions(explodeRatio) {
    for (const entry of componentMap.values()) {
      entry.group.position.copy(entry.basePosition).addScaledVector(entry.explodeOffset, explodeRatio);
    }
    for (const conn of connectionRecords) {
      const a = componentMap.get(conn.fromId);
      const b = componentMap.get(conn.toId);
      if (!a || !b) continue;
      conn.positions[0] = a.group.position.x;
      conn.positions[1] = a.group.position.y;
      conn.positions[2] = a.group.position.z;
      conn.positions[3] = b.group.position.x;
      conn.positions[4] = b.group.position.y;
      conn.positions[5] = b.group.position.z;
      conn.line.geometry.attributes.position.needsUpdate = true;
    }
  }

  function updateAnimations(elapsedSec, flowEnabled, flowStep = 1) {
    for (const item of animatedParts) {
      if (item.type === 'spinY') {
        item.mesh.rotation.y = elapsedSec * item.speed;
      } else if (item.type === 'spinX') {
        item.mesh.rotation.x = Math.PI / 4 + elapsedSec * item.speed;
      } else if (item.type === 'bob') {
        item.mesh.position.y = item.baseY + Math.sin(elapsedSec * item.speed) * item.amp;
      } else if (item.type === 'pulseScale') {
        const s = 1 + Math.sin(elapsedSec * item.speed) * item.amp;
        item.mesh.scale.set(s, s, 1);
      }
    }

    pulseInstanced.visible = flowEnabled;
    if (!flowEnabled) return;

    for (let i = 0; i < connectionRecords.length; i++) {
      if (flowStep > 1 && i % flowStep !== 0) {
        _scale.set(0, 0, 0);
        _dummyMatrix.compose(_pMix, _quat, _scale);
        pulseInstanced.setMatrixAt(i, _dummyMatrix);
        continue;
      }
      const conn = connectionRecords[i];
      const a = componentMap.get(conn.fromId);
      const b = componentMap.get(conn.toId);
      _pA.copy(a.group.position);
      _pB.copy(b.group.position);
      const t = (elapsedSec * 0.4 + i * 0.17) % 1;
      _pMix.lerpVectors(_pA, _pB, t);
      _scale.set(1, 1, 1);
      _dummyMatrix.compose(_pMix, _quat, _scale);
      pulseInstanced.setMatrixAt(i, _dummyMatrix);
    }
    pulseInstanced.instanceMatrix.needsUpdate = true;
  }

  function setLinksVisible(visible) {
    connectionGroup.visible = visible;
  }

  /**
   * Interactive visual feedback:
   * - Thành phần được chọn: highlight rõ.
   * - Các cụm liên kết trực tiếp: giữ nguyên độ sáng & nhấn nhẹ.
   * - Các cụm không liên quan: dịu bớt vừa phải (không ẩn hoặc đổi cấu trúc).
   * - Đường kết nối liên quan: nổi bật; đường không liên quan: mờ nhẹ.
   */
  function applyHighlight(selectedId, hoveredId) {
    const activeNeighbors = selectedId ? neighborMap.get(selectedId) : null;

    for (const [id, entry] of componentMap.entries()) {
      const isSelected = id === selectedId;
      const isHovered = id === hoveredId;
      const isNeighbor = activeNeighbors ? activeNeighbors.has(id) : false;
      const isDimmed = Boolean(selectedId && !isSelected && !isNeighbor && !isHovered);

      entry.group.traverse((child) => {
        if (!child.isMesh || !child.material) return;
        const baseColor = child.userData.baseColor;
        const baseEmissive = child.userData.baseEmissive;
        const baseIntensity = child.userData.baseEmissiveIntensity ?? 0;

        if (baseColor) {
          child.material.color.copy(baseColor).multiplyScalar(isDimmed ? 0.56 : 1.0);
        }

        if (isSelected) {
          child.material.emissive.set('#51a2da');
          child.material.emissiveIntensity = Math.max(baseIntensity + 0.45, 0.52);
        } else if (isHovered) {
          child.material.emissive.set('#93c5fd');
          child.material.emissiveIntensity = Math.max(baseIntensity + 0.26, 0.32);
        } else if (isNeighbor) {
          if (baseEmissive) child.material.emissive.copy(baseEmissive);
          child.material.emissiveIntensity = baseIntensity + 0.1;
        } else {
          if (baseEmissive) child.material.emissive.copy(baseEmissive);
          child.material.emissiveIntensity = isDimmed ? baseIntensity * 0.25 : baseIntensity;
        }
      });
    }

    for (const conn of connectionRecords) {
      if (!selectedId) {
        conn.line.material.opacity = 0.52;
        conn.line.material.color.copy(conn.baseColor);
      } else if (conn.fromId === selectedId || conn.toId === selectedId) {
        conn.line.material.opacity = 0.96;
        conn.line.material.color.copy(conn.baseColor).lerp(new THREE.Color('#ffffff'), 0.25);
      } else {
        conn.line.material.opacity = 0.12;
        conn.line.material.color.copy(conn.baseColor);
      }
    }
  }

  updateExplodedPositions(0);

  return {
    componentMap,
    pickableMeshes,
    secondaryDetailObjects,
    updateExplodedPositions,
    updateAnimations,
    setLinksVisible,
    applyHighlight
  };
}
