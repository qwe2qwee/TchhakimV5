import { ThemeType } from "@/types/search";
import { StyleSheet } from "react-native";

export const getDynamicStyles = (theme: ThemeType) => {
  const { colors, spacing, fontSize, borderRadius, layout } = theme;

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.bgcolor,
    },
    scrollViewContainer: {
      flexGrow: 1,
    },
    header: {
      flexDirection: "row-reverse",
      alignItems: "center",
      paddingHorizontal: layout.containerPadding,
      paddingTop: spacing.md,
      backgroundColor: colors.secondary,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
      minHeight: layout.headerHeight,
    },
    titleContainer: {
      flex: 1,
      alignItems: "center",
      marginRight: spacing.lg,
      paddingHorizontal: spacing.sm,
    },
    title: {
      fontSize: fontSize.title,
      fontWeight: "bold",
      color: colors.textDark2,
      marginBottom: spacing.xs,
      textAlign: "center",
    },
    subtitle: {
      fontSize: fontSize.md,
      color: colors.textLight,
      fontWeight: "500",
      textAlign: "center",
    },
    searchSection: {
      backgroundColor: colors.secondary,
      paddingHorizontal: layout.containerPadding,
      paddingVertical: spacing.lg,
      borderBottomLeftRadius: borderRadius.lg,
      borderBottomRightRadius: borderRadius.lg,
    },
    searchContainer: {
      flexDirection: "column",
      gap: spacing.md,
    },
    searchInputContainer: {
      position: "relative",
    },
    searchInput: {
      height: layout.inputHeight,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: borderRadius.md,
      paddingHorizontal: spacing.lg,
      paddingRight: spacing.xl * 2.5,
      fontSize: fontSize.lg,
      backgroundColor: colors.secondary,
      textAlign: "right",
      color: colors.textDark,
      fontWeight: "500",
    },
    searchIconContainer: {
      position: "absolute",
      right: spacing.md,
      top: "50%",
      transform: [{ translateY: -fontSize.lg / 2 }],
    },
    searchIcon: {
      opacity: 0.6,
    },
    clearButton: {
      position: "absolute",
      right: spacing.lg + spacing.xl,
      top: "50%",
      transform: [{ translateY: -fontSize.lg / 2 }],
      padding: spacing.xs,
    },
    searchButton: {
      backgroundColor: colors.primary,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
      borderRadius: borderRadius.md,
      minWidth: layout.buttonMinWidth,
      minHeight: 44,
      alignItems: "center",
      justifyContent: "center",
    },
    searchButtonText: {
      color: colors.secondary,
      fontSize: fontSize.lg,
      fontWeight: "bold",
    },
    statsContainer: {
      marginTop: spacing.md,
      paddingHorizontal: spacing.sm,
    },
    resultsCount: {
      fontSize: fontSize.md,
      color: colors.textLight,
      textAlign: "center",
      fontWeight: "600",
      backgroundColor: "#F8F8F8",
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
      borderRadius: borderRadius.lg,
    },
    maxResultsNote: {
      fontSize: fontSize.xs,
      color: colors.textLight,
      textAlign: "center",
      marginTop: spacing.xs,
      fontStyle: "italic",
    },
    contentContainer: {
      flex: 1,
      paddingTop: spacing.lg,
    },
    listContainer: {
      paddingHorizontal: spacing.xs,
      paddingBottom: spacing.xl,
    },
    separator: {
      height: layout.cardSpacing,
    },
    row: {
      justifyContent: "space-between",
      paddingHorizontal: spacing.sm,
      gap: spacing.sm,
    },
    productContainer: {
      flex: 1,
      minHeight: layout.isSmallScreen ? 180 : 200,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.xxl,
      minHeight: 300,
    },
    emptyImage: {
      width: 200,
      height: 150,
      marginBottom: spacing.md,
    },
    emptyTitle: {
      fontSize: fontSize.xl,
      fontWeight: "bold",
      color: colors.textDark,
      textAlign: "center",
      marginBottom: spacing.md,
    },
    emptySubtitle: {
      fontSize: fontSize.md,
      color: colors.textLight,
      textAlign: "center",
      lineHeight: fontSize.md * 1.4,
      marginBottom: spacing.lg,
    },
    retryButton: {
      backgroundColor: colors.primary,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
      borderRadius: borderRadius.md,
      marginTop: spacing.md,
    },
    retryButtonText: {
      color: colors.secondary,
      fontSize: fontSize.md,
      fontWeight: "bold",
    },
    loadingContainer: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: spacing.lg,
      gap: spacing.sm,
    },
    loadingText: {
      fontSize: fontSize.md,
      color: colors.textLight,
      fontWeight: "500",
    },
  });
};

export type StylesType = ReturnType<typeof getDynamicStyles>;

///

// الأنماط
export const stylesSearch = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    backgroundColor: "#fff",
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
  },
  searchContainer: {
    backgroundColor: "#fff",
    margin: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 48,
    fontSize: 16,
    color: "#333",
  },

  filtersContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#e7f3ff",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#b3d9ff",
  },
  filterButtonText: {
    color: "#007AFF",
    marginLeft: 8,
    marginRight: 8,
    fontSize: 16,
  },
  filterBadge: {
    backgroundColor: "#007AFF",
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  filterBadgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  activeFiltersText: {
    fontSize: 12,
    color: "#666",
  },
  // أنماط الاقتراحات
  suggestionsContainer: {
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
  },
  suggestionsList: {
    maxHeight: 200,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
    marginBottom: 8,
  },
  suggestionItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  suggestionText: {
    fontSize: 16,
    color: "#333",
    marginLeft: 8,
  },
  // أنماط البحث الأخيرة
  recentSearchesContainer: {
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
  },
  recentSearchesList: {
    maxHeight: 200,
  },
  recentSearchItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  recentSearchContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  recentSearchText: {
    fontSize: 16,
    color: "#333",
    marginLeft: 8,
  },
  deleteButton: {
    padding: 4,
  },
  // أنماط الفلاتر
  modalContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  cancelButton: {
    color: "#666",
    fontSize: 16,
  },
  clearButton: {
    color: "#ff3b30",
    fontSize: 16,
    padding: 4,
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  filterSection: {
    marginBottom: 24,
  },
  filterSectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 12,
  },
  filterOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: "#f8f9fa",
  },
  selectedOption: {
    backgroundColor: "#e7f3ff",
    borderWidth: 1,
    borderColor: "#007AFF",
  },
  filterOptionText: {
    fontSize: 16,
    color: "#333",
  },
  selectedOptionText: {
    color: "#007AFF",
    fontWeight: "600",
  },
  priceRangeContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  priceInput: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    backgroundColor: "#f8f9fa",
  },
  priceSeparator: {
    marginHorizontal: 12,
    fontSize: 16,
    color: "#666",
  },
  modalFooter: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
  },
  applyButton: {
    backgroundColor: "#007AFF",
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: "center",
  },
  applyButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  // أنماط الفلاتر المفعلة
  activeFiltersContainer: {
    backgroundColor: "#e7f3ff",
    margin: 16,
    marginTop: 0,
    borderRadius: 8,
    padding: 16,
  },
  activeFiltersTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#007AFF",
    marginBottom: 8,
  },
  activeFiltersContent: {
    gap: 4,
  },
  activeFilterItem: {
    fontSize: 14,
    color: "#0051a5",
  },
  // أنماط النتائج
  resultsContainer: {
    backgroundColor: "#fff",
    margin: 16,
    marginTop: 0,
    borderRadius: 8,
    padding: 16,
  },
  resultsTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  resultsSubtitle: {
    fontSize: 14,
    color: "#666",
  },
  // Modal container
  modalContainerr: {
    justifyContent: "flex-end",
    margin: 0,
  },

  // Modal header with close button
  modalHeaderr: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
  },

  // Close button
  closeButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: "#F5F5F5",
  },

  // Full screen modal variant
  fullScreenModal: {
    justifyContent: "flex-start",
    margin: 0,
  },

  // Bottom sheet modal variant
  bottomSheetModal: {
    justifyContent: "flex-end",
    margin: 0,
  },

  // Centered modal variant
  centeredModal: {
    justifyContent: "center",
    alignItems: "center",
    margin: 20,
  },
});
