import React, { useMemo, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

import NavTop from "@/components/Products/NavTop";
import CardP from "@/components/Profile/CardP";
import ProfileStats from "@/components/Profile/ProfileStats";
import ProfileTop from "@/components/Profile/ProfileTop";
import CustomButton from "@/components/ui/CustomButton";

import { translationsProfile } from "@/constants/langs/ProfileLang";
import {
  useAuth,
  useAuthActions,
  useAuthLang,
  useIsGuest,
} from "@/hooks/useAuth";
import { useFollowersCount } from "@/hooks/useFollowersCount";
import { useResponsive } from "@/hooks/useResponsive";
import { searchCache } from "@/lib/searchCache";
import { useSafeNavigate } from "@/utils/useSafeNavigate";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const Profile = () => {
  const { user } = useAuth();
  const { signOut } = useAuthActions();
  const lang = useAuthLang();
  const { push } = useSafeNavigate();

  const isGuest = useIsGuest();

  const insets = useSafeAreaInsets();

  const {
    height: screenHeight,
    isSmallScreen,
    isLargeScreen,
  } = useResponsive();
  const TABSBUTONSAREAE = useMemo(() => {
    if (isSmallScreen) return 100;
    if (isLargeScreen) return 80;
    return Math.min(Math.max(screenHeight * 0.22, 100), 50); // متوازن
  }, [screenHeight, isSmallScreen, isLargeScreen]);

  const t = translationsProfile[lang] || translationsProfile.en;

  const [isLoading, setIsLoading] = useState(false);

  const { followers, following } = useFollowersCount(user?.id, lang);

  const handleLogout = async () => {
    try {
      setIsLoading(true);
      await signOut();
      searchCache.invalidateCache();
    } catch (e) {
      console.error(t.errorLoggingOut, e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View
      style={[
        styles.safeArea,
        { paddingBottom: TABSBUTONSAREAE, paddingTop: insets.top },
      ]}
    >
      <ScrollView
        contentContainerStyle={[styles.scrollViewContent]}
        showsVerticalScrollIndicator={false}
        style={[styles.scrollView]}
      >
        <NavTop
          title={t.accountInfo}
          containerS="h-14 w-14 mr-0 mt-2 bg-bgcolor"
          logo
        />

        <ProfileTop />

        {!isGuest && (
          <ProfileStats
            followers={followers}
            following={following}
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
            push(to as any);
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
      </ScrollView>
    </View>
  );
};

export default Profile;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollView: {
    flex: 1,
    width: "100%",
  },
  scrollViewContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
});
