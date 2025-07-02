import { toggleLike } from "@/lib/supabaseAPIS/Products";
import { useAuthStore } from "@/stores/useAuthStore";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface LikedProduct {
  product_id: string;
  title: string;
  description: string;
  price: number;
  condition: string;
  location: string;
  status: string;
  created_at: string;
  updated_at: string;
  user_id: string;
  is_negotiable: boolean;
  main_category_id: string | null;
  sub_category_id: string | null;
  sub_sub_category_id: string | null;
  images: string[];
  likedAt: string;
  owner: {
    id: string;
    fullName: string;
    profileImage: string;
  };
}

interface TopLikesProps {
  timeAgo: string;
  city: string;
  item: LikedProduct;
  userId: string;
  onProductUnliked: (productId: string) => void;
}

const TopLikes: React.FC<TopLikesProps> = ({
  timeAgo,
  city,
  item,
  userId,
  onProductUnliked,
}) => {
  const [isUnliking, setIsUnliking] = useState(false);
  const { lang: language } = useAuthStore();

  const translations = {
    ar: {
      confirmUnlike: "إلغاء الإعجاب",
      confirmUnlikeMessage: "هل أنت متأكد من إلغاء الإعجاب بهذا المنتج؟",
      cancel: "إلغاء",
      unlike: "إلغاء الإعجاب",
      errorUnliking: "خطأ في إلغاء الإعجاب",
      negotiable: "قابل للتفاوض",
      likedOn: "أُعجب به في",
    },
    en: {
      confirmUnlike: "Unlike Product",
      confirmUnlikeMessage: "Are you sure you want to unlike this product?",
      cancel: "Cancel",
      unlike: "Unlike",
      errorUnliking: "Error unliking product",
      negotiable: "Negotiable",
      likedOn: "Liked on",
    },
    fr: {
      confirmUnlike: "Ne plus aimer",
      confirmUnlikeMessage: "Êtes-vous sûr de ne plus aimer ce produit?",
      cancel: "Annuler",
      unlike: "Ne plus aimer",
      errorUnliking: "Erreur lors du retrait du like",
      negotiable: "Négociable",
      likedOn: "Aimé le",
    },
  };

  const t = translations[language] || translations.en;

  const handleUnlike = async () => {
    Alert.alert(t.confirmUnlike, t.confirmUnlikeMessage, [
      {
        text: t.cancel,
        style: "cancel",
      },
      {
        text: t.unlike,
        style: "destructive",
        onPress: async () => {
          setIsUnliking(true);
          try {
            const result = await toggleLike(userId, item.product_id);
            if (result.error) {
              Alert.alert(t.errorUnliking, result.error.message);
            } else {
              onProductUnliked(item.product_id);
            }
          } catch (error) {
            Alert.alert(t.errorUnliking, "Something went wrong");
          } finally {
            setIsUnliking(false);
          }
        },
      },
    ]);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "SAR",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const formatLikedDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(language === "ar" ? "ar-SA" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <View className="flex-row justify-between items-start p-4 bg-white">
      {/* Left side - Product info */}
      <View className="flex-1">
        {/* Product title */}
        <Text
          className="text-lg font-semibold text-gray-900 mb-1"
          numberOfLines={2}
        >
          {item.title}
        </Text>

        {/* Owner info */}
        <View className="flex-row items-center mb-2">
          <Ionicons name="person-outline" size={14} color="#6B7280" />
          <Text className="text-sm text-gray-600 ml-1">
            {item.owner.fullName}
          </Text>
        </View>

        {/* Location and time */}
        <View className="flex-row items-center mb-2">
          <Ionicons name="location-outline" size={14} color="#6B7280" />
          <Text className="text-sm text-gray-600 ml-1">{city}</Text>
          <Text className="text-sm text-gray-500 ml-2">• {timeAgo}</Text>
        </View>

        {/* Price and negotiable badge */}
        <View className="flex-row items-center mb-2">
          <Text className="text-lg font-bold text-primary">
            {formatPrice(item.price)}
          </Text>
          {item.is_negotiable && (
            <View className="ml-2 px-2 py-1 bg-green-100 rounded-full">
              <Text className="text-xs text-green-800 font-medium">
                {t.negotiable}
              </Text>
            </View>
          )}
        </View>

        {/* Liked date */}
        <View className="flex-row items-center">
          <Ionicons name="heart" size={14} color="#EF4444" />
          <Text className="text-xs text-gray-500 ml-1">
            {t.likedOn} {formatLikedDate(item.likedAt)}
          </Text>
        </View>
      </View>

      {/* Right side - Unlike button */}
      <View className="ml-4">
        <TouchableOpacity
          onPress={handleUnlike}
          disabled={isUnliking}
          className="p-2 rounded-full bg-red-50 border border-red-200"
          style={{ opacity: isUnliking ? 0.6 : 1 }}
        >
          {isUnliking ? (
            <ActivityIndicator size="small" color="#EF4444" />
          ) : (
            <Ionicons name="heart" size={24} color="#EF4444" />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default TopLikes;
