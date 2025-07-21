import { LinkProps, useRouter } from "expo-router";
import { useCallback, useRef } from "react";

function debounce<T extends (...args: any[]) => void>(func: T, wait: number) {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

type Href = LinkProps["href"]; // ✅ النوع الرسمي من expo-router

export function useSafeNavigate(debounceDelay = 300, resetDelay = 500) {
  const router = useRouter();
  const isNavigatingRef = useRef(false);

  const safeAction = useCallback(
    debounce((action: () => void) => {
      if (!isNavigatingRef.current) {
        isNavigatingRef.current = true;
        action();
        setTimeout(() => {
          isNavigatingRef.current = false;
        }, resetDelay);
      }
    }, debounceDelay),
    [debounceDelay, resetDelay]
  );

  const safePush = useCallback(
    (href: Href) => {
      safeAction(() => router.push(href));
    },
    [router, safeAction]
  );

  const safeReplace = useCallback(
    (href: Href) => {
      safeAction(() => router.replace(href));
    },
    [router, safeAction]
  );

  const safeBack = useCallback(() => {
    safeAction(() => router.back());
  }, [router, safeAction]);

  return {
    push: safePush,
    replace: safeReplace,
    back: safeBack,
  };
}
