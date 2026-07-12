import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { IndianRupee, MapPin, MessageCircle, Check, Loader2 } from "lucide-react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { LevelBadge, Rating, VerifiedBadge } from "@/components/site/Badges";
import {
  categories,
  findJob,
  fetchSellers,
  type Seller,
  awardJob,
  setOrderStatus,
} from "@/lib/gigs-data";
import { getSession } from "@/lib/session";

export const Route = createFileRoute("/jobs/$id")({
  loader: async ({ params }) => {
    const [job, sellers] = await Promise.all([findJob(params.id), fetchSellers()]);
    if (!job) throw notFound();
    return { job, sellers };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.job.title} — GiggsDone` },
          { name: "description", content: loaderData.job.description.slice(0, 155) },
        ]
      : [{ title: "Job not found — GiggsDone" }, { name: "robots", content: "noindex" }],
  }),
  notFoundComponent: () => (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <div className="mx-auto max-w-xl p-10 text-center">
        <h1 className="font-display text-2xl font-bold">Job not found</h1>
        <Link to="/jobs" className="mt-4 inline-block text-primary hover:underline">
          Back to job board
        </Link>
      </div>
    </div>
  ),
  errorComponent: ({ error }) => (
    <div className="p-10 text-center text-destructive">{String(error)}</div>
  ),
  component: JobDetail,
});

function JobDetail() {
  const { job, sellers } = Route.useLoaderData();
  const cat = categories.find((c) => c.slug === job.category);
  const sellerMap = new Map<string, Seller>(sellers.map((s) => [s.id, s]));
  const [quote, setQuote] = useState(job.budgetMin);
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [session, setSession] = useState<import("@/lib/session").Session | null>(null);
  const [awardingId, setAwardingId] = useState<string | null>(null);
  const [hiredOrder, setHiredOrder] = useState<{
    orderId: string;
    sellerName: string;
    amount: number;
  } | null>(null);
  const isOwner = session?.userId === job.posterId;

  useEffect(() => {
    let active = true;
    getSession().then((s) => {
      if (active) setSession(s);
    });
    return () => {
      active = false;
    };
  }, []);

  const apply = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const { applyToJob } = await import("@/lib/gigs-data");
      const { error } = await applyToJob(job.id, quote, note);
      if (error) throw error;
      setMsg("Applied! The hirer will see your quote.");
    } catch (e: any) {
      setMsg(e?.message ?? "Could not apply. Make sure you're signed in as a seller.");
    } finally {
      setBusy(false);
    }
  };

  const hire = async (sellerId: string, sellerName: string, amount: number) => {
    setAwardingId(sellerId);
    setMsg(null);
    try {
      const { error } = await awardJob(job.id, sellerId, amount);
      if (error) throw error;
      setMsg(`Hired ${sellerName}! The order is in escrow and they've been notified.`);
      setHiredOrder({ orderId: "", sellerName, amount });
    } catch (e: any) {
      setMsg(e?.message ?? "Could not award the job. Make sure you're signed in as the hirer.");
    } finally {
      setAwardingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 sm:px-6 py-8">
        <div className="rounded-3xl border border-border bg-card p-6 md:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-secondary text-secondary-foreground px-2 py-0.5 font-semibold">
              {job.workType === "physical" ? (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> {job.city}
                </span>
              ) : (
                "Remote"
              )}
            </span>
            <span className="rounded-full bg-muted text-muted-foreground px-2 py-0.5 font-semibold">
              {cat?.name}
            </span>
            <span className="text-muted-foreground">
              {job.postedAt} · by {job.postedBy}
            </span>
          </div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold mt-3">{job.title}</h1>
          <p className="text-muted-foreground mt-3 leading-relaxed whitespace-pre-line">
            {job.description}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
            <span className="font-bold inline-flex items-center text-lg">
              <IndianRupee className="h-4 w-4" />
              {job.budgetMin.toLocaleString("en-IN")}–{job.budgetMax.toLocaleString("en-IN")}
            </span>
            <span className="text-muted-foreground">Budget range</span>
          </div>

          <div className="mt-6 rounded-2xl border border-border p-4 grid gap-3 sm:grid-cols-[1fr_auto] items-end">
            <div>
              <label className="text-sm font-semibold">Your quote (₹)</label>
              <input
                type="number"
                value={quote}
                onChange={(e) => setQuote(+e.target.value)}
                className="mt-1 w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm"
              />
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Short note to the hirer"
                className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm"
              />
            </div>
            <button
              disabled={busy}
              onClick={apply}
              className="rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-semibold shadow-warm disabled:opacity-60"
            >
              {busy ? "Sending…" : "Apply to this job"}
            </button>
          </div>
          {msg && <p className="mt-2 text-sm text-muted-foreground">{msg}</p>}

          <div className="mt-4 flex gap-2">
            <Link
              to="/messages"
              search={{ job: job.id, name: job.postedBy }}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold"
            >
              <MessageCircle className="h-4 w-4" /> Ask a question
            </Link>
          </div>
        </div>

        <section className="mt-8">
          <h2 className="font-display text-xl font-bold">Applicants ({job.applicants.length})</h2>
          <p className="text-sm text-muted-foreground">Only visible to the hirer in production.</p>
          <div className="mt-4 space-y-3">
            {job.applicants.length === 0 && (
              <div className="rounded-2xl border border-dashed border-border p-8 text-center text-muted-foreground">
                No applicants yet. Be the first — sellers, click "Apply".
              </div>
            )}
            {job.applicants.map((a) => {
              const s = sellerMap.get(a.sellerId);
              if (!s) return null;
              return (
                <div
                  key={a.sellerId}
                  className="rounded-2xl border border-border bg-card p-5 grid gap-4 md:grid-cols-[auto_1fr_auto] items-center"
                >
                  <div className="h-12 w-12 rounded-2xl bg-warm text-primary-foreground grid place-items-center font-bold">
                    {s.initials}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to="/sellers/$id"
                        params={{ id: s.id }}
                        className="font-display font-bold hover:text-primary"
                      >
                        {s.name}
                      </Link>
                      <LevelBadge level={s.level} />
                      {s.verifiedId && <VerifiedBadge />}
                      <Rating rating={s.rating} reviews={s.reviews} />
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{a.note}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-muted-foreground">Quote</div>
                    <div className="font-display font-extrabold text-lg inline-flex items-center">
                      <IndianRupee className="h-4 w-4" />
                      {a.quote.toLocaleString("en-IN")}
                    </div>
                    {isOwner && (
                      <button
                        disabled={awardingId === a.sellerId}
                        onClick={() => hire(a.sellerId, s.name, a.quote)}
                        className="mt-2 inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-warm disabled:opacity-60"
                      >
                        {awardingId === a.sellerId ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Hiring…
                          </>
                        ) : (
                          <>
                            <Check className="h-3.5 w-3.5" /> Award & hire
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
      <SiteFooter />
      {hiredOrder && (
        <HirePayModal
          amount={hiredOrder.amount}
          sellerName={hiredOrder.sellerName}
          onClose={() => setHiredOrder(null)}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Escrow funding modal for a job that was just awarded.
// Like the gig flow, this is a SIMULATED UPI payment (no real money). Swap in
// Razorpay/Stripe later: call setOrderStatus(orderId, "funded") on success, and
// the DB trigger notifies the seller that payment was received.
// ---------------------------------------------------------------------------
function HirePayModal({
  amount,
  sellerName,
  onClose,
}: {
  amount: number;
  sellerName: string;
  onClose: () => void;
}) {
  const [phase, setPhase] = useState<"pay" | "processing" | "done">("pay");

  const confirmPay = async () => {
    setPhase("processing");
    const s = await getSession();
    if (!s) {
      window.location.href = "/auth";
      return;
    }
    // Fund the most recent pending order for this buyer (= the one just created).
    const { data: orders } = await (await import("@/lib/supabase")).supabase
      .from("orders")
      .select("id")
      .eq("buyer_id", s.userId)
      .eq("status", "pending")
      .order("created_at", { ascending: false })
      .limit(1);
    const id = (orders as any[])?.[0]?.id as string | undefined;
    await new Promise((r) => setTimeout(r, 1200));
    if (id) {
      const { error } = await setOrderStatus(id, "funded");
      if (error) {
        alert(error.message);
        setPhase("pay");
        return;
      }
    }
    setPhase("done");
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="w-full max-w-sm rounded-3xl border border-border bg-card p-6 shadow-warm"
        onClick={(e) => e.stopPropagation()}
      >
        {phase !== "done" ? (
          <>
            <h3 className="font-display text-lg font-bold">Fund escrow for {sellerName}</h3>
            <div className="mt-3 flex items-baseline gap-1 font-display font-extrabold text-3xl">
              <IndianRupee className="h-6 w-6" />
              {amount.toLocaleString("en-IN")}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Held in escrow until you mark the work complete. Released to {sellerName} on
              completion.
            </p>
            <div className="mt-4 rounded-2xl border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
              <div className="font-semibold text-foreground">Simulated UPI / Scan &amp; Pay</div>
              <div className="mt-1">
                DEMO MODE — no real charge. (Drop-in point for Razorpay test key.)
              </div>
            </div>
            <button
              disabled={phase === "processing"}
              onClick={confirmPay}
              className="mt-4 w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground shadow-warm disabled:opacity-60 inline-flex items-center justify-center gap-2"
            >
              {phase === "processing" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Processing…
                </>
              ) : (
                <>Pay ₹{amount.toLocaleString("en-IN")}</>
              )}
            </button>
            <button
              onClick={onClose}
              className="mt-2 w-full rounded-xl border border-border py-2.5 text-sm font-semibold"
            >
              Cancel
            </button>
          </>
        ) : (
          <div className="text-center py-4">
            <span className="mx-auto h-14 w-14 rounded-full bg-trust/10 text-trust grid place-items-center">
              <Check className="h-7 w-7" />
            </span>
            <h3 className="mt-3 font-display text-lg font-bold">Escrow funded</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              ₹{amount.toLocaleString("en-IN")} is reserved. {sellerName} has been notified and will
              start the work. Release it on completion from your dashboard.
            </p>
            <button
              onClick={onClose}
              className="mt-5 w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground shadow-warm"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
