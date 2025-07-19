import React, { useCallback, useMemo, useState } from "react";
import {
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { ImageAt } from "@/components/ui/ImageAt";
import { translationImageGrid } from "@/constants/langs/DetailsLang";
import { useAuthData } from "@/hooks/useAuth";
import { useProductDetailsStore } from "@/stores/useProductDetails";
import ImageModal from "./ImageModal";

interface ImageItem {
  uri: string;
  id?: string;
}

const { width: screenWidth } = Dimensions.get("window");
const CONTAINER_PADDING = 8;
const IMAGE_SPACING = 2;

const ImageGrid: React.FC = () => {
  const [isModalVisible, setModalVisible] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const handleImagePress = useCallback((index: number) => {
    setSelectedIndex(index);
    setModalVisible(true);
  }, []);

  const { currentProduct } = useProductDetailsStore();
  const { lang } = useAuthData();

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

  const handleModalClose = useCallback(() => {
    setModalVisible(false);
    // Reset the selected index after closing
    setTimeout(() => setSelectedIndex(0), 300);
  }, []);

  // Calculate dynamic dimensions
  const imageDimensions = useMemo(() => {
    const availableWidth = screenWidth - CONTAINER_PADDING * 7;
    const imageWidth = (availableWidth - IMAGE_SPACING) / 2;
    const imageHeight = imageWidth * 1; // 4:3 aspect ratio

    return {
      width: imageWidth,
      height: imageHeight,
    };
  }, []);

  const renderImageItem = useCallback(
    ({ item, index }: { item: ImageItem; index: number }) => (
      <TouchableOpacity
        activeOpacity={0.8}
        style={[styles.gridImage, imageDimensions]}
        onPress={() => handleImagePress(index)}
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
    ),
    [handleImagePress, t.tapToView, imageDimensions]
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
    <>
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
          initialNumToRender={4}
          getItemLayout={(data, index) => ({
            length: imageDimensions.height + IMAGE_SPACING,
            offset:
              (imageDimensions.height + IMAGE_SPACING) * Math.floor(index / 2),
            index,
          })}
        />
      </View>
      <ImageModal
        isVisible={isModalVisible}
        images={processedImages.map((img) => img.uri)}
        initialIndex={selectedIndex}
        onClose={handleModalClose}
        errorText={t.imageNotAvailable}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: CONTAINER_PADDING,
  },
  gridImage: {
    borderRadius: 4,
    marginBottom: IMAGE_SPACING,
    marginLeft: IMAGE_SPACING,
    overflow: "hidden",
  },
  imageContent: {
    width: "100%",
    height: "100%",
  },
  columnWrapper: {
    justifyContent: "space-between",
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
