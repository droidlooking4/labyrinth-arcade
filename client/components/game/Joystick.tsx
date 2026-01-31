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

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const JOYSTICK_SIZE = Math.min(SCREEN_WIDTH * 0.22, 100);
const KNOB_SIZE = JOYSTICK_SIZE * 0.5;
const MAX_DISTANCE = (JOYSTICK_SIZE - KNOB_SIZE) / 2;

interface JoystickProps {
  side: "left" | "right";
  onValueChange: (value: number) => void;
}

export function Joystick({ side, onValueChange }: JoystickProps) {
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
      const normalizedY = Math.max(-1, Math.min(1, -y / MAX_DISTANCE));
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
      const clampedY = Math.max(
        -MAX_DISTANCE,
        Math.min(MAX_DISTANCE, event.translationY)
      );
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

  const knobStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    backgroundColor: isPressed.value
      ? GameColors.secondary
      : GameColors.primary,
  }));

  return (
    <View
      style={[
        styles.container,
        side === "left" ? styles.left : styles.right,
      ]}
    >
      <View style={styles.track}>
        <View style={styles.trackLine} />
        <View style={styles.trackCenter} />
      </View>
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.knob, knobStyle]} />
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: JOYSTICK_SIZE,
    height: JOYSTICK_SIZE * 1.5,
    justifyContent: "center",
    alignItems: "center",
    position: "absolute",
    bottom: 20,
  },
  left: {
    left: 20,
  },
  right: {
    right: 20,
  },
  track: {
    position: "absolute",
    width: 8,
    height: JOYSTICK_SIZE * 1.2,
    backgroundColor: GameColors.surface,
    borderRadius: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  trackLine: {
    position: "absolute",
    width: 2,
    height: "80%",
    backgroundColor: GameColors.surfaceVariant,
    borderRadius: 1,
  },
  trackCenter: {
    width: 12,
    height: 2,
    backgroundColor: GameColors.textSecondary,
    borderRadius: 1,
  },
  knob: {
    width: KNOB_SIZE,
    height: KNOB_SIZE,
    borderRadius: KNOB_SIZE / 2,
    backgroundColor: GameColors.primary,
    shadowColor: GameColors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
  },
});
