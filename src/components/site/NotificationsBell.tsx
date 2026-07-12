import { useState, useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { Bell, MessageCircle, UserPlus, HandCoins, Check } from "lucide-react";
import { getSession, onAuthChange, type Session } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type AppNotification,
} from "@/lib/notifications";

const ICONS: Record<AppNotification["type"], React.ComponentType<{ className?: string }>> = {
  message: MessageCircle,
  application: UserPlus,
  hired: HandCoins,
  order: HandCoins,
  order_update: Check,
  system: Bell,
};

export function NotificationsBell() {
  const [session, setSession] = useState<Session | null>(null);
  const [items, setItems] = useState<AppNotification[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    getSession().then((s) => {
      if (active) setSession(s);
    });
    const off = onAuthChange((s) => {
      if (active) setSession(s);
    });
    return () => {
      active = false;
      off();
    };
  }, []);

  const load = async () => {
    if (!session) return;
    setLoading(true);
    const n = await fetchNotifications();
    setItems(n);
    setLoading(false);
  };

  useEffect(() => {
    if (open) load();
  }, [open, session]);

  // Close on outside click
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  // Live updates via realtime
  useEffect(() => {
    if (!session) return;
    const channel = supabaseChannel(session.userId, (n: AppNotification) => {
      setItems((prev) => [n, ...prev.filter((x) => x.id !== n.id)]);
    });
    return () => {
      channel.unsubscribe();
    };
  }, [session]);

  if (!session) return null;
  const unread = items.filter((i) => !i.read).length;

  const go = async (n: AppNotification) => {
    await markNotificationRead(n.id);
    setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
    setOpen(false);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-muted relative"
        aria-label="Notifications"
      >
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold grid place-items-center">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 rounded-3xl border border-border bg-card shadow-warm z-50 overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <span className="font-display font-bold">Notifications</span>
            {unread > 0 && (
              <button
                onClick={async () => {
                  await markAllNotificationsRead();
                  setItems((p) => p.map((x) => ({ ...x, read: true })));
                }}
                className="text-xs text-primary font-semibold hover:underline"
              >
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-96 overflow-y-auto">
            {loading ? (
              <div className="p-4 text-sm text-muted-foreground">Loading…</div>
            ) : items.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted-foreground">
                No notifications yet.
              </div>
            ) : (
              items.map((n) => {
                const Icon = ICONS[n.type] ?? Bell;
                const target = n.link && n.link.startsWith("/") ? n.link : "/dashboard";
                return (
                  <Link
                    key={n.id}
                    to={target}
                    onClick={() => go(n)}
                    className={`flex gap-3 p-4 border-b border-border last:border-0 hover:bg-muted ${n.read ? "opacity-70" : ""}`}
                  >
                    <span
                      className={`mt-0.5 h-8 w-8 shrink-0 rounded-full grid place-items-center ${n.read ? "bg-secondary text-muted-foreground" : "bg-primary/10 text-primary"}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold text-sm">{n.title}</span>
                      <span className="block text-xs text-muted-foreground">{n.body}</span>
                      <span className="block text-[10px] text-muted-foreground mt-1">
                        {n.createdAt}
                      </span>
                    </span>
                    {!n.read && (
                      <span className="ml-auto h-2 w-2 shrink-0 rounded-full bg-primary mt-1" />
                    )}
                  </Link>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Local supabase channel helper to avoid importing types from the client here.
function supabaseChannel(userId: string, onInsert: (n: AppNotification) => void) {
  return supabase
    .channel("notifications:" + userId)
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` },
      (payload) => {
        const n = payload.new as any;
        onInsert({
          id: n.id,
          userId: n.user_id,
          type: n.type,
          title: n.title,
          body: n.body,
          link: n.link,
          refId: n.ref_id,
          read: n.read,
          createdAt: new Date(n.created_at).toLocaleString([], {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
        });
      },
    )
    .subscribe();
}
