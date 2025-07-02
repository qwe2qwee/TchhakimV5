import React, { useEffect, useRef } from "react";
import { Animated, Dimensions, StyleSheet, View } from "react-native";

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: any;
}

// مكون Skeleton أساسي مع تأثير الانزلاق
const SkeletonPlaceholder: React.FC<SkeletonProps> = ({
  width = "100%",
  height = 20,
  borderRadius = 4,
  style,
}) => {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: false,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: false,
        }),
      ])
    );
    animation.start();

    return () => animation.stop();
  }, [animatedValue]);

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width,
          height,
          borderRadius,
          opacity,
        },
        style,
      ]}
    />
  );
};

// مكون ProfileSkeleton الرئيسي
const ProfileSkeleton: React.FC = () => {
  return (
    <View style={styles.container}>
      {/* صورة الملف الشخصي */}
      <View style={styles.profileImageSection}>
        <SkeletonPlaceholder
          width={100}
          height={100}
          borderRadius={50}
          style={styles.profileImage}
        />
        <SkeletonPlaceholder
          width={120}
          height={16}
          borderRadius={8}
          style={styles.userName}
        />
      </View>

      {/* حقول النموذج */}
      <View style={styles.formSection}>
        {/* حقل الاسم */}
        <View style={styles.fieldContainer}>
          <SkeletonPlaceholder width={60} height={14} borderRadius={4} />
          <SkeletonPlaceholder
            width="100%"
            height={50}
            borderRadius={8}
            style={styles.inputField}
          />
        </View>

        {/* حقل البريد الإلكتروني */}
        <View style={styles.fieldContainer}>
          <SkeletonPlaceholder width={80} height={14} borderRadius={4} />
          <SkeletonPlaceholder
            width="100%"
            height={50}
            borderRadius={8}
            style={styles.inputField}
          />
        </View>

        {/* حقل رقم الجوال */}
        <View style={styles.fieldContainer}>
          <SkeletonPlaceholder width={70} height={14} borderRadius={4} />
          <SkeletonPlaceholder
            width="100%"
            height={50}
            borderRadius={8}
            style={styles.inputField}
          />
        </View>

        {/* حقل الجنس */}
        <View style={styles.fieldContainer}>
          <SkeletonPlaceholder width={50} height={14} borderRadius={4} />
          <View style={styles.genderContainer}>
            <SkeletonPlaceholder width={80} height={40} borderRadius={20} />
            <SkeletonPlaceholder width={80} height={40} borderRadius={20} />
          </View>
        </View>

        {/* حقل تاريخ الميلاد */}
        <View style={styles.fieldContainer}>
          <SkeletonPlaceholder width={90} height={14} borderRadius={4} />
          <SkeletonPlaceholder
            width="100%"
            height={50}
            borderRadius={8}
            style={styles.inputField}
          />
        </View>
      </View>

      {/* زر الحفظ */}
      <View style={styles.saveButtonContainer}>
        <SkeletonPlaceholder
          width="100%"
          height={50}
          borderRadius={25}
          style={styles.saveButton}
        />
      </View>
    </View>
  );
};

// إصدار أكثر تفصيلاً مع تأثيرات متقدمة
export const ProfileSkeletonAdvanced: React.FC = () => {
  const shimmerAnimatedValue = useRef(new Animated.Value(0)).current;
  const { width: screenWidth } = Dimensions.get("window");

  useEffect(() => {
    const shimmerAnimation = Animated.loop(
      Animated.timing(shimmerAnimatedValue, {
        toValue: 1,
        duration: 1500,
        useNativeDriver: true,
      })
    );
    shimmerAnimation.start();

    return () => shimmerAnimation.stop();
  }, [shimmerAnimatedValue]);

  const translateX = shimmerAnimatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [-screenWidth, screenWidth],
  });

  const ShimmerPlaceholder: React.FC<SkeletonProps> = ({
    width = "100%",
    height = 20,
    borderRadius = 4,
    style,
  }) => (
    <View
      style={[styles.shimmerContainer, { width, height, borderRadius }, style]}
    >
      <View style={[styles.shimmerBackground, { borderRadius }]} />
      <Animated.View
        style={[
          styles.shimmerOverlay,
          {
            transform: [{ translateX }],
            borderRadius,
          },
        ]}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Profile Image Section */}
      <View style={styles.profileImageSection}>
        <ShimmerPlaceholder
          width={100}
          height={100}
          borderRadius={50}
          style={styles.profileImage}
        />
        <ShimmerPlaceholder
          width={120}
          height={16}
          borderRadius={8}
          style={styles.userName}
        />
      </View>

      {/* Form Fields */}
      <View style={styles.formSection}>
        {[1, 2, 3, 4, 5].map((item) => (
          <View key={item} style={styles.fieldContainer}>
            <ShimmerPlaceholder
              width={60 + Math.random() * 40}
              height={14}
              borderRadius={4}
            />
            <ShimmerPlaceholder
              width="100%"
              height={50}
              borderRadius={8}
              style={styles.inputField}
            />
          </View>
        ))}
      </View>

      {/* Save Button */}
      <View style={styles.saveButtonContainer}>
        <ShimmerPlaceholder width="100%" height={50} borderRadius={25} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#FAFAFA",
  },
  profileImageSection: {
    alignItems: "center",
    marginBottom: 30,
    paddingVertical: 20,
  },
  profileImage: {
    marginBottom: 12,
  },
  userName: {
    marginTop: 8,
  },
  formSection: {
    flex: 1,
  },
  fieldContainer: {
    marginBottom: 20,
  },
  inputField: {
    marginTop: 8,
  },
  genderContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 8,
  },
  saveButtonContainer: {
    marginTop: 20,
    paddingHorizontal: 10,
  },
  saveButton: {
    alignSelf: "center",
  },

  // Skeleton styles
  skeleton: {
    backgroundColor: "#E1E9EE",
  },

  // Shimmer styles
  shimmerContainer: {
    overflow: "hidden",
    backgroundColor: "#E1E9EE",
  },
  shimmerBackground: {
    backgroundColor: "#E1E9EE",
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  shimmerOverlay: {
    backgroundColor: "#F7F7F7",
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.6,
  },
});

export default ProfileSkeleton;
