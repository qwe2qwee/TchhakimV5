import React from "react";
import {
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
  ...scrollViewProps
}) => {
  return (
    <SafeAreaView style={[styles.container, { backgroundColor }, style]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.contentContainer, contentContainerStyle]}
        showsVerticalScrollIndicator={showsVerticalScrollIndicator}
        scrollEnabled={scrollEnabled}
        bounces={bounces}
        keyboardShouldPersistTaps={keyboardShouldPersistTaps}
        refreshControl={
          onRefresh ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#007AFF"]} // Android
              tintColor="#007AFF" // iOS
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
  },
});

export default ReusableSafeAreaView;
