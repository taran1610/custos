"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { cn } from "@/lib/utils";

type ToastFn = (message: string, variant?: "default" | "success" | "error") => void;

const ToastContext = createContext<ToastFn>(() => {});

export function useToast(): ToastFn {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState<{ message: string; variant: "default" | "success" | "error" } | null>(null);

  const show = useCallback<ToastFn>((message, variant = "default") => {
    setOpen({ message, variant });
    window.setTimeout(() => setOpen(null), 4200);
  }, []);

  const value = useMemo(() => show, [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {open ? (
        <div
          className={cn(
            "fixed bottom-6 right-6 z-[100] max-w-sm rounded-lg border px-4 py-3 text-sm shadow-lg",
            open.variant === "success" && "border-emerald-500/40 bg-emerald-950/90 text-emerald-50",
            open.variant === "error" && "border-red-500/40 bg-red-950/90 text-red-50",
            open.variant === "default" && "border-zinc-700 bg-zinc-900/95 text-zinc-100"
          )}
          role="status"
        >
          {open.message}
        </div>
      ) : null}
    </ToastContext.Provider>
  );
}
