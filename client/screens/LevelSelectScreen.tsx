import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  Pressable,
  Dimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import Animated, { FadeInUp } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { GameColors, Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { LEVELS, LevelConfig, SHOP_PRICES } from "@/game/levels";
import { loadGameData, GameSaveData, unlockLevelWithGems } from "@/storage/gameStorage";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = (SCREEN_WIDTH - Spacing.xl * 3) / 2;

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface LevelCardProps {
  level: LevelConfig;
  index: number;
  isUnlocked: boolean;
  progress: number;
  onPlay: () => void;
  onUnlock: () => void;
  canUnlock: boolean;
}

function LevelCard({
  level,
  index,
  isUnlocked,
  progress,
  onPlay,
  onUnlock,
  canUnlock,
}: LevelCardProps) {
  const totalTargets = level.targetSequence.length;
  const stars = Math.floor((progress / totalTargets) * 3);

  return (
    <Animated.View entering={FadeInUp.delay(index * 100)}>
      <Pressable
        onPress={isUnlocked ? onPlay : canUnlock ? onUnlock : undefined}
        style={[
          styles.levelCard,
          !isUnlocked && styles.lockedCard,
        ]}
      >
        <LinearGradient
          colors={
            isUnlocked
              ? level.theme.backgroundGradient
              : [GameColors.surface, GameColors.surfaceVariant]
          }
          style={styles.cardGradient}
        >
          <View style={styles.cardContent}>
            <View style={styles.levelHeader}>
              <ThemedText style={styles.levelNumber}>
                {index + 1}
              </ThemedText>
              {!isUnlocked ? (
                <Feather name="lock" size={20} color={GameColors.textSecondary} />
              ) : null}
            </View>
            
            <ThemedText
              style={[
                styles.levelName,
                !isUnlocked && styles.lockedText,
              ]}
            >
              {level.name}
            </ThemedText>
            
            {isUnlocked ? (
              <View style={styles.starsRow}>
                {[0, 1, 2].map((i) => (
                  <Feather
                    key={i}
                    name="star"
                    size={18}
                    color={i < stars ? GameColors.accent : GameColors.surfaceVariant}
                  />
                ))}
              </View>
            ) : (
              <View style={styles.unlockCost}>
                <View style={[styles.gemIcon, { backgroundColor: GameColors.secondary }]} />
                <ThemedText style={styles.costText}>
                  {SHOP_PRICES.UNLOCK_LEVEL_GEM_COST}
                </ThemedText>
              </View>
            )}
            
            <View style={styles.holesPreview}>
              {level.holes.slice(0, 6).map((hole, i) => (
                <View
                  key={hole.id}
                  style={[
                    styles.previewHole,
                    {
                      left: hole.x * 80,
                      top: hole.y * 40,
                      backgroundColor:
                        hole.type === "target"
                          ? level.theme.primaryColor
                          : GameColors.hazardHole,
                      borderColor:
                        hole.type === "hazard"
                          ? GameColors.hazardOutline
                          : "transparent",
                    },
                  ]}
                />
              ))}
            </View>
          </View>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

export default function LevelSelectScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation<NavigationProp>();
  const [gameData, setGameData] = useState<GameSaveData | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadGameData().then(setGameData);
    }, [])
  );

  const handlePlayLevel = (levelId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate("Game", { levelId });
  };

  const handleUnlockLevel = async (levelId: string) => {
    if (!gameData) return;
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const result = await unlockLevelWithGems(levelId);
    if (result) {
      setGameData(result);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const renderLevel = ({ item, index }: { item: LevelConfig; index: number }) => {
    const isUnlocked = gameData?.unlockedLevels.includes(item.id) ?? false;
    const progress = gameData?.levelProgress[item.id] ?? 0;
    const canUnlock = (gameData?.gems ?? 0) >= SHOP_PRICES.UNLOCK_LEVEL_GEM_COST;

    return (
      <LevelCard
        level={item}
        index={index}
        isUnlocked={isUnlocked}
        progress={progress}
        onPlay={() => handlePlayLevel(item.id)}
        onUnlock={() => handleUnlockLevel(item.id)}
        canUnlock={canUnlock}
      />
    );
  };

  return (
    <LinearGradient
      colors={[GameColors.background, "#151A3A"]}
      style={styles.container}
    >
      <FlatList
        data={LEVELS}
        renderItem={renderLevel}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingTop: headerHeight + Spacing.xl,
            paddingBottom: insets.bottom + Spacing.xl,
          },
        ]}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: Spacing.xl,
    gap: Spacing.lg,
  },
  row: {
    gap: Spacing.lg,
  },
  levelCard: {
    width: CARD_WIDTH,
    height: CARD_WIDTH * 1.3,
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
  },
  lockedCard: {
    opacity: 0.7,
  },
  cardGradient: {
    flex: 1,
    padding: Spacing.md,
  },
  cardContent: {
    flex: 1,
  },
  levelHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  levelNumber: {
    fontSize: 32,
    fontWeight: "700",
    color: GameColors.textPrimary,
  },
  levelName: {
    fontSize: 14,
    fontWeight: "600",
    color: GameColors.textPrimary,
    marginBottom: Spacing.sm,
  },
  lockedText: {
    color: GameColors.textSecondary,
  },
  starsRow: {
    flexDirection: "row",
    gap: 4,
    marginBottom: Spacing.md,
  },
  unlockCost: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  gemIcon: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  costText: {
    fontSize: 14,
    fontWeight: "600",
    color: GameColors.secondary,
  },
  holesPreview: {
    flex: 1,
    position: "relative",
    opacity: 0.6,
  },
  previewHole: {
    position: "absolute",
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1,
  },
});
