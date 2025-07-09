const languageCache = new Map<string, string>();

export const detectSearchLanguage = (text: string): string => {
  if (!text?.trim()) return "ar";

  const cached = languageCache.get(text);
  if (cached) return cached;

  const trimmedText = text.trim();
  let lang = "ar";

  if (/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(trimmedText)) {
    lang = "ar";
  } else if (
    /[éèêëçàâäîïôöûüÿñ]/i.test(trimmedText) ||
    /\b(le|la|les|de|du|des|et|ou|pour|avec|dans|sur|par)\b/i.test(trimmedText)
  ) {
    lang = "fr";
  } else if (/[a-zA-Z]/.test(trimmedText)) {
    lang = "en";
  }

  if (languageCache.size > 100) languageCache.clear();
  languageCache.set(text, lang);

  return lang;
};
