// The short breathing cue that closes the session: a calm circle that grows
// on a slow breath in and shrinks on a slower breath out, a few breaths in
// all, then the quiet good-night rest. No score is shown, ever.

import { BREATHE_IN_SECONDS, BREATHE_OUT_SECONDS, BREATHS_IN_CUE } from './config.js';
import { easeSoftly } from './dimAndQuiet.js';

/** One full breath: in, then out. */
export const ONE_BREATH_SECONDS = BREATHE_IN_SECONDS + BREATHE_OUT_SECONDS;

/** The whole cue, from the first breath in to the last breath out. */
export const BREATHING_CUE_SECONDS = ONE_BREATH_SECONDS * BREATHS_IN_CUE;

/**
 * Where the breathing cue is at a given elapsed time: whether the breath is
 * coming in or going out, how full the circle is (0..1, eased), and the
 * words to show. After the last breath the cue is done.
 */
export function breatheInAndOut(elapsedSeconds) {
  if (elapsedSeconds >= BREATHING_CUE_SECONDS) {
    return { done: true, breathingIn: false, fullness: 0, words: '' };
  }
  const withinBreath = elapsedSeconds % ONE_BREATH_SECONDS;
  if (withinBreath < BREATHE_IN_SECONDS) {
    return {
      done: false,
      breathingIn: true,
      fullness: easeSoftly(withinBreath / BREATHE_IN_SECONDS),
      words: 'breathe in',
    };
  }
  const outAmount = (withinBreath - BREATHE_IN_SECONDS) / BREATHE_OUT_SECONDS;
  return {
    done: false,
    breathingIn: false,
    fullness: 1 - easeSoftly(outAmount),
    words: 'breathe out',
  };
}

/** The circle's radius for a breath fullness, small and resting to wide and full. */
export function breathingCircleRadius(fullness) {
  return 46 + fullness * 92;
}

/** Advance the breathing cue by one step; returns true when it has finished. */
export function advanceBreathingCue(session, stepSeconds) {
  session.breathingSeconds += stepSeconds;
  return breatheInAndOut(session.breathingSeconds).done;
}
