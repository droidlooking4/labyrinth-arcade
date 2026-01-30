import React, { useEffect, useState, useCallback } from "react";
import { View, StyleSheet, ScrollView, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useFocusEffect } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import Animated, { FadeInUp } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { GameColors, Spacing, BorderRadius } from "@/constants/theme";
import { SHOP_PRICES } from "@/game/levels";
import {
  loadGameData,
  GameSaveData,
  buyPlugWithCoins,
} from "@/storage/gameStorage";

interface ShopItemProps {
  icon: keyof typeof Feather.glyphMap;
  iconColor: string;
  name: string;
  description: string;
  price: number;
  currencyType: "coins" | "gems";
  onBuy: () => void;
  canAfford: boolean;
  index: number;
}

function ShopItem({
  icon,
  iconColor,
  name,
  description,
  price,
  currencyType,
  onBuy,
  canAfford,
  index,
}: ShopItemProps) {
  return (
    <Animated.View entering={FadeInUp.delay(index * 100)}>
      <Pressable
        onPress={canAfford ? onBuy : undefined}
        style={[styles.shopItem, !canAfford && styles.disabledItem]}
      >
        <View style={[styles.itemIcon, { backgroundColor: iconColor + "20" }]}>
          <Feather name={icon} size={28} color={iconColor} />
        </View>
        <View style={styles.itemInfo}>
          <ThemedText style={styles.itemName}>{name}</ThemedText>
          <ThemedText style={styles.itemDescription}>{description}</ThemedText>
        </View>
        <View style={styles.priceContainer}>
          <View
            style={[
              styles.currencyDot,
              {
                backgroundColor:
                  currencyType === "coins"
                    ? GameColors.accent
                    : GameColors.secondary,
              },
            ]}
          />
          <ThemedText style={styles.priceText}>{price}</ThemedText>
        </View>
      </Pressable>
    </Animated.View>
  );
}

export default function ShopScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const [gameData, setGameData] = useState<GameSaveData | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadGameData().then(setGameData);
    }, [])
  );

  const handleBuyPlug = async () => {
    const result = await buyPlugWithCoins();
    if (result) {
      setGameData(result);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const canAffordPlug = (gameData?.coins ?? 0) >= SHOP_PRICES.PLUG_COIN_COST;

  return (
    <LinearGradient
      colors={[GameColors.background, "#151A3A"]}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: headerHeight + Spacing.xl,
            paddingBottom: insets.bottom + Spacing.xl,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInUp} style={styles.balanceCard}>
          <ThemedText style={styles.balanceTitle}>Your Balance</ThemedText>
          <View style={styles.balanceRow}>
            <View style={styles.balanceItem}>
              <View style={[styles.balanceIcon, { backgroundColor: GameColors.accent }]} />
              <ThemedText style={styles.balanceAmount}>
                {gameData?.coins ?? 0}
              </ThemedText>
              <ThemedText style={styles.balanceLabel}>Coins</ThemedText>
            </View>
            <View style={styles.balanceDivider} />
            <View style={styles.balanceItem}>
              <View style={[styles.balanceIcon, { backgroundColor: GameColors.secondary }]} />
              <ThemedText style={styles.balanceAmount}>
                {gameData?.gems ?? 0}
              </ThemedText>
              <ThemedText style={styles.balanceLabel}>Gems</ThemedText>
            </View>
            <View style={styles.balanceDivider} />
            <View style={styles.balanceItem}>
              <Feather name="disc" size={24} color={GameColors.pluggedOutline} />
              <ThemedText style={styles.balanceAmount}>
                {gameData?.plugs ?? 0}
              </ThemedText>
              <ThemedText style={styles.balanceLabel}>Plugs</ThemedText>
            </View>
          </View>
        </Animated.View>

        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Power-Ups</ThemedText>
          <ShopItem
            icon="disc"
            iconColor={GameColors.pluggedOutline}
            name="Hole Plug"
            description="Temporarily block a hazard hole"
            price={SHOP_PRICES.PLUG_COIN_COST}
            currencyType="coins"
            onBuy={handleBuyPlug}
            canAfford={canAffordPlug}
            index={0}
          />
        </View>

        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>How to Earn</ThemedText>
          <View style={styles.tipCard}>
            <View style={styles.tipRow}>
              <Feather name="target" size={20} color={GameColors.secondary} />
              <ThemedText style={styles.tipText}>
                Hit targets to earn 10 coins each
              </ThemedText>
            </View>
            <View style={styles.tipRow}>
              <Feather name="award" size={20} color={GameColors.accent} />
              <ThemedText style={styles.tipText}>
                Complete levels for 50 coin bonus
              </ThemedText>
            </View>
            <View style={styles.tipRow}>
              <Feather name="star" size={20} color={GameColors.primary} />
              <ThemedText style={styles.tipText}>
                Gems are earned through perfect runs
              </ThemedText>
            </View>
          </View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
  },
  balanceCard: {
    backgroundColor: GameColors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing["2xl"],
  },
  balanceTitle: {
    fontSize: 14,
    color: GameColors.textSecondary,
    textAlign: "center",
    marginBottom: Spacing.lg,
  },
  balanceRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  balanceItem: {
    alignItems: "center",
    flex: 1,
  },
  balanceIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginBottom: Spacing.sm,
  },
  balanceAmount: {
    fontSize: 28,
    fontWeight: "700",
    color: GameColors.textPrimary,
  },
  balanceLabel: {
    fontSize: 12,
    color: GameColors.textSecondary,
    marginTop: Spacing.xs,
  },
  balanceDivider: {
    width: 1,
    height: 60,
    backgroundColor: GameColors.surfaceVariant,
  },
  section: {
    marginBottom: Spacing["2xl"],
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: GameColors.textPrimary,
    marginBottom: Spacing.md,
  },
  shopItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: GameColors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  disabledItem: {
    opacity: 0.5,
  },
  itemIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.lg,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: "600",
    color: GameColors.textPrimary,
    marginBottom: Spacing.xs,
  },
  itemDescription: {
    fontSize: 14,
    color: GameColors.textSecondary,
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    backgroundColor: GameColors.surfaceVariant,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  currencyDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  priceText: {
    fontSize: 16,
    fontWeight: "600",
    color: GameColors.textPrimary,
  },
  tipCard: {
    backgroundColor: GameColors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  tipRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  tipText: {
    fontSize: 14,
    color: GameColors.textSecondary,
    flex: 1,
  },
});
