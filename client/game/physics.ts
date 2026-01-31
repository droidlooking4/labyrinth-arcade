import { GAME_CONSTANTS } from "./levels";

export interface BallState {
  x: number;
  vx: number;
}

export interface BarState {
  leftHeight: number;
  rightHeight: number;
  yOffset: number;
  yVelocity: number;
}

export interface PhysicsConfig {
  friction: number;
  gravityScale: number;
}

export function createInitialBallState(): BallState {
  return {
    x: 0.5,
    vx: 0,
  };
}

export function createInitialBarState(): BarState {
  return {
    leftHeight: 0,
    rightHeight: 0,
    yOffset: 0,
    yVelocity: 0,
  };
}

const FULL_SPEED = GAME_CONSTANTS.BAR_VERTICAL_RANGE / 6000;
const SLOW_SPEED = GAME_CONSTANTS.BAR_VERTICAL_RANGE / 12000;

const BALL_ROLL_SPEED = 0.000008;

export function calculateBarVelocity(joystickAverage: number): number {
  const absInput = Math.abs(joystickAverage);
  if (absInput < 0.01) return 0;
  const speed = SLOW_SPEED + (FULL_SPEED - SLOW_SPEED) * absInput;
  return joystickAverage * speed / absInput;
}

export function updateBarPhysics(
  bar: BarState,
  leftInput: number,
  rightInput: number,
  deltaTime: number,
  joystickSensitivity: number
): BarState {
  const dt = Math.min(deltaTime, 32);
  
  const smoothedLeft = bar.leftHeight + (leftInput - bar.leftHeight) * 0.15 * joystickSensitivity;
  const smoothedRight = bar.rightHeight + (rightInput - bar.rightHeight) * 0.15 * joystickSensitivity;
  
  const joystickAverage = (leftInput + rightInput) / 2;
  const targetVelocity = calculateBarVelocity(joystickAverage);
  const smoothedVelocity = bar.yVelocity + (targetVelocity - bar.yVelocity) * 0.1;
  
  let newYOffset = bar.yOffset + smoothedVelocity * dt;
  newYOffset = Math.max(0, Math.min(1, newYOffset));
  
  return {
    leftHeight: smoothedLeft,
    rightHeight: smoothedRight,
    yOffset: newYOffset,
    yVelocity: smoothedVelocity,
  };
}

export function updateBallPhysics(
  ball: BallState,
  bar: BarState,
  config: PhysicsConfig,
  deltaTime: number
): BallState {
  const dt = Math.min(deltaTime, 32);
  
  const tilt = (bar.leftHeight - bar.rightHeight);
  const ax = tilt * BALL_ROLL_SPEED * config.gravityScale * dt;
  
  let newVx = (ball.vx + ax) * config.friction;
  
  const maxSpeed = GAME_CONSTANTS.MAX_BALL_SPEED * 0.15;
  newVx = Math.max(-maxSpeed, Math.min(maxSpeed, newVx));
  
  let newX = ball.x + newVx * dt;
  
  const minX = GAME_CONSTANTS.BALL_RADIUS + 0.02;
  const maxX = 1 - GAME_CONSTANTS.BALL_RADIUS - 0.02;
  
  if (newX < minX) {
    newX = minX;
    newVx = -newVx * 0.3;
  } else if (newX > maxX) {
    newX = maxX;
    newVx = -newVx * 0.3;
  }

  return {
    x: newX,
    vx: newVx,
  };
}

export function getBallY(ballX: number, bar: BarState): number {
  const barY = getBarYAtPosition(ballX, bar);
  return barY - GAME_CONSTANTS.BALL_RADIUS;
}

export function getBarYAtPosition(x: number, bar: BarState): number {
  const baseY = GAME_CONSTANTS.BAR_Y_POSITION - bar.yOffset * GAME_CONSTANTS.BAR_VERTICAL_RANGE;
  const tilt = (bar.leftHeight - bar.rightHeight) * GAME_CONSTANTS.MAX_BAR_TILT;
  const offset = (x - 0.5) * tilt;
  return baseY + offset;
}

export function checkHoleCollision(
  ballX: number,
  ballY: number,
  holeX: number,
  holeY: number,
  holeRadius: number
): boolean {
  const dx = ballX - holeX;
  const dy = ballY - holeY;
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

export function updateBarDirectTouch(
  bar: BarState,
  leftTargetY: number | null,
  rightTargetY: number | null,
  deltaTime: number
): BarState {
  const minY = GAME_CONSTANTS.BAR_Y_POSITION - GAME_CONSTANTS.BAR_VERTICAL_RANGE;
  const maxY = GAME_CONSTANTS.BAR_Y_POSITION;
  const maxTilt = GAME_CONSTANTS.MAX_BAR_TILT;
  
  let currentLeftY = getBarYAtPosition(0, bar);
  let currentRightY = getBarYAtPosition(1, bar);
  
  let targetLeftY = leftTargetY !== null ? leftTargetY : currentLeftY;
  let targetRightY = rightTargetY !== null ? rightTargetY : currentRightY;
  
  targetLeftY = Math.max(minY, Math.min(maxY, targetLeftY));
  targetRightY = Math.max(minY, Math.min(maxY, targetRightY));
  
  const tiltDiff = targetRightY - targetLeftY;
  if (Math.abs(tiltDiff) > maxTilt) {
    const midY = (targetLeftY + targetRightY) / 2;
    if (leftTargetY !== null && rightTargetY === null) {
      targetRightY = targetLeftY + (tiltDiff > 0 ? maxTilt : -maxTilt);
    } else if (rightTargetY !== null && leftTargetY === null) {
      targetLeftY = targetRightY - (tiltDiff > 0 ? maxTilt : -maxTilt);
    } else {
      targetLeftY = midY - (tiltDiff > 0 ? -maxTilt / 2 : maxTilt / 2);
      targetRightY = midY + (tiltDiff > 0 ? maxTilt / 2 : -maxTilt / 2);
    }
  }
  
  const newCenterY = (targetLeftY + targetRightY) / 2;
  const newYOffset = (GAME_CONSTANTS.BAR_Y_POSITION - newCenterY) / GAME_CONSTANTS.BAR_VERTICAL_RANGE;
  const clampedYOffset = Math.max(0, Math.min(1, newYOffset));
  
  const newTilt = (targetRightY - targetLeftY) / maxTilt;
  const clampedTilt = Math.max(-1, Math.min(1, newTilt));
  
  return {
    leftHeight: -clampedTilt,
    rightHeight: clampedTilt,
    yOffset: clampedYOffset,
    yVelocity: 0,
  };
}
