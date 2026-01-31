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
  
  const tilt = (bar.rightHeight - bar.leftHeight);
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
  const tilt = (bar.rightHeight - bar.leftHeight) * GAME_CONSTANTS.MAX_BAR_TILT;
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

export interface DirectTouchState {
  leftY: number;
  rightY: number;
  leftVelocity: number;
  rightVelocity: number;
}

export interface DirectTouchResult {
  bar: BarState;
  touchState: DirectTouchState;
}

const GRAVITY_FORCE = 0.00008;
const DAMPING = 0.92;
const SPRING_STRENGTH = 0.0003;

export function updateBarDirectTouch(
  bar: BarState,
  leftTargetY: number | null,
  rightTargetY: number | null,
  touchState: DirectTouchState | null,
  deltaTime: number
): DirectTouchResult {
  const minY = GAME_CONSTANTS.BAR_Y_POSITION - GAME_CONSTANTS.BAR_VERTICAL_RANGE;
  const maxY = GAME_CONSTANTS.BAR_Y_POSITION;
  const maxTilt = GAME_CONSTANTS.MAX_BAR_TILT;
  const restY = GAME_CONSTANTS.BAR_Y_POSITION;
  
  const dt = Math.min(deltaTime, 32);
  
  let currentLeftY = touchState?.leftY ?? getBarYAtPosition(0, bar);
  let currentRightY = touchState?.rightY ?? getBarYAtPosition(1, bar);
  let leftVel = touchState?.leftVelocity ?? 0;
  let rightVel = touchState?.rightVelocity ?? 0;
  
  let finalLeftY: number;
  let finalRightY: number;
  
  if (leftTargetY !== null) {
    finalLeftY = Math.max(minY, Math.min(maxY, leftTargetY));
    leftVel = (finalLeftY - currentLeftY) / dt;
  } else {
    const springForce = (restY - currentLeftY) * SPRING_STRENGTH * dt;
    const gravity = GRAVITY_FORCE * dt;
    leftVel = (leftVel + springForce + gravity) * DAMPING;
    finalLeftY = currentLeftY + leftVel * dt;
  }
  
  if (rightTargetY !== null) {
    finalRightY = Math.max(minY, Math.min(maxY, rightTargetY));
    rightVel = (finalRightY - currentRightY) / dt;
  } else {
    const springForce = (restY - currentRightY) * SPRING_STRENGTH * dt;
    const gravity = GRAVITY_FORCE * dt;
    rightVel = (rightVel + springForce + gravity) * DAMPING;
    finalRightY = currentRightY + rightVel * dt;
  }
  
  finalLeftY = Math.max(minY, Math.min(maxY, finalLeftY));
  finalRightY = Math.max(minY, Math.min(maxY, finalRightY));
  
  const tiltDiff = finalRightY - finalLeftY;
  if (Math.abs(tiltDiff) > maxTilt) {
    if (leftTargetY !== null && rightTargetY === null) {
      finalRightY = finalLeftY + (tiltDiff > 0 ? maxTilt : -maxTilt);
      rightVel = 0;
    } else if (rightTargetY !== null && leftTargetY === null) {
      finalLeftY = finalRightY - (tiltDiff > 0 ? maxTilt : -maxTilt);
      leftVel = 0;
    } else {
      const midY = (finalLeftY + finalRightY) / 2;
      finalLeftY = midY - (tiltDiff > 0 ? -maxTilt / 2 : maxTilt / 2);
      finalRightY = midY + (tiltDiff > 0 ? maxTilt / 2 : -maxTilt / 2);
    }
  }
  
  finalLeftY = Math.max(minY, Math.min(maxY, finalLeftY));
  finalRightY = Math.max(minY, Math.min(maxY, finalRightY));
  
  const newCenterY = (finalLeftY + finalRightY) / 2;
  const newYOffset = (GAME_CONSTANTS.BAR_Y_POSITION - newCenterY) / GAME_CONSTANTS.BAR_VERTICAL_RANGE;
  const clampedYOffset = Math.max(0, Math.min(1, newYOffset));
  
  const newTilt = (finalLeftY - finalRightY) / maxTilt;
  const clampedTilt = Math.max(-1, Math.min(1, newTilt));
  
  return {
    bar: {
      leftHeight: clampedTilt,
      rightHeight: -clampedTilt,
      yOffset: clampedYOffset,
      yVelocity: 0,
    },
    touchState: {
      leftY: finalLeftY,
      rightY: finalRightY,
      leftVelocity: leftVel,
      rightVelocity: rightVel,
    },
  };
}
