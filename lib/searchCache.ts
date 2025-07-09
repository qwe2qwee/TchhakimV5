import { ProductDisplay } from "@/types/product";

const CACHE_DURATION = 5 * 60 * 1000; // 5 دقائق
const MAX_CACHE_SIZE = 20;

export class SearchCache {
  private cache = new Map<
    string,
    {
      results: ProductDisplay[];
      timestamp: number;
      hasMore: boolean;
      nextOffset: number | null;
    }
  >();

  get(term: string) {
    const key = term.toLowerCase();
    const item = this.cache.get(key);

    if (!item) return null;
    if (Date.now() - item.timestamp > CACHE_DURATION) {
      this.cache.delete(key);
      return null;
    }

    // تحديث الترتيب (LRU)
    this.cache.delete(key);
    this.cache.set(key, item);

    return item;
  }

  set(
    term: string,
    results: ProductDisplay[],
    hasMore: boolean,
    nextOffset: number | null
  ) {
    const key = term.toLowerCase();

    // إدارة حجم الكاش
    if (this.cache.size >= MAX_CACHE_SIZE) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey !== undefined) {
        this.cache.delete(oldestKey);
      }
    }

    this.cache.set(key, {
      results,
      timestamp: Date.now(),
      hasMore,
      nextOffset,
    });
  }
  cleanup() {
    // حذف العناصر القديمة (منتهية الصلاحية)
    const now = Date.now();
    for (const [key, value] of this.cache) {
      if (now - value.timestamp > CACHE_DURATION) {
        this.cache.delete(key);
      }
    }

    // لو زاد حجم الكاش عن الحد الأقصى، احذف الأقدم
    while (this.cache.size > MAX_CACHE_SIZE) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey !== undefined) {
        this.cache.delete(oldestKey);
      }
    }
  }

  // أضف هذه الدالة في class SearchCache
  invalidateCache() {
    this.cache.clear();
  }

  // دالة جديدة لمسح كامل الكاش
  clear() {
    this.cache.clear();
  }
}

export const searchCache = new SearchCache();
