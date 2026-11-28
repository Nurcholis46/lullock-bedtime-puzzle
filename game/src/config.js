// Lullock session constants: one slow moon-ring puzzle that dims and quiets
// toward sleep. No score, no timer, no fail state — only gentle turning,
// settling, dimming, and a short breathing cue at the end.

/** How many times the bead settles into the notch before breathing begins. */
export const SETTLES_IN_SESSION = 6;

/** The ring never turns faster than this, in degrees per second. */
export const GENTLE_TURN_DEGREES_PER_SECOND = 12;

/** How close the bead must drift to the notch to count as settled, in degrees. */
export const SETTLE_TOLERANCE_DEGREES = 4;

/** The notch sits at the top of the ring; angles are measured from there. */
export const NOTCH_ANGLE_DEGREES = -90;

/** Where the bead starts each turn, offset from the notch so there is a short calm turn to make. */
export const BEAD_START_OFFSETS_DEGREES = [55, -70, 80, -50, 65, -85];

/** Dim overlay strength at the bright opening and at the dim end of the session. */
export const DIM_AT_OPENING = 0;
export const DIM_AT_END = 0.62;

/** Soft tone volume at the opening and at the quiet end of the session. */
export const TONE_GAIN_AT_OPENING = 0.16;
export const TONE_GAIN_AT_END = 0.02;

/** Breathing cue pace: a slow breath in, a slower breath out, a few breaths in all. */
export const BREATHE_IN_SECONDS = 4;
export const BREATHE_OUT_SECONDS = 6;
export const BREATHS_IN_CUE = 3;

/** Canvas drawing size the scene is composed for; the canvas scales to the window. */
export const SCENE_WIDTH = 960;
export const SCENE_HEIGHT = 600;

/** How long the bead rests in the notch, glowing softly, before the next turn begins. */
export const SETTLE_REST_SECONDS = 1.6;

/** The dusk palette: deep indigo darkening toward near-black, warm amber, pale moonlight. */
export const PALETTE = {
  skyBright: '#23264d',
  skyDim: '#05060f',
  ring: '#c9c4e8',
  ringSoft: '#8f8bb8',
  bead: '#ffb65c',
  beadGlow: '#ffd9a0',
  moon: '#ece7d7',
  star: '#d9d7f2',
  text: '#e6e2f2',
  textSoft: '#a9a4c9',
};
