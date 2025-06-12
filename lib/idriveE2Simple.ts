import AWS from "aws-sdk";
// Update your imports in idriveE2Simple.ts
import "react-native-get-random-values"; // Add this at the top
import { v4 as uuidv4 } from "uuid";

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
  logger: console, // Enable SDK logging
});

export const uploadImageToCloud = async (
  uri: string,
  folder: string = "images/"
): Promise<string> => {
  try {
    // First verify credentials exist
    if (
      !EXPO_PUBLIC_IDRIVEe2_accessKeyId ||
      !EXPO_PUBLIC_IDRIVEe2_secretAccessKey
    ) {
      throw new Error("AWS credentials are not configured");
    }

    // Verify endpoint exists
    if (!EXPO_PUBLIC_IDRIVEe2_endpoint) {
      throw new Error("IDrive endpoint is not configured");
    }

    // Fetch the image
    const response = await fetch(uri);
    if (!response.ok)
      throw new Error(`Failed to fetch image (${response.status})`);

    const blob = await response.blob();
    const fileName = `${uuidv4()}.jpg`;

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

// Add delete function using AWS SDK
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

// Key extraction utility
export const extractKeyFromUrl = (url: string): string => {
  const bucketUrl = `${EXPO_PUBLIC_IDRIVEe2_endpoint}/thakim11/`;
  return url.replace(bucketUrl, "");
};

// Delete multiple images at once using AWS S3 batch delete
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
    // Convert URLs to keys
    const keys = urls.map((url) => extractKeyFromUrl(url));

    // AWS S3 deleteObjects can handle up to 1000 objects at once
    // If you have more than 1000, you'd need to batch them
    const objectsToDelete = keys.map((key) => ({ Key: key }));

    const deleteParams = {
      Bucket: "thakim11",
      Delete: {
        Objects: objectsToDelete,
        Quiet: false, // Set to false to get detailed response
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
