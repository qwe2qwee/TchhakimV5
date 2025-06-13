import { translationBuyModal } from "@/constants/langs/CreateLang";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Modal from "react-native-modal";
import icons from "../../constants/icons";

const { width } = Dimensions.get("window");

type BuyModalProps = {
  isVisible: boolean;
  onClose: (reason?: string) => void;
  language: "ar" | "en" | "fr";
  onAction?: () => void; // New: Track when user takes action
  testID?: string; // For testing
};

const BuyModal = ({
  isVisible,
  onClose,
  language,
  onAction,
  testID = "buy-modal",
}: BuyModalProps) => {
  const { title, subtitle, buttonTitle } = translationBuyModal[language];
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isVisible) {
      // Entrance animation
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // Reset animations
      scaleAnim.setValue(0);
      fadeAnim.setValue(0);
    }
  }, [isVisible, scaleAnim, fadeAnim]);

  const handleClose = (reason: string = "backdrop") => {
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose(reason);
    });
  };

  const handleAction = () => {
    onAction?.();
    handleClose("action_taken");
  };

  const isRTL = language === "ar";

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={() => handleClose("backdrop")}
      onBackButtonPress={() => handleClose("back_button")}
      backdropColor="#000000"
      backdropOpacity={0.6}
      style={styles.modal}
      animationIn="fadeIn"
      animationOut="fadeOut"
      useNativeDriver={true}
      hideModalContentWhileAnimating={true}
      testID={testID}
      // Accessibility
      accessibilityViewIsModal={true}
      statusBarTranslucent={Platform.OS === "android"}
    >
      <Animated.View
        style={[
          styles.container,
          {
            transform: [{ scale: scaleAnim }],
            opacity: fadeAnim,
          },
        ]}
      >
        {/* Close button */}
        <TouchableOpacity
          onPress={() => handleClose("close_button")}
          style={[styles.closeButton, isRTL && styles.closeButtonRTL]}
          hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
          accessibilityRole="button"
          accessibilityLabel="Close modal"
          accessibilityHint="Closes the purchase modal"
          testID={`${testID}-close`}
        >
          <Text style={styles.closeButtonText}>×</Text>
        </TouchableOpacity>

        {/* Illustration */}
        <View style={styles.imageContainer}>
          <View style={styles.imageBackground}>
            <Animated.View
              style={[
                styles.imageWrapper,
                {
                  transform: [
                    {
                      rotate: fadeAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: ["0deg", "360deg"],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Image
                source={icons.Illustration}
                style={styles.image}
                accessibilityRole="image"
                accessibilityLabel="Purchase illustration"
              />
            </Animated.View>
          </View>
        </View>

        {/* Content */}
        <View style={[styles.contentContainer, isRTL && styles.contentRTL]}>
          <Text
            style={[styles.title, isRTL && styles.titleRTL]}
            accessibilityRole="header"
            testID={`${testID}-title`}
          >
            {title}
          </Text>

          <Text
            style={[styles.subtitle, isRTL && styles.subtitleRTL]}
            testID={`${testID}-subtitle`}
          >
            {subtitle}
          </Text>

          <TouchableOpacity
            onPress={handleAction}
            style={styles.actionButton}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={buttonTitle}
            accessibilityHint="Performs the main action and closes modal"
            testID={`${testID}-action`}
          >
            <Text style={styles.actionButtonText}>{buttonTitle}</Text>
          </TouchableOpacity>
        </View>

        {/* Decorative bar */}
        <View style={styles.decorativeBar} />
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modal: {
    justifyContent: "center",
    alignItems: "center",
    margin: 20,
  },
  container: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 0,
    width: Math.min(width - 40, 350),
    maxWidth: 350,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 12,
    overflow: "hidden",
  },
  closeButton: {
    position: "absolute",
    top: 15,
    right: 15,
    zIndex: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#FAFAFA",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  closeButtonRTL: {
    right: "auto",
    left: 15,
  },
  closeButtonText: {
    fontSize: 22,
    color: "#707070",
    fontWeight: "300",
    lineHeight: 22,
  },
  imageContainer: {
    alignItems: "center",
    paddingTop: 50,
    paddingBottom: 25,
    backgroundColor: "#FAFAFA",
  },
  imageBackground: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#FF6E4E",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  imageWrapper: {
    width: 90,
    height: 90,
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    width: 85,
    height: 85,
    resizeMode: "contain",
    tintColor: "#FF6E4E",
  },
  contentContainer: {
    paddingHorizontal: 32,
    paddingVertical: 32,
    alignItems: "center",
  },
  contentRTL: {
    alignItems: "center", // Keep center alignment for RTL
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#010035",
    textAlign: "center",
    marginBottom: 18,
    lineHeight: 34,
  },
  titleRTL: {
    textAlign: "center",
    fontFamily: Platform.OS === "ios" ? "Arial" : "sans-serif",
  },
  subtitle: {
    fontSize: 16,
    color: "#707070",
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 32,
    paddingHorizontal: 8,
  },
  subtitleRTL: {
    textAlign: "center",
    fontFamily: Platform.OS === "ios" ? "Arial" : "sans-serif",
  },
  actionButton: {
    backgroundColor: "#FF6E4E",
    paddingVertical: 18,
    paddingHorizontal: 50,
    borderRadius: 14,
    minWidth: 160,
    shadowColor: "#FF6E4E",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600",
    textAlign: "center",
  },
  decorativeBar: {
    height: 5,
    backgroundColor: "#FF6E4E",
    width: "100%",
  },
});

export default BuyModal;
