import React, { useCallback, useRef } from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { GameColors } from "@/constants/theme";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const CONTROL_WIDTH = SCREEN_WIDTH * 0.35;
const CONTROL_HEIGHT = 120;
const HANDLE_HEIGHT = 40;
const MAX_DRAG = (CONTROL_HEIGHT - HANDLE_HEIGHT) / 2;

interface TouchBarControlProps {
  side: "left" | "right";
  onValueChange: (value: number) => void;
}

export function TouchBarControl({ side, onValueChange }: TouchBarControlProps) {
  const translateY = useSharedValue(0);
  const isPressed = useSharedValue(false);
  const lastHapticTime = useRef(0);
  const lastHapticIntensity = useRef(0);

  const triggerHaptic = useCallback((intensity: number) => {
    const now = Date.now();
    const timeSinceLastHaptic = now - lastHapticTime.current;
    
    if (intensity < 0.1) {
      lastHapticIntensity.current = 0;
      return;
    }
    
    const minInterval = intensity > 0.7 ? 50 : intensity > 0.4 ? 100 : 200;
    
    if (timeSinceLastHaptic < minInterval) return;
    
    const intensityChanged = Math.abs(intensity - lastHapticIntensity.current) > 0.15;
    if (!intensityChanged && timeSinceLastHaptic < minInterval * 2) return;
    
    lastHapticTime.current = now;
    lastHapticIntensity.current = intensity;
    
    if (intensity > 0.7) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else if (intensity > 0.4) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else {
      Haptics.selectionAsync();
    }
  }, []);

  const updateValue = useCallback(
    (y: number) => {
      const normalizedY = Math.max(-1, Math.min(1, -y / MAX_DRAG));
      const intensity = Math.abs(normalizedY);
      triggerHaptic(intensity);
      onValueChange(normalizedY);
    },
    [onValueChange, triggerHaptic]
  );

  const panGesture = Gesture.Pan()
    .onBegin(() => {
      isPressed.value = true;
    })
    .onUpdate((event) => {
      const clampedY = Math.max(-MAX_DRAG, Math.min(MAX_DRAG, event.translationY));
      translateY.value = clampedY;
      runOnJS(updateValue)(clampedY);
    })
    .onEnd(() => {
      translateY.value = withSpring(0, { damping: 15, stiffness: 150 });
      isPressed.value = false;
      runOnJS(updateValue)(0);
    })
    .onFinalize(() => {
      translateY.value = withSpring(0, { damping: 15, stiffness: 150 });
      isPressed.value = false;
      runOnJS(updateValue)(0);
    });

  const handleStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    backgroundColor: isPressed.value ? GameColors.secondary : GameColors.primary,
  }));

  return (
    <View style={[styles.container, side === "left" ? styles.left : styles.right]}>
      <View style={styles.track}>
        <View style={styles.trackInner}>
          <View style={styles.arrow} />
          <View style={[styles.arrow, styles.arrowDown]} />
        </View>
      </View>
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.handle, handleStyle]}>
          <View style={styles.handleGrip} />
          <View style={styles.handleGrip} />
          <View style={styles.handleGrip} />
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: CONTROL_WIDTH,
    height: CONTROL_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
    position: "absolute",
    bottom: 30,
  },
  left: {
    left: 15,
  },
  right: {
    right: 15,
  },
  track: {
    position: "absolute",
    width: "100%",
    height: CONTROL_HEIGHT,
    backgroundColor: GameColors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: GameColors.surfaceVariant,
    justifyContent: "center",
    alignItems: "center",
  },
  trackInner: {
    justifyContent: "space-between",
    alignItems: "center",
    height: "70%",
  },
  arrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderBottomWidth: 10,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: GameColors.textSecondary,
    opacity: 0.3,
  },
  arrowDown: {
    transform: [{ rotate: "180deg" }],
  },
  handle: {
    width: "90%",
    height: HANDLE_HEIGHT,
    borderRadius: 8,
    backgroundColor: GameColors.primary,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 4,
    shadowColor: GameColors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  handleGrip: {
    width: 3,
    height: 16,
    backgroundColor: "rgba(0,0,0,0.2)",
    borderRadius: 2,
  },
});
