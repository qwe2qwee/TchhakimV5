// screens/ChatRoom/utils/formatTime.ts
export const formatTime = (dateString: string) => {
  try {
    const date = new Date(dateString);
    return date.toLocaleTimeString("ar-SA", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  } catch {
    return "";
  }
};

type Language = "ar" | "en" | "fr";

interface LastSeenTranslations {
  offline: string;
  onlineNow: string;
  minutesAgo: (minutes: number) => string;
  hoursAgo: (hours: number) => string;
  lastSeenOn: (date: string) => string;
}

const translations: Record<Language, LastSeenTranslations> = {
  ar: {
    offline: "غير متصل",
    onlineNow: "متصل الآن",
    minutesAgo: (minutes: number) => `آخر ظهور قبل ${minutes} دقيقة`,
    hoursAgo: (hours: number) => `آخر ظهور قبل ${hours} ساعة`,
    lastSeenOn: (date: string) => `آخر ظهور بتاريخ ${date}`,
  },
  en: {
    offline: "Offline",
    onlineNow: "Online now",
    minutesAgo: (minutes: number) =>
      `Last seen ${minutes} minute${minutes > 1 ? "s" : ""} ago`,
    hoursAgo: (hours: number) =>
      `Last seen ${hours} hour${hours > 1 ? "s" : ""} ago`,
    lastSeenOn: (date: string) => `Last seen on ${date}`,
  },
  fr: {
    offline: "Hors ligne",
    onlineNow: "En ligne maintenant",
    minutesAgo: (minutes: number) =>
      `Vu il y a ${minutes} minute${minutes > 1 ? "s" : ""}`,
    hoursAgo: (hours: number) =>
      `Vu il y a ${hours} heure${hours > 1 ? "s" : ""}`,
    lastSeenOn: (date: string) => `Vu le ${date}`,
  },
};

function formatLastSeen(
  isoDate: string | null,
  language: Language = "ar"
): string {
  if (!isoDate) return translations[language].offline;

  const lastSeen = new Date(isoDate);
  const now = new Date();
  const diff = now.getTime() - lastSeen.getTime();

  const minutes = Math.floor(diff / 60000);

  if (minutes < 1) {
    return translations[language].onlineNow;
  }

  if (minutes < 60) {
    return translations[language].minutesAgo(minutes);
  }

  if (minutes < 1440) {
    // Less than 24 hours
    const hours = Math.floor(minutes / 60);
    return translations[language].hoursAgo(hours);
  }

  // More than 24 hours - format date according to language locale
  const dateOptions: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "short",
    day: "numeric",
  };

  const locales = {
    ar: "ar-SA",
    en: "en-US",
    fr: "fr-FR",
  };

  const formattedDate = lastSeen.toLocaleDateString(
    locales[language],
    dateOptions
  );

  return translations[language].lastSeenOn(formattedDate);
}

// Usage examples:
// formatLastSeen(dateString, 'ar') // Arabic (default)
// formatLastSeen(dateString, 'en') // English
// formatLastSeen(dateString, 'fr') // French

export default formatLastSeen;
export type { Language };
