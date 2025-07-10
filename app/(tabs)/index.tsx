// HomeScreen.tsx - Updated with EmptyProductsState integration
import CardHomeSkeleton from "@/components/Home/CardHomeSkeleton";
import CardHome from "@/components/Home/Details/CardHome";
import EmptyProductsState from "@/components/Home/EmptyProductsState"; // Import the new component
import NavTopH from "@/components/Home/NavTopH";
import ParallaxScrollView from "@/components/Home/ParallaxScrollView";
import PhoneNumberModal from "@/components/Home/PhoneNumberModal";
import { useAuth } from "@/hooks/useAuth";
import { getAllProductsWithUser } from "@/lib/supabaseAPIS/Products";
import { useAuthStore } from "@/stores/useAuthStore";
import { ProductDisplay } from "@/types/product";
import { useCallback, useEffect, useMemo, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import "../../global.css";

export default function HomeScreen() {
  const { setSidebarOpen } = useAuthStore();
  const { lang, user } = useAuth();

  const isGuest = !user || user.isGuest;

  const [products, setProducts] = useState<ProductDisplay[]>([]);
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
      const prevIds = new Set(prev.map((p) => p.id));
      const newItems = more.filter((item) => !prevIds.has(item.id));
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
    // Show skeletons while loading
    if (refreshing || (loadingMore && products.length === 0)) {
      return (
        <>
          <CardHomeSkeleton />
          <CardHomeSkeleton />
          <CardHomeSkeleton />
        </>
      );
    }

    // Show empty state if no products
    if (products.length === 0) {
      return (
        <EmptyProductsState
          lang={lang}
          onRefresh={handleRefresh}
          showRefreshButton={true}
        />
      );
    }

    // Show products
    return productCards;
  };

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={{ flex: 1, backgroundColor: "#FAFAFA" }}
    >
      <ParallaxScrollView
        headerImage={
          <NavTopH toggleSidebar={() => setSidebarOpen(true)} title="home" />
        }
        refreshing={refreshing}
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
    </SafeAreaView>
  );
}
