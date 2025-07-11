import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableOpacityProps,
  View,
} from "react-native";

declare interface ButtonProps extends TouchableOpacityProps {
  title?: string;
  bgVariant?: "primary" | "secondary" | "danger" | "outline" | "success";
  textVariant?: "primary" | "default" | "secondary" | "danger" | "success";
  IconLeft?: React.ComponentType<any>;
  IconRight?: React.ComponentType<any>;
  className?: string;
  textStyle?: string;
  loading?: boolean;
}

const getBgVariantStyle = (variant: ButtonProps["bgVariant"]) => {
  switch (variant) {
    case "secondary":
      return styles.bgSecondary;
    case "danger":
      return styles.bgDanger;
    case "success":
      return styles.bgSuccess;
    case "outline":
      return styles.bgOutline;
    default:
      return styles.bgPrimary;
  }
};

const getTextVariantStyle = (variant: ButtonProps["textVariant"]) => {
  switch (variant) {
    case "primary":
      return styles.textPrimary;
    case "secondary":
      return styles.textSecondary;
    case "danger":
      return styles.textDanger;
    case "success":
      return styles.textSuccess;
    default:
      return styles.textDefault;
  }
};

const CustomButtonAuth = ({
  onPress,
  title,
  bgVariant = "primary",
  textVariant = "default",
  IconLeft,
  IconRight,
  className,
  textStyle,
  loading = false,
  style,
  ...props
}: ButtonProps) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.button,
        getBgVariantStyle(bgVariant),
        loading && styles.loadingButton,
        style,
      ]}
      disabled={loading}
      {...props}
    >
      {loading ? (
        <ActivityIndicator size="small" color="#fff" />
      ) : (
        <View style={styles.content}>
          {IconLeft && <IconLeft />}
          <Text
            style={[
              styles.text,
              getTextVariantStyle(textVariant),
              textStyle && { fontFamily: textStyle },
            ]}
          >
            {title}
          </Text>
          {IconRight && <IconRight />}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    padding: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    width: "91.666667%", // w-11/12
    marginTop: 16,
    marginBottom: 32,
    borderRadius: 12,
  },
  loadingButton: {
    height: 56, // h-14
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    fontSize: 18,
    fontWeight: "bold",
  },
  // Background variant styles
  bgPrimary: {
    backgroundColor: "#FF6E4E", // assuming primary-400 color
  },
  bgSecondary: {
    backgroundColor: "#6B7280", // gray-500
  },
  bgDanger: {
    backgroundColor: "#EF4444", // red-500
  },
  bgSuccess: {
    backgroundColor: "#10B981", // green-500
  },
  bgOutline: {
    backgroundColor: "transparent",
    borderWidth: 0.5,
    borderColor: "#D4D4D4", // neutral-300
  },
  // Text variant styles
  textPrimary: {
    color: "#000000",
  },
  textDefault: {
    color: "#FFFFFF",
  },
  textSecondary: {
    color: "#F3F4F6", // gray-100
  },
  textDanger: {
    color: "#FEE2E2", // red-100
  },
  textSuccess: {
    color: "#D1FAE5", // green-100
  },
});

export default CustomButtonAuth;
