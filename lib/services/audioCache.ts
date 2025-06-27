import * as FileSystem from "expo-file-system";

const AUDIO_CACHE_DIR = `${FileSystem.cacheDirectory}audio/`;
const METADATA_PATH = `${AUDIO_CACHE_DIR}audio-cache.json`;

interface CachedAudioMeta {
  [url: string]: {
    path: string;
    timestamp: number;
  };
}

const cacheMap = new Map<string, string>();
const pendingMap = new Map<string, Promise<string>>();
let metaCache: CachedAudioMeta | null = null;
let lockPromise: Promise<void> = Promise.resolve();

// Mutex lock for metadata operations
async function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const prevLock = lockPromise;
  let resolveLock: () => void;
  const newLock = new Promise<void>((resolve) => (resolveLock = resolve));
  lockPromise = newLock;

  await prevLock;
  try {
    return await fn();
  } finally {
    resolveLock!();
  }
}

// Initialize metadata cache
async function initMetadata(): Promise<void> {
  if (metaCache !== null) return;

  try {
    const info = await FileSystem.getInfoAsync(METADATA_PATH);
    if (!info.exists) {
      metaCache = {};
      return;
    }
    const json = await FileSystem.readAsStringAsync(METADATA_PATH);
    metaCache = JSON.parse(json);
  } catch (e) {
    console.warn("⚠️ Failed to read metadata:", e);
    metaCache = {};
  }
}

// Save metadata to memory and disk
async function saveMetadata(data: CachedAudioMeta) {
  metaCache = data;
  try {
    await FileSystem.writeAsStringAsync(METADATA_PATH, JSON.stringify(data), {
      encoding: FileSystem.EncodingType.UTF8,
    });
  } catch (e) {
    console.warn("⚠️ Failed to save metadata:", e);
  }
}

// Cache and load audio file
export async function cacheAudio(url: string): Promise<string> {
  if (cacheMap.has(url)) return cacheMap.get(url)!;
  if (pendingMap.has(url)) return pendingMap.get(url)!;

  const fileName = url.split("/").pop()?.split("?")[0] || `${Date.now()}.m4a`;
  const localPath = `${AUDIO_CACHE_DIR}${fileName}`;

  const task = withLock(async () => {
    // Ensure metadata is initialized
    if (metaCache === null) await initMetadata();

    const info = await FileSystem.getInfoAsync(localPath);
    if (!info.exists) {
      await FileSystem.makeDirectoryAsync(AUDIO_CACHE_DIR, {
        intermediates: true,
      });

      const downloadResumable = FileSystem.createDownloadResumable(
        url,
        localPath
      );
      await downloadResumable.downloadAsync();
    }

    // Update metadata
    metaCache![url] = { path: localPath, timestamp: Date.now() };
    await saveMetadata(metaCache!);

    cacheMap.set(url, localPath);
    pendingMap.delete(url);
    return localPath;
  });

  pendingMap.set(url, task);
  return task;
}

// Clean old cache files
export async function cleanOldCache(maxAgeDays = 7, maxFiles = 50) {
  await withLock(async () => {
    if (metaCache === null) await initMetadata();
    const now = Date.now();
    const maxAgeMs = maxAgeDays * 24 * 60 * 60 * 1000;
    const entries = Object.entries(metaCache!);

    // Sort entries by timestamp (oldest first)
    const sorted = entries.sort((a, b) => a[1].timestamp - b[1].timestamp);
    const toDelete: Array<{ url: string; path: string }> = [];
    let remainingCount = sorted.length;

    for (const [url, { path, timestamp }] of sorted) {
      const shouldDelete =
        now - timestamp > maxAgeMs || remainingCount > maxFiles;

      if (!shouldDelete) break;

      toDelete.push({ url, path });
      remainingCount--;
    }

    for (const { url, path } of toDelete) {
      try {
        await FileSystem.deleteAsync(path, { idempotent: true });
        delete metaCache![url];
      } catch (e) {
        console.warn(`Failed to delete ${path}:`, e);
      }
    }

    await saveMetadata(metaCache!);
  });
}

// Get cached audio list
export async function getCachedAudioList(): Promise<CachedAudioMeta> {
  if (metaCache === null) await initMetadata();
  return metaCache!;
}

// Existing unchanged functions
export function isDownloading(url: string): boolean {
  return pendingMap.has(url);
}

export function getDownloadPromise(url: string): Promise<string> | null {
  return pendingMap.get(url) ?? null;
}
