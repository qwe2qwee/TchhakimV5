// utils/helpers.ts

// ✅ دالة debounce للبحث
export const debounce = <T extends (...args: any[]) => void>(
  func: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

// ✅ تنسيق وقت المحادثة
export const formatChatTime = (
  dateString: string | null | undefined
): string => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const now = new Date();

  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) {
    return "Yesterday";
  }

  return date.toLocaleDateString([], { month: "short", day: "numeric" });
};

// ✅ Constants
export const PAGE_SIZE: number = 20;
export const MAX_RETRIES: number = 3;
export const REFRESH_INTERVAL: number = 60000; // 1 minute
export const MIN_REFRESH_INTERVAL: number = 30000; // 30 seconds
