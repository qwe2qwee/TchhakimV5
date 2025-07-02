import { ProfileImage } from "@/types";
import AWS from "aws-sdk";
import * as FileSystem from "expo-file-system";
import * as ImageManipulator from "expo-image-manipulator";
import "react-native-get-random-values";
import uuid from "react-native-uuid";

// Environment variables
const EXPO_PUBLIC_IDRIVEe2_endpoint = process.env.EXPO_PUBLIC_IDRIVEe2_endpoint;
const EXPO_PUBLIC_IDRIVEe2_accessKeyId =
  process.env.EXPO_PUBLIC_IDRIVEe2_accessKeyId;
const EXPO_PUBLIC_IDRIVEe2_secretAccessKey =
  process.env.EXPO_PUBLIC_IDRIVEe2_secretAccessKey;

// Configure S3 client for IDrive e2
export const s3 = new AWS.S3({
  endpoint: EXPO_PUBLIC_IDRIVEe2_endpoint,
  accessKeyId: EXPO_PUBLIC_IDRIVEe2_accessKeyId,
  secretAccessKey: EXPO_PUBLIC_IDRIVEe2_secretAccessKey,
  region: "us-east-1",
  s3ForcePathStyle: true,
  signatureVersion: "v4",
  logger: console,
});

export interface UploadOptions {
  quality?: number;
  width?: number;
  chunkSize?: number;
  onProgress?: (progress: number) => void;
}

// ✅ دالة مساعدة لضغط الصورة حتى تصل لحجم أقل من 1 ميجا
const compressImageToSize = async (
  uri: string,
  maxSizeBytes: number = 1024 * 1024, // 1 MB
  maxWidth: number = 1920
): Promise<{ uri: string; size: number }> => {
  let quality = 0.9;
  let currentWidth = maxWidth;

  let compressedImage = await ImageManipulator.manipulateAsync(
    uri,
    [{ resize: { width: currentWidth } }],
    {
      compress: quality,
      format: ImageManipulator.SaveFormat.WEBP,
    }
  );

  // قياس حجم الصورة
  let fileInfo = await FileSystem.getInfoAsync(compressedImage.uri);
  let currentSize =
    fileInfo.exists && "size" in fileInfo && typeof fileInfo.size === "number"
      ? fileInfo.size
      : 0;

  console.log(`🔍 الحجم الأولي: ${(currentSize / 1024 / 1024).toFixed(2)} MB`);

  // إذا كان الحجم أكبر من المطلوب، قلل الجودة والأبعاد تدريجياً
  while (currentSize > maxSizeBytes && (quality > 0.1 || currentWidth > 400)) {
    if (quality > 0.1) {
      quality -= 0.1;
    } else if (currentWidth > 400) {
      currentWidth = Math.max(400, currentWidth * 0.8);
      quality = 0.5; // إعادة تعيين الجودة عند تقليل الأبعاد
    }

    compressedImage = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: Math.round(currentWidth) } }],
      {
        compress: Math.max(0.1, quality),
        format: ImageManipulator.SaveFormat.WEBP,
      }
    );

    fileInfo = await FileSystem.getInfoAsync(compressedImage.uri);
    currentSize =
      fileInfo.exists && "size" in fileInfo && typeof fileInfo.size === "number"
        ? fileInfo.size
        : 0;

    console.log(
      `🔄 جودة: ${quality.toFixed(1)}, عرض: ${Math.round(
        currentWidth
      )}, حجم: ${(currentSize / 1024 / 1024).toFixed(2)} MB`
    );
  }

  console.log(`✅ الحجم النهائي: ${(currentSize / 1024 / 1024).toFixed(2)} MB`);

  return {
    uri: compressedImage.uri,
    size: currentSize,
  };
};

export const uploadImageToCloud = async (
  uri: string,
  folder: string = "images/"
): Promise<string> => {
  try {
    if (
      !EXPO_PUBLIC_IDRIVEe2_accessKeyId ||
      !EXPO_PUBLIC_IDRIVEe2_secretAccessKey
    ) {
      throw new Error("AWS credentials are not configured");
    }
    if (!EXPO_PUBLIC_IDRIVEe2_endpoint) {
      throw new Error("IDrive endpoint is not configured");
    }

    // ✅ ضغط الصورة لأقل من 1 ميجا
    const { uri: compressedUri } = await compressImageToSize(uri);

    const response = await fetch(compressedUri);
    if (!response.ok)
      throw new Error(`Failed to fetch image (${response.status})`);
    const blob = await response.blob();
    const fileName = `${uuid.v4()}.webp`; // تغيير إلى webp

    const uploadParams = {
      Bucket: "thakim11",
      Key: `${folder}${fileName}`,
      Body: blob,
      ContentType: "image/webp", // تغيير إلى webp
    };

    const uploadResult = await s3.upload(uploadParams).promise();
    return uploadResult.Location;
  } catch (error: any) {
    console.error("Full upload error details:", {
      message: error.message,
      code: error.code,
      region: s3.config.region,
      endpoint: s3.config.endpoint,
    });
    throw new Error(`Upload failed: ${error.message}`);
  }
};

export const deleteFromE2 = async (key: string): Promise<void> => {
  try {
    await s3
      .deleteObject({
        Bucket: "thakim11",
        Key: key,
      })
      .promise();
    console.log(`Deleted: ${key}`);
  } catch (error) {
    console.error("Delete error:", error);
    throw new Error(`Failed to delete: ${key}`);
  }
};

export const extractKeyFromUrl = (url: string): string => {
  const bucketUrl = `${EXPO_PUBLIC_IDRIVEe2_endpoint}/thakim11/`;
  return url.replace(bucketUrl, "");
};

export const deleteAllFromE2 = async (
  urls: string[]
): Promise<{
  deleted: string[];
  failed: string[];
}> => {
  if (!urls || urls.length === 0) {
    return { deleted: [], failed: [] };
  }

  try {
    const keys = urls.map((url) => extractKeyFromUrl(url));
    const objectsToDelete = keys.map((key) => ({ Key: key }));

    const deleteParams = {
      Bucket: "thakim11",
      Delete: {
        Objects: objectsToDelete,
        Quiet: false,
      },
    };

    const result = await s3.deleteObjects(deleteParams).promise();

    const deleted = result.Deleted?.map((item) => item.Key || "") || [];
    const failed = result.Errors?.map((error) => error.Key || "") || [];

    console.log(`Successfully deleted ${deleted.length} images`);
    if (failed.length > 0) {
      console.warn(`Failed to delete ${failed.length} images:`, failed);
    }

    return { deleted, failed };
  } catch (error) {
    console.error("Batch delete error:", error);
    if (error instanceof Error) {
      throw new Error(`Failed to delete images: ${error.message}`);
    } else {
      throw new Error("Failed to delete images: Unknown error");
    }
  }
};

export const uploadImageToCloudChat = async (
  uri: string,
  quality: number = 0.8,
  folder: string = "images/"
): Promise<string> => {
  try {
    // ✅ ضغط الصورة لأقل من 1 ميجا
    const { uri: compressedUri } = await compressImageToSize(uri);

    const blob = await fetch(compressedUri).then((res) => res.blob());
    const fileName = `${uuid.v4()}.webp`;

    const uploadParams = {
      Bucket: "thakim11",
      Key: `${folder}${fileName}`,
      Body: blob,
      ContentType: "image/webp",
    };

    const controller = new AbortController();
    const uploadOptions = {
      signal: controller.signal,
      partSize: 256 * 1024,
      queueSize: 3,
    };

    const upload = s3.upload(uploadParams, uploadOptions);

    upload.on("httpUploadProgress", (progress) => {
      // ✅ زيادة الحد المسموح لأن الصور أصبحت مضغوطة
      if (progress.loaded > 2 * 1024 * 1024) {
        // 2 MB بدلاً من 1 MB
        controller.abort();
      }
    });

    const uploadResult = await upload.promise();
    return uploadResult.Location;
  } catch (error: any) {
    console.error("Upload error:", {
      message: error.message,
      code: error.code,
      region: s3.config.region,
      endpoint: s3.config.endpoint,
    });
    throw new Error("Failed to upload chat image");
  }
};

export const uploadAudioToCloudChat = async (
  uri: string,
  folder: string = "audio/"
): Promise<string> => {
  try {
    const fileName = `${uuid.v4()}.m4a`;
    const fileInfo = await FileSystem.getInfoAsync(uri);

    if (!fileInfo.exists) {
      throw new Error("📁 الملف غير موجود");
    }

    const blob = await fetch(uri).then((res) => res.blob());

    const uploadParams = {
      Bucket: "thakim11",
      Key: `${folder}${fileName}`,
      Body: blob,
      ContentType: "audio/m4a",
    };

    const upload = s3.upload(uploadParams);

    upload.on("httpUploadProgress", (progress) => {
      console.log("⏫ Progress:", progress.loaded, "/", progress.total);
    });

    const result = await upload.promise();
    return result.Location;
  } catch (error: any) {
    console.error("❌ فشل رفع الملف الصوتي:", error);
    throw new Error("فشل رفع الملف الصوتي");
  }
};

// Profile
export const uploadProfileToIdrivee2 = async (
  file: ProfileImage,
  quality: number = 0.8,
  folder: string = "Profiles/"
): Promise<string> => {
  try {
    // ✅ ضغط الصورة لأقل من 1 ميجا
    const { uri: compressedUri } = await compressImageToSize(file.uri);

    // ✅ تحويل الصورة إلى Blob
    const blob = await fetch(compressedUri).then((res) => res.blob());
    const fileName = `${uuid.v4()}.webp`;

    // ✅ إعدادات الرفع
    const uploadParams = {
      Bucket: "thakim11",
      Key: `${folder}${fileName}`,
      Body: blob,
      ContentType: "image/webp",
    };

    const upload = s3.upload(uploadParams);

    upload.on("httpUploadProgress", (progress) => {
      console.log("⏫ Progress:", progress.loaded, "/", progress.total);
    });

    const uploadResult = await upload.promise();
    return uploadResult.Location;
  } catch (error: any) {
    console.error("Upload error:", {
      message: error.message,
      code: error.code,
      region: s3.config.region,
      endpoint: s3.config.endpoint,
    });
    throw new Error("Failed to upload profile image");
  }
};
