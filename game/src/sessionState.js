// The state of one Lullock session: where the ring is turned to, how many
// times the bead has settled, and which quiet phase the session is in.
// There is deliberately no score, no countdown and no way to fail here.

import {
  BEAD_START_OFFSETS_DEGREES,
  NOTCH_ANGLE_DEGREES,
  SETTLE_REST_SECONDS,
  SETTLE_TOLERANCE_DEGREES,
  SETTLES_IN_SESSION,
} from './config.js';

/** The phases a session moves through, in order. */
export const PHASE_TURNING = 'turning';
export const PHASE_RESTING = 'resting';
export const PHASE_BREATHING = 'breathing';
export const PHASE_GOOD_NIGHT = 'good-night';

/** Wrap an angle into the range -180..180 so distances stay short and calm. */
export function wrapAngleDegrees(angle) {
  let wrapped = angle % 360;
  if (wrapped > 180) wrapped -= 360;
  if (wrapped < -180) wrapped += 360;
  return wrapped;
}

/** The shortest signed distance from the bead to the notch, in degrees. */
export function beadDistanceToNotchDegrees(session) {
  return wrapAngleDegrees(session.ringAngleDegrees - NOTCH_ANGLE_DEGREES);
}

/** Create a fresh session with the bead offset from the notch, ready for the first slow turn. */
export function createSessionState() {
  return {
    phase: PHASE_TURNING,
    settlesDone: 0,
    ringAngleDegrees: NOTCH_ANGLE_DEGREES + BEAD_START_OFFSETS_DEGREES[0],
    restSecondsLeft: 0,
    breathingSeconds: 0,
  };
}

/** Session progress from 0 at the bright opening to 1 at the dim, quiet end. */
export function sessionProgress(session) {
  return Math.min(1, session.settlesDone / SETTLES_IN_SESSION);
}

/**
 * Settle the bead into the notch when it has drifted close enough: the ring
 * eases the last few degrees into place and rests there a moment. Returns
 * true on the frame the bead settles, so the caller can soften the tones.
 */
export function settleBeadInNotch(session) {
  if (session.phase !== PHASE_TURNING) return false;
  const distance = beadDistanceToNotchDegrees(session);
  if (Math.abs(distance) > SETTLE_TOLERANCE_DEGREES) return false;
  session.ringAngleDegrees = NOTCH_ANGLE_DEGREES;
  session.settlesDone += 1;
  session.phase = PHASE_RESTING;
  session.restSecondsLeft = SETTLE_REST_SECONDS;
  return true;
}

/** Whether the bead is resting in the notch right now, glowing softly. */
export function beadIsResting(session) {
  return session.phase === PHASE_RESTING;
}

/** Advance the resting pause; after the last settle the session moves to the breathing cue. */
export function advanceRestingPause(session, stepSeconds) {
  if (session.phase !== PHASE_RESTING) return;
  session.restSecondsLeft -= stepSeconds;
  if (session.restSecondsLeft > 0) return;
  if (session.settlesDone >= SETTLES_IN_SESSION) {
    session.phase = PHASE_BREATHING;
    session.breathingSeconds = 0;
    return;
  }
  session.ringAngleDegrees = NOTCH_ANGLE_DEGREES + BEAD_START_OFFSETS_DEGREES[session.settlesDone];
  session.phase = PHASE_TURNING;
}
