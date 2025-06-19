// supabaseMssagesUserInfo.ts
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

// Cache for storing resolved image URLs
const imageUrlCache = new Map<string, string>();

export async function getUserNameAndImageFilenameById(
  userId: string
): Promise<UserImageInfo | null> {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("full_name, profile_image, phone")
      .eq("user_id", userId)
      .single();

    if (error) throw error;

    return {
      fullName: data.full_name || "",
      imageFilename: data.profile_image || "",
      phone: data.phone || "",
    };
  } catch (error) {
    console.error("Failed to fetch user:", error);
    return null;
  }
}

function extractFilenameFromUrl(url: string): string | null {
  if (!url) return null;
  if (!PUBLIC_URL_PATTERN.test(url)) return url;

  try {
    const parsedUrl = new URL(url);
    return parsedUrl.pathname.split("/").pop() || null;
  } catch {
    return null;
  }
}

export async function getImageUrl(
  imageFilenameOrUrl: string
): Promise<string | null> {
  if (!imageFilenameOrUrl) return null;

  // Check cache first
  if (imageUrlCache.has(imageFilenameOrUrl)) {
    return imageUrlCache.get(imageFilenameOrUrl) || null;
  }

  // Handle full URLs directly
  if (PUBLIC_URL_PATTERN.test(imageFilenameOrUrl)) {
    imageUrlCache.set(imageFilenameOrUrl, imageFilenameOrUrl);
    return imageFilenameOrUrl;
  }

  // Try to get signed URL
  try {
    const { data, error } = await supabase.storage
      .from(PROFILE_IMAGES_BUCKET)
      .createSignedUrl(imageFilenameOrUrl, IMAGE_URL_EXPIRY);

    if (!error && data?.signedUrl) {
      imageUrlCache.set(imageFilenameOrUrl, data.signedUrl);
      return data.signedUrl;
    }
  } catch (error) {
    console.error("Error generating signed URL:", error);
  }

  // Fallback to public URL
  const publicUrl = getPublicImageUrl(imageFilenameOrUrl);
  if (publicUrl) {
    imageUrlCache.set(imageFilenameOrUrl, publicUrl);
    return publicUrl;
  }

  return null;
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
  return userData;
}
