// supabaseMssagesUserInfo.ts
import { Image } from "expo-image";
import { supabase } from "./supabase";

// Configuration
const PROFILE_IMAGES_BUCKET = "profile-images";
const IMAGE_URL_EXPIRY = 3600; // 1 hour
const PUBLIC_URL_PATTERN = /^https?:\/\//i;

export interface UserImageInfo {
  fullName: string;
  imageFilename: string;
  phone: string;
  profileImageUrl?: string;
}

// Simple in-memory cache for user data to reduce database calls
const userDataCache = new Map<
  string,
  { data: UserImageInfo; timestamp: number }
>();
const CACHE_EXPIRY = 5 * 60 * 1000; // 5 minutes

export async function getUserNameAndImageFilenameById(
  userId: string
): Promise<UserImageInfo | null> {
  // Check cache first
  const cached = userDataCache.get(userId);
  if (cached && Date.now() - cached.timestamp < CACHE_EXPIRY) {
    return cached.data;
  }

  try {
    const { data, error } = await supabase
      .from("users")
      .select("full_name, profile_image, phone")
      .eq("user_id", userId)
      .single();

    if (error) throw error;

    const userData: UserImageInfo = {
      fullName: data.full_name || "",
      imageFilename: data.profile_image || "",
      phone: data.phone || "",
    };

    // Cache the result
    userDataCache.set(userId, { data: userData, timestamp: Date.now() });

    return userData;
  } catch (error) {
    console.error("Failed to fetch user:", error);
    return null;
  }
}

export async function getImageUrl(
  imageFilenameOrUrl: string
): Promise<string | null> {
  if (!imageFilenameOrUrl) return null;

  // Handle full URLs directly
  if (PUBLIC_URL_PATTERN.test(imageFilenameOrUrl)) {
    return imageFilenameOrUrl;
  }

  // Try to get signed URL
  try {
    const { data, error } = await supabase.storage
      .from(PROFILE_IMAGES_BUCKET)
      .createSignedUrl(imageFilenameOrUrl, IMAGE_URL_EXPIRY);

    if (!error && data?.signedUrl) {
      return data.signedUrl;
    }
  } catch (error) {
    console.error("Error generating signed URL:", error);
  }

  // Fallback to public URL
  const publicUrl = getPublicImageUrl(imageFilenameOrUrl);
  return publicUrl;
}

export function getPublicImageUrl(imageFilename: string): string | null {
  if (!imageFilename) return null;

  try {
    const { data } = supabase.storage
      .from(PROFILE_IMAGES_BUCKET)
      .getPublicUrl(imageFilename);

    return data?.publicUrl || null;
  } catch (error) {
    console.error("Error getting public image URL:", error);
    return null;
  }
}

export async function getUserWithImageUrl(
  userId: string
): Promise<UserImageInfo | null> {
  const userData = await getUserNameAndImageFilenameById(userId);
  if (!userData) return null;

  if (!userData.imageFilename) return userData;

  // Handle full URLs directly
  if (PUBLIC_URL_PATTERN.test(userData.imageFilename)) {
    userData.profileImageUrl = userData.imageFilename;
    return userData;
  }

  // Generate URL from filename
  const imageUrl = await getImageUrl(userData.imageFilename);
  userData.profileImageUrl = imageUrl ?? undefined;

  // Prefetch the image using expo-image for better performance
  if (userData.profileImageUrl) {
    try {
      await Image.prefetch(userData.profileImageUrl, "memory-disk");
    } catch (error) {
      console.error("Error prefetching image:", error);
    }
  }

  return userData;
}

// Utility function to clear expo-image cache when needed
export async function clearImageCache(): Promise<void> {
  try {
    await Promise.all([Image.clearDiskCache(), Image.clearMemoryCache()]);

    // Also clear our user data cache
    userDataCache.clear();

    console.log("Image cache cleared successfully");
  } catch (error) {
    console.error("Error clearing image cache:", error);
  }
}

// Function to prefetch multiple user images
export async function prefetchUserImages(userIds: string[]): Promise<void> {
  try {
    const imageUrls: string[] = [];

    for (const userId of userIds) {
      const userData = await getUserWithImageUrl(userId);
      if (userData?.profileImageUrl) {
        imageUrls.push(userData.profileImageUrl);
      }
    }

    if (imageUrls.length > 0) {
      await Image.prefetch(imageUrls, "memory-disk");
    }
  } catch (error) {
    console.error("Error prefetching user images:", error);
  }
}
