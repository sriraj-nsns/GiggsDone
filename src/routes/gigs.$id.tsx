import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { IndianRupee, ShieldCheck, MessageCircle, Info, Check, Loader2 } from "lucide-react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { LevelBadge, Rating, VerifiedBadge } from "@/components/site/Badges";
import { findGig, findSeller, fetchSellers, createGigOrder, setOrderStatus } from "@/lib/gigs-data";
import { getSession } from "@/lib/session";

export const Route = createFileRoute("/gigs/$id")({
  loader: async ({ params }) => {
    await fetchSellers(); // populates cache so findGig/findSeller work
    const gig = findGig(params.id);
    if (!gig) throw notFound();
    const seller = findSeller(gig.sellerId)!;
    return { gig, seller };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.gig.title} — GiggsDone` },
          {
            name: "description",
            content: `Hire ${loaderData.seller.name} on GiggsDone. From ₹${Math.min(...loaderData.gig.packages.map((p) => p.price)).toLocaleString("en-IN")}.`,
          },
        ]
      : [{ title: "Gig not found — GiggsDone" }, { name: "robots", content: "noindex" }],
  }),
  notFoundComponent: () => (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <div className="mx-auto max-w-xl p-10 text-center">
        <h1 className="font-display text-2xl font-bold">Gig not found</h1>
        <Link to="/sellers" className="mt-4 inline-block text-primary hover:underline">
          Browse sellers
        </Link>
      </div>
    </div>
  ),
  errorComponent: ({ error }) => (
    <div className="p-10 text-center text-destructive">{String(error)}</div>
  ),
  component: GigPage,
});

function GigPage() {
  const { gig, seller } = Route.useLoaderData();
  const [tier, setTier] = useState<"Basic" | "Standard" | "Premium">("Standard");
  const [addOnSel, setAddOnSel] = useState<Set<string>>(new Set());
  const [paying, setPaying] = useState(false);
  const chosen = gig.packages.find((p) => p.tier === tier) ?? gig.packages[0];
  const addOnTotal = gig.addOns
    .filter((a) => addOnSel.has(a.label))
    .reduce((s, a) => s + a.price, 0);
  const fee = Math.round((chosen.price + addOnTotal) * 0.1);
  const total = chosen.price + addOnTotal + fee;

  const toggleAddOn = (label: string) => {
    setAddOnSel((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  };

  const startPurchase = async () => {
    const s = await getSession();
    if (!s) {
      window.location.href = "/auth";
      return;
    }
    setPaying(true);
    try {
      const { error } = await createGigOrder(gig.id, seller.id, total);
      if (error) throw error;
      // Order created as 'pending' (escrow). The payment modal then funds it.
    } catch (e: any) {
      alert(e?.message ?? "Could not start the order. Make sure you're signed in.");
      setPaying(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8 grid lg:grid-cols-[1fr_360px] gap-8">
        <section>
          <div className="rounded-3xl overflow-hidden border border-border bg-card">
            <div className="h-64 md:h-80" style={{ background: gig.cover }} />
          </div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold mt-6">{gig.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Link
              to="/sellers/$id"
              params={{ id: seller.id }}
              className="inline-flex items-center gap-2"
            >
              <span className="h-9 w-9 rounded-full bg-warm text-primary-foreground grid place-items-center font-bold text-sm">
                {seller.initials}
              </span>
              <span className="font-semibold hover:text-primary">{seller.name}</span>
            </Link>
            <LevelBadge level={seller.level} />
            {seller.verifiedId && <VerifiedBadge />}
            <Rating rating={seller.rating} reviews={seller.reviews} />
          </div>
          <p className="mt-6 text-muted-foreground leading-relaxed">{seller.bio}</p>

          <div className="mt-8">
            <h2 className="font-display font-bold text-lg">What's included</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>• Clear scope tiered as Basic / Standard / Premium</li>
              <li>• Optional add-ons for speed or extras</li>
              <li>• Escrow protection — pay only when you mark it done</li>
            </ul>
          </div>
        </section>

        <aside className="lg:sticky lg:top-20 h-fit">
          <div className="rounded-3xl border border-border bg-card p-5 shadow-warm">
            <div className="flex gap-1 rounded-full bg-secondary p-1 text-xs font-semibold">
              {gig.packages.map((p: any) => (
                <button
                  key={p.tier}
                  onClick={() => setTier(p.tier)}
                  className={`flex-1 rounded-full py-1.5 ${tier === p.tier ? "bg-card text-foreground shadow-soft" : "text-muted-foreground"}`}
                >
                  {p.tier}
                </button>
              ))}
            </div>
            <div className="mt-4">
              <div className="font-display font-extrabold text-3xl inline-flex items-baseline">
                <IndianRupee className="h-5 w-5" />
                {chosen.price.toLocaleString("en-IN")}
              </div>
              <div className="text-sm text-muted-foreground">
                Delivery in {chosen.deliveryDays} day{chosen.deliveryDays > 1 ? "s" : ""}
              </div>
              <p className="mt-3 text-sm">{chosen.scope}</p>
            </div>
            {gig.addOns.length > 0 && (
              <div className="mt-4 border-t border-border pt-3 text-sm">
                <div className="font-semibold mb-2">Add-ons</div>
                {gig.addOns.map((a: any) => (
                  <label
                    key={a.label}
                    className="flex items-center gap-2 py-1 text-muted-foreground cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      className="h-4 w-4"
                      checked={addOnSel.has(a.label)}
                      onChange={() => toggleAddOn(a.label)}
                    />{" "}
                    <span className="flex-1">{a.label}</span>
                    <span className="font-semibold text-foreground">
                      +₹{a.price.toLocaleString("en-IN")}
                    </span>
                  </label>
                ))}
              </div>
            )}
            <div className="mt-4 rounded-2xl bg-surface border border-border p-3 text-xs text-muted-foreground flex gap-2">
              <Info className="h-3.5 w-3.5 mt-0.5 text-primary shrink-0" />
              <span>
                {addOnTotal > 0 && <>Add-ons ₹{addOnTotal.toLocaleString("en-IN")} · </>}
                Platform fee (10%): ₹{fee.toLocaleString("en-IN")} · Total:{" "}
                <b className="text-foreground">₹{total.toLocaleString("en-IN")}</b>
              </span>
            </div>
            <button
              disabled={paying}
              onClick={startPurchase}
              className="mt-4 w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground shadow-warm disabled:opacity-60 inline-flex items-center justify-center gap-2"
            >
              {paying ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Setting up…
                </>
              ) : (
                <>Continue via UPI</>
              )}
            </button>
            <Link
              to="/messages"
              search={{ to: seller.id, name: seller.name, gig: gig.id }}
              className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card py-2.5 text-sm font-semibold"
            >
              <MessageCircle className="h-4 w-4" /> Chat with {seller.name.split(" ")[0]}
            </Link>
            <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-trust" /> Escrow-protected · UPI / Scan & Pay
            </div>
          </div>
        </aside>
      </main>
      <SiteFooter />

      {paying && (
        <PayModal amount={total} sellerName={seller.name} onClose={() => setPaying(false)} />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Simulated UPI payment modal.
// NOTE: This is a TEST/DEMO payment (no real money moves). To go live, replace
// the body of `confirmPay` with a real Razorpay/Stripe checkout that returns a
// payment id, then call setOrderStatus(orderId, "funded"). The DB trigger will
// notify the seller that payment was received.
// ---------------------------------------------------------------------------
function PayModal({
  amount,
  sellerName,
  onClose,
}: {
  amount: number;
  sellerName: string;
  onClose: () => void;
}) {
  const [phase, setPhase] = useState<"pay" | "processing" | "done">("pay");
  const [orderId, setOrderId] = useState<string | null>(null);

  const confirmPay = async () => {
    setPhase("processing");
    const s = await getSession();
    if (!s) {
      window.location.href = "/auth";
      return;
    }
    // 1) find the most recent pending order we just created for this buyer
    const { data: orders } = await (await import("@/lib/supabase")).supabase
      .from("orders")
      .select("id")
      .eq("buyer_id", s.userId)
      .eq("status", "pending")
      .order("created_at", { ascending: false })
      .limit(1);
    const id = (orders as any[])?.[0]?.id as string | undefined;
    setOrderId(id ?? null);
    // 2) simulate gateway round-trip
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
            <h3 className="font-display text-lg font-bold">Pay {sellerName}</h3>
            <div className="mt-3 flex items-baseline gap-1 font-display font-extrabold text-3xl">
              <IndianRupee className="h-6 w-6" />
              {amount.toLocaleString("en-IN")}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Held in escrow until you mark the work complete. Released to the seller on completion.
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
            <h3 className="mt-3 font-display text-lg font-bold">Payment held in escrow</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              ₹{amount.toLocaleString("en-IN")} is reserved. {sellerName} has been notified and will
              start the work. You'll release it on completion.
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
