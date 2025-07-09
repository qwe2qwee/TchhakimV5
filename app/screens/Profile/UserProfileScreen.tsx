import { useAuth } from "@/hooks/useAuth";
import {
  countFollowers,
  countFollowing,
  followUser,
  getProductsByUser,
  isFollowing,
  ProductSummary,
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

interface UserProfileScreenProps {
  userId: string;
  userInfo: {
    full_name: string;
    profile_image?: string | null;
    bio?: string;
    city?: string | null;
  };
  onFollowersPress: () => void;
  onFollowingPress: () => void;
}

const UserProfileScreen: React.FC<UserProfileScreenProps> = ({
  userId,
  userInfo,
  onFollowersPress,
  onFollowingPress,
}) => {
  const [isFollowingUser, setIsFollowingUser] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState(false);
  const { lang, user } = useAuth();
  const currentUserId = user?.id || "";

  const isOwnProfile = userId === currentUserId;

  useEffect(() => {
    loadProfileData();
  }, [userId]);

  const loadProfileData = async () => {
    setLoading(true);

    try {
      const [
        followingResult,
        followersResult,
        followingCountResult,
        productsResult,
      ] = await Promise.all([
        isOwnProfile ? null : isFollowing(currentUserId, userId, lang),
        countFollowers(userId, lang),
        countFollowing(userId, lang),
        getProductsByUser(userId, lang),
      ]);

      if (!isOwnProfile && followingResult?.success) {
        setIsFollowingUser(followingResult.data || false);
      }

      if (followersResult.success) {
        setFollowersCount(followersResult.data || 0);
      }

      if (followingCountResult.success) {
        setFollowingCount(followingCountResult.data || 0);
      }

      if (productsResult.success) {
        setProducts(productsResult.data || []);
      }
    } catch (error) {
      Alert.alert(
        lang === "ar" ? "خطأ" : "Error",
        lang === "ar" ? "فشل في تحميل البيانات" : "Failed to load data"
      );
    }

    setLoading(false);
  };

  const handleFollowToggle = async () => {
    if (isOwnProfile) return;

    setFollowLoading(true);

    const result = isFollowingUser
      ? await unfollowUser(currentUserId, userId, lang)
      : await followUser(currentUserId, userId, lang);

    if (result.success) {
      setIsFollowingUser(!isFollowingUser);
      setFollowersCount((prev) => (isFollowingUser ? prev - 1 : prev + 1));
    } else {
      Alert.alert(
        lang === "ar" ? "خطأ" : "Error",
        result.error?.message || "فشل في العملية"
      );
    }

    setFollowLoading(false);
  };

  const renderProductItem = ({ item }: { item: ProductSummary }) => (
    <View style={styles.productItem}>
      <Image
        source={{
          uri: item.main_image_url || "https://via.placeholder.com/100",
        }}
        style={styles.productImage}
      />
      <View style={styles.productInfo}>
        <Text style={styles.productTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.productPrice}>
          {item.price} {lang === "ar" ? "ريال" : "SAR"}
        </Text>
        <Text style={styles.productStatus}>{item.status}</Text>
      </View>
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
      {/* Header */}
      <View style={styles.header}>
        <Image
          source={{
            uri: userInfo.profile_image || "https://via.placeholder.com/100",
          }}
          style={styles.profileImage}
        />
        <Text style={styles.userName}>{userInfo.full_name}</Text>
        {userInfo.bio && <Text style={styles.userBio}>{userInfo.bio}</Text>}
        {userInfo.city && <Text style={styles.userCity}>{userInfo.city}</Text>}
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <TouchableOpacity style={styles.statItem} onPress={onFollowersPress}>
          <Text style={styles.statNumber}>{followersCount}</Text>
          <Text style={styles.statLabel}>
            {lang === "ar" ? "المتابعون" : "Followers"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.statItem} onPress={onFollowingPress}>
          <Text style={styles.statNumber}>{followingCount}</Text>
          <Text style={styles.statLabel}>
            {lang === "ar" ? "يتابع" : "Following"}
          </Text>
        </TouchableOpacity>

        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{products.length}</Text>
          <Text style={styles.statLabel}>
            {lang === "ar" ? "المنتجات" : "Products"}
          </Text>
        </View>
      </View>

      {/* Follow Button */}
      {!isOwnProfile && (
        <TouchableOpacity
          style={[
            styles.followButton,
            isFollowingUser && styles.followingButton,
          ]}
          onPress={handleFollowToggle}
          disabled={followLoading}
        >
          {followLoading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.followButtonText}>
              {isFollowingUser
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

      {/* Products */}
      <View style={styles.productsContainer}>
        <Text style={styles.sectionTitle}>
          {lang === "ar" ? "المنتجات" : "Products"}
        </Text>

        {products.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {lang === "ar" ? "لا توجد منتجات" : "No products"}
            </Text>
          </View>
        ) : (
          <FlatList
            data={products}
            renderItem={renderProductItem}
            keyExtractor={(item) => item.product_id}
            numColumns={2}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.productsList}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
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
  header: {
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
  },
  userName: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  userBio: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 8,
  },
  userCity: {
    fontSize: 14,
    color: "#888",
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  statItem: {
    alignItems: "center",
  },
  statNumber: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  statLabel: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  followButton: {
    backgroundColor: "#007AFF",
    marginHorizontal: 20,
    marginVertical: 16,
    paddingVertical: 12,
    borderRadius: 25,
    alignItems: "center",
  },
  followingButton: {
    backgroundColor: "#FF3B30",
  },
  followButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  productsContainer: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 16,
    color: "#333",
  },
  productsList: {
    paddingBottom: 20,
  },
  productItem: {
    flex: 1,
    margin: 8,
    backgroundColor: "#f9f9f9",
    borderRadius: 8,
    overflow: "hidden",
  },
  productImage: {
    width: "100%",
    height: 120,
    resizeMode: "cover",
  },
  productInfo: {
    padding: 8,
  },
  productTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#007AFF",
    marginBottom: 4,
  },
  productStatus: {
    fontSize: 12,
    color: "#666",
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

export default UserProfileScreen;
