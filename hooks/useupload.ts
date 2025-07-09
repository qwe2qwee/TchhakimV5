import {
  deleteFromE2,
  extractKeyFromUrl,
  uploadProfileToIdrivee2,
} from "@/lib/idriveE2Simple";
import { ProfileImage } from "@/types";

// 🗂️ 1. lib/uploadUtils.ts
export const uploadImageSafely = async (
  image: ProfileImage,
  user: any,
  setLoadingStates: (fn: (prev: any) => any) => void,
  t: any
): Promise<string> => {
  try {
    setLoadingStates((prev) => ({ ...prev, uploadingImage: true }));

    // Delete old image
    const oldImage = user.profile?.profile_image;
    if (oldImage?.startsWith("http") && oldImage.includes("idrivee2")) {
      try {
        const oldKey = extractKeyFromUrl(oldImage);
        await deleteFromE2(oldKey);
      } catch (deleteError) {
        console.warn("Failed to delete old image:", deleteError);
      }
    }

    // Upload new image
    const uploadedUrl = await uploadProfileToIdrivee2(image);

    if (!uploadedUrl || typeof uploadedUrl !== "string") {
      throw new Error(t.uploadFailed || "فشل في رفع الصورة - رابط غير صالح");
    }

    if (!uploadedUrl.startsWith("http")) {
      throw new Error(t.uploadFailed || "فشل في رفع الصورة - رابط غير صحيح");
    }

    return uploadedUrl;
  } catch (error: any) {
    console.error("Image upload error:", error);

    let errorMessage = t.uploadFailed || "فشل في رفع الصورة";

    if (
      error.message?.includes("network") ||
      error.message?.includes("fetch")
    ) {
      errorMessage = "مشكلة في الاتصال، يرجى المحاولة مرة أخرى";
    } else if (
      error.message?.includes("size") ||
      error.message?.includes("large")
    ) {
      errorMessage = "حجم الصورة كبير جداً";
    } else if (
      error.message?.includes("format") ||
      error.message?.includes("type")
    ) {
      errorMessage = "نوع الصورة غير مدعوم";
    }

    throw new Error(errorMessage);
  } finally {
    setLoadingStates((prev) => ({ ...prev, uploadingImage: false }));
  }
};
