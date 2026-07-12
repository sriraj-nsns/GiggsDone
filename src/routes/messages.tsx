import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Send } from "lucide-react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { getSession, onAuthChange, type Session } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { sendMessage } from "@/lib/gigs-data";

type Msg = { id: string; from: "me" | "them"; text: string; at: string; senderId: string };

export const Route = createFileRoute("/messages")({
  head: () => ({
    meta: [{ title: "Messages — GiggsDone" }, { name: "robots", content: "noindex" }],
  }),
  validateSearch: (s: Record<string, unknown>) => ({
    to: typeof s.to === "string" ? s.to : undefined,
    name: typeof s.name === "string" ? s.name : undefined,
    job: typeof s.job === "string" ? s.job : undefined,
    gig: typeof s.gig === "string" ? s.gig : undefined,
  }),
  component: Messages,
});

function Messages() {
  const navigate = useNavigate();
  const search = useSearch({ from: "/messages" });
  const [session, setSession] = useState<Session | null>(null);
  const [threads, setThreads] = useState<Record<string, Msg[]>>({});
  const [names, setNames] = useState<Record<string, string>>({});
  const [active, setActive] = useState<string>("");
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active2 = true;
    getSession().then((s) => {
      if (!s) {
        navigate({ to: "/auth" });
        return;
      }
      if (!active2) return;
      setSession(s);
      const off = onAuthChange((sess) => {
        if (sess) setSession(sess);
      });
      loadMessages(s.userId).then((t) => {
        if (!active2) return;
        setThreads(t.threads);
        setNames(t.names);
        // If we arrived with ?to=, open/seed that thread.
        if (search.to) {
          setActive(search.to);
          if (!t.threads[search.to])
            setThreads((prev) => ({ ...prev, [search.to!]: prev[search.to!] ?? [] }));
        } else {
          setActive(Object.keys(t.threads)[0] ?? "");
        }
        setLoading(false);
      });
      return off;
    });
    return () => {
      active2 = false;
    };
  }, [navigate, search.to]);

  async function loadMessages(
    userId: string,
  ): Promise<{ threads: Record<string, Msg[]>; names: Record<string, string> }> {
    const { data } = await supabase
      .from("messages")
      .select("*")
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .order("created_at", { ascending: true });
    const grouped: Record<string, Msg[]> = {};
    const peerIds = new Set<string>();
    for (const m of (data as any[]) ?? []) {
      const otherId = m.sender_id === userId ? m.receiver_id : m.sender_id;
      const key = otherId ?? "unknown";
      peerIds.add(key);
      grouped[key] = grouped[key] ?? [];
      grouped[key].push({
        id: m.id,
        from: m.sender_id === userId ? "me" : "them",
        text: m.body,
        at: new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        senderId: m.sender_id,
      });
    }
    // Resolve display names for peers.
    const nm: Record<string, string> = {};
    if (peerIds.size) {
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, name")
        .in("id", Array.from(peerIds));
      for (const p of (profiles as any[]) ?? []) nm[p.id] = p.name;
    }
    return { threads: grouped, names: nm };
  }

  // Realtime: live messages for the current user.
  useEffect(() => {
    if (!session) return;
    const channel = supabase
      .channel("messages:" + session.userId)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          const m = payload.new as any;
          if (m.sender_id !== session.userId && m.receiver_id !== session.userId) return;
          const otherId = m.sender_id === session.userId ? m.receiver_id : m.sender_id;
          const key = otherId ?? "unknown";
          setThreads((prev) => ({
            ...prev,
            [key]: [
              ...(prev[key] ?? []),
              {
                id: m.id,
                from: m.sender_id === session.userId ? "me" : "them",
                text: m.body,
                at: new Date(m.created_at).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
                senderId: m.sender_id,
              },
            ],
          }));
          setActive((cur) => cur || key);
        },
      )
      .subscribe();
    return () => {
      channel.unsubscribe();
    };
  }, [session]);

  const send = async () => {
    if (!draft.trim() || !session) return;
    const receiverId = active;
    if (!receiverId) return;
    const { error } = await sendMessage({
      jobId: search.job,
      gigId: search.gig,
      receiverId,
      body: draft.trim(),
    });
    if (error) {
      alert(error.message);
      return;
    }
    // optimistic add (realtime will also fire, dedup by id)
    setThreads((prev) => ({
      ...prev,
      [receiverId]: [
        ...(prev[receiverId] ?? []),
        {
          id: "opt-" + Date.now(),
          from: "me",
          text: draft.trim(),
          at: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          senderId: session.userId,
        },
      ],
    }));
    setDraft("");
  };

  const threadIds = Object.keys(threads);
  const peerName = (id: string) =>
    names[id] ?? (id === search.to && search.name ? search.name : id.slice(0, 8));

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 py-6 grid md:grid-cols-[280px_1fr] gap-4 min-h-0">
        <aside className="rounded-3xl border border-border bg-card overflow-hidden">
          <div className="p-4 font-display font-bold border-b border-border">Conversations</div>
          {loading ? (
            <div className="p-4 text-sm text-muted-foreground">Loading…</div>
          ) : threadIds.length === 0 ? (
            <div className="p-4 text-sm text-muted-foreground">
              No messages yet. Open a seller or job and start a chat.
            </div>
          ) : (
            <ul>
              {threadIds.map((id) => {
                const last = threads[id].at(-1);
                return (
                  <li key={id}>
                    <button
                      onClick={() => setActive(id)}
                      className={`w-full text-left p-4 border-b border-border flex gap-3 items-center hover:bg-muted ${active === id ? "bg-muted" : ""}`}
                    >
                      <span className="h-10 w-10 shrink-0 rounded-full bg-warm text-primary-foreground grid place-items-center font-bold text-sm">
                        {peerName(id).slice(0, 2).toUpperCase()}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold text-sm truncate">{peerName(id)}</span>
                        <span className="block text-xs text-muted-foreground truncate">
                          {last?.text}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        <section className="rounded-3xl border border-border bg-card flex flex-col min-h-[70vh]">
          <div className="p-4 border-b border-border font-semibold">
            {active ? `Chat with ${peerName(active)}` : "Select a conversation"}
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {(threads[active] ?? []).map((m) => (
              <div
                key={m.id}
                className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${m.from === "me" ? "ml-auto bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}
              >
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
              placeholder={active ? "Type a message…" : "Pick a conversation first"}
              disabled={!active}
              className="flex-1 rounded-full border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-primary disabled:opacity-60"
            />
            <button
              onClick={send}
              disabled={!active}
              className="rounded-full bg-primary text-primary-foreground px-4 py-2.5 text-sm font-semibold inline-flex items-center gap-1 disabled:opacity-60"
            >
              <Send className="h-4 w-4" /> Send
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
