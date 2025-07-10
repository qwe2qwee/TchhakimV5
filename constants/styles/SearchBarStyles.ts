// styles/SearchBarStyles.ts
import { StyleSheet } from "react-native";

export const searchBarStyles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f3f4f6", // gray-100
    borderRadius: 8,
    paddingHorizontal: 4,
  },
  containerFocused: {
    borderWidth: 1,
    borderColor: "#3b82f6", // blue-500
  },
  containerRTL: {
    flexDirection: "row-reverse",
  },
  textInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: "#000",
    backgroundColor: "transparent",
  },
  textInputRTL: {
    textAlign: "right",
  },
  textInputLTR: {
    textAlign: "left",
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  clearIcon: {
    width: 20,
    height: 20,
    tintColor: "#9ca3af", // gray-400
  },
});

// Alternative: More detailed styles with different states
export const searchBarDetailedStyles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f9fafb", // gray-50
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb", // gray-200
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  containerFocused: {
    borderColor: "#3b82f6", // blue-500
    backgroundColor: "#fff",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  containerRTL: {
    flexDirection: "row-reverse",
  },
  searchIconContainer: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  textInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: "#111827", // gray-900
    backgroundColor: "transparent",
  },
  textInputPlaceholder: {
    color: "#6b7280", // gray-500
  },
  textInputRTL: {
    textAlign: "right",
  },
  textInputLTR: {
    textAlign: "left",
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 20,
  },
  clearButtonPressed: {
    backgroundColor: "#f3f4f6", // gray-100
  },
});

// Theme-based styles
export const createSearchBarTheme = (theme: "light" | "dark" = "light") => {
  const colors = {
    light: {
      background: "#f9fafb",
      backgroundFocused: "#ffffff",
      border: "#e5e7eb",
      borderFocused: "#3b82f6",
      text: "#111827",
      placeholder: "#6b7280",
      clearIcon: "#9ca3af",
      shadow: "#000000",
    },
    dark: {
      background: "#1f2937",
      backgroundFocused: "#111827",
      border: "#374151",
      borderFocused: "#60a5fa",
      text: "#f9fafb",
      placeholder: "#9ca3af",
      clearIcon: "#6b7280",
      shadow: "#000000",
    },
  };

  const currentColors = colors[theme];

  return StyleSheet.create({
    container: {
      marginHorizontal: 16,
      marginVertical: 8,
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: currentColors.background,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: currentColors.border,
      shadowColor: currentColors.shadow,
      shadowOffset: {
        width: 0,
        height: 1,
      },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 1,
    },
    containerFocused: {
      borderColor: currentColors.borderFocused,
      backgroundColor: currentColors.backgroundFocused,
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2,
    },
    containerRTL: {
      flexDirection: "row-reverse",
    },
    textInput: {
      flex: 1,
      paddingHorizontal: 16,
      paddingVertical: 14,
      fontSize: 16,
      color: currentColors.text,
      backgroundColor: "transparent",
    },
    textInputRTL: {
      textAlign: "right",
    },
    textInputLTR: {
      textAlign: "left",
    },
    clearButton: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      justifyContent: "center",
      alignItems: "center",
      borderRadius: 20,
    },
    clearIcon: {
      color: currentColors.clearIcon,
    },
  });
};
