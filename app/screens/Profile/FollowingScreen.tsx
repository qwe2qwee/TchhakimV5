import BackButton from "@/components/Home/Details/Backbottun";
import {
  EmptyState,
  FollowerCard,
  LoadingState,
  NoConnectionBanner,
  ToastComponent,
} from "@/components/Profile/FolloweComponents";
import {
  COLORS,
  PERFORMANCE_CONSTANTS,
  stylesFollow,
} from "@/constants/styles/follow.styles";
import { useFollowersScreenLogic } from "@/hooks/useFollowersScreenLogic";
import { FollowerUser } from "@/lib/supabaseAPIS/Auth";
import { useLocalSearchParams } from "expo-router";
import React, { useCallback, useMemo } from "react";
import { FlatList, RefreshControl, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface FollowersScreenProps {
  userId: string;
}

const FollowingScreen: React.FC<FollowersScreenProps> = () => {
  const { userId } = useLocalSearchParams<{ userId: string }>();

  const {
    followers,
    loading,
    refreshing,
    followStates,
    followLoading,
    isConnected,
    retrying,
    toast,
    lang,
    currentUserId,
    t,
    handleFollowToggle,
    onRefresh,
    handleRetry,

    hideToast,
  } = useFollowersScreenLogic({ userId: userId!, screenType: "following" });

  // تحسين الأداء مع useCallback
  const renderFollowerItem = useCallback(
    ({ item }: { item: FollowerUser }) => {
      const isCurrentUser = item.user_id === currentUserId;
      const isFollowingThisUser = followStates[item.user_id];

      return (
        <FollowerCard
          user={item}
          isFollowing={isFollowingThisUser}
          onToggleFollow={() => handleFollowToggle(item.user_id)}
          loading={followLoading === item.user_id}
          lang={lang}
          isCurrentUser={isCurrentUser}
        />
      );
    },
    [followStates, followLoading, lang, currentUserId, handleFollowToggle]
  );

  // حساب ارتفاع العنصر بدقة
  const getItemLayout = useCallback(
    (data: any, index: number) => ({
      length: PERFORMANCE_CONSTANTS.ITEM_HEIGHT,
      offset: PERFORMANCE_CONSTANTS.ITEM_HEIGHT * index,
      index,
    }),
    []
  );

  // keyExtractor محسن
  const keyExtractor = useCallback((item: FollowerUser) => item.user_id, []);

  // RefreshControl محسن
  const refreshControl = useMemo(
    () => (
      <RefreshControl
        refreshing={refreshing}
        onRefresh={onRefresh}
        colors={[COLORS.primary]}
        tintColor={COLORS.primary}
      />
    ),
    [refreshing, onRefresh]
  );

  if (loading) {
    return (
      <View style={stylesFollow.container}>
        <LoadingState message={t.loading} />
      </View>
    );
  }

  return (
    <View style={stylesFollow.container}>
      <SafeAreaView style={stylesFollow.safeArea}>
        <BackButton />

        <Text style={stylesFollow.title}>{t.following}</Text>

        {!isConnected && (
          <NoConnectionBanner
            lang={lang}
            onRetry={handleRetry}
            retrying={retrying}
          />
        )}

        {followers.length === 0 ? (
          <EmptyState message={t.noFollowers} />
        ) : (
          <FlatList
            data={followers}
            renderItem={renderFollowerItem}
            keyExtractor={keyExtractor}
            showsVerticalScrollIndicator={false}
            refreshControl={refreshControl}
            removeClippedSubviews={true}
            maxToRenderPerBatch={PERFORMANCE_CONSTANTS.BATCH_SIZE}
            windowSize={PERFORMANCE_CONSTANTS.WINDOW_SIZE}
            initialNumToRender={PERFORMANCE_CONSTANTS.BATCH_SIZE}
            getItemLayout={getItemLayout}
          />
        )}
        <ToastComponent toast={toast} onHide={hideToast} />
      </SafeAreaView>
    </View>
  );
};

export default FollowingScreen;
