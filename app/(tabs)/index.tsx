import OfflineIndicator from "@/components/ChatList/OfflineIndicator";
import CardHome from "@/components/Home/CardHome/CardHomeRoot";
import CardHomeSkeleton from "@/components/Home/CardHomeSkeleton";
import EmptyProductsState from "@/components/Home/EmptyProductsState";
import NavTopH from "@/components/Home/NavTopH";
import ParallaxScrollView from "@/components/Home/ParallaxScrollView";
import PhoneNumberModal from "@/components/Home/PhoneNumberModal";
import { useToast } from "@/components/ui/toast/ToastContext";
import { translationNoInterNet } from "@/constants/langs/HomeLang";
import { useAuth } from "@/hooks/useAuth";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { getAllProductsWithUser } from "@/lib/supabaseAPIS/Products";
import { useAuthStore } from "@/stores/useAuthStore";
import { ProductDisplay } from "@/types/product";
import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import "../../global.css";

const MemoizedOfflineIndicator = memo(OfflineIndicator);

export default function HomeScreen() {
  const { setSidebarOpen } = useAuthStore();
  const { lang, user } = useAuth();
  const insets = useSafeAreaInsets();
  const isOnline = useNetworkStatus();

  const isGuest = !user || user.isGuest;

  const [products, setProducts] = useState<ProductDisplay[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false); // تغيير القيمة الافتراضية
  const [phone, setPhone] = useState("");
  const [isModalVisible, setModalVisible] = useState(false);
  const [nextOffset, setNextOffset] = useState<number | null>(0);
  const [hasMoreData, setHasMoreData] = useState(true);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false); // إضافة state جديد
  const { showToast } = useToast();

  const limit = 14;
  const currentUserId = useMemo(() => user?.id, [user?.id]);

  const loadInitial = useCallback(async () => {
    // إذا لم يكن متصل بالإنترنت، لا تحمل البيانات
    if (!isOnline) {
      if (!initialLoadComplete) {
        // إذا كان التحميل الأول، اعرض رسالة خطأ
        showToast(translationNoInterNet[lang].noInternet, "error");
        setInitialLoadComplete(true);
      }
      setRefreshing(false);
      return;
    }

    setRefreshing(true);

    try {
      const {
        products: initial,
        nextOffset,
        error,
      } = await getAllProductsWithUser(limit, 0);

      if (error) {
        console.error(error);
        setRefreshing(false);
        return;
      }

      setProducts(initial);
      setHasMoreData(nextOffset !== null);
      setNextOffset(nextOffset);
      setInitialLoadComplete(true);
    } catch (error) {
      console.error("Error loading initial products:", error);
    } finally {
      setRefreshing(false);
    }
  }, [isOnline, lang, showToast, initialLoadComplete]);

  const loadMore = useCallback(async () => {
    if (!isOnline) {
      return;
    }
    if (loadingMore || !hasMoreData || nextOffset === null) return;

    setLoadingMore(true);

    try {
      const {
        products: more,
        nextOffset: newOffset,
        error,
      } = await getAllProductsWithUser(limit, nextOffset);

      if (error) {
        console.error(error);
        return;
      }

      setProducts((prev) => {
        const prevIds = new Set(prev.map((p) => p.id));
        const newItems = more.filter((item) => !prevIds.has(item.id));
        return [...prev, ...newItems];
      });
      setNextOffset(newOffset);
      setHasMoreData(newOffset !== null);
    } catch (error) {
      console.error("Error loading more products:", error);
    } finally {
      setLoadingMore(false);
    }
  }, [isOnline, loadingMore, hasMoreData, nextOffset]);

  const handleRefresh = useCallback(() => {
    loadInitial();
  }, [loadInitial]);

  // useEffect مع dependency array صحيح
  useEffect(() => {
    // تحميل البيانات عند أول تحميل للصفحة
    if (!initialLoadComplete) {
      loadInitial();
    }
  }, [loadInitial, initialLoadComplete]);

  // useEffect منفصل للتعامل مع تغيير حالة الاتصال
  useEffect(() => {
    // إذا أصبح متصل بالإنترنت بعد انقطاع وليس لديه بيانات
    if (isOnline && initialLoadComplete && products.length === 0) {
      loadInitial();
    }
  }, [isOnline, initialLoadComplete, products.length, loadInitial]);

  const openModal = useCallback(() => setModalVisible(true), []);
  const closeModal = useCallback(() => setModalVisible(false), []);

  const productCards = useMemo(
    () =>
      products.map((item) => (
        <CardHome
          key={item.id}
          item={item}
          currentUserId={currentUserId}
          isGuest={isGuest}
          setModalVisible={openModal}
          setPhone={setPhone}
          isOwnerProduct={item.owner.id === currentUserId}
        />
      )),
    [products, currentUserId, isGuest, openModal]
  );

  const renderContent = () => {
    // إذا كان التحميل الأول ولم يكتمل بعد
    if (!initialLoadComplete && refreshing) {
      return (
        <>
          <CardHomeSkeleton />
          <CardHomeSkeleton />
          <CardHomeSkeleton />
        </>
      );
    }

    // إذا لم يكن متصل بالإنترنت ولا توجد بيانات
    if (!isOnline && products.length === 0) {
      return (
        <EmptyProductsState
          lang={lang}
          onRefresh={handleRefresh}
          showRefreshButton={false} // لا تظهر زر التحديث إذا لم يكن متصل
        />
      );
    }

    // إذا كانت البيانات فارغة بعد التحميل
    if (products.length === 0 && initialLoadComplete) {
      return (
        <EmptyProductsState
          lang={lang}
          onRefresh={handleRefresh}
          showRefreshButton={isOnline} // اظهر زر التحديث فقط إذا كان متصل
        />
      );
    }

    return productCards;
  };

  return (
    <View style={{ flex: 1, paddingTop: insets.top }}>
      {!isOnline && (
        <MemoizedOfflineIndicator lang={lang} isVisible={!isOnline} />
      )}
      <ParallaxScrollView
        headerImage={
          <NavTopH
            toggleSidebar={() => setSidebarOpen(true)}
            title="home"
            logo
          />
        }
        refreshing={false}
        onRefresh={handleRefresh}
        onEndReached={loadMore}
        loadingMore={loadingMore}
      >
        {renderContent()}
        <PhoneNumberModal
          phoneNumber={phone}
          isVisible={isModalVisible}
          onClose={closeModal}
          lang={lang}
        />
      </ParallaxScrollView>
    </View>
  );
}
