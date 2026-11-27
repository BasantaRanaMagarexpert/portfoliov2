import gsap from 'gsap';
import { getState, setState } from './labStore.js';
import { fx, resetFx } from './fx.js';
import { DEVICES, HUB } from '../data/lab.js';
import { SECTION_BY_ID, defaultSectionFor } from '../data/sections.js';
import { focusViewFor, introFor, overviewFor, transferViewFor } from '../three/views.js';
import { getCable } from '../three/cablePaths.js';
import { T, randInt } from '../utils/helpers.js';

/**
 * Everything that happens when the visitor opens, closes or switches devices.
 * These functions drive the camera and the data-transfer animation with GSAP and keep the
 * store in sync, so the 3D scene and the interface always show the same state.
 */

let active = null; // the GSAP timeline or tween that currently owns the camera

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const assignCam = (view) => Object.assign(fx.cam, view);

function killActive() {
  if (active) active.kill();
  active = null;
  gsap.killTweensOf(fx.cam);
  gsap.killTweensOf(fx.leg);
  gsap.killTweensOf(fx.flash);
  gsap.killTweensOf(fx);
}

/* ------------------------------------------------------------------ screens */

const sameScreen = (a, b) =>
  a &&
  b &&
  a.mode === b.mode &&
  a.title === b.title &&
  a.progress === b.progress &&
  a.sent === b.sent &&
  a.total === b.total;

/** Set what one device screen shows. Only changes the store when something actually changed. */
export function setScreen(id, next) {
  if (sameScreen(getState().screens[id], next)) return;
  setState((s) => ({ screens: { ...s.screens, [id]: next } }));
}

const activeScreen = (sectionId) => ({
  mode: 'active',
  title: SECTION_BY_ID[sectionId].label,
  progress: 0,
  sent: 0,
  total: 0,
});

function standbyAll(except) {
  Object.keys(DEVICES).forEach((id) => {
    if (id !== except) setScreen(id, { mode: 'standby', title: '', progress: 0, sent: 0, total: 0 });
  });
}

/* ------------------------------------------------------------------ set-up */

/** Called once the viewport is known: saves the overview and puts the camera at the opening shot. */
export function initCamera() {
  const vp = getState().viewport;
  Object.assign(fx.overview, overviewFor(vp));
  assignCam(introFor(vp));
  standbyAll();
}

/** The opening glide from the first shot to the saved overview. */
export function startIntro() {
  killActive();
  setState({ phase: 'intro' });
  const tween = gsap.to(fx.cam, {
    ...fx.overview,
    duration: T(3.4),
    ease: 'power3.inOut',
    onComplete: () => {
      active = null;
      setState({ phase: 'overview' });
    },
  });
  active = tween;
}

/** The window was resized: refresh the saved overview and re-frame the current view. */
export function onViewportChange(viewport) {
  setState({ viewport });
  Object.assign(fx.overview, overviewFor(viewport));
  const { phase, selectedDevice } = getState();
  if (phase === 'intro' || phase === 'returning') {
    if (active) active.kill();
    active = gsap.to(fx.cam, {
      ...fx.overview,
      duration: 1,
      ease: 'power2.out',
      overwrite: true,
      onComplete: () => {
        active = null;
        setState({ phase: 'overview' });
      },
    });
  } else if (phase === 'overview') {
    gsap.to(fx.cam, { ...fx.overview, duration: 0.5, ease: 'power2.out', overwrite: true });
  } else if (phase === 'viewing' && selectedDevice) {
    gsap.to(fx.cam, {
      ...focusViewFor(selectedDevice, viewport),
      duration: 0.5,
      ease: 'power2.out',
      overwrite: true,
    });
  }
}

/* ------------------------------------------------------------------ hover */

export function setHover(id) {
  if (getState().hoveredDevice !== id) setState({ hoveredDevice: id });
}

/* ------------------------------------------------------------------ open / close */

/** Fly from the overview to a device and show its interface. */
function openDevice(deviceId, sectionId) {
  killActive();
  const view = focusViewFor(deviceId, getState().viewport);
  setState({
    phase: 'focusing',
    selectedDevice: deviceId,
    section: sectionId,
    hoveredDevice: null,
  });
  setScreen(deviceId, { mode: 'boot', title: SECTION_BY_ID[sectionId].label, progress: 0, sent: 0, total: 0 });

  const tl = gsap.timeline({
    onComplete: () => {
      active = null;
      setState({ phase: 'viewing' });
    },
  });
  tl.to(fx.cam, { ...view, duration: T(1.7), ease: 'power3.inOut' }, 0);
  tl.call(() => setScreen(deviceId, activeScreen(sectionId)), null, T(1.0));
  tl.call(() => setState({ panelVisible: true }), null, T(1.3));
  active = tl;
}

/**
 * Close the open device: hide its interface, clear the selection and glide the camera back to
 * exactly the saved overview. Selection stays locked until the camera has arrived.
 */
export function closeDevice() {
  const { phase } = getState();
  if (phase !== 'focusing' && phase !== 'viewing' && phase !== 'transferring') return;
  killActive();
  resetFx();
  setState({
    phase: 'returning',
    selectedDevice: null,
    section: null,
    panelVisible: false,
    hoveredDevice: null,
    transfer: null,
  });
  standbyAll();
  active = gsap.to(fx.cam, {
    ...fx.overview,
    duration: T(1.7),
    ease: 'power3.inOut',
    overwrite: true,
    onComplete: () => {
      active = null;
      assignCam(fx.overview); // land on the saved view exactly
      setState({ phase: 'overview' });
    },
  });
}

/* ------------------------------------------------------------------ navigation */

/**
 * Go to a portfolio section. From the overview this flies to its device. Inside a device it
 * either switches tabs on the same device or plays the full data-transfer animation.
 */
export function navigateToSection(sectionId) {
  const section = SECTION_BY_ID[sectionId];
  const s = getState();
  if (!section) return;

  if (s.phase === 'overview') {
    openDevice(section.device, sectionId);
    return;
  }
  if (s.phase !== 'viewing') return;

  if (s.selectedDevice === section.device) {
    if (s.section !== sectionId) {
      setState({ section: sectionId });
      setScreen(section.device, activeScreen(sectionId));
    }
    return;
  }
  startTransfer(s.selectedDevice, section.device, sectionId);
}

/** A click on a device in the 3D scene. */
export function selectDevice(deviceId) {
  const s = getState();
  const device = DEVICES[deviceId];
  if (!device || device.decorative) return;
  if (s.phase !== 'overview' && s.phase !== 'viewing') return;
  if (s.selectedDevice === deviceId) return;
  navigateToSection(defaultSectionFor(deviceId));
}

/* ------------------------------------------------------------------ data transfer */

const STAGES = {
  preparing: 'Preparing data...',
  sending: 'Sending packets...',
  forwarding: 'Switch forwarding packets...',
  receiving: 'Receiving packets...',
  success: 'Data transfer successful',
};

function setStage(stage, extra = {}) {
  setState((s) => (s.transfer ? { transfer: { ...s.transfer, stage, ...extra } } : {}));
}

/**
 * The full journey: the source screen says "Preparing data...", a glowing packet leaves the
 * device, runs along its Ethernet cable, passes through the switch, runs along the next cable
 * and reaches the destination, whose screen wakes up. Then the camera flies in.
 */
function startTransfer(from, to, sectionId) {
  killActive();
  resetFx();
  const vp = getState().viewport;

  const legs = [];
  if (from !== HUB) legs.push({ cable: from, dir: 1 }); // device -> switch
  if (to !== HUB) legs.push({ cable: to, dir: -1 }); // switch -> device
  const total = randInt(96, 240);
  const route = [from, HUB, to].filter((id, i, all) => all.indexOf(id) === i);

  fx.active = true;
  setState({
    phase: 'transferring',
    panelVisible: false,
    hoveredDevice: null,
    transfer: { from, to, route, stage: 'preparing', progress: 0, sent: 0, total },
  });
  setScreen(from, { mode: 'preparing', title: '', progress: 0, sent: 0, total });

  const overviewLike = transferViewFor(route, vp);
  const destView = focusViewFor(to, vp);
  const tl = gsap.timeline();

  // 1. camera pulls back so the whole route is visible
  tl.to(fx.cam, { ...overviewLike, duration: T(1.4), ease: 'power2.inOut' }, 0);

  let t = T(1.15);
  let lastPct = -1;
  const lastIndex = legs.length - 1;

  const stageFor = (index) =>
    index === lastIndex && (legs.length > 1 || fx.leg.p > 0.5) ? 'receiving' : 'sending';

  const progressUpdate = (index) => {
    const overall = (index + fx.leg.p) / legs.length;
    const pct = Math.round(overall * 100);
    if (pct === lastPct) return;
    lastPct = pct;
    const sent = Math.round(total * overall);
    setStage(stageFor(index), { progress: pct, sent });
    if (index === 0) setScreen(from, { mode: 'sending', title: '', progress: pct, sent, total });
    if (index === lastIndex) setScreen(to, { mode: 'receiving', title: '', progress: pct, sent, total });
  };

  legs.forEach((leg, index) => {
    const duration = T(clamp(getCable(leg.cable).length / 6.5, 1.2, 2.4));
    const isLast = index === lastIndex;

    // 2-4. packet leaves, travels along the cable, the cable lights up behind it
    tl.call(
      () => {
        fx.leg.cable = leg.cable;
        fx.leg.dir = leg.dir;
        fx.leg.p = 0;
        setStage(index === lastIndex && legs.length > 1 ? 'receiving' : 'sending');
        if (index === 0) setScreen(from, { mode: 'sending', title: '', progress: 0, sent: 0, total });
        if (isLast && legs.length > 1) {
          setScreen(to, { mode: 'receiving', title: '', progress: lastPct < 0 ? 0 : lastPct, sent: 0, total });
        }
      },
      null,
      t,
    );
    tl.fromTo(
      fx.leg,
      { p: 0 },
      { p: 1, duration, ease: 'power1.inOut', immediateRender: false, onUpdate: () => progressUpdate(index) },
      t,
    );
    t += duration;
    tl.call(
      () => {
        fx.lit[leg.cable] = 1;
      },
      null,
      t,
    );

    // 5-6. the switch lights up and forwards the packet
    if (!isLast) {
      tl.call(() => setStage('forwarding'), null, t);
      tl.call(() => setScreen(HUB, { mode: 'forwarding', title: '', progress: 0, sent: 0, total }), null, t);
      tl.to(fx.flash, { [HUB]: 1, duration: 0.2, ease: 'power2.out' }, t);
      tl.to(fx.flash, { [HUB]: 0.3, duration: 0.5, ease: 'power2.inOut' }, t + 0.2);
      t += T(0.7);
    }
  });

  // 8-10. destination screen confirms the transfer
  tl.call(
    () => {
      setStage('success', { progress: 100, sent: total });
      setScreen(to, { mode: 'success', title: '', progress: 100, sent: total, total });
      setScreen(from, { mode: 'standby', title: '', progress: 0, sent: 0, total: 0 });
      if (to !== HUB && from !== HUB) {
        setScreen(HUB, { mode: 'standby', title: '', progress: 0, sent: 0, total: 0 });
      }
    },
    null,
    t,
  );
  tl.to(fx.flash, { [to]: 1, duration: 0.25, ease: 'power2.out' }, t);
  tl.to(fx.flash, { [to]: 0.35, duration: 0.8, ease: 'power2.inOut' }, t + 0.25);
  t += T(1.1);

  // 11. camera flies to the destination while the cables fade out
  tl.to(fx, { fade: 0, duration: T(1.0), ease: 'power1.in' }, t);
  tl.to(fx.cam, { ...destView, duration: T(1.6), ease: 'power3.inOut' }, t);
  tl.call(
    () => {
      // 12. show the destination interface
      setScreen(to, activeScreen(sectionId));
      setState({ selectedDevice: to, section: sectionId, panelVisible: true });
    },
    null,
    t + T(1.2),
  );
  tl.call(
    () => {
      active = null;
      resetFx();
      setState({ phase: 'viewing', transfer: null });
    },
    null,
    t + T(1.7),
  );

  active = tl;
}

export const STAGE_TEXT = STAGES;
