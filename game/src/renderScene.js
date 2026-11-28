// Drawing the Lullock scene on a canvas: a dusk sky that darkens, soft stars
// that fade, a pale moon, and the large moon ring with its amber bead and
// notch. Everything is drawn in code — no images, no fonts, no network —
// with large soft shapes and words that stay readable as the scene dims.

import { NOTCH_ANGLE_DEGREES, PALETTE, SCENE_HEIGHT, SCENE_WIDTH } from './config.js';
import { dimSceneForProgress, easeSoftly } from './dimAndQuiet.js';
import { breatheInAndOut, breathingCircleRadius } from './breathingCue.js';
import { PHASE_BREATHING, PHASE_GOOD_NIGHT, PHASE_RESTING } from './sessionState.js';

const RING_CENTER_X = SCENE_WIDTH / 2;
const RING_CENTER_Y = 318;
const RING_RADIUS = 168;
const BEAD_RADIUS = 17;
const FONT_STACK = 'system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

/** Turn a hex colour into its red, green and blue parts. */
function hexParts(hex) {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

/** Blend two hex colours by a 0..1 amount, returned as an rgb() string. */
function blendColours(fromHex, toHex, amount) {
  const from = hexParts(fromHex);
  const to = hexParts(toHex);
  const parts = from.map((value, index) => Math.round(value + (to[index] - value) * amount));
  return `rgb(${parts[0]}, ${parts[1]}, ${parts[2]})`;
}

/** A point on the ring at an angle in degrees. */
function pointOnRing(angleDegrees) {
  const radians = (angleDegrees * Math.PI) / 180;
  return {
    x: RING_CENTER_X + Math.cos(radians) * RING_RADIUS,
    y: RING_CENTER_Y + Math.sin(radians) * RING_RADIUS,
  };
}

/** Fixed, gentle star places (the same every visit, so the sky feels familiar). */
function starPlaces() {
  const places = [];
  for (let index = 0; index < 46; index += 1) {
    const x = ((index * 173) % 920) + 20;
    const y = ((index * 97) % 300) + 18;
    const size = 1.4 + ((index * 7) % 3) * 0.7;
    places.push({ x, y, size });
  }
  return places;
}

const STARS = starPlaces();

/** Draw the darkening sky, the fading stars and the pale moon. */
function drawDuskSky(ctx, shownProgress) {
  const sky = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
  sky.addColorStop(0, blendColours(PALETTE.skyBright, PALETTE.skyDim, shownProgress));
  sky.addColorStop(1, blendColours('#171a38', PALETTE.skyDim, shownProgress));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);

  const starAlpha = 0.85 * (1 - shownProgress * 0.75);
  ctx.fillStyle = PALETTE.star;
  for (const star of STARS) {
    ctx.globalAlpha = starAlpha;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const moonAlpha = 0.9 - shownProgress * 0.45;
  ctx.globalAlpha = moonAlpha;
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(828, 92, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = moonAlpha * 0.35;
  ctx.beginPath();
  ctx.arc(828, 92, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

/** Draw the notch cradle at the top of the ring, where the bead comes to rest. */
function drawNotchCradle(ctx) {
  const notch = pointOnRing(NOTCH_ANGLE_DEGREES);
  ctx.strokeStyle = PALETTE.moon;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    const tick = pointOnRing(NOTCH_ANGLE_DEGREES + side * 9);
    ctx.beginPath();
    ctx.moveTo(tick.x, tick.y - 14);
    ctx.lineTo(tick.x, tick.y + 14);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(notch.x, notch.y, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

/** A faint inner ring, so the puzzle reads as one crafted object, not a bare circle. */
function drawInnerRingDetail(ctx) {
  ctx.strokeStyle = 'rgba(201, 196, 232, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(RING_CENTER_X, RING_CENTER_Y, RING_RADIUS - 34, 0, Math.PI * 2);
  ctx.stroke();
}

/** Draw the large moon ring and the warm amber bead travelling along it. */
function drawMoonRingAndBead(ctx, session) {
  ctx.strokeStyle = PALETTE.ringSoft;
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.arc(RING_CENTER_X, RING_CENTER_Y, RING_RADIUS, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.ring;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(RING_CENTER_X, RING_CENTER_Y, RING_RADIUS, 0, Math.PI * 2);
  ctx.stroke();
  drawInnerRingDetail(ctx);

  drawNotchCradle(ctx);

  const bead = pointOnRing(session.ringAngleDegrees);
  const resting = session.phase === PHASE_RESTING;
  const glowRadius = resting ? BEAD_RADIUS * 3.1 : BEAD_RADIUS * 2.2;
  const glow = ctx.createRadialGradient(bead.x, bead.y, 2, bead.x, bead.y, glowRadius);
  glow.addColorStop(0, PALETTE.beadGlow);
  glow.addColorStop(1, 'rgba(255, 182, 92, 0)');
  ctx.globalAlpha = resting ? 0.85 : 0.55;
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(bead.x, bead.y, glowRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.bead;
  ctx.beginPath();
  ctx.arc(bead.x, bead.y, BEAD_RADIUS, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.beadGlow;
  ctx.beginPath();
  ctx.arc(bead.x - 5, bead.y - 5, 5, 0, Math.PI * 2);
  ctx.fill();
}

/** Draw soft centred words, large enough to read at a glance. */
function drawSoftWords(ctx, words, y, size, colour, alpha = 1) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = colour;
  ctx.font = `300 ${size}px ${FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(words, SCENE_WIDTH / 2, y);
  ctx.globalAlpha = 1;
}

/** The breathing circle and its slow words, closing the session. */
function drawBreathingCue(ctx, session) {
  const breath = breatheInAndOut(session.breathingSeconds);
  const radius = breathingCircleRadius(breath.fullness);
  const centreY = 292;
  const halo = ctx.createRadialGradient(SCENE_WIDTH / 2, centreY, 4, SCENE_WIDTH / 2, centreY, radius * 1.7);
  halo.addColorStop(0, 'rgba(236, 231, 215, 0.28)');
  halo.addColorStop(1, 'rgba(236, 231, 215, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(SCENE_WIDTH / 2, centreY, radius * 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.moon;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(SCENE_WIDTH / 2, centreY, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(201, 196, 232, 0.16)';
  ctx.beginPath();
  ctx.arc(SCENE_WIDTH / 2, centreY, radius, 0, Math.PI * 2);
  ctx.fill();
  drawSoftWords(ctx, breath.words, 478, 42, PALETTE.text);
}

/**
 * Create the renderer for a canvas. `draw` paints one frame of the session
 * at the shown (smoothed) progress: the puzzle while turning, the breathing
 * cue at the end, then the quiet good-night rest.
 */
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fitCanvasToWindow() {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
  }
  fitCanvasToWindow();
  window.addEventListener('resize', fitCanvasToWindow);

  function draw(session, shownProgress, playerHasTouched) {
    const scale = Math.min(canvas.width / SCENE_WIDTH, canvas.height / SCENE_HEIGHT);
    const offsetX = (canvas.width - SCENE_WIDTH * scale) / 2;
    const offsetY = (canvas.height - SCENE_HEIGHT * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);

    drawDuskSky(ctx, shownProgress);

    if (session.phase === PHASE_BREATHING) {
      ctx.fillStyle = `rgba(3, 4, 10, ${dimSceneForProgress(1)})`;
      ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
      drawSoftWords(ctx, 'Lullock', 64, 30, PALETTE.textSoft);
      drawBreathingCue(ctx, session);
      return;
    }

    if (session.phase === PHASE_GOOD_NIGHT) {
      ctx.fillStyle = `rgba(3, 4, 10, ${dimSceneForProgress(1)})`;
      ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
      drawSoftWords(ctx, 'good night', 272, 58, PALETTE.text);
      drawSoftWords(ctx, 'rest now', 340, 28, PALETTE.textSoft);
      return;
    }

    drawSoftWords(ctx, 'Lullock', 58, 40, PALETTE.text);
    drawMoonRingAndBead(ctx, session);
    if (session.phase === PHASE_RESTING) {
      drawSoftWords(ctx, 'settled…', 548, 26, PALETTE.textSoft);
    } else if (!playerHasTouched) {
      drawSoftWords(ctx, 'turn the ring slowly', 532, 27, PALETTE.text);
      drawSoftWords(ctx, 'drag, or use the arrow keys', 564, 20, PALETTE.textSoft);
    } else {
      drawSoftWords(ctx, 'settle the amber bead into the notch', 548, 24, PALETTE.textSoft);
    }

    const dim = dimSceneForProgress(easeSoftly(shownProgress));
    if (dim > 0.001) {
      ctx.fillStyle = `rgba(3, 4, 10, ${dim})`;
      ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
    }
  }

  return { draw };
}
