// Turning input for the moon ring: a slow drag with the mouse or the arrow
// keys. Whatever the hand does, the ring itself never turns faster than the
// gentle pace in config, and it eases toward the asked-for angle so nothing
// ever jerks, rushes or startles.

import { GENTLE_TURN_DEGREES_PER_SECOND } from './config.js';
import { wrapAngleDegrees } from './sessionState.js';

/**
 * Create the turn input bound to a canvas. It tracks the angle the player is
 * asking for; the session ring follows it at the capped gentle pace.
 */
export function createTurnInput(canvas) {
  const input = {
    askedAngleDegrees: null,
    dragging: false,
    lastPointerAngle: null,
    keyDirection: 0,
    touched: false,
  };

  function pointerAngleDegrees(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - (rect.left + rect.width / 2);
    const y = event.clientY - (rect.top + rect.height / 2);
    return (Math.atan2(y, x) * 180) / Math.PI;
  }

  canvas.addEventListener('pointerdown', (event) => {
    input.dragging = true;
    input.touched = true;
    input.lastPointerAngle = pointerAngleDegrees(event);
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!input.dragging || input.lastPointerAngle === null) return;
    const angle = pointerAngleDegrees(event);
    const moved = wrapAngleDegrees(angle - input.lastPointerAngle);
    input.lastPointerAngle = angle;
    if (input.askedAngleDegrees !== null) {
      input.askedAngleDegrees = wrapAngleDegrees(input.askedAngleDegrees + moved);
    }
  });

  function stopDragging() {
    input.dragging = false;
    input.lastPointerAngle = null;
  }

  canvas.addEventListener('pointerup', stopDragging);
  canvas.addEventListener('pointercancel', stopDragging);

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') input.keyDirection = -1;
    if (event.key === 'ArrowRight') input.keyDirection = 1;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') input.touched = true;
  });

  window.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowLeft' && input.keyDirection === -1) input.keyDirection = 0;
    if (event.key === 'ArrowRight' && input.keyDirection === 1) input.keyDirection = 0;
  });

  return input;
}

/** Whether the player has touched the ring yet, so the opening hint can fade away. */
export function playerHasTouchedRing(input) {
  return input.touched;
}

/** Point the asked-for angle at the ring's current angle, e.g. when a new turn begins. */
export function alignAskedAngleWithRing(input, ringAngleDegrees) {
  input.askedAngleDegrees = ringAngleDegrees;
}

/**
 * Turn the ring one small step toward where the player is asking, capped at
 * the gentle pace and eased so the last degrees arrive softly.
 */
export function turnRingGently(session, input, stepSeconds) {
  if (input.keyDirection !== 0) {
    const base = input.askedAngleDegrees ?? session.ringAngleDegrees;
    input.askedAngleDegrees = wrapAngleDegrees(
      base + input.keyDirection * GENTLE_TURN_DEGREES_PER_SECOND * stepSeconds,
    );
  }
  if (input.askedAngleDegrees === null) return;
  const remaining = wrapAngleDegrees(input.askedAngleDegrees - session.ringAngleDegrees);
  const mostThisStep = GENTLE_TURN_DEGREES_PER_SECOND * stepSeconds;
  const eased = remaining * Math.min(1, stepSeconds * 3);
  const move = Math.max(-mostThisStep, Math.min(mostThisStep, eased));
  session.ringAngleDegrees = wrapAngleDegrees(session.ringAngleDegrees + move);
}
