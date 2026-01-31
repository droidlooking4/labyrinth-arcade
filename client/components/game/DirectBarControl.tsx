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
const TOUCH_ZONE_WIDTH = 50;
const TOUCH_ZONE_HEIGHT = 30;
const TOUCH_ZONE_OFFSET = 25;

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

  const startYRef = useRef<number | null>(null);
  const startBarYRef = useRef<number | null>(null);

  const handleLeftDrag = useCallback((deltaY: number) => {
    if (startBarYRef.current === null) return;
    const sensitivity = (BAR_MAX_Y - BAR_MIN_Y) / (PLAYFIELD_HEIGHT * 0.3);
    const newBarY = startBarYRef.current - deltaY * sensitivity;
    const clampedY = Math.max(BAR_MIN_Y, Math.min(BAR_MAX_Y, newBarY));
    triggerHaptic(lastLeftHaptic);
    onLeftDrag(clampedY);
  }, [onLeftDrag, triggerHaptic]);

  const handleRightDrag = useCallback((deltaY: number) => {
    if (startBarYRef.current === null) return;
    const sensitivity = (BAR_MAX_Y - BAR_MIN_Y) / (PLAYFIELD_HEIGHT * 0.3);
    const newBarY = startBarYRef.current - deltaY * sensitivity;
    const clampedY = Math.max(BAR_MIN_Y, Math.min(BAR_MAX_Y, newBarY));
    triggerHaptic(lastRightHaptic);
    onRightDrag(clampedY);
  }, [onRightDrag, triggerHaptic]);

  const leftStartY = useRef<number | null>(null);
  const leftStartBarY = useRef<number | null>(null);
  const rightStartY = useRef<number | null>(null);
  const rightStartBarY = useRef<number | null>(null);

  const onLeftStart = useCallback((y: number) => {
    leftStartY.current = y;
    leftStartBarY.current = barLeftY;
  }, [barLeftY]);

  const onLeftUpdate = useCallback((y: number) => {
    if (leftStartY.current === null || leftStartBarY.current === null) return;
    const deltaY = y - leftStartY.current;
    const sensitivity = (BAR_MAX_Y - BAR_MIN_Y) / (PLAYFIELD_HEIGHT * 0.3);
    const newBarY = leftStartBarY.current - deltaY * sensitivity;
    const clampedY = Math.max(BAR_MIN_Y, Math.min(BAR_MAX_Y, newBarY));
    triggerHaptic(lastLeftHaptic);
    onLeftDrag(clampedY);
  }, [onLeftDrag, triggerHaptic]);

  const onLeftEnd = useCallback(() => {
    leftStartY.current = null;
    leftStartBarY.current = null;
    onLeftRelease();
  }, [onLeftRelease]);

  const onRightStart = useCallback((y: number) => {
    rightStartY.current = y;
    rightStartBarY.current = barRightY;
  }, [barRightY]);

  const onRightUpdate = useCallback((y: number) => {
    if (rightStartY.current === null || rightStartBarY.current === null) return;
    const deltaY = y - rightStartY.current;
    const sensitivity = (BAR_MAX_Y - BAR_MIN_Y) / (PLAYFIELD_HEIGHT * 0.3);
    const newBarY = rightStartBarY.current - deltaY * sensitivity;
    const clampedY = Math.max(BAR_MIN_Y, Math.min(BAR_MAX_Y, newBarY));
    triggerHaptic(lastRightHaptic);
    onRightDrag(clampedY);
  }, [onRightDrag, triggerHaptic]);

  const onRightEnd = useCallback(() => {
    rightStartY.current = null;
    rightStartBarY.current = null;
    onRightRelease();
  }, [onRightRelease]);
  
  const leftGesture = Gesture.Pan()
    .onBegin((event) => {
      runOnJS(onLeftStart)(event.y);
    })
    .onUpdate((event) => {
      runOnJS(onLeftUpdate)(event.y);
    })
    .onEnd(() => {
      runOnJS(onLeftEnd)();
    })
    .onFinalize(() => {
      runOnJS(onLeftEnd)();
    });
  
  const rightGesture = Gesture.Pan()
    .onBegin((event) => {
      runOnJS(onRightStart)(event.y);
    })
    .onUpdate((event) => {
      runOnJS(onRightUpdate)(event.y);
    })
    .onEnd(() => {
      runOnJS(onRightEnd)();
    })
    .onFinalize(() => {
      runOnJS(onRightEnd)();
    });

  const leftBarNormalized = (barLeftY - BAR_MIN_Y) / (BAR_MAX_Y - BAR_MIN_Y);
  const rightBarNormalized = (barRightY - BAR_MIN_Y) / (BAR_MAX_Y - BAR_MIN_Y);
  const leftBarScreenY = leftBarNormalized * PLAYFIELD_HEIGHT;
  const rightBarScreenY = rightBarNormalized * PLAYFIELD_HEIGHT;

  return (
    <View style={styles.container} pointerEvents="box-none">
      <GestureDetector gesture={leftGesture}>
        <View style={[styles.touchZone, styles.leftZone, { top: leftBarScreenY + TOUCH_ZONE_OFFSET }]}>
          <View style={styles.touchRect} />
        </View>
      </GestureDetector>

      <GestureDetector gesture={rightGesture}>
        <View style={[styles.touchZone, styles.rightZone, { top: rightBarScreenY + TOUCH_ZONE_OFFSET }]}>
          <View style={styles.touchRect} />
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
    width: TOUCH_ZONE_WIDTH + 20,
    height: TOUCH_ZONE_HEIGHT + 20,
    justifyContent: "center",
    alignItems: "center",
  },
  leftZone: {
    left: 10,
  },
  rightZone: {
    right: 10,
  },
  touchRect: {
    width: TOUCH_ZONE_WIDTH,
    height: TOUCH_ZONE_HEIGHT,
    borderRadius: 4,
    backgroundColor: GameColors.bar,
    borderWidth: 1,
    borderColor: "#E8EBF0",
  },
});
