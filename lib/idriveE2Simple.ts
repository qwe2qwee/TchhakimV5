import AWS from "aws-sdk";
import * as FileSystem from "expo-file-system";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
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

    const response = await fetch(uri);
    if (!response.ok)
      throw new Error(`Failed to fetch image (${response.status})`);
    const blob = await response.blob();
    const fileName = `${uuid.v4()}.jpg`;

    const uploadParams = {
      Bucket: "thakim11",
      Key: `${folder}${fileName}`,
      Body: blob,
      ContentType: "image/jpeg",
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
    const compressedImage = await ImageManipulator.manipulateAsync(uri, [], {
      compress: quality,
      format: SaveFormat.WEBP,
    });

    const blob = await fetch(compressedImage.uri).then((res) => res.blob());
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
      if (progress.loaded > 1 * 1024 * 1024) {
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
