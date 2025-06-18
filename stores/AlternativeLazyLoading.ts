import { supabase } from "@/lib/supabase";

// Configuration - Should match your main user info file
const PROFILE_IMAGES_BUCKET = "profile-images"; // 👈 Change this to your actual bucket name
const IMAGE_URL_EXPIRY = 3600; // 1 hour in seconds

// Alternative: Lazy loading images approach
export class ImageCache {
  private cache = new Map<string, string>();
  private loadingPromises = new Map<string, Promise<string | null>>();

  async getImageUrl(
    filename: string,
    bucketName: string = PROFILE_IMAGES_BUCKET // 👈 Using default from configuration
  ): Promise<string | null> {
    // Return cached URL if available and not expired
    if (this.cache.has(filename)) {
      return this.cache.get(filename)!;
    }

    // If already loading, return the same promise
    if (this.loadingPromises.has(filename)) {
      return this.loadingPromises.get(filename)!;
    }

    // Create loading promise
    const loadingPromise = this.loadImageUrl(filename, bucketName);
    this.loadingPromises.set(filename, loadingPromise);

    try {
      const url = await loadingPromise;
      if (url) {
        this.cache.set(filename, url);
      }
      return url;
    } finally {
      this.loadingPromises.delete(filename);
    }
  }

  private async loadImageUrl(
    filename: string,
    bucketName: string
  ): Promise<string | null> {
    try {
      const { data, error } = await supabase.storage
        .from(bucketName) // 👈 Using the passed bucket name
        .createSignedUrl(filename, IMAGE_URL_EXPIRY); // 👈 Using configured expiry

      if (error) {
        console.error("Failed to get image URL:", error.message);
        return null;
      }

      return data?.signedUrl || null;
    } catch (error) {
      console.error("Error generating image URL:", error);
      return null;
    }
  }

  // Get public URL for public buckets
  getPublicImageUrl(
    filename: string,
    bucketName: string = PROFILE_IMAGES_BUCKET
  ): string | null {
    try {
      const { data } = supabase.storage
        .from(bucketName) // 👈 Using configured bucket
        .getPublicUrl(filename);

      return data?.publicUrl || null;
    } catch (error) {
      console.error("Error getting public image URL:", error);
      return null;
    }
  }

  // Clear expired URLs (call this periodically)
  clearExpiredUrls() {
    this.cache.clear();
  }

  // Get current bucket configuration
  getDefaultBucket() {
    return PROFILE_IMAGES_BUCKET;
  }
}

export const imageCache = new ImageCache();
