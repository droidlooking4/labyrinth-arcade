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
const TOUCH_ZONE_SIZE = 70;
const TOUCH_ZONE_Y = PLAYFIELD_HEIGHT - 50;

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

  return (
    <View style={styles.container} pointerEvents="box-none">
      <GestureDetector gesture={leftGesture}>
        <View style={[styles.touchZone, styles.leftZone]}>
          <View style={styles.touchCircle}>
            <View style={styles.touchCircleInner} />
            <View style={styles.arrowContainer}>
              <View style={[styles.arrow, styles.arrowUp]} />
              <View style={[styles.arrow, styles.arrowDown]} />
            </View>
          </View>
        </View>
      </GestureDetector>

      <GestureDetector gesture={rightGesture}>
        <View style={[styles.touchZone, styles.rightZone]}>
          <View style={styles.touchCircle}>
            <View style={styles.touchCircleInner} />
            <View style={styles.arrowContainer}>
              <View style={[styles.arrow, styles.arrowUp]} />
              <View style={[styles.arrow, styles.arrowDown]} />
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
    width: TOUCH_ZONE_SIZE,
    height: TOUCH_ZONE_SIZE,
    top: TOUCH_ZONE_Y,
    justifyContent: "center",
    alignItems: "center",
  },
  leftZone: {
    left: 30,
  },
  rightZone: {
    right: 30,
  },
  touchCircle: {
    width: TOUCH_ZONE_SIZE,
    height: TOUCH_ZONE_SIZE,
    borderRadius: TOUCH_ZONE_SIZE / 2,
    backgroundColor: "rgba(0, 217, 255, 0.15)",
    borderWidth: 2,
    borderColor: GameColors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  touchCircleInner: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: GameColors.primary,
    opacity: 0.6,
  },
  arrowContainer: {
    position: "absolute",
    height: 50,
    justifyContent: "space-between",
  },
  arrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
  },
  arrowUp: {
    borderBottomWidth: 8,
    borderBottomColor: GameColors.primary,
    opacity: 0.7,
  },
  arrowDown: {
    borderTopWidth: 8,
    borderTopColor: GameColors.primary,
    opacity: 0.7,
  },
});
