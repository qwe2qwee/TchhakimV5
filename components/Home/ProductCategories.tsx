import { CATEGORIES } from "@/constants";
import { useAuthData } from "@/hooks/useAuth";
import { Category } from "@/types/home";
import { useRouter } from "expo-router";
import React, { useCallback } from "react";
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

// ⚙️ Responsive sizing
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
  const { lang } = useAuthData();
  const sizes = getResponsiveSizes();

  // ✅ التنقل للصفحة عند الضغط
  const handleCategoryPress = useCallback(
    (item: Category) => {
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

  // ✅ عرض كل عنصر تصنيف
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
        activeOpacity={0.6}
        accessible={true}
        accessibilityLabel={`اختر ${item.title[lang]}`}
        accessibilityRole="button"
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
            style={{
              width: sizes.iconImageSize,
              height: sizes.iconImageSize,
              tintColor: "#333333",
            }}
            resizeMode="contain"
            defaultSource={require("@/assets/images/fallback.png")} // Fallback محلي في حالة الفشل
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
        data={CATEGORIES}
        renderItem={renderCategoryItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{
          paddingRight: sizes.horizontalPadding,
        }}
      />
    </View>
  );
};

// 🎨 الأنماط
const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
    backgroundColor: "#fff",
  },
  categoryContainer: {
    alignItems: "center",
    marginRight: 1,
  },
  categoryButton: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  iconContainer: {
    backgroundColor: "#F3F3F3",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#F0F0F0",
  },
  categoryTitle: {
    fontWeight: "600",
    color: "#333333",
    textAlign: "center",
    fontFamily: "zainBold",
  },
});

export default ProductCategories;
