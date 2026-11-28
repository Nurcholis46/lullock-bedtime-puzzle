// The gradual dim and quiet of the session: as the bead settles, the scene
// darkens smoothly and the soft tones grow quieter, with no sudden jump in
// light or volume at any point. Both follow the same smoothed progress.

import {
  DIM_AT_END,
  DIM_AT_OPENING,
  TONE_GAIN_AT_END,
  TONE_GAIN_AT_OPENING,
} from './config.js';

/** Blend two numbers by a 0..1 amount. */
export function blendNumbers(from, to, amount) {
  return from + (to - from) * amount;
}

/** The dim overlay strength for a session progress, bright opening to dim end. */
export function dimSceneForProgress(progress) {
  return blendNumbers(DIM_AT_OPENING, DIM_AT_END, progress);
}

/** The soft tone volume for a session progress, fuller opening to near silence. */
export function quietTonesForProgress(progress) {
  return blendNumbers(TONE_GAIN_AT_OPENING, TONE_GAIN_AT_END, progress);
}

/** Ease a 0..1 amount so motion starts and ends softly, for the breathing circle and glows. */
export function easeSoftly(amount) {
  const clamped = Math.max(0, Math.min(1, amount));
  return clamped * clamped * (3 - 2 * clamped);
}

/**
 * A smoothed follower for progress: the displayed dim and quiet drift toward
 * the session's progress a little each frame, so changes are always gradual.
 */
export function createDimAndQuiet() {
  return { shownProgress: 0 };
}

/** Drift the shown progress toward the session progress; returns the shown value. */
export function followProgressSmoothly(dimAndQuiet, sessionProgressValue, stepSeconds) {
  const drift = Math.min(1, stepSeconds * 0.8);
  dimAndQuiet.shownProgress += (sessionProgressValue - dimAndQuiet.shownProgress) * drift;
  return dimAndQuiet.shownProgress;
}

/**
 * The quiet sound of Lullock: two soft sine tones under one gain, started on
 * the first touch (browsers ask for a gesture first) and eased down as the
 * session dims. A settle adds one faint, slow chime, never a startle.
 */
export function createSoftTones() {
  const tones = {
    context: null,
    masterGain: null,
    started: false,
  };

  function startTonesOnce() {
    if (tones.started) return;
    tones.started = true;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    tones.context = new AudioCtor();
    tones.masterGain = tones.context.createGain();
    tones.masterGain.gain.value = TONE_GAIN_AT_OPENING;
    tones.masterGain.connect(tones.context.destination);
    for (const frequency of [196, 294]) {
      const oscillator = tones.context.createOscillator();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      const voiceGain = tones.context.createGain();
      voiceGain.gain.value = 0.5;
      oscillator.connect(voiceGain);
      voiceGain.connect(tones.masterGain);
      oscillator.start();
    }
  }

  function quietTonesTo(progress) {
    if (!tones.context || !tones.masterGain) return;
    const target = quietTonesForProgress(progress);
    tones.masterGain.gain.setTargetAtTime(target, tones.context.currentTime, 1.2);
  }

  function chimeSoftlyForSettle() {
    if (!tones.context || !tones.masterGain) return;
    const now = tones.context.currentTime;
    const oscillator = tones.context.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.value = 523.25;
    const chimeGain = tones.context.createGain();
    chimeGain.gain.setValueAtTime(0, now);
    chimeGain.gain.linearRampToValueAtTime(0.35, now + 0.4);
    chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 2.4);
    oscillator.connect(chimeGain);
    chimeGain.connect(tones.masterGain);
    oscillator.start(now);
    oscillator.stop(now + 2.5);
  }

  return { startTonesOnce, quietTonesTo, chimeSoftlyForSettle };
}
