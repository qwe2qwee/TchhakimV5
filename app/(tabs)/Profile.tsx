import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { View } from "react-native";

import NavTop from "@/components/Products/NavTop";
import CardP from "@/components/Profile/CardP";
import ProfileStats from "@/components/Profile/ProfileStats";
import ProfileTop from "@/components/Profile/ProfileTop";
import CustomButton from "@/components/ui/CustomButton";
import SafeAreaScrollView from "@/components/ui/SafeAreaScrollView";

import {
  useAuth,
  useAuthActions,
  useAuthLang,
  useIsGuest,
} from "@/hooks/useAuth";
import { searchCache } from "@/lib/searchCache";
import { countFollowers, countFollowing } from "@/lib/supabaseAPIS/Auth";

// ✅ الترجمة
const translations = {
  ar: {
    accountInfo: "معلومات حسابي",
    signOut: "تسجيل الخروج",
    signOutError: "حدث خطأ أثناء تسجيل الخروج. يرجى المحاولة مرة أخرى.",
    confirmSignOut: "تأكيد تسجيل الخروج",
    confirmMessage: "هل أنت متأكد أنك تريد تسجيل الخروج؟",
    yes: "نعم",
    no: "لا",
  },
  en: {
    accountInfo: "My Account Information",
    signOut: "Sign Out",
    signOutError: "Error signing out. Please try again.",
    confirmSignOut: "Confirm Sign Out",
    confirmMessage: "Are you sure you want to sign out?",
    yes: "Yes",
    no: "No",
  },
  fr: {
    accountInfo: "Informations de mon compte",
    signOut: "Se déconnecter",
    signOutError: "Erreur lors de la déconnexion. Veuillez réessayer.",
    confirmSignOut: "Confirmer la déconnexion",
    confirmMessage: "Êtes-vous sûr de vouloir vous déconnecter ?",
    yes: "Oui",
    no: "Non",
  },
};

const Profile = () => {
  const { user } = useAuth();
  const { signOut } = useAuthActions();
  const lang = useAuthLang();
  const isGuest = useIsGuest();

  const t = translations[lang] || translations.en;

  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // ✅ تحميل عدد المتابعين والمتابعين
  useEffect(() => {
    if (!user?.id) return;

    const fetchCounts = async () => {
      const { data: f1 } = await countFollowers(user.id, lang);
      const { data: f2 } = await countFollowing(user.id, lang);
      setFollowersCount(f1 ?? 0);
      setFollowingCount(f2 ?? 0);
    };

    fetchCounts();
  }, [user]);

  const handleLogout = async () => {
    try {
      setIsLoading(true);
      await signOut();
      searchCache.invalidateCache();
    } catch (e) {
      console.error("Error logging out", e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaScrollView className="flex-1 bg-white px-4 py-6">
      <NavTop
        title={t.accountInfo}
        containerS="h-14 w-14 mr-0 mt-2 bg-bgcolor"
        logo
      />

      <ProfileTop />

      {!isGuest && (
        <ProfileStats
          followers={followersCount}
          following={followingCount}
          language={lang}
          rating={user?.profile?.rating_avg || 0}
        />
      )}

      <CardP
        UserId={user?.id}
        language={lang}
        hiddenItems={isGuest ? ["myInfo", "address", "likes"] : []}
        showFutureItems={true}
        onItemPress={(itemId, to) => {
          router.push(to as any);
        }}
      />

      {!isGuest && (
        <View className="items-center justify-center mb-10">
          <CustomButton
            title={t.signOut}
            loguot
            handlePress={handleLogout}
            isLoading={isLoading}
          />
        </View>
      )}
    </SafeAreaScrollView>
  );
};

export default Profile;
