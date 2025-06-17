import React, { useCallback, useMemo, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { ImageAt } from "@/components/ui/ImageAt";
import { translationImageGrid } from "@/constants/langs/DetailsLang";
import { useAuthStore } from "@/stores/useAuthStore";
import { useProductDetailsStore } from "@/stores/useProductDetails";
import ImageModal from "./ImageModal";

interface ImageItem {
  uri: string;
  id?: string;
}

const ImageGrid: React.FC = () => {
  const [isModalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const { currentProduct } = useProductDetailsStore();
  const { lang } = useAuthStore();

  const t = useMemo(() => translationImageGrid[lang || "ar"], [lang]);

  // Memoize processed images to avoid recreating array on each render
  const processedImages = useMemo(() => {
    if (!currentProduct?.images?.length) return [];

    // Remove duplicates and filter out invalid images
    const uniqueImages = [...new Set(currentProduct.images)]
      .filter(Boolean)
      .map((uri, index) => ({ uri, id: `${uri}-${index}` }));

    return uniqueImages;
  }, [currentProduct?.images]);

  const handleImagePress = useCallback((imageUri: string) => {
    setSelectedImage(imageUri);
    setModalVisible(true);
  }, []);

  const handleModalClose = useCallback(() => {
    setModalVisible(false);
    // Clear selected image after modal animation completes
    setTimeout(() => setSelectedImage(null), 300);
  }, []);

  const renderImageItem = useCallback(
    ({ item }: { item: ImageItem }) => {
      return (
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.gridImage}
          onPress={() => handleImagePress(item.uri)}
          accessibilityLabel={t.tapToView}
          accessibilityRole="button"
        >
          <ImageAt
            source={{ uri: item.uri }}
            style={styles.imageContent}
            contentFit="cover"
            placeholder={{ blurhash: "L6PZfSi_.AyE_3t7t7R**0o#DgR4" }}
            onError={(error) =>
              console.error("Failed to load image:", error.error)
            }
          />
        </TouchableOpacity>
      );
    },
    [handleImagePress, t.tapToView]
  );

  const keyExtractor = useCallback(
    (item: ImageItem) => item.id || item.uri,
    []
  );

  if (!processedImages.length) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>{t.noImages}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        scrollEnabled={false}
        data={processedImages}
        renderItem={renderImageItem}
        keyExtractor={keyExtractor}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={true}
        maxToRenderPerBatch={6}
        windowSize={10}
        getItemLayout={(data, index) => ({
          length: 160, // 150 height + 10 margin
          offset: 160 * Math.floor(index / 2),
          index,
        })}
      />

      <ImageModal
        isVisible={isModalVisible}
        imageUri={selectedImage}
        onClose={handleModalClose}
        errorText={t.imageNotAvailable}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gridImage: {
    width: "49%",
    height: 150,
    borderRadius: 8,
    marginBottom: 10,
    overflow: "hidden",
    elevation: 2,
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  imageContent: {
    width: "100%",
    height: "100%",
  },
  columnWrapper: {
    justifyContent: "space-between",
    paddingHorizontal: 2,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  emptyText: {
    textAlign: "center",
    color: "#707070",
    fontSize: 16,
  },
});

export default ImageGrid;
