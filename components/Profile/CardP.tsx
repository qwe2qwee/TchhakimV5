import { icons } from "@/constants";
import { translationsProfile } from "@/constants/langs/ProfileLang";
import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import ListC from "./ListC";

// Define language type for better type safety
type Language = "en" | "ar" | "fr";

// Define menu item interface
interface MenuItem {
  id: string;
  icon: number;
  title: string;
  to: string;
  requiresAuth?: boolean;
  enabled?: boolean;
  section: "user" | "general" | "future";
  priority?: number;
}

// Updated configuration object with proper navigation paths
const menuConfig: Record<string, Omit<MenuItem, "title">> = {
  myInfo: {
    id: "myInfo",
    icon: icons.lprofile,
    to: "screens/EditProfile", // Remove leading slash
    requiresAuth: true,
    enabled: true,
    section: "user",
    priority: 1,
  },
  likes: {
    id: "likes",
    icon: icons.llove,
    to: "screens/Likes", // Remove leading slash
    requiresAuth: true,
    enabled: true,
    section: "user",
    priority: 2,
  },
  address: {
    id: "address",
    icon: icons.llocation,
    to: "screens/CityNeighborhoodPicker", // Remove leading slash
    requiresAuth: true,
    enabled: true,
    section: "user",
    priority: 3,
  },
  terms: {
    id: "terms",
    icon: icons.lfile,
    to: "screens/TermsPage", // Expo Router group syntax
    requiresAuth: false,
    enabled: true,
    section: "general",
    priority: 1,
  },
  language: {
    id: "language",
    icon: icons.llang,
    to: "screens/ChangeLang", // Remove leading slash
    requiresAuth: false,
    enabled: true,
    section: "general",
    priority: 2,
  },
  about: {
    id: "about",
    icon: icons.llogo,
    to: "screens/AboutTchakam", // Root path for home
    requiresAuth: false,
    enabled: true, // Enable for testing
    section: "future",
    priority: 1,
  },
  shareApp: {
    id: "shareApp",
    icon: icons.lshare,
    to: "/", // Root path for home
    requiresAuth: false,
    enabled: true, // Enable for testing
    section: "future",
    priority: 2,
  },
  support: {
    id: "support",
    icon: icons.lsupport,
    to: "screens/Support", // Root path for home
    requiresAuth: false,
    enabled: true, // Enable for testing
    section: "future",
    priority: 3,
  },
};

// Define props interface
interface CardPProps {
  UserId?: string | null;
  language: Language;
  customMenuItems?: MenuItem[];
  hiddenItems?: string[];
  enabledItems?: string[];
  onItemPress?: (itemId: string, to: string) => void;
  containerStyle?: object;
  showFutureItems?: boolean;
}

const CardP: React.FC<CardPProps> = ({
  UserId,
  language,
  customMenuItems = [],
  hiddenItems = [],
  enabledItems = [],
  onItemPress,
  containerStyle,
  showFutureItems = false,
}) => {
  const t = translationsProfile[language];
  const isAuthenticated = Boolean(UserId);

  // Generate menu items with memoization for performance
  const menuItems = useMemo(() => {
    // Create base menu items from config
    const baseItems: MenuItem[] = Object.entries(menuConfig).map(
      ([key, config]) => ({
        ...config,
        title: t[key as keyof typeof t] || key,
        enabled: enabledItems.includes(key) || config.enabled,
      })
    );

    // Add custom menu items
    const allItems = [...baseItems, ...customMenuItems];

    // Filter items based on conditions
    const filteredItems = allItems.filter((item) => {
      // Hide items in hiddenItems array
      if (hiddenItems.includes(item.id)) {
        return false;
      }

      // Check authentication requirement
      if (item.requiresAuth && !isAuthenticated) {
        return false;
      }

      // Check if item is enabled
      if (!item.enabled) {
        return false;
      }

      // Check future items visibility
      if (item.section === "future" && !showFutureItems) {
        return false;
      }

      return true;
    });

    // Group and sort items by section and priority
    const groupedItems = filteredItems.reduce((acc, item) => {
      if (!acc[item.section]) acc[item.section] = [];
      acc[item.section].push(item);
      return acc;
    }, {} as Record<string, MenuItem[]>);

    // Sort items within each section by priority
    Object.keys(groupedItems).forEach((section) => {
      groupedItems[section].sort(
        (a, b) => (a.priority || 0) - (b.priority || 0)
      );
    });

    return groupedItems;
  }, [
    t,
    isAuthenticated,
    customMenuItems,
    hiddenItems,
    enabledItems,
    showFutureItems,
  ]);

  // Handle item press
  const handleItemPress = (item: MenuItem) => {
    if (onItemPress) {
      onItemPress(item.id, item.to);
    }
  };

  // Render menu section
  const renderMenuSection = (items: MenuItem[], sectionKey: string) => {
    if (!items || items.length === 0) {
      return null;
    }

    return (
      <View key={sectionKey} style={styles.section}>
        {items.map((item, index) => (
          <ListC
            key={`${sectionKey}-${item.id}-${index}`}
            icon={item.icon}
            title={item.title}
            id={item.id}
            to={item.to}
            language={language}
            onPress={() => handleItemPress(item)}
            disabled={!item.enabled}
            showArrow={true}
            testID={`menu-item-${item.id}`}
          />
        ))}
      </View>
    );
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {/* Render sections in order: user, general, future */}
      {renderMenuSection(menuItems.user || [], "user")}
      {renderMenuSection(menuItems.general || [], "general")}
      {showFutureItems && renderMenuSection(menuItems.future || [], "future")}
    </View>
  );
};

// Styles using StyleSheet for better performance
const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 8,
    paddingTop: 2,
    marginHorizontal: 18,
    paddingBottom: 0,
    borderRadius: 12,
    marginBottom: 40,
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#D2D2D2",
  },
  section: {
    marginBottom: 0,
  },
});

export default CardP;

// Export utilities for external use
export { menuConfig, translationsProfile };
export type { CardPProps, Language, MenuItem };
