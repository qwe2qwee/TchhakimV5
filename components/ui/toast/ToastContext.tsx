// toast/ToastContext.tsx
import React, { createContext, ReactNode, useContext, useState } from "react";
import { ToastComponent } from "../ToastComponent";

type ToastType = "success" | "error" | "info";

interface ToastContextValue {
  showToast: (msg: string, type: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toast, setToast] = useState({
    visible: false,
    message: "",
    type: "success" as ToastType,
  });

  const showToast = (message: string, type: ToastType = "success") => {
    setToast({ visible: true, message, type });
  };

  const hideToast = () => setToast((t) => ({ ...t, visible: false }));

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <ToastComponent
        message={toast.message}
        type={toast.type}
        visible={toast.visible}
        onHide={hideToast}
      />
    </ToastContext.Provider>
  );
};

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    // بدلاً من throw error، ارجع fallback function
    console.warn("useToast must be inside ToastProvider");
    return {
      showToast: (msg: string, type: ToastType) => {
        console.log("Toast:", msg, type);
      },
    };
  }
  return ctx;
}
