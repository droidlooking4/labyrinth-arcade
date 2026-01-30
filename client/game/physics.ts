import { GAME_CONSTANTS } from "./levels";

export interface BallState {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface BarState {
  leftHeight: number;
  rightHeight: number;
  yOffset: number;
}

export interface PhysicsConfig {
  friction: number;
  gravityScale: number;
}

export function createInitialBallState(): BallState {
  return {
    x: 0.5,
    y: GAME_CONSTANTS.BAR_Y_POSITION - GAME_CONSTANTS.BALL_RADIUS - 0.01,
    vx: 0,
    vy: 0,
  };
}

export function createInitialBarState(): BarState {
  return {
    leftHeight: 0,
    rightHeight: 0,
    yOffset: 0,
  };
}

export function updateBallPhysics(
  ball: BallState,
  bar: BarState,
  config: PhysicsConfig,
  deltaTime: number
): BallState {
  const dt = Math.min(deltaTime, 32);
  const tilt = (bar.rightHeight - bar.leftHeight) * GAME_CONSTANTS.MAX_BAR_TILT;
  const gravity = GAME_CONSTANTS.GRAVITY * config.gravityScale;
  const ax = Math.sin(tilt) * gravity * dt;
  let newVx = (ball.vx + ax) * config.friction;
  let newVy = ball.vy * config.friction;
  newVx = Math.max(-GAME_CONSTANTS.MAX_BALL_SPEED, Math.min(GAME_CONSTANTS.MAX_BALL_SPEED, newVx));
  newVy = Math.max(-GAME_CONSTANTS.MAX_BALL_SPEED, Math.min(GAME_CONSTANTS.MAX_BALL_SPEED, newVy));
  let newX = ball.x + newVx * dt;
  let newY = ball.y + newVy * dt;
  const minX = GAME_CONSTANTS.BALL_RADIUS + 0.02;
  const maxX = 1 - GAME_CONSTANTS.BALL_RADIUS - 0.02;
  
  if (newX < minX) {
    newX = minX;
    newVx = -newVx * 0.3;
  } else if (newX > maxX) {
    newX = maxX;
    newVx = -newVx * 0.3;
  }

  const barY = getBarYAtPosition(newX, bar);
  const minY = barY - GAME_CONSTANTS.BALL_RADIUS - 0.005;
  
  if (newY > minY) {
    newY = minY;
    newVy = 0;
  }

  const minYBound = GAME_CONSTANTS.BALL_RADIUS + 0.02;
  if (newY < minYBound) {
    newY = minYBound;
    newVy = 0;
  }

  return {
    x: newX,
    y: newY,
    vx: newVx,
    vy: newVy,
  };
}

export function getBarYAtPosition(x: number, bar: BarState): number {
  const baseY = GAME_CONSTANTS.BAR_Y_POSITION - bar.yOffset * GAME_CONSTANTS.BAR_VERTICAL_RANGE;
  const tilt = (bar.rightHeight - bar.leftHeight) * GAME_CONSTANTS.MAX_BAR_TILT;
  const offset = (x - 0.5) * tilt;
  return baseY - offset;
}

export function calculateBarYOffset(leftHeight: number, rightHeight: number): number {
  const average = (leftHeight + rightHeight) / 2;
  return average;
}

export function checkHoleCollision(
  ball: BallState,
  holeX: number,
  holeY: number,
  holeRadius: number
): boolean {
  const dx = ball.x - holeX;
  const dy = ball.y - holeY;
  const distance = Math.sqrt(dx * dx + dy * dy);
  return distance < holeRadius * 0.7;
}

export function smoothJoystickInput(
  current: number,
  target: number,
  smoothing: number
): number {
  return current + (target - current) * smoothing;
}
