import { icons } from "@/constants";
import { useAuthStore } from "@/stores/useAuthStore";
import { Category } from "@/types/home";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Dimensions,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width: screenWidth } = Dimensions.get("window");

// Dynamic sizing based on screen width
const getResponsiveSizes = () => {
  const isSmallDevice = screenWidth < 350;
  const isMediumDevice = screenWidth < 400;

  return {
    categoryWidth: isSmallDevice ? 50 : isMediumDevice ? 55 : 60,
    iconSize: isSmallDevice ? 46 : isMediumDevice ? 50 : 56,
    iconImageSize: isSmallDevice ? 22 : isMediumDevice ? 25 : 28,
    fontSize: isSmallDevice ? 9 : isMediumDevice ? 10 : 11,
    lineHeight: isSmallDevice ? 11 : isMediumDevice ? 13 : 14,
    marginTop: isSmallDevice ? 6 : 8,
    horizontalPadding: isSmallDevice ? 12 : isMediumDevice ? 15 : 17,
    itemSpacing: isSmallDevice ? 6 : isMediumDevice ? 8 : 12,
  };
};

const ProductCategories: React.FC = () => {
  const router = useRouter();
  const lang = useAuthStore((state) => state.lang);
  const sizes = getResponsiveSizes();

  // Enhanced categories with better organization
  const [categories] = useState<Category[]>([
    {
      id: 1,
      imageUrl: icons.devices,
      title: { ar: "الأجهزة", en: "Devices", fr: "Appareils" },
      category: "devices",
    },
    {
      id: 2,
      imageUrl: icons.real_estate,
      title: { ar: "العقارات", en: "Real Estate", fr: "Immobilier" },
      category: "real_estate",
    },
    {
      id: 3,
      imageUrl: icons.cars,
      title: { ar: "السيارات", en: "Cars", fr: "Voitures" },
      category: "cars",
    },
    {
      id: 4,
      imageUrl: icons.home_appliance,
      title: {
        ar: "أدوات منزلية",
        en: "Home Appliances",
        fr: "Électroménager",
      },
      category: "home_appliance",
    },
    {
      id: 5,
      imageUrl: icons.jobs,
      title: { ar: "اعمال", en: "Jobs", fr: "Emplois" },
      category: "jobs",
    },
    {
      id: 6,
      imageUrl: icons.personal_items,
      title: {
        ar: "مستلزمات",
        en: "Personal Items",
        fr: "Articles Personnels",
      },
      category: "personal_items",
    },
  ]);

  // Memoize navigation handler
  const handleCategoryPress = useMemo(
    () => (item: Category) => {
      router.push({
        pathname: "/screens/Categories",
        params: {
          category: item.category,
          title: item.title[lang],
          id: item.id.toString(),
        },
      });
    },
    [router, lang]
  );

  const renderCategoryItem = ({
    item,
    index,
  }: {
    item: Category;
    index: number;
  }) => (
    <View
      style={[
        styles.categoryContainer,
        {
          marginLeft: index === 0 ? sizes.horizontalPadding : sizes.itemSpacing,
          width: sizes.categoryWidth,
        },
      ]}
    >
      <TouchableOpacity
        style={styles.categoryButton}
        onPress={() => handleCategoryPress(item)}
        activeOpacity={0.8}
      >
        <View
          style={[
            styles.iconContainer,
            {
              width: sizes.iconSize,
              height: sizes.iconSize,
              borderRadius: sizes.iconSize / 2,
            },
          ]}
        >
          <Image
            source={item.imageUrl}
            style={[
              styles.categoryIcon,
              {
                width: sizes.iconImageSize,
                height: sizes.iconImageSize,
              },
            ]}
            resizeMode="contain"
          />
        </View>
      </TouchableOpacity>
      <Text
        style={[
          styles.categoryTitle,
          {
            marginTop: sizes.marginTop,
            fontSize: sizes.fontSize,
            lineHeight: sizes.lineHeight,
          },
        ]}
        numberOfLines={2}
      >
        {item.title[lang]}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={categories}
        renderItem={renderCategoryItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={[
          styles.listContainer,
          { paddingRight: sizes.horizontalPadding },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
    backgroundColor: "#fff",
  },
  listContainer: {
    // paddingRight will be set dynamically
  },
  categoryContainer: {
    alignItems: "center",
    marginRight: 1,
    // width will be set dynamically
  },
  categoryButton: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  iconContainer: {
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#F0F0F0",
    // width, height, borderRadius will be set dynamically
  },
  categoryIcon: {
    tintColor: "#333333",
    // width, height will be set dynamically
  },
  categoryTitle: {
    fontWeight: "600",
    color: "#333333",
    textAlign: "center",
    fontFamily: "zainBold",
    // marginTop, fontSize, lineHeight will be set dynamically
  },
});

export default ProductCategories;
