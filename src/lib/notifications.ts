import { supabase } from "@/lib/supabase";

export type AppNotification = {
  id: string;
  userId: string;
  type: "message" | "application" | "hired" | "order" | "order_update" | "system";
  title: string;
  body: string;
  link: string | null;
  refId: string | null;
  read: boolean;
  createdAt: string;
};

export async function fetchNotifications(): Promise<AppNotification[]> {
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user.id;
  if (!userId) return [];
  const { data } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);
  return (data as any[]).map((n) => ({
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
  }));
}

export async function markAllNotificationsRead() {
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user.id;
  if (!userId) return;
  await supabase
    .from("notifications")
    .update({ read: true })
    .eq("user_id", userId)
    .eq("read", false);
}

export async function markNotificationRead(id: string) {
  await supabase.from("notifications").update({ read: true }).eq("id", id);
}
