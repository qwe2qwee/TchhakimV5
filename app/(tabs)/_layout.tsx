import {
  TabList,
  Tabs,
  TabSlot,
  TabTrigger,
  TabTriggerSlotProps,
} from "expo-router/ui";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { IconSymbol } from "@/components/ui/IconSymbol";
import { useTabBarHeight } from "@/hooks/TabBarHeightContext";
import { useAuth } from "@/hooks/useAuth";
import { useResponsive } from "@/hooks/useResponsive";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// تحديث props للـ MiddleTabButton
interface MiddleTabButtonProps
  extends React.PropsWithChildren,
    TabTriggerSlotProps {
  icon: (props: { color: string; size: number }) => React.ReactNode;
}

const MiddleTabButton = React.forwardRef<View, MiddleTabButtonProps>(
  (props, ref) => {
    const { isSmallScreen, isMediumScreen, isLargeScreen } = useResponsive();

    const filteredProps = Object.fromEntries(
      Object.entries(props).filter(([_, value]) => value !== null)
    );

    // تحديد حجم الأيقونة والزر حسب الشاشة
    const getIconSize = () => {
      if (isSmallScreen) return 24;
      if (isMediumScreen) return 28;
      return 32; // للشاشات الكبيرة
    };

    const getButtonSize = () => {
      if (isSmallScreen) return { width: 50, height: 50, borderRadius: 25 };
      if (isMediumScreen) return { width: 50, height: 50, borderRadius: 30 };
      return { width: 60, height: 60, borderRadius: 35 }; // للشاشات الكبيرة
    };

    const getTopOffset = () => {
      if (isSmallScreen) return -15;
      if (isMediumScreen) return -20;
      return -25; // للشاشات الكبيرة
    };

    return (
      <TouchableOpacity
        ref={ref}
        {...filteredProps}
        style={[styles.middleButtonContainer, { top: getTopOffset() }]}
        activeOpacity={0.8}
      >
        <View style={[styles.middleButton, getButtonSize()]}>
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              width: "100%",
              height: "100%",
            }}
          >
            {props.icon({
              color: props.isFocused ? "#FF6E4E" : "#fff",
              size: getIconSize(),
            })}
          </View>
        </View>
      </TouchableOpacity>
    );
  }
);
MiddleTabButton.displayName = "MiddleTabButton";

// مكون زر تاب عادي
interface CustomTabButtonProps
  extends React.PropsWithChildren,
    TabTriggerSlotProps {
  iconName: string;
  title: string;
}

const CustomTabButton = React.forwardRef<View, CustomTabButtonProps>(
  (props, ref) => {
    const { isSmallScreen, isMediumScreen, isLargeScreen } = useResponsive();

    const filteredProps = Object.fromEntries(
      Object.entries(props).filter(([_, value]) => value !== null)
    );

    // تحديد حجم الأيقونة حسب الشاشة
    const getIconSize = () => {
      if (isSmallScreen) return 22;
      if (isMediumScreen) return 26;
      return 30; // للشاشات الكبيرة
    };

    return (
      <TouchableOpacity
        ref={ref}
        {...filteredProps}
        style={[
          styles.tabButton,
          isSmallScreen && styles.tabButtonSmall,
          isMediumScreen && styles.tabButtonMedium,
          isLargeScreen && styles.tabButtonLarge,
        ]}
      >
        <IconSymbol
          size={getIconSize()}
          name={props.iconName as any}
          color={props.isFocused ? "#FF6E4E" : "#64748B"}
        />
        <Text
          style={[
            styles.tabTitle,
            props.isFocused && styles.tabTitleFocused,
            isSmallScreen && styles.tabTitleSmall,
            isMediumScreen && styles.tabTitleMedium,
            isLargeScreen && styles.tabTitleLarge,
          ]}
        >
          {props.title}
        </Text>
      </TouchableOpacity>
    );
  }
);
CustomTabButton.displayName = "CustomTabButton";

// دالة للحصول على النص المترجم
const getTranslation = (lang: string, key: string) => {
  const translations: { [key: string]: { [lang: string]: string } } = {
    home: {
      ar: "الرئيسية",
      en: "Home",
      fr: "Accueil",
    },
    chats: {
      ar: "المحادثات",
      en: "Chats",
      fr: "Discussions",
    },
    products: {
      ar: "المنتجات",
      en: "Products",
      fr: "Produits",
    },
    profile: {
      ar: "الملف الشخصي",
      en: "Profile",
      fr: "Profil",
    },
  };

  return translations[key]?.[lang] || translations[key]?.["en"] || key;
};

export default function TabLayout() {
  const { lang } = useAuth();
  const { isSmallScreen, isMediumScreen, isLargeScreen, width, height } =
    useResponsive();

  const insets = useSafeAreaInsets();
  const { setHeight } = useTabBarHeight(); // 🆕 ناخذ setter من الكونتكست

  return (
    <Tabs>
      <TabSlot />

      {/* Custom Tab Bar */}
      <View
        style={[
          styles.customTabBar,
          { paddingBottom: insets.bottom },
          isSmallScreen && styles.customTabBarSmall,
          isMediumScreen && styles.customTabBarMedium,
          isLargeScreen && styles.customTabBarLarge,
        ]}
        onLayout={(event) => {
          const { height } = event.nativeEvent.layout;
          setHeight(height + insets.bottom); // 🆕 نخزن الارتفاع في الكونتكست
        }}
      >
        {/* Home Tab */}
        <TabTrigger name="index" href="/" asChild>
          <CustomTabButton
            iconName="house.fill"
            title={getTranslation(lang, "home")}
          />
        </TabTrigger>

        {/* Chats Tab */}
        <TabTrigger name="Chats" href="/Chats" asChild>
          <CustomTabButton
            iconName="paperplane.fill"
            title={getTranslation(lang, "chats")}
          />
        </TabTrigger>

        {/* Create Tab (Middle Button) */}
        <TabTrigger name="Create" href="/Create" asChild>
          <MiddleTabButton
            icon={({ color, size }) => (
              <IconSymbol name="plus.fill" color={color} size={size} />
            )}
          />
        </TabTrigger>

        {/* Products Tab */}
        <TabTrigger name="Products" href="/Products" asChild>
          <CustomTabButton
            iconName="Products.fill"
            title={getTranslation(lang, "products")}
          />
        </TabTrigger>

        {/* Profile Tab */}
        <TabTrigger name="Profile" href="/Profile" asChild>
          <CustomTabButton
            iconName="person.fill"
            title={getTranslation(lang, "profile")}
          />
        </TabTrigger>
      </View>

      {/* Hidden Tab List للتعريف فقط */}
      <TabList
        style={{
          display: "none",
          backgroundColor: "red",
        }}
      >
        <TabTrigger name="index" href="/" />
        <TabTrigger name="Chats" href="/Chats" />
        <TabTrigger name="Create" href="/Create" />
        <TabTrigger name="Products" href="/Products" />
        <TabTrigger name="Profile" href="/Profile" />
      </TabList>
    </Tabs>
  );
}

const styles = StyleSheet.create({
  // Tab Bar الأساسي
  customTabBar: {
    flexDirection: "row",
    backgroundColor: "#FFF",
    justifyContent: "space-around",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#e5e5e5",
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },

  // Tab Bar للشاشات الصغيرة
  customTabBarSmall: {
    paddingVertical: 4,
    paddingHorizontal: 6,
  },

  // Tab Bar للشاشات المتوسطة
  customTabBarMedium: {
    paddingVertical: 2,
    paddingHorizontal: 10,
  },

  // Tab Bar للشاشات الكبيرة
  customTabBarLarge: {
    paddingVertical: 3,
    paddingHorizontal: 5,
  },

  // زر التاب الأساسي
  tabButton: {
    flex: 1,
    alignItems: "center",
  },

  // زر التاب للشاشات الصغيرة
  tabButtonSmall: {
    paddingVertical: 4,
  },

  // زر التاب للشاشات المتوسطة
  tabButtonMedium: {
    paddingVertical: 6,
  },

  // زر التاب للشاشات الكبيرة
  tabButtonLarge: {
    paddingVertical: 10,
  },

  // عنوان التاب الأساسي
  tabTitle: {
    fontWeight: "600",
    marginTop: 2,
    color: "#64748B",
  },

  // عنوان التاب للشاشات الصغيرة
  tabTitleSmall: {
    fontSize: 10,
    marginTop: 1,
  },

  // عنوان التاب للشاشات المتوسطة
  tabTitleMedium: {
    fontSize: 10,
    marginTop: 2,
  },

  // عنوان التاب للشاشات الكبيرة
  tabTitleLarge: {
    fontSize: 11,
    marginTop: 3,
  },

  tabTitleFocused: {
    color: "#FF6E4E",
  },

  // زر الوسط
  middleButtonContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  middleButton: {
    position: "relative",
    backgroundColor: "#010035",
    justifyContent: "center",
    alignItems: "center",
  },
  middleButtonFocused: {
    backgroundColor: "#FF6E4E",
    transform: [{ scale: 1.1 }],
  },
});
