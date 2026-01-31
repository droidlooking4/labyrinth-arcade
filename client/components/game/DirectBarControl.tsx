import React, { useCallback, useRef } from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { runOnJS } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { GameColors } from "@/constants/theme";
import { GAME_CONSTANTS } from "@/game/levels";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const PLAYFIELD_WIDTH = SCREEN_WIDTH - 40;
const PLAYFIELD_GAME_HEIGHT = SCREEN_HEIGHT * 0.55;
const TOUCH_ZONE_EXTRA = 35;
const PLAYFIELD_HEIGHT = PLAYFIELD_GAME_HEIGHT + TOUCH_ZONE_EXTRA;

const BAR_MIN_Y = GAME_CONSTANTS.BAR_Y_POSITION - GAME_CONSTANTS.BAR_VERTICAL_RANGE;
const BAR_MAX_Y = GAME_CONSTANTS.BAR_Y_POSITION;
const TOUCH_BUFFER = 60;
const TOUCH_ZONE_WIDTH = 36;
const TOUCH_ZONE_HEIGHT = 28;
const TOUCH_ZONE_GAP = 1;
const BAR_EDGE_INSET = 25;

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
    const barScreenY = absoluteY - TOUCH_ZONE_GAP - TOUCH_ZONE_HEIGHT / 2;
    const screenNormalized = barScreenY / PLAYFIELD_GAME_HEIGHT;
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
    const barScreenY = absoluteY - TOUCH_ZONE_GAP - TOUCH_ZONE_HEIGHT / 2;
    const screenNormalized = barScreenY / PLAYFIELD_GAME_HEIGHT;
    const barY = BAR_MIN_Y + (screenNormalized * (BAR_MAX_Y - BAR_MIN_Y));
    const clampedY = Math.max(BAR_MIN_Y, Math.min(BAR_MAX_Y, barY));
    triggerHaptic(lastRightHaptic);
    onRightDrag(clampedY);
    return true;
  }, [onRightDrag, triggerHaptic]);

  const leftBarNormalized = (barLeftY - BAR_MIN_Y) / (BAR_MAX_Y - BAR_MIN_Y);
  const rightBarNormalized = (barRightY - BAR_MIN_Y) / (BAR_MAX_Y - BAR_MIN_Y);
  const leftBarScreenY = leftBarNormalized * PLAYFIELD_GAME_HEIGHT;
  const rightBarScreenY = rightBarNormalized * PLAYFIELD_GAME_HEIGHT;

  const leftActive = useRef(false);
  const rightActive = useRef(false);
  const leftBarScreenYRef = useRef(leftBarScreenY);
  const rightBarScreenYRef = useRef(rightBarScreenY);
  leftBarScreenYRef.current = leftBarScreenY;
  rightBarScreenYRef.current = rightBarScreenY;

  const checkLeftStart = useCallback((y: number) => {
    const touchZoneTop = leftBarScreenYRef.current + TOUCH_ZONE_GAP;
    const touchZoneCenterY = touchZoneTop + TOUCH_ZONE_HEIGHT / 2;
    const distanceFromZone = Math.abs(y - touchZoneCenterY);
    if (distanceFromZone <= TOUCH_BUFFER) {
      leftActive.current = true;
      handleLeftDrag(y, false, leftBarScreenYRef.current);
    }
  }, [handleLeftDrag]);

  const checkRightStart = useCallback((y: number) => {
    const touchZoneTop = rightBarScreenYRef.current + TOUCH_ZONE_GAP;
    const touchZoneCenterY = touchZoneTop + TOUCH_ZONE_HEIGHT / 2;
    const distanceFromZone = Math.abs(y - touchZoneCenterY);
    if (distanceFromZone <= TOUCH_BUFFER) {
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

  const leftTouchZoneTop = leftBarScreenY + TOUCH_ZONE_GAP;
  const rightTouchZoneTop = rightBarScreenY + TOUCH_ZONE_GAP;

  return (
    <View style={styles.container} pointerEvents="box-none">
      <GestureDetector gesture={leftGesture}>
        <View style={[styles.touchZone, styles.leftZone]}>
          <View 
            style={[
              styles.touchIndicator, 
              { top: leftTouchZoneTop }
            ]}
          >
            <View style={styles.touchIndicatorInner} />
          </View>
        </View>
      </GestureDetector>

      <GestureDetector gesture={rightGesture}>
        <View style={[styles.touchZone, styles.rightZone]}>
          <View 
            style={[
              styles.touchIndicator, 
              { top: rightTouchZoneTop }
            ]}
          >
            <View style={styles.touchIndicatorInner} />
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
  },
  leftZone: {
    left: 0,
    alignItems: "flex-start",
    paddingLeft: BAR_EDGE_INSET,
  },
  rightZone: {
    right: 0,
    alignItems: "flex-end",
    paddingRight: BAR_EDGE_INSET,
  },
  touchIndicator: {
    position: "absolute",
    width: TOUCH_ZONE_WIDTH,
    height: TOUCH_ZONE_HEIGHT,
    borderRadius: 8,
    backgroundColor: "rgba(0, 217, 255, 0.15)",
    borderWidth: 2,
    borderColor: GameColors.bar,
    justifyContent: "center",
    alignItems: "center",
  },
  touchIndicatorInner: {
    width: TOUCH_ZONE_WIDTH - 12,
    height: 4,
    backgroundColor: GameColors.bar,
    borderRadius: 2,
    opacity: 0.8,
  },
});
