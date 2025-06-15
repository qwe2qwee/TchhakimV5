import { icons } from "@/constants";
import { useAuthStore } from "@/stores/useAuthStore";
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

interface Category {
  id: number;
  imageUrl: any;
  title: { ar: string; en: string; fr: string };
  category: string;
  gradient?: string[];
}

const ProductCategories: React.FC = () => {
  const router = useRouter();
  const lang = useAuthStore((state) => state.lang);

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
        pathname: "/screens/[id]",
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
      style={[styles.categoryContainer, { marginLeft: index === 0 ? 17 : 12 }]}
    >
      <TouchableOpacity
        style={styles.categoryButton}
        onPress={() => handleCategoryPress(item)}
        activeOpacity={0.8}
      >
        <View style={styles.iconContainer}>
          <Image
            source={item.imageUrl}
            style={styles.categoryIcon}
            resizeMode="contain"
          />
        </View>
      </TouchableOpacity>
      <Text style={styles.categoryTitle} numberOfLines={2}>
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
        contentContainerStyle={styles.listContainer}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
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
    paddingRight: 20,
  },
  categoryContainer: {
    alignItems: "center",
    width: 60,
    marginRight: 1,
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
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#F0F0F0",
  },
  categoryIcon: {
    width: 28,
    height: 28,
    tintColor: "#333333",
  },
  categoryTitle: {
    marginTop: 8,
    fontSize: 11,
    fontWeight: "600",
    color: "#333333",
    textAlign: "center",
    lineHeight: 14,
    fontFamily: "zainBold",
  },
  separator: {
    width: 8,
  },
});

export default ProductCategories;
