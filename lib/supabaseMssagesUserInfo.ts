// Fixed supabaseUserImages.ts - Handle full URLs in database
import { supabase } from "./supabase";

// Configuration
const PROFILE_IMAGES_BUCKET = "profile-images"; // Change to your bucket name
const IMAGE_URL_EXPIRY = 3600; // 1 hour

export interface UserImageInfo {
  fullName: string;
  imageFilename: string;
  phone: string;
  profileImageUrl?: string;
}

// Your working function
export async function getUserNameAndImageFilenameById(
  userId: string
): Promise<UserImageInfo | null> {
  const { data, error } = await supabase
    .from("users")
    .select("full_name, profile_image, phone")
    .eq("user_id", userId)
    .single();

  if (error) {
    console.error("Failed to fetch user:", error.message);
    return null;
  }

  const fullName = data.full_name;
  const imageFilename = data.profile_image;
  const phone = data.phone;

  return {
    fullName,
    imageFilename,
    phone,
  };
}

// Helper function to extract filename from full URL
function extractFilenameFromUrl(urlOrFilename: string): string | null {
  if (!urlOrFilename || urlOrFilename.trim() === "") {
    return null;
  }

  // If it's already just a filename (no http/https), return as is
  if (!urlOrFilename.startsWith("http")) {
    return urlOrFilename;
  }

  try {
    // Extract filename from URL
    // Example: https://wwiardpxzlahglfmknmc.supabase.co/storage/v1/object/public/profileimage//freepik__adjust__15308.png
    // Should return: freepik__adjust__15308.png

    const url = new URL(urlOrFilename);
    const pathname = url.pathname;

    // Split by '/' and get the last part (filename)
    const parts = pathname.split("/");
    const filename = parts[parts.length - 1];

    console.log(`Extracted filename "${filename}" from URL: ${urlOrFilename}`);
    return filename || null;
  } catch (error) {
    console.error("Error extracting filename from URL:", error);
    return null;
  }
}

// Helper function to check if URL is already valid
function isValidImageUrl(url: string): boolean {
  if (!url || !url.startsWith("http")) {
    return false;
  }

  // Check if URL is accessible (you can enhance this)
  return true;
}

// Simple function to get image URL from filename or full URL
export async function getImageUrl(
  imageFilenameOrUrl: string
): Promise<string | null> {
  // Check if input exists and is not empty
  if (!imageFilenameOrUrl || imageFilenameOrUrl.trim() === "") {
    console.log("No image filename/URL provided");
    return null;
  }

  // If it's already a full URL, validate and return it
  if (imageFilenameOrUrl.startsWith("http")) {
    console.log("Input is already a full URL, returning as is");

    // Optional: You could validate the URL here
    if (isValidImageUrl(imageFilenameOrUrl)) {
      return imageFilenameOrUrl;
    } else {
      console.log("URL appears to be invalid");
      return null;
    }
  }

  // If it's just a filename, generate URL from storage
  try {
    // Try to get signed URL
    const { data, error } = await supabase.storage
      .from(PROFILE_IMAGES_BUCKET)
      .createSignedUrl(imageFilenameOrUrl, IMAGE_URL_EXPIRY);

    if (error) {
      console.error(
        `Failed to get image URL for ${imageFilenameOrUrl}:`,
        error.message
      );

      // Try public URL as fallback
      const publicUrl = getPublicImageUrl(imageFilenameOrUrl);
      if (publicUrl) {
        console.log("Using public URL as fallback");
        return publicUrl;
      }

      return null;
    }

    return data?.signedUrl || null;
  } catch (error) {
    console.error("Error generating image URL:", error);
    return null;
  }
}

// Get public URL (for public buckets)
export function getPublicImageUrl(imageFilename: string): string | null {
  if (!imageFilename || imageFilename.trim() === "") {
    return null;
  }

  // If it's already a full URL, return as is
  if (imageFilename.startsWith("http")) {
    return imageFilename;
  }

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

// Combined function - gets user data AND image URL
export async function getUserWithImageUrl(
  userId: string
): Promise<UserImageInfo | null> {
  // First get user data using your working function
  const userData = await getUserNameAndImageFilenameById(userId);

  if (!userData) {
    return null;
  }

  // Then get/validate the image URL
  if (userData.imageFilename) {
    // If database contains full URL, use it directly
    if (userData.imageFilename.startsWith("http")) {
      // console.log("Database contains full URL, using directly");
      userData.profileImageUrl = userData.imageFilename;
    } else {
      // If database contains filename, generate URL
      // console.log("Database contains filename, generating URL");
      const imageUrl = await getImageUrl(userData.imageFilename);
      userData.profileImageUrl = imageUrl !== null ? imageUrl : undefined;
    }
  }

  return userData;
}

// Alternative approach: If you want to extract filename and regenerate URL
export async function getUserWithImageUrlFromFilename(
  userId: string
): Promise<UserImageInfo | null> {
  const userData = await getUserNameAndImageFilenameById(userId);

  if (!userData) {
    return null;
  }

  if (userData.imageFilename) {
    // Extract filename from URL if needed
    const filename = extractFilenameFromUrl(userData.imageFilename);

    if (filename) {
      console.log(`Generating new URL for filename: ${filename}`);
      const imageUrl = await getImageUrl(filename);
      userData.profileImageUrl = imageUrl !== null ? imageUrl : undefined;
      // Update the imageFilename to just be the filename
      userData.imageFilename = filename;
    }
  }

  return userData;
}

// Debug function to test URLs
export async function testImageUrl(imageUrlOrFilename: string) {
  console.log(`Testing image: "${imageUrlOrFilename}"`);

  if (imageUrlOrFilename.startsWith("http")) {
    console.log("Input is a full URL");

    // Extract filename
    const filename = extractFilenameFromUrl(imageUrlOrFilename);
    console.log(`Extracted filename: ${filename}`);

    // Test if original URL works
    console.log(`Original URL: ${imageUrlOrFilename}`);

    // Test generating new URL from filename
    if (filename) {
      const newUrl = await getImageUrl(filename);
      console.log(`Generated URL from filename: ${newUrl}`);
    }
  } else {
    console.log("Input is a filename");
    const url = await getImageUrl(imageUrlOrFilename);
    console.log(`Generated URL: ${url}`);
  }
}
