// hooks/useNetworkStatus.ts
import NetInfo from "@react-native-community/netinfo";
import { useCallback, useEffect, useRef, useState } from "react";

export function useNetworkStatus(debounceTime = 1000) {
  const [isConnected, setIsConnected] = useState<boolean>(true); // default true
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleChange = useCallback(
    (state: { isConnected: boolean | null }) => {
      const connected = state.isConnected ?? true; // fallback true
      if (connected !== isConnected) {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
          setIsConnected(connected);
        }, debounceTime);
      }
    },
    [isConnected, debounceTime]
  );

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(handleChange);
    NetInfo.fetch().then(handleChange);

    return () => {
      unsubscribe();
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [handleChange]);

  return isConnected;
}
