// utils/useSafeNavigate.ts
import { useNavLockStore } from "@/stores/useNavLockStore";
import { LinkProps, useRouter } from "expo-router";
import { useCallback } from "react";

type Href = LinkProps["href"]; // ✅ النوع الرسمي من expo-router

export function useSafeNavigate(debounceDelay = 300, resetDelay = 500) {
  const router = useRouter();
  const { isLocked, lock, unlock } = useNavLockStore();

  const safeAction = useCallback(
    (action: () => void) => {
      if (isLocked) return;

      lock();
      action();

      setTimeout(() => {
        unlock();
      }, resetDelay);
    },
    [isLocked, lock, unlock, resetDelay]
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
    safeAction(() => {
      if (router.canGoBack?.()) {
        router.back();
      } else {
        router.replace("/(tabs)"); // أو أي صفحة رئيسية
      }
    });
  }, [router, safeAction]);

  return {
    push: safePush,
    replace: safeReplace,
    back: safeBack,
  };
}
