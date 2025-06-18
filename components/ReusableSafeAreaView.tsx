import React, { useEffect, useState } from "react";
import {
  Dimensions,
  Platform,
  RefreshControl,
  ScrollView,
  ScrollViewProps,
  StyleSheet,
  ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface ReusableSafeAreaViewProps
  extends Omit<ScrollViewProps, "refreshControl"> {
  children: React.ReactNode;
  onRefresh?: () => void | Promise<void>;
  refreshing?: boolean;
  backgroundColor?: string;
  showsVerticalScrollIndicator?: boolean;
  contentContainerStyle?: ViewStyle;
  style?: ViewStyle;
  scrollEnabled?: boolean;
  bounces?: boolean;
  keyboardShouldPersistTaps?: "never" | "always" | "handled";
  dynamicPadding?: boolean;
  minPadding?: number;
  maxPadding?: number;
}

const ReusableSafeAreaView: React.FC<ReusableSafeAreaViewProps> = ({
  children,
  onRefresh,
  refreshing = false,
  backgroundColor = "#ffffff",
  showsVerticalScrollIndicator = true,
  contentContainerStyle,
  style,
  scrollEnabled = true,
  bounces = true,
  keyboardShouldPersistTaps = "handled",
  dynamicPadding = true,
  minPadding = 8,
  maxPadding = 16,
  ...scrollViewProps
}) => {
  const [screenData, setScreenData] = useState(Dimensions.get("window"));

  useEffect(() => {
    const subscription = Dimensions.addEventListener("change", ({ window }) => {
      setScreenData(window);
    });

    return () => subscription?.remove();
  }, []);

  // Dynamic sizing calculations
  const isSmallDevice = screenData.width < 350;
  const isMediumDevice = screenData.width >= 350 && screenData.width < 400;
  const isTablet = screenData.width >= 768;

  // Calculate dynamic padding
  const getDynamicPadding = () => {
    if (!dynamicPadding) return minPadding;

    if (isSmallDevice) return minPadding;
    if (isMediumDevice) return Math.floor((minPadding + maxPadding) / 2);
    if (isTablet) return maxPadding + 8;
    return maxPadding;
  };

  const dynamicPaddingValue = getDynamicPadding();

  // Calculate bottom padding for chat input
  const bottomPadding = Platform.OS === "ios" ? 60 : 50;
  const adjustedBottomPadding = isSmallDevice
    ? bottomPadding - 10
    : bottomPadding;

  const dynamicStyles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor,
    },
    scrollView: {
      flex: 1,
    },
    contentContainer: {
      flexGrow: 1,
      paddingHorizontal: dynamicPaddingValue,
      paddingBottom: adjustedBottomPadding,
      minHeight: screenData.height - (Platform.OS === "ios" ? 150 : 120),
    },
  });

  return (
    <SafeAreaView style={[dynamicStyles.container, style]}>
      <ScrollView
        style={dynamicStyles.scrollView}
        contentContainerStyle={[
          dynamicStyles.contentContainer,
          contentContainerStyle,
        ]}
        showsVerticalScrollIndicator={showsVerticalScrollIndicator}
        scrollEnabled={scrollEnabled}
        bounces={bounces}
        keyboardShouldPersistTaps={keyboardShouldPersistTaps}
        contentInsetAdjustmentBehavior="automatic"
        automaticallyAdjustKeyboardInsets={false}
        refreshControl={
          onRefresh ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#3B82F6"]} // Android
              tintColor="#3B82F6" // iOS
              progressBackgroundColor="#F3F4F6"
            />
          ) : undefined
        }
        {...scrollViewProps}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
};

export default ReusableSafeAreaView;
