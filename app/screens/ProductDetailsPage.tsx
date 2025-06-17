import Backbottun from "@/components/Home/Details/Backbottun";
import ProductDetailss from "@/components/Home/Details/ProductDetails";
import ProductMessaging from "@/components/Home/Details/ProductMessaging";
import UserTopHome from "@/components/Home/UserTopHome";
import ReusableSafeAreaView from "@/components/ReusableSafeAreaView";
import calculateTimeAgo from "@/constants/calculateTimeAgo";
import GetCityName from "@/constants/GetArabicCityName";
import { useAuthStore } from "@/stores/useAuthStore";
import { useProductDetailsStore } from "@/stores/useProductDetails";

export default function ProductDetailsPage() {
  const { currentProduct, currentOwnerUser } = useProductDetailsStore();
  const { user, lang: language } = useAuthStore();

  const timeAgo = calculateTimeAgo(currentProduct?.created_at, language);
  const city = GetCityName(currentProduct?.location ?? "", language);

  // You can fetch product details using the id here

  return (
    <ReusableSafeAreaView className="px-1">
      <Backbottun tintColor="#FF6E4E" variant="primary" />

      {currentProduct && (
        <UserTopHome
          timeAgo={timeAgo}
          city={city}
          lang={language}
          isOwner={true}
          item={currentProduct}
          userId={user?.id || ""}
          isGuest={currentOwnerUser?.isGuest ?? false}
          userDisplayData={
            currentOwnerUser && typeof currentOwnerUser.isLoading === "boolean"
              ? {
                  fullName: currentOwnerUser.fullName ?? "Unknown",
                  profileImage: currentOwnerUser.profileImage ?? "",
                  isLoading: currentOwnerUser.isLoading ?? false,
                }
              : {
                  fullName: currentOwnerUser?.fullName ?? "Unknown",
                  profileImage: currentOwnerUser?.profileImage ?? "",
                  isLoading: currentOwnerUser?.isLoading ?? false,
                }
          }
        />
      )}
      <ProductDetailss />
      {/* Render product details here */}
      <ProductMessaging />
    </ReusableSafeAreaView>
  );
}
