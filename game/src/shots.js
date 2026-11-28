// The screenshot scenes behind ?shot=start|dimmed|breathing. Each one sets
// the real session to a true moment of play — the bright opening turn, the
// dimmed middle, the closing breathing cue — so a screenshot shows the
// session as it really goes, the same every time.

import { NOTCH_ANGLE_DEGREES, SETTLES_IN_SESSION } from './config.js';
import { PHASE_BREATHING, PHASE_TURNING, sessionProgress } from './sessionState.js';
import { ONE_BREATH_SECONDS } from './breathingCue.js';

/**
 * Set `session` to the named scene (start, dimmed or breathing; any other
 * name is the start) and return the shown progress to draw it at.
 */
export function stageShot(name, session) {
  if (name === 'breathing') {
    session.phase = PHASE_BREATHING;
    session.settlesDone = SETTLES_IN_SESSION;
    session.ringAngleDegrees = NOTCH_ANGLE_DEGREES;
    // Just past the first full breath, mid breath-in, so the circle reads wide and calm.
    session.breathingSeconds = ONE_BREATH_SECONDS + 2.6;
    return 1;
  }
  if (name === 'dimmed') {
    session.phase = PHASE_TURNING;
    session.settlesDone = 3;
    session.ringAngleDegrees = NOTCH_ANGLE_DEGREES - 50;
    return sessionProgress(session);
  }
  session.phase = PHASE_TURNING;
  session.settlesDone = 0;
  session.ringAngleDegrees = NOTCH_ANGLE_DEGREES + 55;
  return 0;
}
