import * as THREE from 'three';
import { FEDORA_COMPONENTS } from './data/components.js';

const DEFAULT_INSPECTOR = {
  layerLabel: 'Tổng quan hệ thống',
  name: 'Chọn một thành phần 3D',
  roleSummary: 'Nhấp trực tiếp vào khối 3D hoặc chọn từ danh sách bên trái để xem vai trò kỹ thuật.',
  realRole:
    'Mô hình phân tách đúng 11 thành phần theo nhiệm vụ kỹ thuật: từ phần cứng bên ngoài Fedora, nhân Linux, systemd user-space, hai mô hình triển khai DNF5/RPM vs OSTree/rpm-ostree, lớp bảo mật xuyên tầng SELinux (LSM), giao thức Wayland, compositor GNOME/Mutter & KDE/KWin, media PipeWire tới Podman/Toolbx và Flatpak.',
  metaphorNote:
    'Không gian 3D tách các cụm theo tầng và nhánh để dễ quan sát bằng mắt. Trong thực tế, SELinux thực thi qua LSM hooks trong nhân Linux, và một máy thường chạy DNF5/RPM hoặc OSTree/rpm-ostree, GNOME/Mutter hoặc KDE/KWin tùy Edition/Spin.',
  tags: ['Three.js r187', 'WebGL 2', '11 Thành phần tách biệt', 'Offline Local'],
  connections: []
};

export function createInspectorController({
  canvas,
  camera,
  model,
  onSelectComponent,
  onQualityChange,
  onExplodeTargetChange,
  onPresetSelect,
  onToggleFlow,
  onToggleLinks
}) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const tooltip = document.getElementById('hover-tooltip');
  const componentListEl = document.getElementById('component-list');
  const explodeSlider = document.getElementById('explode-slider');
  const explodeToggleBtn = document.getElementById('explode-toggle');
  const explodeValueEl = document.getElementById('explode-value');
  const qualityDetailEl = document.getElementById('quality-detail');

  const inspLayer = document.getElementById('insp-layer');
  const inspTitle = document.getElementById('insp-title');
  const inspRole = document.getElementById('insp-role');
  const inspRealRole = document.getElementById('insp-real-role');
  const inspMetaphor = document.getElementById('insp-metaphor');
  const inspTags = document.getElementById('insp-tags');
  const inspConnections = document.getElementById('insp-connections');

  let selectedId = null;
  let hoveredId = null;
  let pointerDownPos = { x: 0, y: 0 };

  const defById = new Map(FEDORA_COMPONENTS.map((c) => [c.id, c]));
  const listButtons = new Map();

  // Populate left 11-component navigation list
  for (const comp of FEDORA_COMPONENTS) {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'comp-item-btn';
    btn.dataset.componentId = comp.id;

    const dot = document.createElement('span');
    dot.className = 'comp-dot';
    dot.style.backgroundColor = comp.accentHex;

    const label = document.createElement('span');
    label.textContent = comp.name;

    const tag = document.createElement('span');
    tag.className = 'comp-role-tag';
    tag.textContent = comp.shortTag;

    btn.append(dot, label, tag);
    btn.addEventListener('click', () => {
      hideTooltip();
      selectComponent(comp.id, true);
    });
    li.appendChild(btn);
    componentListEl.appendChild(li);
    listButtons.set(comp.id, btn);
  }

  function hideTooltip(keepPointerCursor = false) {
    if (hoveredId !== null) {
      hoveredId = null;
      model.applyHighlight(selectedId, null);
    }
    tooltip.classList.add('hidden');
    if (!keepPointerCursor) {
      canvas.style.cursor = 'grab';
    }
  }

  function renderInspector(comp) {
    const data = comp || DEFAULT_INSPECTOR;
    inspLayer.textContent = data.layerLabel;
    inspTitle.textContent = data.name;
    inspRole.textContent = data.roleSummary;
    inspRealRole.textContent = data.realRole;
    inspMetaphor.textContent = data.metaphorNote;

    inspTags.innerHTML = '';
    for (const t of data.tags) {
      const li = document.createElement('li');
      li.textContent = t;
      inspTags.appendChild(li);
    }

    inspConnections.textContent =
      data.connections && data.connections.length
        ? `Liên kết trực tiếp: ${data.connections.join(' · ')}`
        : 'Chọn một thành phần để xem các liên kết trực tiếp.';
  }

  function selectComponent(id, focusCamera = false) {
    selectedId = id;
    for (const [btnId, btn] of listButtons.entries()) {
      btn.classList.toggle('active', btnId === id);
    }
    const comp = id ? defById.get(id) : null;
    renderInspector(comp);
    model.applyHighlight(selectedId, hoveredId);
    onSelectComponent?.(comp, focusCamera);
  }

  function pickAtClientPos(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(model.pickableMeshes, false);
    for (const hit of hits) {
      if (hit.object.visible && hit.object.userData.componentId) {
        return hit.object.userData.componentId;
      }
    }
    return null;
  }

  canvas.addEventListener('pointermove', (e) => {
    if (e.buttons !== 0) {
      hideTooltip(true);
      return;
    }
    const hitId = pickAtClientPos(e.clientX, e.clientY);
    if (hitId !== hoveredId) {
      hoveredId = hitId;
      model.applyHighlight(selectedId, hoveredId);
    }
    if (hitId) {
      const comp = defById.get(hitId);
      canvas.style.cursor = 'pointer';
      tooltip.textContent = `${comp.name} — ${comp.shortTag}`;
      tooltip.style.left = `${e.clientX + 14}px`;
      tooltip.style.top = `${e.clientY + 14}px`;
      tooltip.classList.remove('hidden');
    } else {
      canvas.style.cursor = 'grab';
      tooltip.classList.add('hidden');
    }
  });

  canvas.addEventListener('pointerleave', () => {
    hideTooltip();
  });

  canvas.addEventListener('pointerdown', (e) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
    hideTooltip(true);
  });

  canvas.addEventListener('pointerup', (e) => {
    const dx = e.clientX - pointerDownPos.x;
    const dy = e.clientY - pointerDownPos.y;
    // Only treat as click if pointer didn't orbit-drag
    if (Math.hypot(dx, dy) > 5 || e.button !== 0) return;
    const hitId = pickAtClientPos(e.clientX, e.clientY);
    selectComponent(hitId, false);
  });

  document.getElementById('clear-selection').addEventListener('click', () => {
    hideTooltip();
    selectComponent(null, false);
  });

  // Quality selector
  const qualityButtons = document.querySelectorAll('[data-quality]');
  qualityButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      hideTooltip();
      const q = btn.dataset.quality;
      qualityButtons.forEach((b) => b.classList.toggle('active', b === btn));
      const profile = onQualityChange(q);
      if (profile) {
        qualityDetailEl.textContent = profile.detailText;
      }
    });
  });

  // Exploded View controls
  function syncExplodeUI(pct) {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    explodeSlider.value = String(clamped);
    explodeValueEl.textContent = `${clamped}%`;
    const isExploded = clamped >= 50;
    explodeToggleBtn.textContent = isExploded ? 'Thu gọn' : 'Tách lớp';
    explodeToggleBtn.classList.toggle('active', isExploded);
  }

  explodeSlider.addEventListener('input', () => {
    hideTooltip();
    const pct = Number(explodeSlider.value);
    syncExplodeUI(pct);
    onExplodeTargetChange(pct / 100);
  });

  explodeToggleBtn.addEventListener('click', () => {
    hideTooltip();
    const nextPct = Number(explodeSlider.value) >= 50 ? 0 : 100;
    syncExplodeUI(nextPct);
    onExplodeTargetChange(nextPct / 100);
  });

  // Camera Presets
  const presetButtons = document.querySelectorAll('[data-preset]');
  presetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      hideTooltip();
      const key = btn.dataset.preset;
      presetButtons.forEach((b) => b.classList.toggle('active', b === btn));
      if (key === 'side' && Number(explodeSlider.value) < 40) {
        syncExplodeUI(80);
        onExplodeTargetChange(0.8);
      }
      onPresetSelect(key);
    });
  });

  document.getElementById('toggle-flow').addEventListener('change', (e) => {
    hideTooltip();
    onToggleFlow(e.target.checked);
  });

  document.getElementById('toggle-links').addEventListener('change', (e) => {
    hideTooltip();
    onToggleLinks(e.target.checked);
  });

  renderInspector(null);

  return {
    selectComponent,
    hideTooltip,
    setPresetActive(key) {
      presetButtons.forEach((b) => b.classList.toggle('active', b.dataset.preset === key));
    }
  };
}
