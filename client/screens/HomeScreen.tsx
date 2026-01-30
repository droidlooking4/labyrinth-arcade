import React, { useEffect, useState } from "react";
import { View, StyleSheet, Pressable, Image, Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { GameColors, Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { loadGameData, GameSaveData } from "@/storage/gameStorage";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const [gameData, setGameData] = useState<GameSaveData | null>(null);
  
  const titleScale = useSharedValue(1);
  const ballY = useSharedValue(0);

  useEffect(() => {
    loadGameData().then(setGameData);
    
    titleScale.value = withRepeat(
      withSequence(
        withTiming(1.02, { duration: 2000 }),
        withTiming(1, { duration: 2000 })
      ),
      -1,
      true
    );
    
    ballY.value = withRepeat(
      withSequence(
        withTiming(-8, { duration: 1500 }),
        withTiming(0, { duration: 1500 })
      ),
      -1,
      true
    );
  }, []);

  const titleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: titleScale.value }],
  }));

  const ballStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: ballY.value }],
  }));

  const handlePlay = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate("Game", { levelId: gameData?.unlockedLevels[0] || "level1" });
  };

  const handleLevelSelect = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("LevelSelect");
  };

  const handleShop = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("Shop");
  };

  return (
    <LinearGradient
      colors={[GameColors.background, "#151A3A"]}
      style={styles.container}
    >
      <View style={[styles.content, { paddingTop: insets.top + Spacing.xl }]}>
        <Pressable onPress={handleShop} style={styles.shopButton}>
          <Feather name="shopping-bag" size={24} color={GameColors.textPrimary} />
        </Pressable>

        {gameData ? (
          <Animated.View entering={FadeInDown.delay(100)} style={styles.currencyRow}>
            <View style={styles.currencyItem}>
              <View style={[styles.currencyIcon, { backgroundColor: GameColors.accent }]} />
              <ThemedText style={styles.currencyText}>{gameData.coins}</ThemedText>
            </View>
            <View style={styles.currencyItem}>
              <View style={[styles.currencyIcon, { backgroundColor: GameColors.secondary }]} />
              <ThemedText style={styles.currencyText}>{gameData.gems}</ThemedText>
            </View>
          </Animated.View>
        ) : null}

        <View style={styles.titleSection}>
          <Animated.View style={[styles.iconContainer, ballStyle]}>
            <Image
              source={require("../../assets/images/icon.png")}
              style={styles.appIcon}
              resizeMode="contain"
            />
          </Animated.View>
          
          <Animated.View style={titleStyle}>
            <ThemedText style={styles.title}>LABYRINTH</ThemedText>
            <ThemedText style={styles.subtitle}>ARCADE</ThemedText>
          </Animated.View>
        </View>

        <View style={[styles.buttonSection, { paddingBottom: insets.bottom + Spacing.xl }]}>
          <Animated.View entering={FadeInUp.delay(200)} style={styles.buttonWrapper}>
            <Button onPress={handlePlay} style={styles.playButton}>
              Play
            </Button>
          </Animated.View>
          
          <Animated.View entering={FadeInUp.delay(300)} style={styles.buttonWrapper}>
            <Pressable onPress={handleLevelSelect} style={styles.secondaryButton}>
              <Feather name="grid" size={20} color={GameColors.textPrimary} />
              <ThemedText style={styles.secondaryButtonText}>Level Select</ThemedText>
            </Pressable>
          </Animated.View>
          
          <Animated.View entering={FadeInUp.delay(400)} style={styles.buttonWrapper}>
            <Pressable onPress={handleShop} style={styles.tertiaryButton}>
              <ThemedText style={styles.tertiaryButtonText}>Shop</ThemedText>
            </Pressable>
          </Animated.View>
        </View>
      </View>

      <View style={styles.decorativeGrid}>
        {Array.from({ length: 20 }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.gridDot,
              {
                left: `${(i % 5) * 25}%`,
                top: `${Math.floor(i / 5) * 25}%`,
              },
            ]}
          />
        ))}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    zIndex: 1,
  },
  shopButton: {
    position: "absolute",
    top: 60,
    right: Spacing.xl,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: GameColors.surface,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  currencyRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: Spacing.md,
    marginTop: 60,
  },
  currencyItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    backgroundColor: GameColors.surface,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  currencyIcon: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  currencyText: {
    fontSize: 16,
    fontWeight: "600",
    color: GameColors.textPrimary,
  },
  titleSection: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  iconContainer: {
    marginBottom: Spacing["2xl"],
  },
  appIcon: {
    width: 120,
    height: 120,
    borderRadius: 30,
  },
  title: {
    fontSize: 48,
    fontWeight: "700",
    color: GameColors.textPrimary,
    textAlign: "center",
    letterSpacing: 4,
  },
  subtitle: {
    fontSize: 24,
    fontWeight: "600",
    color: GameColors.secondary,
    textAlign: "center",
    letterSpacing: 8,
    marginTop: Spacing.xs,
  },
  buttonSection: {
    gap: Spacing.lg,
  },
  buttonWrapper: {
    width: "100%",
  },
  playButton: {
    backgroundColor: GameColors.primary,
    height: 60,
  },
  secondaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    backgroundColor: GameColors.surface,
    height: 56,
    borderRadius: BorderRadius.full,
  },
  secondaryButtonText: {
    fontSize: 18,
    fontWeight: "600",
    color: GameColors.textPrimary,
  },
  tertiaryButton: {
    alignItems: "center",
    justifyContent: "center",
    height: 48,
  },
  tertiaryButtonText: {
    fontSize: 16,
    color: GameColors.textSecondary,
  },
  decorativeGrid: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.03,
  },
  gridDot: {
    position: "absolute",
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: GameColors.textPrimary,
  },
});
