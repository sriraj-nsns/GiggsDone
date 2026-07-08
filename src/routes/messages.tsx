import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Send } from "lucide-react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { sellers } from "@/lib/gigs-data";

export const Route = createFileRoute("/messages")({
  head: () => ({ meta: [{ title: "Messages — GiggsDone" }, { name: "robots", content: "noindex" }] }),
  component: Messages,
});

type Msg = { from: "me" | "them"; text: string; at: string };

const initialThreads: Record<string, Msg[]> = {
  "ravi-plumber": [
    { from: "them", text: "Hi! I can come today between 4–6 PM if that works.", at: "10:12 AM" },
    { from: "me", text: "5 PM works. Address is in HSR Sector 2.", at: "10:14 AM" },
    { from: "them", text: "Done. I'll bring washers and pipe tape.", at: "10:15 AM" },
  ],
  "ananya-designer": [
    { from: "them", text: "Loved your brief — sending 2 concepts by Friday.", at: "Yesterday" },
  ],
  "vikram-tutor": [
    { from: "me", text: "Can we do the first session this Saturday?", at: "Mon" },
    { from: "them", text: "Yes, 5 PM at your place works.", at: "Mon" },
  ],
};

function Messages() {
  const threadIds = Object.keys(initialThreads);
  const [active, setActive] = useState(threadIds[0]);
  const [threads, setThreads] = useState(initialThreads);
  const [draft, setDraft] = useState("");

  const send = () => {
    if (!draft.trim()) return;
    setThreads((t) => ({ ...t, [active]: [...t[active], { from: "me", text: draft.trim(), at: "now" }] }));
    setDraft("");
  };

  const activeSeller = sellers.find((s) => s.id === active)!;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 py-6 grid md:grid-cols-[280px_1fr] gap-4 min-h-0">
        <aside className="rounded-3xl border border-border bg-card overflow-hidden">
          <div className="p-4 font-display font-bold border-b border-border">Conversations</div>
          <ul>
            {threadIds.map((id) => {
              const s = sellers.find((x) => x.id === id)!;
              const last = threads[id].at(-1);
              return (
                <li key={id}>
                  <button onClick={() => setActive(id)} className={`w-full text-left p-4 border-b border-border flex gap-3 items-center hover:bg-muted ${active===id ? "bg-muted" : ""}`}>
                    <span className="h-10 w-10 shrink-0 rounded-full bg-warm text-primary-foreground grid place-items-center font-bold text-sm">{s.initials}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-sm truncate">{s.name}</span>
                      <span className="block text-xs text-muted-foreground truncate">{last?.text}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        <section className="rounded-3xl border border-border bg-card flex flex-col min-h-[70vh]">
          <div className="p-4 border-b border-border flex items-center gap-3">
            <span className="h-9 w-9 rounded-full bg-warm text-primary-foreground grid place-items-center font-bold text-sm">{activeSeller.initials}</span>
            <div>
              <div className="font-semibold">{activeSeller.name}</div>
              <div className="text-xs text-muted-foreground">{activeSeller.tagline}</div>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {threads[active].map((m, i) => (
              <div key={i} className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${m.from==="me" ? "ml-auto bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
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
