import React from "react";
import { FlatList, Platform, RefreshControl, View } from "react-native";

import { GuestPrompt } from "@/components/Auth/GuestPrompt";
import NavTop from "@/components/Products/NavTop";
import NotfoundPage from "@/components/ui/NotfoundPage";
import { ToastComponent } from "@/components/ui/ToastComponent";
import { SkeletonList } from "@/hooks/Products/SkeletonList";
import { useProductsLogic } from "@/hooks/Products/useProductsLogic";
import { useTabBarHeight } from "@/hooks/TabBarHeightContext";

// ثوابت الأداء
const BATCH_SIZE = 10;

const Products = () => {
  const {
    products,
    isGuest,
    loadingState,
    toast,
    lang,
    t,
    insets,
    keyExtractor,
    renderProduct,
    handleEndReached,
    ListFooterComponent,
    refreshProducts,
    getItemLayout,
    hideToast,
  } = useProductsLogic();

  const { height } = useTabBarHeight();

  if (isGuest) {
    return (
      <GuestPrompt
        messageKey="manageProducts"
        icon="settings-outline"
        lang={lang}
      />
    );
  }

  if (
    (loadingState === "loading" || loadingState === "refreshing") &&
    products.length === 0
  ) {
    return <SkeletonList headerTitle={t.headerTitle} />;
  }

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#fff",
        paddingTop: insets.top,
      }}
    >
      <FlatList
        data={products}
        keyExtractor={keyExtractor}
        renderItem={renderProduct}
        ListHeaderComponent={
          <NavTop logo title={t.headerTitle} containerS="w-14 h-14" />
        }
        ListHeaderComponentStyle={{
          paddingHorizontal: 20,
        }}
        ListEmptyComponent={
          <View style={{ flex: 1 }}>
            <NotfoundPage text={t.noProducts} lang={lang} />
          </View>
        }
        ListFooterComponent={ListFooterComponent}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={loadingState === "refreshing"}
            onRefresh={refreshProducts}
            colors={["#FF6E4E"]}
            tintColor="#FF6E4E"
          />
        }
        contentContainerStyle={[
          products.length === 0 ? { flex: 1 } : undefined,
          { paddingBottom: height },
        ]}
        // تحسينات الأداء المناسبة لـ Expo
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={Platform.OS === "android"}
        maxToRenderPerBatch={BATCH_SIZE}
        updateCellsBatchingPeriod={100}
        initialNumToRender={BATCH_SIZE}
        windowSize={21}
        getItemLayout={getItemLayout}
        keyboardShouldPersistTaps="handled"
      />

      {/* Toast مخصص */}
      <ToastComponent
        message={toast.message}
        type={toast.type}
        visible={toast.visible}
        onHide={hideToast}
      />
    </View>
  );
};

export default React.memo(Products);
