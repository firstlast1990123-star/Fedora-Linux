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

function makeStandardMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.42,
    metalness: opts.metalness ?? 0.35,
    emissive: opts.emissive ?? '#000000',
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide
  });
}

/**
 * Xây dựng 11 cụm hình học 3D riêng biệt đại diện đúng vai trò kỹ thuật của từng thành phần Fedora.
 */
export function buildFedoraArchitectureModel(scene) {
  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  const componentMap = new Map();
  const pickableMeshes = [];
  const secondaryDetailObjects = [];
  const animatedParts = [];

  function registerComponentGroup(def, group) {
    group.position.set(...def.basePosition);
    group.userData.componentId = def.id;

    group.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = !child.material?.transparent;
        child.receiveShadow = true;
        child.userData.componentId = def.id;
        child.userData.baseEmissive = child.material.emissive
          ? child.material.emissive.clone()
          : new THREE.Color(0x000000);
        child.userData.baseEmissiveIntensity = child.material.emissiveIntensity ?? 0;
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
        // Nền tảng bên ngoài Fedora: bo mạch vát cạnh + socket CPU + chip UEFI/TPM + viền phân tách
        const board = new THREE.Mesh(
          createChamferedBoardGeometry(7.2, 4.6, 0.22, 0.45, 0.05),
          makeStandardMat('#1e293b', { roughness: 0.65, metalness: 0.45 })
        );
        group.add(board);

        // CPU SoC socket
        const socketBase = new THREE.Mesh(
          createChamferedBoardGeometry(1.75, 1.75, 0.16, 0.12, 0.03),
          makeStandardMat('#334155', { roughness: 0.35, metalness: 0.7 })
        );
        socketBase.position.set(0, 0.2, 0);
        group.add(socketBase);

        const die = new THREE.Mesh(
          createChamferedBoardGeometry(0.95, 0.95, 0.08, 0.08, 0.02),
          makeStandardMat('#64748b', { roughness: 0.2, metalness: 0.85, emissive: '#1e3a5f', emissiveIntensity: 0.35 })
        );
        die.position.set(0, 0.31, 0);
        group.add(die);

        // UEFI / TPM firmware chip
        const uefiChip = new THREE.Mesh(
          createChamferedBoardGeometry(0.9, 0.65, 0.12, 0.06, 0.02),
          makeStandardMat('#0f172a', { roughness: 0.3, metalness: 0.6, emissive: '#d97706', emissiveIntensity: 0.25 })
        );
        uefiChip.position.set(-2.1, 0.18, 0.85);
        group.add(uefiChip);

        // DIMM / NVMe slots
        const slotMat = makeStandardMat('#475569', { roughness: 0.4, metalness: 0.6 });
        for (let i = 0; i < 2; i++) {
          const dimm = new THREE.Mesh(createChamferedBoardGeometry(1.6, 0.18, 0.24, 0.03, 0.01), slotMat);
          dimm.position.set(2.05, 0.24, -0.55 + i * 0.45);
          group.add(dimm);
        }

        // Corner standoffs (secondary detail)
        const standoffGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.32, 12);
        const standoffMat = makeStandardMat('#94a3b8', { roughness: 0.25, metalness: 0.85 });
        for (const [sx, sz] of [[-3.1, -1.85], [3.1, -1.85], [-3.1, 1.85], [3.1, 1.85]]) {
          const s = new THREE.Mesh(standoffGeo, standoffMat);
          s.position.set(sx, 0.18, sz);
          s.userData.isSecondaryDetail = true;
          group.add(s);
        }

        // Dashed boundary frame marking "Outside Fedora"
        const pts = [
          new THREE.Vector3(-4.0, 0.02, -2.65),
          new THREE.Vector3(4.0, 0.02, -2.65),
          new THREE.Vector3(4.0, 0.02, 2.65),
          new THREE.Vector3(-4.0, 0.02, 2.65),
          new THREE.Vector3(-4.0, 0.02, -2.65)
        ];
        const boundaryGeo = new THREE.BufferGeometry().setFromPoints(pts);
        const boundaryLine = new THREE.Line(
          boundaryGeo,
          new THREE.LineDashedMaterial({ color: '#94a3b8', dashSize: 0.3, gapSize: 0.18 })
        );
        boundaryLine.computeLineDistances();
        boundaryLine.userData.isSecondaryDetail = true;
        group.add(boundaryLine);
        break;
      }

      case 'linux-kernel': {
        // Lõi nhân Linux đa lớp: tâm điều khiển + vòng syscall + 6 cổng bus tỏa ra
        const coreSphere = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.68, 1),
          makeStandardMat('#294172', { roughness: 0.25, metalness: 0.75, emissive: '#51a2da', emissiveIntensity: 0.42 })
        );
        group.add(coreSphere);

        const outerRing = new THREE.Mesh(
          new THREE.TorusGeometry(1.18, 0.14, 14, 36),
          makeStandardMat('#3b6cb7', { roughness: 0.3, metalness: 0.65, emissive: '#1d4ed8', emissiveIntensity: 0.2 })
        );
        outerRing.rotation.x = Math.PI / 2;
        group.add(outerRing);

        const innerGimbal = new THREE.Mesh(
          new THREE.TorusGeometry(0.9, 0.06, 10, 30),
          makeStandardMat('#51a2da', { roughness: 0.25, metalness: 0.8, emissive: '#51a2da', emissiveIntensity: 0.45 })
        );
        innerGimbal.rotation.x = Math.PI / 3;
        group.add(innerGimbal);
        animatedParts.push({ mesh: innerGimbal, type: 'spinY', speed: 0.45 });

        // 6 radial syscall / driver bus flanges
        const flangeGeo = new THREE.CylinderGeometry(0.14, 0.2, 0.55, 8);
        const flangeMat = makeStandardMat('#1e3a8a', { roughness: 0.35, metalness: 0.65 });
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2;
          const flange = new THREE.Mesh(flangeGeo, flangeMat);
          flange.position.set(Math.cos(angle) * 1.4, 0, Math.sin(angle) * 1.4);
          flange.rotation.z = Math.PI / 2;
          flange.rotation.y = -angle;
          group.add(flange);
        }
        break;
      }

      case 'systemd': {
        // Bộ điều phối PID 1 & dịch vụ user-space: vòng manifold 8 cạnh + 8 unit pod vệ tinh
        const hub = new THREE.Mesh(
          new THREE.CylinderGeometry(1.25, 1.38, 0.36, 8),
          makeStandardMat('#1e40af', { roughness: 0.35, metalness: 0.55 })
        );
        group.add(hub);

        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(1.48, 0.09, 10, 24),
          makeStandardMat('#60a5fa', { roughness: 0.25, metalness: 0.7, emissive: '#3b82f6', emissiveIntensity: 0.35 })
        );
        ring.rotation.x = Math.PI / 2;
        group.add(ring);

        const unitGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.28, 6);
        const unitMat = makeStandardMat('#93c5fd', { roughness: 0.3, metalness: 0.5, emissive: '#2563eb', emissiveIntensity: 0.3 });
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2;
          const unit = new THREE.Mesh(unitGeo, unitMat);
          unit.position.set(Math.cos(angle) * 1.65, 0.08, Math.sin(angle) * 1.65);
          group.add(unit);
        }
        break;
      }

      case 'dnf5-rpm': {
        // Nhánh truyền thống: thanh ray lắp ghép + 4 module gói RPM + khối giải phụ thuộc DNF5
        const rail = new THREE.Mesh(
          createChamferedBoardGeometry(2.3, 1.3, 0.16, 0.15, 0.03),
          makeStandardMat('#1e3a8a', { roughness: 0.45, metalness: 0.5 })
        );
        rail.position.set(0, -0.22, 0);
        group.add(rail);

        const pkgGeo = createChamferedBoardGeometry(0.55, 0.75, 0.52, 0.08, 0.025);
        for (let i = 0; i < 3; i++) {
          const pkg = new THREE.Mesh(
            pkgGeo,
            makeStandardMat('#2563eb', { roughness: 0.35, metalness: 0.45, emissive: '#1d4ed8', emissiveIntensity: 0.18 })
          );
          pkg.position.set(-0.68 + i * 0.68, 0.14, 0.12);
          group.add(pkg);

          const latch = new THREE.Mesh(
            new THREE.BoxGeometry(0.32, 0.1, 0.14),
            makeStandardMat('#f59e0b', { roughness: 0.3, metalness: 0.6, emissive: '#d97706', emissiveIntensity: 0.3 })
          );
          latch.position.set(-0.68 + i * 0.68, 0.44, 0.34);
          latch.userData.isSecondaryDetail = true;
          group.add(latch);
        }

        const solverPrism = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.34, 0),
          makeStandardMat('#fbbf24', { roughness: 0.22, metalness: 0.75, emissive: '#f59e0b', emissiveIntensity: 0.35 })
        );
        solverPrism.position.set(0, 0.38, -0.42);
        group.add(solverPrism);
        animatedParts.push({ mesh: solverPrism, type: 'bob', baseY: 0.38, amp: 0.06, speed: 1.8 });
        break;
      }

      case 'ostree-rpm-ostree': {
        // Nhánh Atomic: cột commit dọc kiểu cây Git + 3 lát cắt ảnh bất biến xếp lớp
        const spine = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.18, 1.5, 10),
          makeStandardMat('#0369a1', { roughness: 0.3, metalness: 0.75 })
        );
        spine.position.set(-0.7, 0.2, 0);
        group.add(spine);

        const slabGeo = createChamferedBoardGeometry(1.75, 1.15, 0.14, 0.18, 0.03);
        const slabConfigs = [
          { y: -0.22, color: '#0c4a6e', emissive: '#0284c7', intensity: 0.15 },
          { y: 0.2, color: '#0284c7', emissive: '#38bdf8', intensity: 0.3 },
          { y: 0.62, color: '#38bdf8', emissive: '#7dd3fc', intensity: 0.45 }
        ];
        slabConfigs.forEach((cfg, idx) => {
          const slab = new THREE.Mesh(
            slabGeo,
            makeStandardMat(cfg.color, {
              roughness: 0.22,
              metalness: 0.55,
              emissive: cfg.emissive,
              emissiveIntensity: cfg.intensity
            })
          );
          slab.position.set(0.1, cfg.y, 0);
          group.add(slab);

          // Commit branch link pin
          const linkPin = new THREE.Mesh(
            new THREE.CylinderGeometry(0.05, 0.05, 0.5, 8),
            makeStandardMat('#7dd3fc', { roughness: 0.25, metalness: 0.8 })
          );
          linkPin.rotation.z = Math.PI / 2;
          linkPin.position.set(-0.45, cfg.y, 0);
          linkPin.userData.isSecondaryDetail = idx < 2;
          group.add(linkPin);
        });
        break;
      }

      case 'selinux': {
        // Cơ chế bảo mật xuyên tầng (LSM): 4 khung vòm dọc + 2 vòng lá chắn bán trong suốt + Policy Gates
        const shieldMat = makeStandardMat('#22c55e', {
          roughness: 0.2,
          metalness: 0.3,
          emissive: '#16a34a',
          emissiveIntensity: 0.32,
          transparent: true,
          opacity: 0.28,
          side: THREE.DoubleSide
        });

        // Lower LSM ring (around Kernel / systemd) and Upper LSM ring (around deployments / containers)
        for (const ry of [-2.1, 1.25]) {
          const hexRing = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.55, 0.24, 6, 1, true), shieldMat.clone());
          hexRing.position.y = ry;
          group.add(hexRing);
        }

        // 4 vertical arched LSM ribs spanning across layers
        const ribMat = makeStandardMat('#4ade80', {
          roughness: 0.25,
          metalness: 0.65,
          emissive: '#22c55e',
          emissiveIntensity: 0.45
        });
        for (let i = 0; i < 4; i++) {
          const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(Math.cos(angle) * 2.1, -2.3, Math.sin(angle) * 2.1),
            new THREE.Vector3(Math.cos(angle) * 2.75, -0.3, Math.sin(angle) * 2.75),
            new THREE.Vector3(Math.cos(angle) * 2.65, 2.2, Math.sin(angle) * 2.65)
          ]);
          const rib = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.055, 8, false), ribMat);
          group.add(rib);

          // Policy gate diamond node
          const gate = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), ribMat);
          gate.position.set(Math.cos(angle) * 2.75, -0.3, Math.sin(angle) * 2.75);
          gate.userData.isSecondaryDetail = true;
          group.add(gate);
        }
        break;
      }

      case 'wayland': {
        // Giao thức hiển thị: cặp ống dẫn khung hình uốn cong + 2 vòng ghép buffer IPC
        const pipeMat = makeStandardMat('#6366f1', {
          roughness: 0.25,
          metalness: 0.6,
          emissive: '#4f46e5',
          emissiveIntensity: 0.35
        });
        const ringMat = makeStandardMat('#a5b4fc', {
          roughness: 0.2,
          metalness: 0.8,
          emissive: '#818cf8',
          emissiveIntensity: 0.45
        });

        for (const offset of [-0.42, 0.42]) {
          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(offset, -0.55, -0.25),
            new THREE.Vector3(offset * 0.8, 0.0, 0.2),
            new THREE.Vector3(offset, 0.55, 0.05)
          ]);
          const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.09, 10, false), pipeMat);
          group.add(tube);

          const coupler = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 8, 20), ringMat);
          coupler.position.set(offset * 0.85, 0, 0.14);
          coupler.rotation.x = Math.PI / 2;
          group.add(coupler);
        }

        const bridgeBar = new THREE.Mesh(
          createChamferedBoardGeometry(1.5, 0.5, 0.14, 0.12, 0.02),
          makeStandardMat('#4338ca', { roughness: 0.35, metalness: 0.6 })
        );
        group.add(bridgeBar);
        break;
      }

      case 'gnome-kde': {
        // Phân biệt GNOME / Mutter (trái) và KDE / KWin (phải)
        // GNOME / Mutter sub-cluster
        const gnomeBase = new THREE.Mesh(
          createChamferedBoardGeometry(1.35, 1.15, 0.16, 0.28, 0.03),
          makeStandardMat('#294172', { roughness: 0.35, metalness: 0.5, emissive: '#51a2da', emissiveIntensity: 0.2 })
        );
        gnomeBase.position.set(-0.95, 0, 0);
        group.add(gnomeBase);

        const mutterPane1 = new THREE.Mesh(
          createChamferedBoardGeometry(1.05, 0.65, 0.06, 0.1, 0.015),
          makeStandardMat('#51a2da', { roughness: 0.2, metalness: 0.3, emissive: '#3b82f6', emissiveIntensity: 0.25, transparent: true, opacity: 0.88 })
        );
        mutterPane1.position.set(-0.95, 0.48, -0.1);
        mutterPane1.rotation.x = Math.PI / 2.6;
        group.add(mutterPane1);

        // KDE / KWin sub-cluster
        const kdeBase = new THREE.Mesh(
          createChamferedBoardGeometry(1.35, 1.15, 0.16, 0.1, 0.03),
          makeStandardMat('#0f4c81', { roughness: 0.3, metalness: 0.6, emissive: '#06b6d4', emissiveIntensity: 0.22 })
        );
        kdeBase.position.set(0.95, 0, 0);
        group.add(kdeBase);

        const kwinCore = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.32, 0),
          makeStandardMat('#38bdf8', { roughness: 0.2, metalness: 0.75, emissive: '#0ea5e9', emissiveIntensity: 0.38 })
        );
        kwinCore.position.set(0.95, 0.42, 0.05);
        group.add(kwinCore);

        const kwinPane = new THREE.Mesh(
          createChamferedBoardGeometry(0.95, 0.55, 0.05, 0.06, 0.01),
          makeStandardMat('#7dd3fc', { roughness: 0.2, metalness: 0.35, transparent: true, opacity: 0.78 })
        );
        kwinPane.position.set(0.95, 0.64, -0.22);
        kwinPane.rotation.x = Math.PI / 2.8;
        kwinPane.userData.isSecondaryDetail = true;
        group.add(kwinPane);
        break;
      }

      case 'pipewire': {
        // Hệ thống xử lý & định tuyến media: Hub đồ thị nút 8 cạnh + 4 node đầu cuối nối bằng đường cong
        const dspHub = new THREE.Mesh(
          new THREE.CylinderGeometry(0.55, 0.55, 0.34, 8),
          makeStandardMat('#c2410c', { roughness: 0.32, metalness: 0.65, emissive: '#ea580c', emissiveIntensity: 0.3 })
        );
        group.add(dspHub);

        const waveRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.82, 0.045, 8, 28),
          makeStandardMat('#fb923c', { roughness: 0.25, metalness: 0.7, emissive: '#f97316', emissiveIntensity: 0.45 })
        );
        waveRing.rotation.x = Math.PI / 2;
        group.add(waveRing);
        animatedParts.push({ mesh: waveRing, type: 'pulseScale', speed: 2.2, amp: 0.06 });

        const nodeMat = makeStandardMat('#fdba74', { roughness: 0.28, metalness: 0.6, emissive: '#ea580c', emissiveIntensity: 0.25 });
        const linkMat = makeStandardMat('#fb923c', { roughness: 0.35, metalness: 0.5 });
        for (let i = 0; i < 4; i++) {
          const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
          const nx = Math.cos(angle) * 1.15;
          const nz = Math.sin(angle) * 1.15;
          const node = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), nodeMat);
          node.position.set(nx, 0.14, nz);
          group.add(node);

          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(nx * 0.55, 0.26, nz * 0.55),
            new THREE.Vector3(nx, 0.14, nz)
          ]);
          const link = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.035, 6, false), linkMat);
          link.userData.isSecondaryDetail = true;
          group.add(link);
        }
        break;
      }

      case 'podman-toolbx': {
        // Hệ sinh thái container daemonless + Toolbx: 3 khoang lục giác gắn vòng nhãn MCS xanh lục
        const baseManifold = new THREE.Mesh(
          createChamferedBoardGeometry(2.3, 1.35, 0.14, 0.2, 0.025),
          makeStandardMat('#4c1d95', { roughness: 0.4, metalness: 0.5 })
        );
        baseManifold.position.set(0, -0.32, 0);
        group.add(baseManifold);

        const podPositions = [
          [-0.7, 0.16, 0.15, '#7e22ce', '#a855f7'],
          [0.05, 0.22, -0.25, '#9333ea', '#c084fc'],
          [0.75, 0.16, 0.2, '#6b21a8', '#e879f9'] // Toolbx dev pod
        ];
        const mcsMat = makeStandardMat('#4ade80', { roughness: 0.25, metalness: 0.65, emissive: '#22c55e', emissiveIntensity: 0.45 });

        for (const [px, py, pz, col, em] of podPositions) {
          const pod = new THREE.Mesh(
            new THREE.CylinderGeometry(0.32, 0.34, 0.78, 6),
            makeStandardMat(col, { roughness: 0.3, metalness: 0.55, emissive: em, emissiveIntensity: 0.25 })
          );
          pod.position.set(px, py, pz);
          group.add(pod);

          // SELinux Container Labeling & MCS collar ring
          const mcsCollar = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.035, 8, 18), mcsMat);
          mcsCollar.rotation.x = Math.PI / 2;
          mcsCollar.position.set(px, py + 0.18, pz);
          group.add(mcsCollar);
        }
        break;
      }

      case 'flatpak': {
        // Ứng dụng desktop sandbox: 2 lõi app bọc trong lồng Bubblewrap bán trong suốt + cầu nối Portal
        const runtimeSlab = new THREE.Mesh(
          createChamferedBoardGeometry(2.0, 1.05, 0.14, 0.18, 0.025),
          makeStandardMat('#0f766e', { roughness: 0.35, metalness: 0.5 })
        );
        runtimeSlab.position.set(0, -0.26, 0);
        group.add(runtimeSlab);

        const shellMat = makeStandardMat('#2dd4bf', {
          roughness: 0.18,
          metalness: 0.2,
          transparent: true,
          opacity: 0.34,
          emissive: '#14b8a6',
          emissiveIntensity: 0.22
        });
        const appMat = makeStandardMat('#0ea5e9', {
          roughness: 0.28,
          metalness: 0.55,
          emissive: '#38bdf8',
          emissiveIntensity: 0.35
        });

        for (const ox of [-0.52, 0.52]) {
          const appCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 1), appMat);
          appCore.position.set(ox, 0.18, 0);
          group.add(appCore);

          const bubbleCage = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 0), shellMat);
          bubbleCage.position.set(ox, 0.18, 0);
          group.add(bubbleCage);
        }

        // XDG Desktop Portal gate node
        const portalArch = new THREE.Mesh(
          new THREE.TorusGeometry(0.3, 0.045, 8, 18, Math.PI),
          makeStandardMat('#5eead4', { roughness: 0.22, metalness: 0.7, emissive: '#14b8a6', emissiveIntensity: 0.45 })
        );
        portalArch.position.set(-0.98, 0.02, 0);
        portalArch.rotation.y = Math.PI / 2;
        group.add(portalArch);
        break;
      }
    }

    registerComponentGroup(def, group);
  }

  // Dynamic architectural connection lines that stay attached during Exploded View
  const connectionGroup = new THREE.Group();
  scene.add(connectionGroup);

  const connectionRecords = [];
  for (const [fromId, toId, color] of COMPONENT_CONNECTIONS) {
    const positions = new Float32Array(6);
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const line = new THREE.Line(
      geom,
      new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.55 })
    );
    connectionGroup.add(line);
    connectionRecords.push({ fromId, toId, line, positions });
  }

  // Instanced data-flow pulse spheres along architectural connections
  const pulseCount = COMPONENT_CONNECTIONS.length;
  const pulseGeo = new THREE.SphereGeometry(0.065, 10, 8);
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

  // Reusable scratch objects for zero-GC updates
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
      const t = (elapsedSec * 0.42 + i * 0.17) % 1;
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

  function applyHighlight(selectedId, hoveredId) {
    for (const [id, entry] of componentMap.entries()) {
      const isSelected = id === selectedId;
      const isHovered = id === hoveredId;
      entry.group.traverse((child) => {
        if (!child.isMesh || !child.material) return;
        const baseColor = child.userData.baseEmissive;
        const baseIntensity = child.userData.baseEmissiveIntensity ?? 0;
        if (isSelected) {
          child.material.emissive.set('#51a2da');
          child.material.emissiveIntensity = Math.max(baseIntensity + 0.55, 0.65);
        } else if (isHovered) {
          child.material.emissive.set('#93c5fd');
          child.material.emissiveIntensity = Math.max(baseIntensity + 0.28, 0.35);
        } else {
          if (baseColor) child.material.emissive.copy(baseColor);
          child.material.emissiveIntensity = baseIntensity;
        }
      });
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
