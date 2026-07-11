import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Send } from "lucide-react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { getSession, onAuthChange, type Session } from "@/lib/session";
import { supabase } from "@/lib/supabase";

type Msg = { id: string; from: "me" | "them"; text: string; at: string; senderId: string };

export const Route = createFileRoute("/messages")({
  head: () => ({ meta: [{ title: "Messages — GiggsDone" }, { name: "robots", content: "noindex" }] }),
  component: Messages,
});

function Messages() {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [threads, setThreads] = useState<Record<string, Msg[]>>({});
  const [active, setActive] = useState<string>("");
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active2 = true;
    getSession().then((s) => {
      if (!s) { navigate({ to: "/auth" }); return; }
      if (!active2) return;
      setSession(s);
      const off = onAuthChange((sess) => { if (sess) setSession(sess); });
      loadMessages(s.userId).then((t) => {
        if (!active2) return;
        setThreads(t);
        setActive(Object.keys(t)[0] ?? "");
        setLoading(false);
      });
      return off;
    });
    return () => { active2 = false; };
  }, [navigate]);

  async function loadMessages(userId: string): Promise<Record<string, Msg[]>> {
    const { data } = await supabase
      .from("messages")
      .select("*")
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .order("created_at", { ascending: true });
    const grouped: Record<string, Msg[]> = {};
    for (const m of (data as any[]) ?? []) {
      const otherId = m.sender_id === userId ? m.receiver_id : m.sender_id;
      const key = otherId ?? "unknown";
      grouped[key] = grouped[key] ?? [];
      grouped[key].push({
        id: m.id,
        from: m.sender_id === userId ? "me" : "them",
        text: m.body,
        at: new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        senderId: m.sender_id,
      });
    }
    return grouped;
  }

  const send = async () => {
    if (!draft.trim() || !session || !active) return;
    const { error } = await supabase.from("messages").insert({
      sender_id: session.userId,
      receiver_id: active,
      body: draft.trim(),
    });
    if (error) return;
    const refreshed = await loadMessages(session.userId);
    setThreads(refreshed);
    setDraft("");
  };

  const threadIds = Object.keys(threads);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 py-6 grid md:grid-cols-[280px_1fr] gap-4 min-h-0">
        <aside className="rounded-3xl border border-border bg-card overflow-hidden">
          <div className="p-4 font-display font-bold border-b border-border">Conversations</div>
          {loading ? (
            <div className="p-4 text-sm text-muted-foreground">Loading…</div>
          ) : threadIds.length === 0 ? (
            <div className="p-4 text-sm text-muted-foreground">No messages yet. Open a seller or job and start a chat.</div>
          ) : (
            <ul>
              {threadIds.map((id) => {
                const last = threads[id].at(-1);
                return (
                  <li key={id}>
                    <button onClick={() => setActive(id)} className={`w-full text-left p-4 border-b border-border flex gap-3 items-center hover:bg-muted ${active === id ? "bg-muted" : ""}`}>
                      <span className="h-10 w-10 shrink-0 rounded-full bg-warm text-primary-foreground grid place-items-center font-bold text-sm">{id.slice(0, 2).toUpperCase()}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold text-sm truncate">{id.slice(0, 8)}</span>
                        <span className="block text-xs text-muted-foreground truncate">{last?.text}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        <section className="rounded-3xl border border-border bg-card flex flex-col min-h-[70vh]">
          <div className="p-4 border-b border-border font-semibold">{active ? `Chat with ${active.slice(0, 8)}` : "Select a conversation"}</div>
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {(threads[active] ?? []).map((m) => (
              <div key={m.id} className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${m.from === "me" ? "ml-auto bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
                {m.text}
                <div className={`text-[10px] mt-1 opacity-70`}>{m.at}</div>
              </div>
            ))}
          </div>
          <div className="p-3 border-t border-border flex gap-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Type a message…"
              className="flex-1 rounded-full border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-primary"
            />
            <button onClick={send} className="rounded-full bg-primary text-primary-foreground px-4 py-2.5 text-sm font-semibold inline-flex items-center gap-1">
              <Send className="h-4 w-4" /> Send
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
