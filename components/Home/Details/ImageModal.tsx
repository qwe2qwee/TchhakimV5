import { ImageAt } from "@/components/ui/ImageAt";
import React, { useEffect, useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewToken,
} from "react-native";
import Modal from "react-native-modal";

interface ImageModalProps {
  isVisible: boolean;
  images: string[];
  initialIndex?: number;
  onClose: () => void;
  errorText?: string;
}

const SCREEN_WIDTH = Dimensions.get("window").width;
const SCREEN_HEIGHT = Dimensions.get("window").height;

const ImageModal: React.FC<ImageModalProps> = ({
  isVisible,
  images,
  initialIndex = 0,
  onClose,
  errorText = "Image not available",
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const flatListRef = useRef<FlatList>(null);

  // فلترة الصور الصالحة
  const validImages = images.filter(Boolean);

  useEffect(() => {
    if (
      isVisible &&
      initialIndex < validImages.length &&
      validImages.length > 0
    ) {
      // تأخير بسيط للتأكد من أن الـ FlatList محمل
      setTimeout(() => {
        flatListRef.current?.scrollToIndex({
          index: initialIndex,
          animated: false,
        });
      }, 100);
    }
  }, [isVisible, initialIndex, validImages.length]);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index != null) {
        setCurrentIndex(viewableItems[0].index);
      }
    }
  ).current;

  const renderItem = ({ item }: { item: string }) => (
    <View style={styles.imageWrapper}>
      <ImageAt
        source={{ uri: item }}
        style={styles.image}
        contentFit="contain"
        placeholder={{ blurhash: "L6PZfSi_.AyE_3t7t7R**0o#DgR4" }}
        onError={() => console.error("Failed to load image")}
      />
    </View>
  );

  // لا تعرض المودال إذا لم تكن هناك صور صالحة
  if (validImages.length === 0) {
    return null;
  }

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      backdropOpacity={0.1}
      style={styles.modal}
      useNativeDriverForBackdrop
      hideModalContentWhileAnimating
    >
      <View style={styles.modalContent}>
        {/* زر الإغلاق */}
        <Pressable onPress={onClose} style={styles.closeButton}>
          <Text style={styles.closeButtonText}>✕</Text>
        </Pressable>

        <FlatList
          data={validImages}
          horizontal
          pagingEnabled
          ref={flatListRef}
          keyExtractor={(item, index) => `${item}-${index}`}
          renderItem={renderItem}
          showsHorizontalScrollIndicator={false}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
          getItemLayout={(data, index) => ({
            length: SCREEN_WIDTH,
            offset: SCREEN_WIDTH * index,
            index,
          })}
          initialNumToRender={3}
          maxToRenderPerBatch={3}
          snapToInterval={SCREEN_WIDTH}
          decelerationRate="fast"
        />

        {/* مؤشر الصورة الحالية */}
        <View style={styles.counter}>
          <Text style={styles.counterText}>
            {currentIndex + 1} / {validImages.length}
          </Text>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modal: {
    margin: 0,
    justifyContent: "flex-end",
  },
  modalContent: {
    height: SCREEN_HEIGHT * 0.75,
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 12,
    alignItems: "center",
  },
  closeButton: {
    position: "absolute",
    top: 16,
    right: 16,
    zIndex: 10,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 20,
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  imageWrapper: {
    width: SCREEN_WIDTH,
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    width: SCREEN_WIDTH * 0.9,
    height: SCREEN_HEIGHT * 0.6,
    borderRadius: 10,
  },
  counter: {
    position: "absolute",
    bottom: 16,
    alignSelf: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  counterText: {
    color: "#fff",
    fontSize: 14,
  },
});

export default ImageModal;
