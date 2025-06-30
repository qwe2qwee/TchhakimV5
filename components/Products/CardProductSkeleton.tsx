import React, { useEffect, useRef } from "react";
import { Animated, Dimensions, StyleSheet, View } from "react-native";

const { width: screenWidth } = Dimensions.get("window");

const CardProductSkeleton = () => {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const pulse = () => {
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ]).start(() => pulse());
    };
    pulse();
  }, [opacity]);

  return (
    <View style={styles.cardContainer}>
      {/* UserTop Skeleton */}
      <View style={styles.userTopContainer}>
        <View style={styles.userSection}>
          <Animated.View style={[styles.profileImage, { opacity }]} />
          <View style={styles.userTextContainer}>
            <Animated.View style={[styles.userName, { opacity }]} />
            <View style={styles.userMeta}>
              <Animated.View style={[styles.metaLine, { opacity }]} />
              <Animated.View
                style={[styles.metaLine, { opacity, width: 50 }]}
              />
            </View>
          </View>
        </View>
        <View style={styles.actions}>
          <Animated.View style={[styles.actionBtn, { opacity }]} />
          <Animated.View style={[styles.actionBtn, { opacity }]} />
        </View>
      </View>

      {/* CardPP Skeleton */}
      <View style={styles.cardContent}>
        <View style={styles.infoSection}>
          <Animated.View style={[styles.titleLine, { opacity }]} />
          <Animated.View style={[styles.descLine, { opacity }]} />
          <Animated.View style={[styles.priceTag, { opacity }]} />
        </View>
        <View style={styles.imageSection}>
          <Animated.View style={[styles.productImage, { opacity }]} />
          <Animated.View style={[styles.viewBadge, { opacity }]} />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: "#fff",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    marginHorizontal: 4,
    marginBottom: 16,
    overflow: "hidden",
  },
  userTopContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 20,
  },
  userSection: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#e5e7eb",
    marginRight: 10,
  },
  userTextContainer: {
    flex: 1,
    justifyContent: "center",
  },
  userName: {
    width: 120,
    height: 14,
    borderRadius: 4,
    backgroundColor: "#e5e7eb",
    marginBottom: 8,
  },
  userMeta: {
    flexDirection: "row",
    gap: 10,
  },
  metaLine: {
    height: 10,
    width: 60,
    borderRadius: 4,
    backgroundColor: "#e5e7eb",
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
  actionBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f3f4f6",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },

  cardContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 20,
  },
  infoSection: {
    flex: 1,
    paddingRight: 20,
  },
  titleLine: {
    width: "80%",
    height: 16,
    borderRadius: 6,
    backgroundColor: "#e5e7eb",
    marginBottom: 10,
  },
  descLine: {
    width: "100%",
    height: 12,
    borderRadius: 6,
    backgroundColor: "#e5e7eb",
    marginBottom: 20,
  },
  priceTag: {
    width: 100,
    height: 30,
    borderRadius: 8,
    backgroundColor: "#FF5C39",
  },
  imageSection: {
    alignItems: "center",
    justifyContent: "space-between",
  },
  productImage: {
    width: screenWidth > 380 ? 120 : 110,
    height: screenWidth > 380 ? 120 : 110,
    borderRadius: 15,
    backgroundColor: "#e5e7eb",
    marginBottom: 12,
  },
  viewBadge: {
    width: 60,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#f3f4f6",
  },
});

export default CardProductSkeleton;
