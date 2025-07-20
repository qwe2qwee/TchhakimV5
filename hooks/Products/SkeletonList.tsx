import React from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import CardProductSkeleton from "@/components/Products/CardProductSkeleton";
import NavTop from "@/components/Products/NavTop";

interface SkeletonListProps {
  headerTitle: string;
  skeletonCount?: number;
}

export const SkeletonList: React.FC<SkeletonListProps> = ({
  headerTitle,
  skeletonCount = 5,
}) => {
  return (
    <SafeAreaView style={{ flex: 1, paddingHorizontal: 16, paddingTop: 10 }}>
      <View className="mb-4">
        <NavTop logo title={headerTitle} containerS={"w-14 h-14"} />
      </View>
      {[...Array(skeletonCount)].map((_, index) => (
        <CardProductSkeleton key={`skeleton-${index}`} />
      ))}
    </SafeAreaView>
  );
};
