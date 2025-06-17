import { icons } from "@/constants";
import { useAuthStore } from "@/stores/useAuthStore";
import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ImageSourcePropType,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Modal from "react-native-modal";

interface Action {
  key: string;
  onPress: () => Promise<void>;
  label: { ar: string; en: string; fr: string };
  icon?: ImageSourcePropType;
  variant?: "default" | "danger" | "warning";
}

interface ReusableModalDPProps {
  isVisible: boolean;
  onClose: () => void;
  actions: Action[];
  currentUserId: string | null;
  productOwnerId: string | null;
  messageOwnerId: string | null;
  language?: "ar" | "en" | "fr";
  title?: { ar: string; en: string; fr: string };
  backdropOpacity?: number;
}

const ReusableModalDP: React.FC<ReusableModalDPProps> = ({
  isVisible,
  onClose,
  actions,
  currentUserId,
  productOwnerId,
  messageOwnerId,
  language: propLanguage,
  title,
  backdropOpacity = 0.5,
}) => {
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const { lang: storeLanguage } = useAuthStore();

  // Use prop language or fallback to store language with default
  const currentLanguage = propLanguage || storeLanguage || "en";
  const isRTL = currentLanguage === "ar";

  // Memoize action visibility logic
  const actionVisibilityRules = useMemo(() => {
    const rules: Record<string, boolean> = {
      BanUser:
        currentUserId === productOwnerId && currentUserId !== messageOwnerId,
      Delete: currentUserId === messageOwnerId,
      Report: currentUserId !== messageOwnerId,
    };
    return rules;
  }, [currentUserId, productOwnerId, messageOwnerId]);

  // Filter actions based on conditions with memoization
  const filteredActions = useMemo(() => {
    return actions.filter((action) => {
      const rule = actionVisibilityRules[action.key];
      return rule !== undefined ? rule : true;
    });
  }, [actions, actionVisibilityRules]);

  // Get icon for action
  const getActionIcon = useCallback(
    (actionKey: string): ImageSourcePropType | null => {
      const iconMap: Record<string, ImageSourcePropType> = {
        Report: icons.report,
        BanUser: icons.banUser,
        Delete: icons.bin,
      };
      return iconMap[actionKey] || null;
    },
    []
  );

  // Get styling for action
  const getActionStyling = useCallback((action: Action) => {
    const variant = action.variant || "default";

    const styles = {
      container: "",
      text: "text-black",
    };

    switch (variant) {
      case "danger":
        styles.text = "text-red-500";
        break;
      case "warning":
        styles.text = "text-orange-500";
        break;
      default:
        styles.text = "text-black";
    }

    // Special styling for specific actions
    if (action.key === "BanUser") {
      styles.container = "border-y-[1px] border-gray-200";
    }

    return styles;
  }, []);

  const handleActionPress = useCallback(
    async (action: Action) => {
      if (!action.onPress || loadingAction === action.key) return;

      try {
        setLoadingAction(action.key);
        await action.onPress();
        onClose(); // Close modal after successful action
      } catch (error) {
        console.error(`Error executing action ${action.key}:`, error);
        // You might want to show an error toast here
      } finally {
        setLoadingAction(null);
      }
    },
    [loadingAction, onClose]
  );

  const handleClose = useCallback(() => {
    if (loadingAction) return; // Prevent closing while action is loading
    onClose();
  }, [loadingAction, onClose]);

  if (!filteredActions.length) {
    return null; // Don't render modal if no actions are available
  }

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={handleClose}
      onBackButtonPress={handleClose}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      backdropOpacity={backdropOpacity}
      useNativeDriver={true}
      hideModalContentWhileAnimating={true}
    >
      <View className="bg-white rounded-lg p-6 py-8 relative mx-4">
        {/* Close button */}
        <TouchableOpacity
          className={`absolute top-3 ${isRTL ? "left-3" : "right-3"} p-2`}
          onPress={handleClose}
          disabled={!!loadingAction}
          activeOpacity={0.7}
        >
          <Image
            className="w-3 h-3"
            source={icons.close}
            resizeMode="contain"
          />
        </TouchableOpacity>

        {/* Optional title */}
        {title && (
          <Text
            className={`text-lg font-semibold mb-4 ${
              isRTL ? "text-right" : "text-left"
            } pr-8`}
          >
            {title[currentLanguage]}
          </Text>
        )}

        {/* Render filtered actions */}
        <View className="space-y-1">
          {filteredActions.map((action, index) => {
            const styling = getActionStyling(action);
            const actionIcon = action.icon || getActionIcon(action.key);
            const isLoading = loadingAction === action.key;

            return (
              <TouchableOpacity
                key={`${action.key}-${index}`}
                activeOpacity={0.7}
                className={`py-4 px-4 flex flex-row ${
                  isRTL ? "flex-row-reverse" : ""
                } justify-between items-center rounded-lg ${
                  styling.container
                } ${isLoading ? "opacity-50" : ""}`}
                onPress={() => handleActionPress(action)}
                disabled={isLoading}
              >
                {/* Content container */}
                <View
                  className={`flex flex-row ${
                    isRTL ? "flex-row-reverse" : ""
                  } items-center flex-1`}
                >
                  {/* Icon */}
                  {actionIcon && (
                    <View className={`${isRTL ? "ml-3" : "mr-3"}`}>
                      <Image
                        className="w-5 h-5"
                        source={actionIcon}
                        resizeMode="contain"
                      />
                    </View>
                  )}

                  {/* Label */}
                  <Text
                    className={`text-base font-medium ${styling.text} ${
                      isRTL ? "text-right" : "text-left"
                    } flex-1`}
                  >
                    {action.label[currentLanguage]}
                  </Text>
                </View>

                {/* Loading indicator */}
                {isLoading && (
                  <ActivityIndicator
                    size="small"
                    color="#FF5C39"
                    className={isRTL ? "mr-2" : "ml-2"}
                  />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </Modal>
  );
};

export default ReusableModalDP;
