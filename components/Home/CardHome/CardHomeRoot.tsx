import { useToast } from "@/components/ui/toast/ToastContext";
import calculateTimeAgo from "@/constants/calculateTimeAgo";
import GetCityName from "@/constants/GetArabicCityName";
import { translationCardHome } from "@/constants/langs/HomeLang";
import { useAuthData } from "@/hooks/useAuth";
import { ChatService } from "@/lib/services/chat-list-service";
import {
  getProductLikesCount,
  getProductViewCount,
  trackProductViewOnce,
} from "@/lib/supabaseAPIS/Products";
import { useChatListStore } from "@/stores/useChatListStore";
import { useProductDetailsNStore } from "@/stores/usePradcutN";
import { useProductDetailsStore } from "@/stores/useProductDetails";
import { useProductViewStore } from "@/stores/useProductViewStore";
import { CardHomeProps, OwnerUserData } from "@/types/home";
import { useSafeNavigate } from "@/utils/useSafeNavigate";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { getDynamicStyles } from ".";
import { THEME } from "../../../constants";
import CardHomeActions from "./CardHomeActions";
import CardHomeHeader from "./CardHomeHeader";
import CardHomeImages from "./CardHomeImages";
import CardHomeInfo from "./CardHomeInfo";

const dynamicStyles = getDynamicStyles();

const CardHome: React.FC<CardHomeProps> = React.memo(
  ({ item, isOwnerProduct, setPhone, setModalVisible, isGuest }) => {
    const { push, replace } = useSafeNavigate();

    const [loadingDetails, setLoadingDetails] = useState(false);
    const [loadingChat, setLoadingChat] = useState(false);
    const [likeCount, setLikeCount] = useState(0);
    const [viewsCount, setViewsCount] = useState(0);
    const { showToast } = useToast();

    const { lang: language, user } = useAuthData();
    const setChats = useChatListStore((state) => state.setChats);
    const { clearCurrentProduct, setOwnerUser, setCurrentProduct } =
      useProductDetailsStore();
    const { clear } = useProductDetailsNStore();

    // 🔧 تحسين: حسابات ثابتة مع useMemo
    const memoizedData = useMemo(() => {
      const productImages = item.images || [];
      const timeAgo = calculateTimeAgo(item.created_at, language);
      const city = GetCityName(item.city || "", language);
      const additionalPhotosCount = Math.max(0, productImages.length - 1);
      const mainImage = productImages[0];
      const secondaryImage = productImages[1];

      return {
        productImages,
        timeAgo,
        city,
        additionalPhotosCount,
        mainImage,
        secondaryImage,
      };
    }, [item.images, item.created_at, item.city, language]);

    // 🔧 تحسين: User display data مع useMemo
    const userDisplayData: OwnerUserData = useMemo(() => {
      if (isOwnerProduct) {
        return {
          fullName: user?.name || "Unknown User",
          profileImage: user?.profile?.profile_image || "",
          phone: user?.phone || "",
          isLoading: false,
        };
      } else {
        return {
          fullName: item.owner.fullName || "Unknown User",
          profileImage: item.owner.profileImage || "",
          phone: item.owner.phone || "",
          id: item.owner.id,
          isLoading: false,
        };
      }
    }, [isOwnerProduct, item.owner, user]);

    // 🔧 تحسين: Translation مع useMemo
    const t = useMemo(() => translationCardHome[language], [language]);

    // 🔧 تحسين: useEffect محسن لتجنب الاستدعاءات الغير ضرورية
    useEffect(() => {
      let isMounted = true;

      const checkAndTrackView = async () => {
        if (!item?.id) return; // فقط نتأكد من وجود المنتج

        try {
          await useProductViewStore.getState().loadViews();

          if (!isGuest && user?.id) {
            // تتبع المشاهدة بس للمستخدمين المسجلين
            const hasViewed = useProductViewStore
              .getState()
              .hasViewedRecently(user.id, item.id);
            if (!hasViewed) {
              await trackProductViewOnce(item.id, user.id, isGuest);
              await useProductViewStore.getState().trackView(user.id, item.id);
            }
          }

          // 🔧 تحسين: جلب البيانات بشكل متوازي
          const [likes, views] = await Promise.all([
            getProductLikesCount(item.id),
            getProductViewCount(item.id),
          ]);

          if (isMounted) {
            setLikeCount(likes);
            setViewsCount(views);
          }
        } catch (error) {
          console.error("Error tracking view:", error);
        }
      };

      checkAndTrackView();

      // 🔧 تحسين: تنظيف الموارد
      return () => {
        isMounted = false;
      };
    }, [item.id, user?.id, isGuest]);

    // 🔧 تحسين: useCallback لتجنب إعادة إنشاء الوظائف
    const handleSharePress = useCallback(() => {
      showToast(t.share, "info");
    }, [t.share]);

    const handleChatPress = useCallback(async () => {
      if (!user || user.isGuest) {
        showToast(t.loginToChat, "info");
        return;
      }

      setLoadingChat(true);

      try {
        const thread = await ChatService.startChat(
          item.id,
          user.id || "",
          item.owner.id || "",
          {
            name: item.owner.fullName,
            image: item.owner.profileImage || "",
          }
        );

        if (thread?.success) {
          const { chats: updatedChats } = await ChatService.getChats(
            user.id,
            1,
            20,
            true
          );
          setChats(updatedChats);

          push({
            pathname: "/screens/ChatRoom/[chatId]",
            params: { chatId: thread.chatId },
          });
        } else {
          showToast(thread?.error || t.chatError, "error");
        }
      } catch (err) {
        showToast(t.chatError, "error");
      } finally {
        setLoadingChat(false);
      }
    }, [user, item.id, item.owner, t.chatError, setChats, push]);

    const handleCallPress = useCallback(() => {
      if (!user || user.isGuest) {
        showToast(t.loginToconectWithOhers, "info");
        return;
      }

      const phoneNumber = userDisplayData.phone;

      if (!phoneNumber) {
        showToast(t.callError, "error");
        return;
      }

      setPhone(phoneNumber);
      setModalVisible(true);
    }, [userDisplayData.phone, t.callError, setPhone, setModalVisible]);

    const handleNavigateToDetails = useCallback(async () => {
      if (!item) {
        showToast(t.productDetailsError, "error");
        return;
      }

      clearCurrentProduct();
      clear();
      setCurrentProduct(item);
      setLoadingDetails(true);

      try {
        push(`/screens/ProductDetailsPage`);
      } catch (error) {
        console.error("Error navigating to details:", error);
        showToast(t.productDetailsError, "error");
      } finally {
        setLoadingDetails(false);
      }
    }, [
      item,
      t.productDetailsError,
      clearCurrentProduct,
      clear,
      setCurrentProduct,
      push,
    ]);

    // 🔧 تحسين: تحسين دالة toggle like
    const handleLikeToggle = useCallback((liked: boolean) => {
      if (isGuest) {
        showToast(t.loginToLike, "info");
        return;
      }
      setLikeCount((prev) => (liked ? prev + 1 : Math.max(prev - 1, 0)));
    }, []);

    // 🔧 تحسين: Memoized styles objects
    const containerStyle = useMemo(
      () => ({
        backgroundColor: THEME.COLORS.white,
        borderRadius: THEME.BORDER_RADIUS.md,
        marginHorizontal: dynamicStyles.cardMargin - 7,
        marginBottom: dynamicStyles.sectionSpacing - 16,
        borderWidth: 1,
        borderColor: THEME.COLORS.border,
        overflow: "hidden" as const,
      }),
      []
    );

    // 🔧 تحسين: Early return لتجنب الرسم الغير ضروري
    if (!item) {
      return null;
    }

    return (
      <View style={containerStyle}>
        <CardHomeHeader
          timeAgo={memoizedData.timeAgo}
          city={memoizedData.city}
          lang={language}
          isOwner={isOwnerProduct}
          item={item}
          userId={user?.id || ""}
          onLikeToggle={handleLikeToggle}
          isGuest={isGuest}
          userDisplayData={{
            fullName: userDisplayData.fullName,
            profileImage: userDisplayData.profileImage,
            isLoading: userDisplayData.isLoading ?? false,
          }}
        />
        <CardHomeInfo
          title={item.title || "Product Title"}
          description={item.description}
          categoryId={item.main_category_id}
          language={language}
          t={t}
        />
        <CardHomeImages
          mainImage={memoizedData.mainImage}
          secondaryImage={memoizedData.secondaryImage}
          additionalPhotosCount={memoizedData.additionalPhotosCount}
          onNavigate={handleNavigateToDetails}
          loadingDetails={loadingDetails}
          t={t}
        />
        <CardHomeActions
          price={item.price}
          likes={likeCount}
          views={viewsCount}
          onChat={handleChatPress}
          onCall={handleCallPress}
          onShare={handleSharePress}
          isOwnerProduct={isOwnerProduct}
          loadingChat={loadingChat}
          t={t}
        />
      </View>
    );
  }
);

CardHome.displayName = "CardHome";

export default CardHome;
