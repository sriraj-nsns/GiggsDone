import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Clock, MapPin, MessageCircle, ShieldCheck, IndianRupee, Star } from "lucide-react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { AvailableDot, LevelBadge, Rating, VerifiedBadge } from "@/components/site/Badges";
import { findSeller, fetchSellers, fetchReviews, type Review } from "@/lib/gigs-data";

export const Route = createFileRoute("/sellers/$id")({
  loader: async ({ params }) => {
    await fetchSellers(); // populates cache so findSeller works
    const seller = findSeller(params.id);
    if (!seller) throw notFound();
    const reviews = await fetchReviews(params.id);
    return { seller, reviews };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.seller.name} — GiggsDone` },
          { name: "description", content: loaderData.seller.tagline },
        ]
      : [{ title: "Seller not found — GiggsDone" }, { name: "robots", content: "noindex" }],
  }),
  notFoundComponent: () => (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <div className="mx-auto max-w-xl p-10 text-center">
        <h1 className="font-display text-2xl font-bold">Seller not found</h1>
        <Link to="/sellers" className="mt-4 inline-block text-primary hover:underline">
          Back to browse
        </Link>
      </div>
    </div>
  ),
  errorComponent: ({ error }) => (
    <div className="p-10 text-center text-destructive">{String(error)}</div>
  ),
  component: SellerPage,
});

function SellerPage() {
  const { seller, reviews } = Route.useLoaderData();
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
        <div className="rounded-3xl overflow-hidden border border-border bg-card shadow-soft">
          <div className="h-40 md:h-56" style={{ background: seller.cover }} />
          <div className="p-6 md:p-8 grid md:grid-cols-[auto_1fr_auto] gap-6 items-start">
            <div className="h-20 w-20 -mt-14 rounded-2xl bg-warm text-primary-foreground grid place-items-center font-display text-2xl font-extrabold shadow-warm">
              {seller.initials}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <LevelBadge level={seller.level} />
                {seller.verifiedId && <VerifiedBadge />}
                {seller.availableNow && <AvailableDot />}
              </div>
              <h1 className="font-display text-2xl md:text-3xl font-extrabold mt-2">
                {seller.name}
              </h1>
              <p className="text-muted-foreground">{seller.tagline}</p>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {seller.city}
                  {seller.distanceKm != null && ` · ${seller.distanceKm} km away`}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> Responds {seller.responseTime}
                </span>
                <Rating rating={seller.rating} reviews={seller.reviews} />
              </div>
            </div>
            <div className="flex gap-2">
              <Link
                to="/messages"
                search={{ to: seller.id, name: seller.name }}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold hover:border-primary/40"
              >
                <MessageCircle className="h-4 w-4" /> Message
              </Link>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-[1fr_320px] gap-6 mt-8">
          <section>
            <h2 className="font-display text-xl font-bold">About</h2>
            <p className="text-muted-foreground mt-2 leading-relaxed">{seller.bio}</p>

            <h2 className="font-display text-xl font-bold mt-8">Gigs</h2>
            <div className="mt-3 space-y-6">
              {seller.gigs.map((gig: any) => (
                <div
                  key={gig.id}
                  className="rounded-3xl border border-border bg-card overflow-hidden"
                >
                  <div className="h-32" style={{ background: gig.cover }} />
                  <div className="p-6">
                    <div className="font-display font-bold text-lg">{gig.title}</div>
                    <div className="grid md:grid-cols-3 gap-3 mt-4">
                      {gig.packages.map((p: any) => (
                        <div
                          key={p.tier}
                          className="rounded-2xl border border-border bg-background p-4"
                        >
                          <div className="text-xs font-bold uppercase text-primary">{p.tier}</div>
                          <div className="font-display font-extrabold text-xl mt-1 flex items-center">
                            <IndianRupee className="h-4 w-4" />
                            {p.price.toLocaleString("en-IN")}
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            Delivery in {p.deliveryDays}d
                          </div>
                          <div className="text-sm mt-2">{p.scope}</div>
                        </div>
                      ))}
                    </div>
                    {gig.addOns.length > 0 && (
                      <div className="mt-4 text-sm">
                        <span className="text-muted-foreground">Add-ons:</span>{" "}
                        {gig.addOns.map((a: any, i: number) => (
                          <span key={a.label} className="inline-flex items-center">
                            {i > 0 && <span className="mx-1 text-muted-foreground">·</span>}
                            {a.label}{" "}
                            <span className="ml-1 font-semibold">
                              +₹{a.price.toLocaleString("en-IN")}
                            </span>
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="mt-5 flex flex-wrap gap-2">
                      <Link
                        to="/gigs/$id"
                        params={{ id: gig.id }}
                        className="inline-flex rounded-full bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold shadow-warm"
                      >
                        Continue to hire
                      </Link>
                      <Link
                        to="/messages"
                        search={{ to: seller.id, name: seller.name, gig: gig.id }}
                        className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold"
                      >
                        <MessageCircle className="h-4 w-4" /> Chat first
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center gap-2 font-semibold">
                <ShieldCheck className="h-4 w-4 text-trust" /> Trust & safety
              </div>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li>• Payment held in escrow until you mark done</li>
                <li>• 10% flat platform fee — no surprises</li>
                <li>• ID-verified for in-person work</li>
              </ul>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5 text-sm">
              <div className="font-semibold mb-3 flex items-center justify-between">
                <span>Reviews ({reviews.length})</span>
                {reviews.length > 0 && (
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {seller.rating.toFixed(1)}
                  </span>
                )}
              </div>
              {reviews.length === 0 ? (
                <p className="text-muted-foreground">
                  No reviews yet. Be the first to hire and review.
                </p>
              ) : (
                <div className="space-y-3">
                  {reviews.map((r: Review) => (
                    <div
                      key={r.id}
                      className="border-t border-border pt-3 first:border-0 first:pt-0"
                    >
                      <div className="flex items-center justify-between">
                        <div className="font-semibold">{r.buyerName}</div>
                        <div className="inline-flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3.5 w-3.5 ${i < r.rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`}
                            />
                          ))}
                        </div>
                      </div>
                      {r.body && <div className="text-muted-foreground mt-1">{r.body}</div>}
                      <div className="text-xs text-muted-foreground/70 mt-1">{r.createdAt}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
