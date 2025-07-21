import { Platform, StyleSheet } from "react-native";

// ألوان ثابتة للثيم
export const COLORS = {
  primary: "#FF6E4E",
  secondary: "#FF8A70",
  accent: "#FFA692",
  danger: "#FF3B30",
  success: "#4CAF50",
  warning: "#FF9500",
  text: "#333",
  textSecondary: "#666",
  background: "#fff",
  border: "#f0f0f0",
  placeholder: "#f0f0f0",
  toast: {
    success: "#4CAF50",
    error: "#FF3B30",
    warning: "#FF9500",
  },
  noConnection: {
    background: "#FFF3CD",
    text: "#856404",
    border: "#FFEAA7",
  },
} as const;

// ثوابت الأداء
export const PERFORMANCE_CONSTANTS = {
  ITEM_HEIGHT: 74,
  BATCH_SIZE: 10,
  WINDOW_SIZE: 10,
  TOAST_DURATION: 3000,
} as const;

export const stylesFollow = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 16,
    paddingTop: 0,
  },
  safeArea: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: COLORS.text,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  userItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    minHeight: PERFORMANCE_CONSTANTS.ITEM_HEIGHT,
  },
  disabledButton: {
    opacity: 0.6,
  },

  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
    backgroundColor: COLORS.placeholder,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.text,
  },
  userCity: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  followButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 80,
    alignItems: "center",
  },
  followingButton: {
    backgroundColor: COLORS.danger,
  },
  followButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  noConnectionBanner: {
    backgroundColor: COLORS.noConnection.background,
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.noConnection.border,
  },
  noConnectionText: {
    color: COLORS.noConnection.text,
    fontSize: 14,
    flex: 1,
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    minWidth: 60,
    alignItems: "center",
  },
  retryText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  toast: {
    position: "absolute",
    top: Platform.OS === "ios" ? 60 : 40,
    left: 20,
    right: 20,
    padding: 16,
    borderRadius: 8,
    zIndex: 1000,
    elevation: 1000,
  },
  toastText: {
    color: "white",
    fontSize: 16,
    textAlign: "center",
  },
});
