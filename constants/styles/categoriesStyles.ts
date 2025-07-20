// styles/categoriesStyles.ts
import { StyleSheet } from "react-native";
import { THEME } from "..";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.COLORS.background,
  },
  safeArea: {
    flex: 1,
  },
  headerGradient: {
    paddingBottom: THEME.SPACING.xl,
  },
  headerContent: {
    paddingTop: THEME.SPACING.md,
    paddingHorizontal: THEME.SPACING.sm,
  },
  headerRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: THEME.SPACING.sm - 2,
  },
  headerBack: {
    flex: 1,
    alignItems: "flex-end",
  },
  headerTitle: {
    flex: 2,
    alignItems: "center",
  },
  headerTitleText: {
    color: THEME.COLORS.white,
    fontWeight: "bold",
    fontSize: THEME.FONT_SIZE.xl,
  },
  headerSpacer: {
    flex: 1,
  },
  categorySelectors: {
    gap: THEME.SPACING.sm,
  },
  productListContainer: {
    flex: 1,
    backgroundColor: THEME.COLORS.background,
  },
  flatListContent: {
    paddingTop: THEME.SPACING.lg,
    paddingBottom: THEME.SPACING.xxl,
  },
  productCardContainer: {
    marginBottom: THEME.SPACING.lg,
    marginHorizontal: THEME.SPACING.md,
  },
  footerContainer: {
    backgroundColor: THEME.COLORS.white,
    borderRadius: THEME.BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
  },
  endMessage: {
    textAlign: "center",
    fontWeight: "500",
    color: THEME.COLORS.textLight,
    fontSize: THEME.FONT_SIZE.md,
  },
  loadingContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginLeft: THEME.SPACING.sm,
    color: THEME.COLORS.textLight,
    fontSize: THEME.FONT_SIZE.sm,
  },
  loadMoreButton: {
    shadowColor: THEME.COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  loadMoreGradient: {
    alignItems: "center",
    justifyContent: "center",
  },
  loadMoreText: {
    color: THEME.COLORS.white,
    fontWeight: "bold",
    fontSize: THEME.FONT_SIZE.lg,
    textAlign: "center",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContent: {
    backgroundColor: THEME.COLORS.white,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
    alignItems: "center",
    padding: THEME.SPACING.xxl,
    borderRadius: THEME.BORDER_RADIUS.md,
    maxWidth: "85%",
    width: "100%",
  },
  emptyIconContainer: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
    backgroundColor: THEME.COLORS.background,
    marginBottom: THEME.SPACING.xl,
  },
  emptyIcon: {
    opacity: 0.6,
    tintColor: THEME.COLORS.textLight,
  },
  emptyTitle: {
    textAlign: "center",
    fontWeight: "bold",
    marginBottom: THEME.SPACING.sm,
    color: THEME.COLORS.textDark,
    fontSize: THEME.FONT_SIZE.lg,
  },
  emptyMessage: {
    textAlign: "center",
    color: THEME.COLORS.textLight,
    fontSize: THEME.FONT_SIZE.sm,
    lineHeight: THEME.FONT_SIZE.md * 1.5,
  },
  categorySelectorContainer: {
    marginBottom: THEME.SPACING.sm,
  },
  categoryScrollContent: {
    paddingHorizontal: THEME.SPACING.md,
  },
  categoryButton: {
    borderRadius: THEME.BORDER_RADIUS.xl,
    paddingHorizontal: THEME.SPACING.md,
    paddingVertical: THEME.SPACING.sm,
    marginRight: THEME.SPACING.md,
  },
  categoryButtonSelected: {
    backgroundColor: THEME.COLORS.textDark,
    paddingHorizontal: THEME.SPACING.lg,
    paddingVertical: THEME.SPACING.sm,
  },
  categoryButtonDefault: {
    backgroundColor: THEME.COLORS.white,
    paddingHorizontal: THEME.SPACING.lg,
    paddingVertical: THEME.SPACING.sm,
    // Note: backdropFilter removed as it's not supported in React Native
  },
  categoryButtonText: {
    fontWeight: "600",
    fontSize: THEME.FONT_SIZE.sm,
  },
  categoryButtonTextSelected: {
    color: THEME.COLORS.white,
  },
  categoryButtonTextDefault: {
    color: THEME.COLORS.textDark,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: THEME.SPACING.xl,
  },
  errorText: {
    color: THEME.COLORS.textLight,
    fontSize: THEME.FONT_SIZE.md,
    marginBottom: THEME.SPACING.md,
    textAlign: "center",
  },
  retryText: {
    color: THEME.COLORS.primary,
    fontWeight: "bold",
    fontSize: THEME.FONT_SIZE.md,
  },
});
