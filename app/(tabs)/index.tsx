import CardHome from "@/components/Home/CardHome";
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
  const { lang } = useAuthStore();

  const [products, setProducts] = useState<ProductList[]>([]);
  const [offset, setOffset] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [hasMoreData, setHasMoreData] = useState(true);
  const [phone, setPhone] = useState<string>("");
  const [isModalVisible, setModalVisible] = useState(false);

  const limit = 20;

  useEffect(() => {
    loadInitial();
  }, []);

  const loadInitial = async () => {
    setRefreshing(true);
    const { products: initial } = await getAllProducts(limit, 0);
    setProducts(initial);
    setOffset(initial.length);
    setHasMoreData(initial.length === limit);
    setTimeout(() => setRefreshing(false), 1000); // simulate slight delay
  };

  const loadMore = async () => {
    if (loadingMore || !hasMoreData) return;

    setLoadingMore(true);
    const { products: more } = await getAllProducts(limit, offset);

    setProducts((prev) => [...prev, ...more]);
    setOffset((prev) => prev + more.length);
    setHasMoreData(more.length === limit);
    setTimeout(() => setLoadingMore(false), 1000); // delay for UX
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
