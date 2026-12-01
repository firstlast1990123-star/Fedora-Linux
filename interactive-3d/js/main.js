import * as THREE from 'three';
import { CAMERA_PRESETS } from './data/components.js';
import { createSceneContext, QUALITY_PROFILES } from './scene.js';
import { buildFedoraArchitectureModel } from './fedoraModel.js';
import { createInspectorController } from './inspector.js';

const canvas = document.getElementById('scene-canvas');
const sceneCtx = createSceneContext(canvas);
const model = buildFedoraArchitectureModel(sceneCtx.scene);
// Precompile WebGL shaders before user interaction begins
sceneCtx.precompileShaders();

const statFps = document.getElementById('stat-fps');
const statMinFps = document.getElementById('stat-min-fps');
const statFrame = document.getElementById('stat-frame');
const statCalls = document.getElementById('stat-calls');
const statTris = document.getElementById('stat-tris');
const statWebgl = document.getElementById('stat-webgl');

statWebgl.textContent = sceneCtx.isWebGL2 ? 'WebGL 2' : 'WebGL 1';

let currentProfile = QUALITY_PROFILES.standard;
let currentExplode = 0;
let targetExplode = 0;
let flowEnabled = true;

// Smooth camera transition state (immediately cancelled if user interacts with OrbitControls)
let camTransition = null;
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();

function startCameraTransition(positionArr, targetArr) {
  _camGoalPos.set(positionArr[0], positionArr[1], positionArr[2]);
  _camGoalTarget.set(targetArr[0], targetArr[1], targetArr[2]);
  camTransition = { active: true };
}

function moveCameraToPreset(key) {
  const preset = CAMERA_PRESETS[key];
  if (!preset) return;
  const e = targetExplode;
  const pos = [...preset.position];
  const tgt = [...preset.target];
  if (e > 0) {
    if (key === 'overview') {
      tgt[1] += 1.05 * e;
      pos[0] += 4.6 * e;
      pos[1] += 2.8 * e;
      pos[2] += 5.2 * e;
    } else if (key === 'kernel') {
      pos[1] -= 0.55 * e;
      pos[2] -= 1.0 * e;
      tgt[1] -= 0.55 * e;
    } else if (key === 'deploy') {
      pos[1] += 0.9 * e;
      pos[2] += 4.6 * e;
      tgt[1] += 0.8 * e;
      tgt[2] += 0.3 * e;
    } else if (key === 'desktop') {
      pos[0] -= 0.65 * e;
      pos[1] += 2.3 * e;
      pos[2] += 1.8 * e;
      tgt[0] -= 0.65 * e;
      tgt[1] += 2.3 * e;
      tgt[2] += 0.15 * e;
    } else if (key === 'containers') {
      pos[0] += 1.35 * e;
      pos[1] += 2.8 * e;
      pos[2] += 2.0 * e;
      tgt[0] += 1.35 * e;
      tgt[1] += 2.8 * e;
      tgt[2] += 0.95 * e;
    } else if (key === 'side') {
      pos[0] += 3.2 * e;
      pos[1] += 0.9 * e;
      tgt[1] += 0.9 * e;
    }
  }
  startCameraTransition(pos, tgt);
}

sceneCtx.controls.addEventListener('start', () => {
  camTransition = null;
  inspector.hideTooltip(true);
});

const inspector = createInspectorController({
  canvas,
  camera: sceneCtx.camera,
  model,
  onSelectComponent(comp, focusCamera) {
    if (comp && focusCamera && comp.cameraFocus) {
      const offsetVec = new THREE.Vector3(...comp.explodeOffset).multiplyScalar(targetExplode);
      const t = comp.cameraFocus.target;
      const p = comp.cameraFocus.position;
      startCameraTransition(
        [p[0] + offsetVec.x, p[1] + offsetVec.y, p[2] + offsetVec.z],
        [t[0] + offsetVec.x, t[1] + offsetVec.y, t[2] + offsetVec.z]
      );
      inspector.setPresetActive('');
    }
  },
  onQualityChange(profileId) {
    currentProfile = sceneCtx.applyQualityProfile(profileId, model.secondaryDetailObjects);
    minFpsWindow = Infinity;
    return currentProfile;
  },
  onExplodeTargetChange(val) {
    targetExplode = val;
  },
  onPresetSelect(key) {
    moveCameraToPreset(key);
  },
  onToggleFlow(enabled) {
    flowEnabled = enabled;
  },
  onToggleLinks(enabled) {
    model.setLinksVisible(enabled);
  },
  onResetOverview() {
    moveCameraToPreset('overview');
    inspector.setPresetActive('overview');
  }
});

window.addEventListener('resize', () => sceneCtx.handleResize());

// Non-conflicting keyboard shortcuts:
// Esc: close unpinned sidebar or clear selection
// R: reset to Overview camera
// P: toggle Performance HUD
// M: toggle Left Sidebar
window.addEventListener('keydown', (e) => {
  const isTextControl =
    e.target &&
    (e.target.tagName === 'TEXTAREA' ||
      e.target.tagName === 'SELECT' ||
      (e.target.tagName === 'INPUT' && !['range', 'checkbox'].includes(e.target.type)));
  if (isTextControl) return;
  if (e.key === 'Escape') {
    inspector.hideTooltip();
    if (inspector.isSidebarOpen() && !inspector.isSidebarPinned()) {
      inspector.setSidebarOpen(false, { restoreFocus: true });
    } else {
      inspector.selectComponent(null, false);
    }
  } else if (e.key === 'r' || e.key === 'R') {
    inspector.hideTooltip();
    moveCameraToPreset('overview');
    inspector.setPresetActive('overview');
  } else if (e.key === 'p' || e.key === 'P') {
    inspector.togglePerfHud();
  } else if (e.key === 'm' || e.key === 'M') {
    inspector.hideTooltip();
    if (!inspector.isSidebarPinned()) {
      const nextOpen = !inspector.isSidebarOpen();
      inspector.setSidebarOpen(nextOpen, { restoreFocus: !nextOpen });
    } else {
      inspector.setSidebarOpen(true);
    }
  }
});

// Performance monitoring & animation loop (runs continuously even when HUD is hidden)
let lastTime = performance.now();
let accumTime = 0;
let frameCount = 0;
let minFpsWindow = Infinity;
let elapsedTotal = 0;
let isPaused = false;
let samplingActive = false;
let frameTimeSamples = [];

document.addEventListener('visibilitychange', () => {
  isPaused = document.hidden;
  if (!isPaused) {
    lastTime = performance.now();
  }
});

function animate(now) {
  requestAnimationFrame(animate);
  if (isPaused) return;

  const rawDtMs = now - lastTime;
  const dtMs = Math.min(rawDtMs, 100);
  lastTime = now;
  const dtSec = dtMs / 1000;
  elapsedTotal += dtSec;

  if (samplingActive && rawDtMs > 0) {
    frameTimeSamples.push(rawDtMs);
  }

  // Smooth Exploded View interpolation
  if (Math.abs(targetExplode - currentExplode) > 0.0005) {
    currentExplode += (targetExplode - currentExplode) * Math.min(1, dtSec * 8);
    if (Math.abs(targetExplode - currentExplode) <= 0.0005) {
      currentExplode = targetExplode;
    }
    model.updateExplodedPositions(currentExplode);
  }

  // Smooth Camera Preset interpolation
  if (camTransition?.active) {
    const lerpAlpha = Math.min(1, dtSec * 6.5);
    sceneCtx.camera.position.lerp(_camGoalPos, lerpAlpha);
    sceneCtx.controls.target.lerp(_camGoalTarget, lerpAlpha);
    if (
      sceneCtx.camera.position.distanceTo(_camGoalPos) < 0.03 &&
      sceneCtx.controls.target.distanceTo(_camGoalTarget) < 0.03
    ) {
      sceneCtx.camera.position.copy(_camGoalPos);
      sceneCtx.controls.target.copy(_camGoalTarget);
      camTransition = null;
    }
  }

  model.updateAnimations(elapsedTotal, flowEnabled, currentProfile.flowStep);
  sceneCtx.controls.update();
  sceneCtx.renderer.render(sceneCtx.scene, sceneCtx.camera);

  if (dtMs > 0) {
    const instFps = 1000 / dtMs;
    if (instFps < minFpsWindow) {
      minFpsWindow = instFps;
    }
  }

  accumTime += dtMs;
  frameCount += 1;
  if (accumTime >= 400) {
    const avgFps = (frameCount * 1000) / accumTime;
    const avgFrameMs = accumTime / frameCount;
    statFps.textContent = avgFps.toFixed(1);
    statMinFps.textContent = Number.isFinite(minFpsWindow) ? minFpsWindow.toFixed(1) : '--';
    statFrame.textContent = `${avgFrameMs.toFixed(1)} ms`;
    statCalls.textContent = String(sceneCtx.renderer.info.render.calls);
    statTris.textContent = sceneCtx.renderer.info.render.triangles.toLocaleString('en-US');
    accumTime = 0;
    frameCount = 0;
  }
}

// Expose read-only telemetry helper on window for automated Firefox verification
window.__FEDORA_3D_DEBUG__ = {
  getStats() {
    return {
      isWebGL2: sceneCtx.isWebGL2,
      profile: currentProfile.id,
      explode: Number(currentExplode.toFixed(2)),
      drawCalls: sceneCtx.renderer.info.render.calls,
      triangles: sceneCtx.renderer.info.render.triangles,
      geometries: sceneCtx.renderer.info.memory.geometries,
      textures: sceneCtx.renderer.info.memory.textures,
      programs: sceneCtx.renderer.info.programs ? sceneCtx.renderer.info.programs.length : null,
      fpsText: statFps.textContent,
      minFpsText: statMinFps.textContent,
      frameText: statFrame.textContent
    };
  },
  resetMinFps() {
    minFpsWindow = Infinity;
  },
  startSampling() {
    frameTimeSamples = [];
    samplingActive = true;
  },
  stopSampling() {
    samplingActive = false;
    const n = frameTimeSamples.length;
    if (n === 0) return { sampleCount: 0 };
    const sorted = [...frameTimeSamples].sort((a, b) => a - b);
    const sum = frameTimeSamples.reduce((acc, v) => acc + v, 0);
    const avgMs = sum / n;
    const p95Ms = sorted[Math.min(n - 1, Math.floor(n * 0.95))];
    const maxMs = sorted[n - 1];
    const p99Ms = sorted[Math.min(n - 1, Math.floor(n * 0.99))];
    return {
      sampleCount: n,
      totalDurationSec: Number((sum / 1000).toFixed(2)),
      avgFps: Number((1000 / avgMs).toFixed(2)),
      minFps: Number((1000 / maxMs).toFixed(2)),
      onePercentLowFps: Number((1000 / p99Ms).toFixed(2)),
      avgFrameMs: Number(avgMs.toFixed(2)),
      p95FrameMs: Number(p95Ms.toFixed(2)),
      maxFrameMs: Number(maxMs.toFixed(2))
    };
  }
};

requestAnimationFrame(animate);
