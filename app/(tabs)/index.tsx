import CardHome from "@/components/Home/Details/CardHome";
import NavTopH from "@/components/Home/NavTopH";
import ParallaxScrollView from "@/components/Home/ParallaxScrollView";
import PhoneNumberModal from "@/components/Home/PhoneNumberModal";
import { getAllProducts } from "@/lib/supabase";
import { useAuthStore } from "@/stores/useAuthStore";
import { ProductList } from "@/types/product";
import { useEffect, useState } from "react";
import "../../global.css";

export default function HomeScreen() {
  const setSidebarOpen = useAuthStore((state) => state.setSidebarOpen);
  const { user } = useAuthStore();

  const isGuest = !user || user.isGuest;

  const { lang } = useAuthStore();

  const [products, setProducts] = useState<ProductList[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [phone, setPhone] = useState<string>("");
  const [isModalVisible, setModalVisible] = useState(false);
  const [nextOffset, setNextOffset] = useState<number | null>(0);
  const [hasMoreData, setHasMoreData] = useState(true);

  const limit = 14;

  useEffect(() => {
    loadInitial();
  }, []);

  const loadInitial = async () => {
    const {
      products: initial,
      total,
      nextOffset,
      error,
    } = await getAllProducts(limit, 0);

    if (error) {
      console.error(error);
      setRefreshing(false);
      return;
    }

    setProducts(initial);
    // if nextOffset is null, we've reached the end
    setHasMoreData(nextOffset !== null);
    setNextOffset(nextOffset);

    setTimeout(() => setRefreshing(false), 1000); // simulate slight delay
  };

  const loadMore = async () => {
    if (loadingMore || !hasMoreData || nextOffset === null) return;
    setLoadingMore(true);

    const {
      products: more,
      nextOffset: newOffset,
      error,
    } = await getAllProducts(limit, nextOffset!);

    setProducts((prev) => {
      const newItems = more.filter(
        (item) => !prev.some((p) => p.product_id === item.product_id)
      );
      return [...prev, ...newItems];
    });

    setNextOffset((prev) => (prev !== null ? prev + more.length : more.length));
    setHasMoreData(more.length === limit);

    if (error) {
      console.error(error);
      setLoadingMore(false);
      return;
    }

    setProducts((prev) => {
      const deduped = more.filter(
        (item) => !prev.some((p) => p.product_id === item.product_id)
      );
      return [...prev, ...deduped];
    });

    // update offset pointer & hasMore flag
    setNextOffset(newOffset);
    setHasMoreData(newOffset !== null);

    setTimeout(() => setLoadingMore(false), 1000);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadInitial();
  };

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: "#f3f4f6", dark: "#f3f4f6" }}
      headerImage={
        <NavTopH toggleSidebar={() => setSidebarOpen(true)} title="home" />
      }
      refreshing={refreshing}
      onRefresh={handleRefresh}
      onEndReached={loadMore}
      loadingMore={loadingMore}
    >
      {products.map((item) => (
        <CardHome
          key={item.product_id}
          item={item}
          currentUserId={user?.id}
          isGuest={isGuest}
          setModalVisible={() => setModalVisible(true)}
          setPhone={setPhone}
          isOwnerProduct={item.user_id === user?.id}
        />
      ))}
      <PhoneNumberModal
        phoneNumber={phone}
        isVisible={isModalVisible}
        onClose={() => setModalVisible(false)}
        lang={lang}
      />
    </ParallaxScrollView>
  );
}
