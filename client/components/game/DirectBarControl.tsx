import React, { useCallback, useRef } from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { runOnJS } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { GameColors } from "@/constants/theme";
import { GAME_CONSTANTS } from "@/game/levels";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const PLAYFIELD_WIDTH = SCREEN_WIDTH - 40;
const PLAYFIELD_HEIGHT = SCREEN_HEIGHT * 0.55;

const BAR_MIN_Y = GAME_CONSTANTS.BAR_Y_POSITION - GAME_CONSTANTS.BAR_VERTICAL_RANGE;
const BAR_MAX_Y = GAME_CONSTANTS.BAR_Y_POSITION;
const TOUCH_BUFFER = 60;

interface DirectBarControlProps {
  barCenterY: number;
  barLeftY: number;
  barRightY: number;
  onLeftDrag: (y: number) => void;
  onRightDrag: (y: number) => void;
  onLeftRelease: () => void;
  onRightRelease: () => void;
}

export function DirectBarControl({
  barCenterY,
  barLeftY,
  barRightY,
  onLeftDrag,
  onRightDrag,
  onLeftRelease,
  onRightRelease,
}: DirectBarControlProps) {
  const lastLeftHaptic = useRef(0);
  const lastRightHaptic = useRef(0);

  const triggerHaptic = useCallback((lastRef: React.MutableRefObject<number>) => {
    const now = Date.now();
    if (now - lastRef.current > 80) {
      Haptics.selectionAsync();
      lastRef.current = now;
    }
  }, []);

  const handleLeftDrag = useCallback((absoluteY: number, isStart: boolean, currentBarScreenY: number) => {
    if (isStart) {
      const distanceFromBar = Math.abs(absoluteY - currentBarScreenY);
      if (distanceFromBar > TOUCH_BUFFER) {
        return false;
      }
    }
    const screenNormalized = absoluteY / PLAYFIELD_HEIGHT;
    const barY = BAR_MIN_Y + (screenNormalized * (BAR_MAX_Y - BAR_MIN_Y));
    const clampedY = Math.max(BAR_MIN_Y, Math.min(BAR_MAX_Y, barY));
    triggerHaptic(lastLeftHaptic);
    onLeftDrag(clampedY);
    return true;
  }, [onLeftDrag, triggerHaptic]);

  const handleRightDrag = useCallback((absoluteY: number, isStart: boolean, currentBarScreenY: number) => {
    if (isStart) {
      const distanceFromBar = Math.abs(absoluteY - currentBarScreenY);
      if (distanceFromBar > TOUCH_BUFFER) {
        return false;
      }
    }
    const screenNormalized = absoluteY / PLAYFIELD_HEIGHT;
    const barY = BAR_MIN_Y + (screenNormalized * (BAR_MAX_Y - BAR_MIN_Y));
    const clampedY = Math.max(BAR_MIN_Y, Math.min(BAR_MAX_Y, barY));
    triggerHaptic(lastRightHaptic);
    onRightDrag(clampedY);
    return true;
  }, [onRightDrag, triggerHaptic]);

  const leftBarNormalized = (barLeftY - BAR_MIN_Y) / (BAR_MAX_Y - BAR_MIN_Y);
  const rightBarNormalized = (barRightY - BAR_MIN_Y) / (BAR_MAX_Y - BAR_MIN_Y);
  const leftBarScreenY = leftBarNormalized * PLAYFIELD_HEIGHT;
  const rightBarScreenY = rightBarNormalized * PLAYFIELD_HEIGHT;

  const leftActive = useRef(false);
  const rightActive = useRef(false);
  const leftBarScreenYRef = useRef(leftBarScreenY);
  const rightBarScreenYRef = useRef(rightBarScreenY);
  leftBarScreenYRef.current = leftBarScreenY;
  rightBarScreenYRef.current = rightBarScreenY;

  const checkLeftStart = useCallback((y: number) => {
    const distanceFromBar = Math.abs(y - leftBarScreenYRef.current);
    if (distanceFromBar <= TOUCH_BUFFER) {
      leftActive.current = true;
      handleLeftDrag(y, false, leftBarScreenYRef.current);
    }
  }, [handleLeftDrag]);

  const checkRightStart = useCallback((y: number) => {
    const distanceFromBar = Math.abs(y - rightBarScreenYRef.current);
    if (distanceFromBar <= TOUCH_BUFFER) {
      rightActive.current = true;
      handleRightDrag(y, false, rightBarScreenYRef.current);
    }
  }, [handleRightDrag]);

  const updateLeft = useCallback((y: number) => {
    if (leftActive.current) {
      handleLeftDrag(y, false, leftBarScreenYRef.current);
    }
  }, [handleLeftDrag]);

  const updateRight = useCallback((y: number) => {
    if (rightActive.current) {
      handleRightDrag(y, false, rightBarScreenYRef.current);
    }
  }, [handleRightDrag]);

  const endLeft = useCallback(() => {
    if (leftActive.current) {
      onLeftRelease();
    }
    leftActive.current = false;
  }, [onLeftRelease]);

  const endRight = useCallback(() => {
    if (rightActive.current) {
      onRightRelease();
    }
    rightActive.current = false;
  }, [onRightRelease]);
  
  const leftGesture = Gesture.Pan()
    .onBegin((event) => {
      runOnJS(checkLeftStart)(event.y);
    })
    .onUpdate((event) => {
      runOnJS(updateLeft)(event.y);
    })
    .onEnd(() => {
      runOnJS(endLeft)();
    })
    .onFinalize(() => {
      runOnJS(endLeft)();
    });
  
  const rightGesture = Gesture.Pan()
    .onBegin((event) => {
      runOnJS(checkRightStart)(event.y);
    })
    .onUpdate((event) => {
      runOnJS(updateRight)(event.y);
    })
    .onEnd(() => {
      runOnJS(endRight)();
    })
    .onFinalize(() => {
      runOnJS(endRight)();
    });

  return (
    <View style={styles.container} pointerEvents="box-none">
      <GestureDetector gesture={leftGesture}>
        <View style={[styles.touchZone, styles.leftZone]}>
          <View style={[styles.handleIndicator, { top: leftBarScreenY - 25 }]}>
            <View style={styles.handleBar} />
            <View style={styles.handleGrip}>
              <View style={styles.gripLine} />
              <View style={styles.gripLine} />
              <View style={styles.gripLine} />
            </View>
          </View>
        </View>
      </GestureDetector>

      <GestureDetector gesture={rightGesture}>
        <View style={[styles.touchZone, styles.rightZone]}>
          <View style={[styles.handleIndicator, { top: rightBarScreenY - 25 }]}>
            <View style={styles.handleBar} />
            <View style={styles.handleGrip}>
              <View style={styles.gripLine} />
              <View style={styles.gripLine} />
              <View style={styles.gripLine} />
            </View>
          </View>
        </View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
  },
  touchZone: {
    position: "absolute",
    width: PLAYFIELD_WIDTH / 2,
    height: PLAYFIELD_HEIGHT,
    justifyContent: "flex-start",
    alignItems: "center",
  },
  leftZone: {
    left: 0,
  },
  rightZone: {
    right: 0,
  },
  handleIndicator: {
    position: "absolute",
    width: 50,
    height: 50,
    justifyContent: "center",
    alignItems: "center",
  },
  handleBar: {
    position: "absolute",
    width: 40,
    height: 6,
    backgroundColor: GameColors.primary,
    borderRadius: 3,
    opacity: 0.8,
  },
  handleGrip: {
    position: "absolute",
    top: 20,
    flexDirection: "row",
    gap: 3,
  },
  gripLine: {
    width: 3,
    height: 12,
    backgroundColor: GameColors.primary,
    borderRadius: 2,
    opacity: 0.5,
  },
});
