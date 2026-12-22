import { useCallback, useEffect, useRef, useState } from "react";

export interface Toast {
  readonly id: number;
  readonly text: string;
}

const SHOW_MS = 8000;
const STORAGE_KEY = "notifications-on";

/** Kurze Hinweise, und auf Wunsch eine Browser-Benachrichtigung, solange der Tab verdeckt ist. */
export function useToasts() {
  const [toasts, setToasts] = useState<readonly Toast[]>([]);
  const [notify, setNotify] = useState(
    () => localStorage.getItem(STORAGE_KEY) === "1" && typeof Notification !== "undefined" && Notification.permission === "granted",
  );
  const notifyRef = useRef(notify);
  useEffect(() => {
    notifyRef.current = notify;
  }, [notify]);

  const dismiss = useCallback((id: number) => setToasts((all) => all.filter((t) => t.id !== id)), []);

  const show = useCallback(
    (id: number, text: string) => {
      setToasts((all) => [...all.filter((t) => t.id !== id), { id, text }].slice(-4));
      setTimeout(() => dismiss(id), SHOW_MS);
      if (notifyRef.current && document.hidden) new Notification("Verwaltung", { body: text });
    },
    [dismiss],
  );

  /** Nur auf Knopfdruck: der Browser fragt dann nach der Erlaubnis. */
  const toggleNotifications = useCallback(async () => {
    if (notifyRef.current) {
      localStorage.removeItem(STORAGE_KEY);
      return setNotify(false);
    }
    if (typeof Notification === "undefined") return;
    const permission = await Notification.requestPermission();
    if (permission === "granted") localStorage.setItem(STORAGE_KEY, "1");
    setNotify(permission === "granted");
  }, []);

  return { toasts, show, dismiss, notify, toggleNotifications, supported: typeof Notification !== "undefined" };
}
