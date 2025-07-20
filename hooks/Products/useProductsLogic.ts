import { useProductsFetcher } from "./useProductsFetcher";
import { useProductsHandlers } from "./useProductsHandlers";

export const useProductsLogic = () => {
  const {
    products,
    setProducts,
    loadingState,
    hasMore,
    currentUserId,
    retryState,
    toast,
    setToast,
    isGuest,
    lang,
    t,
    insets,
    TABSBUTONSAREAE,
    productsRef,
    syncInProgressRef,
    showToast,
    syncProducts,
    refreshProducts,
    isComponentMountedRef,
    handleEndReachedRef,
  } = useProductsFetcher();

  const {
    hideToast,
    handleDeleteProduct,
    renderProduct,
    keyExtractor,
    getItemLayout,
    handleEndReached,
    RetryComponent,
    ListFooterComponent,
  } = useProductsHandlers({
    products,
    setProducts,
    loadingState,
    hasMore,
    currentUserId,
    retryState,
    toast,
    setToast,
    lang,
    t,
    productsRef,
    syncInProgressRef,
    showToast,
    syncProducts,
    isComponentMountedRef,
    handleEndReachedRef,
  });

  return {
    products,
    isGuest,
    loadingState,
    toast,
    lang,
    t,
    TABSBUTONSAREAE,
    insets,
    keyExtractor,
    renderProduct,
    handleEndReached,
    ListFooterComponent,
    refreshProducts,
    getItemLayout,
    hideToast,
    RetryComponent,
  };
};
