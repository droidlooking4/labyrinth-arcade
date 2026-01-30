import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { GameColors } from "@/constants/theme";

import HomeScreen from "@/screens/HomeScreen";
import LevelSelectScreen from "@/screens/LevelSelectScreen";
import GameScreen from "@/screens/GameScreen";
import ShopScreen from "@/screens/ShopScreen";

export type RootStackParamList = {
  Home: undefined;
  LevelSelect: undefined;
  Game: { levelId: string };
  Shop: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator
      screenOptions={{
        ...screenOptions,
        contentStyle: {
          backgroundColor: GameColors.background,
        },
      }}
    >
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="LevelSelect"
        component={LevelSelectScreen}
        options={{
          headerTitle: "Levels",
        }}
      />
      <Stack.Screen
        name="Game"
        component={GameScreen}
        options={{
          headerShown: false,
          gestureEnabled: false,
        }}
      />
      <Stack.Screen
        name="Shop"
        component={ShopScreen}
        options={{
          headerTitle: "Shop",
        }}
      />
    </Stack.Navigator>
  );
}
