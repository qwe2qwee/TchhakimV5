import { useAuth } from "@/hooks/useAuth";
import {
  FollowerUser,
  followUser,
  getFollowers,
  isFollowing,
  unfollowUser,
} from "@/lib/supabaseAPIS/Auth";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface FollowersScreenProps {
  userId: string;
}

const FollowersScreen: React.FC<FollowersScreenProps> = ({ userId }) => {
  const [followers, setFollowers] = useState<FollowerUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [followStates, setFollowStates] = useState<Record<string, boolean>>({});
  const [followLoading, setFollowLoading] = useState<string | null>(null);
  const { lang, user } = useAuth();
  const currentUserId = user?.id || "";

  useEffect(() => {
    loadFollowers();
  }, [userId]);

  const loadFollowers = async () => {
    setLoading(true);
    const result = await getFollowers(userId, lang);

    if (result.success) {
      const followersData = result.data || [];
      setFollowers(followersData);

      // تحقق من حالة المتابعة لكل متابع
      if (followersData.length > 0) {
        await loadFollowStates(followersData);
      }
    } else {
      Alert.alert(
        lang === "ar" ? "خطأ" : "Error",
        result.error?.message || "فشل في تحميل قائمة المتابعين"
      );
    }
    setLoading(false);
  };

  const loadFollowStates = async (followersData: FollowerUser[]) => {
    const results = await Promise.all(
      followersData.map((f) => isFollowing(currentUserId, f.user_id, lang))
    );

    const states: Record<string, boolean> = {};

    followersData.forEach((follower, index) => {
      const res = results[index];
      if (res.success) {
        states[follower.user_id] = res.data ?? false;
      }
    });

    setFollowStates(states);
  };

  const handleFollowToggle = async (followerId: string) => {
    if (followerId === currentUserId) return;

    setFollowLoading(followerId);
    const isCurrentlyFollowing = followStates[followerId];

    const result = isCurrentlyFollowing
      ? await unfollowUser(currentUserId, followerId, lang)
      : await followUser(currentUserId, followerId, lang);

    if (result.success) {
      setFollowStates((prev) => ({
        ...prev,
        [followerId]: !isCurrentlyFollowing,
      }));
    } else {
      Alert.alert(
        lang === "ar" ? "خطأ" : "Error",
        result.error?.message || "فشل في العملية"
      );
    }

    setFollowLoading(null);
  };

  const renderFollowerItem = ({ item }: { item: FollowerUser }) => {
    const isCurrentUser = item.user_id === currentUserId;
    const isFollowingThisUser = followStates[item.user_id];

    return (
      <View style={styles.userItem}>
        <View style={styles.userInfo}>
          <Image
            source={{
              uri: item.profile_image || "https://via.placeholder.com/50",
            }}
            style={styles.profileImage}
          />
          <View style={styles.userDetails}>
            <Text style={styles.userName}>{item.full_name}</Text>
            {item.city && <Text style={styles.userCity}>{item.city}</Text>}
          </View>
        </View>

        {!isCurrentUser && (
          <TouchableOpacity
            style={[
              styles.followButton,
              isFollowingThisUser && styles.followingButton,
            ]}
            onPress={() => handleFollowToggle(item.user_id)}
            disabled={followLoading === item.user_id}
          >
            {followLoading === item.user_id ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.followButtonText}>
                {isFollowingThisUser
                  ? lang === "ar"
                    ? "إلغاء المتابعة"
                    : "Unfollow"
                  : lang === "ar"
                  ? "متابعة"
                  : "Follow"}
              </Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>
          {lang === "ar" ? "جاري التحميل..." : "Loading..."}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {lang === "ar" ? "المتابعون" : "Followers"}
      </Text>

      {followers.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            {lang === "ar" ? "لا يوجد متابعون" : "No followers"}
          </Text>
        </View>
      ) : (
        <FlatList
          data={followers}
          renderItem={renderFollowerItem}
          keyExtractor={(item) => item.user_id}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  userItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  userCity: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  followButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 80,
    alignItems: "center",
  },
  followingButton: {
    backgroundColor: "#FF3B30",
  },
  followButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
  },
});

export default FollowersScreen;
