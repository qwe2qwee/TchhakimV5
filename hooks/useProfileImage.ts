import { icons } from "@/constants";
import { Image } from "expo-image";
import { useEffect, useMemo, useState } from "react";

// Helper function to validate URL
const isValidUrl = (url?: string) =>
  typeof url === "string" && url.trim().length > 5;

interface UseProfileImageProps {
  profileImageUrl?: string;
  fallbackIcon?: any;
  prefetchConfig?: {
    cachePolicy?: "memory" | "disk" | "memory-disk";
    priority?: "low" | "normal" | "high";
  };
}

interface UseProfileImageReturn {
  imageSource: any;
  imageLoading: boolean;
  imageError: boolean;
  onLoad: (event: any) => void;
  onError: (error: any) => void;
  onStart: () => void;
}

export const useProfileImage = ({
  profileImageUrl,
  fallbackIcon = icons.profileIn,
  prefetchConfig = {
    cachePolicy: "memory-disk",
    priority: "high",
  },
}: UseProfileImageProps): UseProfileImageReturn => {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);

  // Prefetch the image when profileImageUrl changes
  useEffect(() => {
    if (typeof profileImageUrl === "string" && profileImageUrl.trim()) {
      Image.prefetch([profileImageUrl], {
        cachePolicy: prefetchConfig.cachePolicy,
      }).catch(() => {
        if (__DEV__) console.log("Failed to prefetch profile image");
        setImageError(true);
      });
    }
  }, [profileImageUrl, prefetchConfig.cachePolicy]);

  // Memoized image source calculation
  const imageSource = useMemo(() => {
    // Check if we have a valid profile image URL and no error occurred
    if (!imageError && isValidUrl(profileImageUrl)) {
      if (__DEV__) console.log("Using profile image:", profileImageUrl);
      return { uri: profileImageUrl };
    }

    // Use the fallback icon
    return fallbackIcon;
  }, [profileImageUrl, imageError, fallbackIcon]);

  // Event handlers
  const handleImageError = (error: any) => {
    console.error("Image loading error:", error);
    setImageError(true);
    setImageLoading(false);
  };

  const handleImageLoad = (event: any) => {
    setImageError(false);
    setImageLoading(false);
  };

  const handleImageLoadStart = () => {
    if (__DEV__) console.log("Image loading started");
    setImageLoading(true);
  };

  // Reset states when profileImageUrl changes
  useEffect(() => {
    setImageError(false);
    setImageLoading(true);
  }, [profileImageUrl]);

  return {
    imageSource,
    imageLoading,
    imageError,
    onLoad: handleImageLoad,
    onError: handleImageError,
    onStart: handleImageLoadStart,
  };
};
