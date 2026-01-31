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

const TOUCH_ZONE_WIDTH = 60;
const TOUCH_ZONE_HEIGHT = PLAYFIELD_HEIGHT;

interface DirectBarControlProps {
  leftY: number;
  rightY: number;
  onLeftDrag: (y: number) => void;
  onRightDrag: (y: number) => void;
  onLeftRelease: () => void;
  onRightRelease: () => void;
}

export function DirectBarControl({
  leftY,
  rightY,
  onLeftDrag,
  onRightDrag,
  onLeftRelease,
  onRightRelease,
}: DirectBarControlProps) {
  const leftStartY = useRef(0);
  const rightStartY = useRef(0);
  const lastLeftHaptic = useRef(0);
  const lastRightHaptic = useRef(0);

  const triggerHaptic = useCallback((lastRef: React.MutableRefObject<number>) => {
    const now = Date.now();
    if (now - lastRef.current > 100) {
      Haptics.selectionAsync();
      lastRef.current = now;
    }
  }, []);

  const handleLeftDrag = useCallback((absoluteY: number) => {
    const normalizedY = Math.max(0, Math.min(1, absoluteY / PLAYFIELD_HEIGHT));
    triggerHaptic(lastLeftHaptic);
    onLeftDrag(normalizedY);
  }, [onLeftDrag, triggerHaptic]);

  const handleRightDrag = useCallback((absoluteY: number) => {
    const normalizedY = Math.max(0, Math.min(1, absoluteY / PLAYFIELD_HEIGHT));
    triggerHaptic(lastRightHaptic);
    onRightDrag(normalizedY);
  }, [onRightDrag, triggerHaptic]);

  const leftGesture = Gesture.Pan()
    .onBegin((event) => {
      leftStartY.current = event.y;
      runOnJS(handleLeftDrag)(event.y);
    })
    .onUpdate((event) => {
      runOnJS(handleLeftDrag)(event.y);
    })
    .onEnd(() => {
      runOnJS(onLeftRelease)();
    })
    .onFinalize(() => {
      runOnJS(onLeftRelease)();
    });

  const rightGesture = Gesture.Pan()
    .onBegin((event) => {
      rightStartY.current = event.y;
      runOnJS(handleRightDrag)(event.y);
    })
    .onUpdate((event) => {
      runOnJS(handleRightDrag)(event.y);
    })
    .onEnd(() => {
      runOnJS(onRightRelease)();
    })
    .onFinalize(() => {
      runOnJS(onRightRelease)();
    });

  const leftBarY = leftY * PLAYFIELD_HEIGHT;
  const rightBarY = rightY * PLAYFIELD_HEIGHT;

  return (
    <View style={styles.container} pointerEvents="box-none">
      <GestureDetector gesture={leftGesture}>
        <View style={[styles.touchZone, styles.leftZone]}>
          <View style={[styles.indicator, { top: leftBarY - 20 }]}>
            <View style={styles.indicatorLine} />
            <View style={styles.indicatorDot} />
            <View style={styles.indicatorLine} />
          </View>
        </View>
      </GestureDetector>

      <GestureDetector gesture={rightGesture}>
        <View style={[styles.touchZone, styles.rightZone]}>
          <View style={[styles.indicator, { top: rightBarY - 20 }]}>
            <View style={styles.indicatorLine} />
            <View style={styles.indicatorDot} />
            <View style={styles.indicatorLine} />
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
    width: TOUCH_ZONE_WIDTH,
    height: TOUCH_ZONE_HEIGHT,
    justifyContent: "flex-start",
    alignItems: "center",
  },
  leftZone: {
    left: 0,
  },
  rightZone: {
    right: 0,
  },
  indicator: {
    position: "absolute",
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 2,
  },
  indicatorLine: {
    width: 8,
    height: 3,
    backgroundColor: GameColors.primary,
    borderRadius: 2,
    opacity: 0.7,
  },
  indicatorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: GameColors.primary,
    borderWidth: 2,
    borderColor: GameColors.secondary,
  },
});
