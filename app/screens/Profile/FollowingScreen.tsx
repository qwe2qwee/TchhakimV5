import { useAuth } from "@/hooks/useAuth";
import {
  FollowerUser,
  getFollowing,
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

interface FollowingScreenProps {
  userId: string;
}

const FollowingScreen: React.FC<FollowingScreenProps> = ({ userId }) => {
  const [following, setFollowing] = useState<FollowerUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [unfollowLoading, setUnfollowLoading] = useState<string | null>(null);
  const { lang, user } = useAuth();
  const currentUserId = user?.id || "";

  useEffect(() => {
    loadFollowing();
  }, [userId]);

  const loadFollowing = async () => {
    setLoading(true);
    const result = await getFollowing(userId, lang);

    if (result.success) {
      setFollowing(result.data || []);
    } else {
      Alert.alert(
        lang === "ar" ? "خطأ" : "Error",
        result.error?.message || "فشل في تحميل قائمة المتابعين"
      );
    }
    setLoading(false);
  };

  const handleUnfollow = async (followedId: string) => {
    if (userId !== currentUserId) return; // فقط صاحب الحساب يمكنه إلغاء المتابعة

    setUnfollowLoading(followedId);
    const result = await unfollowUser(currentUserId, followedId, lang);

    if (result.success) {
      setFollowing((prev) =>
        prev.filter((user) => user.user_id !== followedId)
      );
    } else {
      Alert.alert(
        lang === "ar" ? "خطأ" : "Error",
        result.error?.message || "فشل في إلغاء المتابعة"
      );
    }
    setUnfollowLoading(null);
  };

  const renderFollowingItem = ({ item }: { item: FollowerUser }) => (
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

      {userId === currentUserId && (
        <TouchableOpacity
          style={styles.unfollowButton}
          onPress={() => handleUnfollow(item.user_id)}
          disabled={unfollowLoading === item.user_id}
        >
          {unfollowLoading === item.user_id ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.unfollowButtonText}>
              {lang === "ar" ? "إلغاء المتابعة" : "Unfollow"}
            </Text>
          )}
        </TouchableOpacity>
      )}
    </View>
  );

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
      <Text style={styles.title}>{lang === "ar" ? "يتابع" : "Following"}</Text>

      {following.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            {lang === "ar" ? "لا يتابع أحد" : "Not following anyone"}
          </Text>
        </View>
      ) : (
        <FlatList
          data={following}
          renderItem={renderFollowingItem}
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
  unfollowButton: {
    backgroundColor: "#FF3B30",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 80,
    alignItems: "center",
  },
  unfollowButtonText: {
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

export default FollowingScreen;
