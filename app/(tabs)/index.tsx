import CardHomeSkeleton from "@/components/Home/CardHomeSkeleton";
import CardHome from "@/components/Home/Details/CardHome";
import NavTopH from "@/components/Home/NavTopH";
import ParallaxScrollView from "@/components/Home/ParallaxScrollView";
import PhoneNumberModal from "@/components/Home/PhoneNumberModal";
import { useAuth } from "@/hooks/useAuth";
import { getAllProductsWithUser } from "@/lib/supabaseAPIS/Products";
import { useAuthStore } from "@/stores/useAuthStore";
import { ProductList } from "@/types/product";
import { useCallback, useEffect, useMemo, useState } from "react";
import "../../global.css";

export default function HomeScreen() {
  const { setSidebarOpen } = useAuthStore();
  const { lang, user } = useAuth();

  const isGuest = !user || user.isGuest;

  const [products, setProducts] = useState<ProductList[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(true);
  const [phone, setPhone] = useState<string>("");
  const [isModalVisible, setModalVisible] = useState(false);
  const [nextOffset, setNextOffset] = useState<number | null>(0);
  const [hasMoreData, setHasMoreData] = useState(true);

  const limit = 14;

  // Memoized user ID to prevent unnecessary CardHome re-renders
  const currentUserId = useMemo(() => user?.id, [user?.id]);

  useEffect(() => {
    loadInitial();
  }, []);

  const loadInitial = async () => {
    setRefreshing(true);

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
    setRefreshing(false);
  };

  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMoreData || nextOffset === null) return;
    setLoadingMore(true);

    const {
      products: more,
      nextOffset: newOffset,
      error,
    } = await getAllProductsWithUser(limit, nextOffset);

    if (error) {
      console.error(error);
      setLoadingMore(false);
      return;
    }

    // Efficient deduplication with Set and O(n) complexity
    setProducts((prev) => {
      const prevIds = new Set(prev.map((p) => p.product_id));
      const newItems = more.filter((item) => !prevIds.has(item.product_id));
      return [...prev, ...newItems];
    });

    setNextOffset(newOffset);
    setHasMoreData(newOffset !== null);
    setLoadingMore(false);
  }, [loadingMore, hasMoreData, nextOffset]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadInitial();
  }, []);

  // Memoized modal handlers to prevent CardHome re-renders
  const openModal = useCallback(() => setModalVisible(true), []);
  const closeModal = useCallback(() => setModalVisible(false), []);

  // Optimized product rendering
  const productCards = useMemo(
    () =>
      products.map((item) => (
        <CardHome
          key={item.product_id}
          item={item}
          currentUserId={currentUserId}
          isGuest={isGuest}
          setModalVisible={openModal}
          setPhone={setPhone}
          isOwnerProduct={item.user_id === currentUserId}
        />
      )),
    [products, currentUserId, isGuest, openModal]
  );

  return (
    <ParallaxScrollView
      headerImage={
        <NavTopH toggleSidebar={() => setSidebarOpen(true)} title="home" />
      }
      refreshing={refreshing}
      onRefresh={handleRefresh}
      onEndReached={loadMore}
      loadingMore={false}
    >
      {refreshing || (loadingMore && products.length === 0) ? (
        <>
          {/* عرض 3 Skeletons أثناء التحميل */}
          <CardHomeSkeleton />
          <CardHomeSkeleton />
          <CardHomeSkeleton />
        </>
      ) : (
        productCards
      )}

      <PhoneNumberModal
        phoneNumber={phone}
        isVisible={isModalVisible}
        onClose={closeModal}
        lang={lang}
      />
    </ParallaxScrollView>
  );
}
