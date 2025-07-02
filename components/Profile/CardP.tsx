import { icons } from "@/constants";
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

// Define translations for ar, en, and fr
const translations: Record<Language, Record<string, string>> = {
  en: {
    myInfo: "My Information",
    likes: "Likes",
    address: "Address",
    about: "About Tashkem",
    shareApp: "Share App",
    terms: "Terms and Conditions",
    language: "Language",
    support: "Support",
  },
  ar: {
    myInfo: "معلوماتي",
    likes: "اعجبني",
    address: "العنوان",
    about: "عن تشكم",
    shareApp: "مشاركة التطبيق",
    terms: "السياسة والشروط والأحكام",
    language: "اللغة",
    support: "الدعم الفني",
  },
  fr: {
    myInfo: "Mes Informations",
    likes: "J'aime",
    address: "Adresse",
    about: "À propos de Tashkem",
    shareApp: "Partager l'application",
    terms: "Conditions générales",
    language: "Langue",
    support: "Assistance",
  },
};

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
    to: "screens/TchackimIntroPage", // Root path for home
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
  const t = translations[language];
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
        console.log(`Hiding item: ${item.id}`);
        return false;
      }

      // Check authentication requirement
      if (item.requiresAuth && !isAuthenticated) {
        console.log(`Item ${item.id} requires auth but user not authenticated`);
        return false;
      }

      // Check if item is enabled
      if (!item.enabled) {
        console.log(`Item ${item.id} is disabled`);
        return false;
      }

      // Check future items visibility
      if (item.section === "future" && !showFutureItems) {
        console.log(
          `Future item ${item.id} hidden (showFutureItems: ${showFutureItems})`
        );
        return false;
      }

      console.log(`Including item: ${item.id} -> ${item.to}`);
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

    console.log("Final grouped items:", groupedItems);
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
    console.log(`CardP: Item pressed - ${item.id} -> ${item.to}`);

    if (onItemPress) {
      onItemPress(item.id, item.to);
    }
  };

  // Render menu section
  const renderMenuSection = (items: MenuItem[], sectionKey: string) => {
    if (!items || items.length === 0) {
      console.log(`No items to render for section: ${sectionKey}`);
      return null;
    }

    console.log(`Rendering section ${sectionKey} with ${items.length} items`);

    return (
      <View key={sectionKey} style={styles.section}>
        {items.map((item, index) => (
          <ListC
            key={`${sectionKey}-${item.id}-${index}`}
            icon={item.icon}
            title={item.title}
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
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    backgroundColor: "transparent",
    borderRadius: 12,
    marginBottom: 16,
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#D2D2D2",
  },
  section: {
    marginBottom: 8,
  },
});

export default CardP;

// Export utilities for external use
export { menuConfig, translations };
export type { CardPProps, Language, MenuItem };
