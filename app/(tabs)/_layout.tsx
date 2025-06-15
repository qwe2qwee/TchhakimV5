import { Tabs } from "expo-router";
import React, { ReactNode } from "react";
import {
  GestureResponderEvent,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

import { HapticTab } from "@/components/HapticTab";
import { IconSymbol } from "@/components/ui/IconSymbol";
import TabBarBackground from "@/components/ui/TabBarBackground";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";

function MiddleTabButton({
  children,
  onPress,
  focused,
}: {
  children: ReactNode;
  onPress?: (event: GestureResponderEvent) => void;
  focused?: boolean;
}) {
  return (
    <TouchableOpacity
      style={styles.middleButtonContainer}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={[styles.middleButton]}>
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            width: "100%",
            height: "100%",
          }}
        >
          {children}
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? "light"].tint,
        headerShown: false,
        tabBarButton: HapticTab,

        tabBarBackground: TabBarBackground,
        tabBarStyle: Platform.select({
          ios: {
            position: "absolute",
            backgroundColor: "#fff",
            borderTopWidth: 0,
            elevation: 0,
          },
          default: {
            backgroundColor: "#fff",
            borderTopWidth: 0,
            elevation: 0,
          },
        }),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarShowLabel: false,
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol
              size={28}
              name="house.fill"
              color={focused ? "#FF6E4E" : color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="Chats"
        options={{
          title: "Chats",
          tabBarShowLabel: false,
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol
              size={28}
              name="paperplane.fill"
              color={focused ? "#FF6E4E" : color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="Create"
        options={{
          headerShown: false,
          tabBarShowLabel: false,
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol
              name="plus.fill"
              color={focused ? "#FF6E4E" : "#fff"}
              size={28}
            />
          ),
          tabBarButton: (props) => (
            <MiddleTabButton
              {...props}
              focused={props.accessibilityState?.selected}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="Products"
        options={{
          title: "Products",
          tabBarShowLabel: false,
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol
              size={28}
              name="Products.fill"
              color={focused ? "#FF6E4E" : color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="Profile"
        options={{
          title: "Profile",
          tabBarShowLabel: false,
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol
              name="person.fill"
              color={focused ? "#FF6E4E" : color}
              size={36}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="home"
        options={{
          href: null, // This hides it from the tab bar
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  middleButtonContainer: {
    top: -20, // Raise above the tab bar
    justifyContent: "center",
    alignItems: "center",
  },
  middleButton: {
    width: 60,
    height: 60,
    borderRadius: 35,
    backgroundColor: "#010035",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
});
