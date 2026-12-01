import * as THREE from 'three';
import { FEDORA_COMPONENTS } from './data/components.js';

export function createInspectorController({
  canvas,
  camera,
  model,
  onSelectComponent,
  onQualityChange,
  onExplodeTargetChange,
  onPresetSelect,
  onToggleFlow,
  onToggleLinks,
  onResetOverview
}) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const tooltip = document.getElementById('hover-tooltip');
  const componentListEl = document.getElementById('component-list');
  const explodeSlider = document.getElementById('explode-slider');
  const explodeToggleBtn = document.getElementById('explode-toggle');
  const explodeValueEl = document.getElementById('explode-value');
  const qualityDetailEl = document.getElementById('quality-detail');

  // Compact Selection Pill (replaces old fixed right panel)
  const selectionPill = document.getElementById('selection-pill');
  const inspLayer = document.getElementById('insp-layer');
  const inspTitle = document.getElementById('insp-title');
  const inspRole = document.getElementById('insp-role');
  const inspGuideLink = document.getElementById('insp-guide-link');
  const pillOverviewBtn = document.getElementById('pill-overview-btn');
  const pillCloseBtn = document.getElementById('pill-close-btn');

  // Performance HUD toggle
  const perfHudBtn = document.getElementById('toggle-perf-hud');
  const statsBar = document.getElementById('stats-bar');

  // Auto-hide Left Sidebar controls
  const sidebar = document.getElementById('left-sidebar');
  const edgeTrigger = document.getElementById('sidebar-edge-trigger');
  const sidebarToggleBtn = document.getElementById('sidebar-toggle-btn');
  const sidebarPinBtn = document.getElementById('sidebar-pin-btn');
  const sidebarCloseBtn = document.getElementById('sidebar-close-btn');

  let selectedId = null;
  let hoveredId = null;
  let pointerDownPos = { x: 0, y: 0 };

  let sidebarOpen = false;
  let sidebarPinned = false;
  let sidebarInteracting = false;
  let sidebarKeyboardFocus = false;
  let lastInputWasPointer = false;
  let hasPointerPos = false;
  let lastPointerPos = { x: -1, y: -1 };
  let closeTimer = null;

  const defById = new Map(FEDORA_COMPONENTS.map((c) => [c.id, c]));
  const listButtons = new Map();

  function isTouchOrCompact() {
    return window.matchMedia('(hover: none)').matches || window.innerWidth <= 960;
  }

  function updatePointerPos(e, allowZeroCancel = false) {
    if (!e || !Number.isFinite(e.clientX) || !Number.isFinite(e.clientY)) return;
    if (!allowZeroCancel && e.type === 'pointercancel' && e.clientX === 0 && e.clientY === 0) return;
    lastPointerPos = { x: e.clientX, y: e.clientY };
    hasPointerPos = true;
  }

  function isPointInsideElement(el, x, y) {
    if (!el || !Number.isFinite(x) || !Number.isFinite(y)) return false;
    const r = el.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  }

  function isPointerInsideSidebarOrEdge() {
    if (!hasPointerPos) return false;
    return (
      isPointInsideElement(sidebar, lastPointerPos.x, lastPointerPos.y) ||
      isPointInsideElement(edgeTrigger, lastPointerPos.x, lastPointerPos.y)
    );
  }

  function clearCloseTimer() {
    if (closeTimer !== null) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
  }

  function setSidebarOpen(open, options = {}) {
    clearCloseTimer();
    const nextOpen = sidebarPinned ? true : open;
    sidebarOpen = nextOpen;
    sidebar.classList.toggle('open', nextOpen);
    sidebarToggleBtn.setAttribute('aria-expanded', String(nextOpen));
    sidebarToggleBtn.classList.toggle('hidden-when-open', nextOpen);
    if (!nextOpen) {
      sidebarKeyboardFocus = false;
      if (sidebar.contains(document.activeElement)) {
        if (options.restoreFocus) {
          sidebarToggleBtn.focus({ preventScroll: true });
        } else if (typeof document.activeElement?.blur === 'function') {
          document.activeElement.blur();
        }
      }
    }
  }

  function scheduleSidebarClose() {
    clearCloseTimer();
    if (sidebarPinned || sidebarInteracting || sidebarKeyboardFocus || isTouchOrCompact()) return;
    closeTimer = setTimeout(() => {
      if (!sidebarPinned && !sidebarInteracting && !sidebarKeyboardFocus) {
        setSidebarOpen(false);
      }
    }, 340);
  }

  function setSidebarPinned(pinned) {
    sidebarPinned = pinned;
    sidebarPinBtn.setAttribute('aria-pressed', String(pinned));
    sidebarPinBtn.classList.toggle('active', pinned);
    sidebarPinBtn.textContent = pinned ? 'Đã ghim' : 'Ghim';
    if (pinned) {
      setSidebarOpen(true);
    }
  }

  window.addEventListener('pointermove', (e) => {
    updatePointerPos(e);
  });

  window.addEventListener(
    'pointerdown',
    (e) => {
      updatePointerPos(e);
      lastInputWasPointer = true;
    },
    true
  );

  window.addEventListener(
    'keydown',
    () => {
      lastInputWasPointer = false;
    },
    true
  );

  edgeTrigger.addEventListener('pointerenter', (e) => {
    updatePointerPos(e);
    if (isTouchOrCompact()) return;
    setSidebarOpen(true);
  });

  edgeTrigger.addEventListener('pointerleave', (e) => {
    updatePointerPos(e);
    if (isPointerInsideSidebarOrEdge()) return;
    scheduleSidebarClose();
  });

  sidebar.addEventListener('pointerenter', (e) => {
    updatePointerPos(e);
    clearCloseTimer();
  });

  sidebar.addEventListener('pointerleave', (e) => {
    updatePointerPos(e);
    scheduleSidebarClose();
  });

  // Prevent auto-hide while interacting with slider/buttons or keyboard focus
  sidebar.addEventListener('pointerdown', (e) => {
    updatePointerPos(e);
    lastInputWasPointer = true;
    sidebarInteracting = true;
    sidebarKeyboardFocus = false;
    clearCloseTimer();
  });

  function handlePointerEnd(e) {
    updatePointerPos(e);
    const wasInteracting = sidebarInteracting;
    sidebarInteracting = false;
    setTimeout(() => {
      lastInputWasPointer = false;
    }, 0);
    if (!wasInteracting) return;
    if (sidebarPinned || sidebarKeyboardFocus || isTouchOrCompact()) return;
    if (!isPointerInsideSidebarOrEdge()) {
      scheduleSidebarClose();
    }
  }

  window.addEventListener('pointerup', handlePointerEnd);
  window.addEventListener('pointercancel', handlePointerEnd);

  sidebar.addEventListener('focusin', () => {
    clearCloseTimer();
    if (!lastInputWasPointer) {
      sidebarKeyboardFocus = true;
    }
    if (!sidebarOpen) setSidebarOpen(true);
  });

  sidebar.addEventListener('keydown', () => {
    sidebarKeyboardFocus = true;
    clearCloseTimer();
  });

  sidebar.addEventListener('focusout', (e) => {
    if (!sidebar.contains(e.relatedTarget)) {
      sidebarKeyboardFocus = false;
      if (sidebarOpen && !sidebarPinned && !sidebarInteracting && !isPointerInsideSidebarOrEdge()) {
        scheduleSidebarClose();
      }
    }
  });

  sidebarToggleBtn.addEventListener('click', () => {
    hideTooltip();
    if (sidebarPinned) {
      setSidebarOpen(true);
      return;
    }
    setSidebarOpen(!sidebarOpen);
  });

  sidebarPinBtn.addEventListener('click', () => {
    hideTooltip();
    setSidebarPinned(!sidebarPinned);
  });

  sidebarCloseBtn.addEventListener('click', (e) => {
    hideTooltip();
    if (sidebarPinned) setSidebarPinned(false);
    setSidebarOpen(false, { restoreFocus: e.detail === 0 });
  });

  // Performance HUD Hide / Show (hidden by default; keeps measuring regardless)
  function togglePerfHud() {
    hideTooltip();
    const isHidden = statsBar.classList.toggle('hidden');
    const visible = !isHidden;
    perfHudBtn.setAttribute('aria-expanded', String(visible));
    perfHudBtn.classList.toggle('active', visible);
    perfHudBtn.textContent = visible ? 'Ẩn thông số' : 'Hiện thông số';
  }

  perfHudBtn.addEventListener('click', togglePerfHud);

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

  function renderSelectionPill(comp) {
    if (!comp) {
      selectionPill.classList.add('hidden');
      return;
    }
    inspLayer.textContent = comp.layerLabel;
    inspTitle.textContent = comp.name;
    inspRole.textContent = comp.roleSummary;
    inspGuideLink.href = `./architecture-guide.html#${comp.id}`;
    selectionPill.classList.remove('hidden');
  }

  function selectComponent(id, focusCamera = false) {
    selectedId = id;
    for (const [btnId, btn] of listButtons.entries()) {
      btn.classList.toggle('active', btnId === id);
    }
    const comp = id ? defById.get(id) : null;
    renderSelectionPill(comp);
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
    if (Math.hypot(dx, dy) > 5 || e.button !== 0) return;
    const hitId = pickAtClientPos(e.clientX, e.clientY);
    selectComponent(hitId, Boolean(hitId));
  });

  document.getElementById('clear-selection').addEventListener('click', () => {
    hideTooltip();
    selectComponent(null, false);
  });

  pillCloseBtn.addEventListener('click', () => {
    hideTooltip();
    selectComponent(null, false);
  });

  pillOverviewBtn.addEventListener('click', () => {
    hideTooltip();
    selectComponent(null, false);
    onResetOverview?.();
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

  renderSelectionPill(null);

  return {
    selectComponent,
    hideTooltip,
    togglePerfHud,
    isSidebarOpen: () => sidebarOpen,
    isSidebarPinned: () => sidebarPinned,
    setSidebarOpen,
    setSidebarPinned,
    setPresetActive(key) {
      presetButtons.forEach((b) => b.classList.toggle('active', b.dataset.preset === key));
    }
  };
}
