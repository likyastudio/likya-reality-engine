"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";

type Tone = "info" | "success" | "error" | "gold";
interface Toast {
  id: number;
  title: string;
  body?: string;
  tone: Tone;
}

const ToastContext = createContext<{ push: (t: Omit<Toast, "id" | "tone"> & { tone?: Tone }) => void } | null>(null);

const TONE_CLASS: Record<Tone, string> = {
  info: "border-[var(--line-strong)]",
  success: "border-turq-400",
  error: "border-ember-400",
  gold: "border-gold-300",
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  const push = useCallback((t: Omit<Toast, "id" | "tone"> & { tone?: Tone }) => {
    const id = nextId.current++;
    setToasts((list) => [...list.slice(-3), { id, tone: t.tone ?? "info", title: t.title, body: t.body }]);
    window.setTimeout(() => setToasts((list) => list.filter((x) => x.id !== id)), 6000);
  }, []);

  const value = useMemo(() => ({ push }), [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="no-print pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-4 md:bottom-6"
        role="status"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto w-full max-w-sm animate-rise rounded-xl border bg-navy-800/95 px-4 py-3 shadow-2xl backdrop-blur ${TONE_CLASS[t.tone]}`}
          >
            <p className="text-sm font-semibold">{t.title}</p>
            {t.body && <p className="muted mt-0.5 text-sm">{t.body}</p>}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx.push;
}
