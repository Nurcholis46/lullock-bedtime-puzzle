// Boot and the one slow loop: the ring turns gently toward the player's
// hand, the bead settles into the notch, the scene dims and the tones quiet
// a little with each settle, and the session ends on the breathing cue and
// a quiet good night. Nothing here is timed, scored or failed.
//
// ?shot=start|dimmed|breathing stages that scene instead of running the
// loop, paints it twice and sets window.__shotReady for a screenshot.

import {
  PHASE_BREATHING,
  PHASE_GOOD_NIGHT,
  PHASE_RESTING,
  PHASE_TURNING,
  advanceRestingPause,
  createSessionState,
  sessionProgress,
  settleBeadInNotch,
} from './sessionState.js';
import { alignAskedAngleWithRing, createTurnInput, playerHasTouchedRing, turnRingGently } from './turnInput.js';
import { createDimAndQuiet, createSoftTones, followProgressSmoothly } from './dimAndQuiet.js';
import { advanceBreathingCue } from './breathingCue.js';
import { createRenderer } from './renderScene.js';
import { stageShot } from './shots.js';

/** The session advances in small fixed steps, so the pace is the same on every screen. */
const STEP_SECONDS = 1 / 60;
/** The longest frame the loop catches up on; a longer stall is dropped, not replayed. */
const MAX_FRAME_SECONDS = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const session = createSessionState();
const renderer = createRenderer(canvas);

function runShot(name) {
  const shownProgress = stageShot(name, session);
  let painted = 0;
  function paint() {
    renderer.draw(session, shownProgress, name !== 'start');
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runSession() {
  const input = createTurnInput(canvas);
  const dimAndQuiet = createDimAndQuiet();
  const tones = createSoftTones();
  alignAskedAngleWithRing(input, session.ringAngleDegrees);
  let accumulator = 0;
  let last = performance.now();
  let announcedPhase = '';

  function announce(message) {
    status.textContent = message;
  }

  function announcePhaseOnce() {
    if (session.phase === announcedPhase) return;
    announcedPhase = session.phase;
    if (session.phase === PHASE_TURNING) announce('Turn the ring slowly. Settle the amber bead into the notch.');
    if (session.phase === PHASE_BREATHING) announce('Breathe in slowly. Breathe out slowly.');
    if (session.phase === PHASE_GOOD_NIGHT) announce('Good night. Rest now.');
  }

  function step() {
    if (session.phase === PHASE_TURNING) {
      turnRingGently(session, input, STEP_SECONDS);
      if (settleBeadInNotch(session)) {
        tones.chimeSoftlyForSettle();
        tones.quietTonesTo(sessionProgress(session));
      }
    } else if (session.phase === PHASE_RESTING) {
      advanceRestingPause(session, STEP_SECONDS);
      if (session.phase === PHASE_TURNING) alignAskedAngleWithRing(input, session.ringAngleDegrees);
    } else if (session.phase === PHASE_BREATHING) {
      if (advanceBreathingCue(session, STEP_SECONDS)) session.phase = PHASE_GOOD_NIGHT;
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME_SECONDS);
    last = now;
    if (playerHasTouchedRing(input)) tones.startTonesOnce();
    while (accumulator >= STEP_SECONDS) {
      step();
      accumulator -= STEP_SECONDS;
    }
    const shownProgress = followProgressSmoothly(dimAndQuiet, sessionProgress(session), STEP_SECONDS);
    announcePhaseOnce();
    renderer.draw(session, shownProgress, playerHasTouchedRing(input));
  }

  // Leaving the tab simply waits: a bedtime session never punishes a pause.
  document.addEventListener('visibilitychange', () => {
    last = performance.now();
    accumulator = 0;
  });

  announce('Lullock. Turn the ring slowly.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runSession();
