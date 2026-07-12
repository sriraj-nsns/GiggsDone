import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { useEffect, useState } from "react";
import { MapPin, SlidersHorizontal, Sparkles } from "lucide-react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SellerCard } from "@/components/site/SellerCard";
import { categories, fetchSellers, type Seller } from "@/lib/gigs-data";

const searchSchema = z.object({
  cat: z.string().optional(),
  pro: z.boolean().optional(),
  q: z.string().optional(),
});

export const Route = createFileRoute("/sellers/")({
  head: () => ({
    meta: [
      { title: "Browse sellers — GiggsDone" },
      { name: "description", content: "Browse verified sellers across India for any task." },
    ],
  }),
  validateSearch: (s) => searchSchema.parse(s),
  component: Browse,
});

function Browse() {
  const search = Route.useSearch();
  const [q, setQ] = useState(search.q ?? "");
  const [cat, setCat] = useState(search.cat ?? "");
  const [proOnly, setProOnly] = useState(!!search.pro);
  const [availableNow, setAvailableNow] = useState(false);
  const [sort, setSort] = useState<"rating" | "reviews" | "responsive">("rating");
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchSellers().then((s) => {
      if (active) {
        setSellers(s);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const filtered = sellers
    .filter((s) => {
      if (proOnly && s.level !== "GiggsDonePro") return false;
      if (availableNow && !s.availableNow) return false;
      if (cat && !s.categories.includes(cat)) return false;
      if (q && !`${s.name} ${s.tagline} ${s.bio}`.toLowerCase().includes(q.toLowerCase()))
        return false;
      return true;
    })
    .sort((a, b) => {
      if (sort === "reviews") return b.reviews - a.reviews;
      if (sort === "responsive") return Number(b.availableNow) - Number(a.availableNow);
      return b.rating - a.rating || b.reviews - a.reviews;
    });

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
        <h1 className="font-display text-3xl font-extrabold">Browse sellers</h1>
        <p className="text-muted-foreground mt-1">
          Verified people across India. Filter, chat, hire.
        </p>

        <div className="mt-6 rounded-2xl border border-border bg-card p-4 grid gap-3 md:grid-cols-[1fr_auto_auto_auto_auto]">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search skills, e.g. plumber, logo, tutor"
            className="rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-primary"
          />
          <select
            value={cat}
            onChange={(e) => setCat(e.target.value)}
            className="rounded-xl border border-input bg-background px-3 py-2.5 text-sm"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            className="rounded-xl border border-input bg-background px-3 py-2.5 text-sm"
          >
            <option value="rating">Top rated</option>
            <option value="reviews">Most reviews</option>
            <option value="responsive">Available now first</option>
          </select>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={proOnly}
              onChange={(e) => setProOnly(e.target.checked)}
              className="h-4 w-4 rounded"
            />
            <Sparkles className="h-4 w-4 text-pro" /> Pro only
          </label>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={availableNow}
              onChange={(e) => setAvailableNow(e.target.checked)}
              className="h-4 w-4 rounded"
            />
            <MapPin className="h-4 w-4 text-trust" /> Available now
          </label>
        </div>

        <div className="mt-4 text-sm text-muted-foreground flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4" />{" "}
          {loading
            ? "Loading…"
            : `${filtered.length} seller${filtered.length === 1 ? "" : "s"} shown`}
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {!loading && filtered.map((s) => <SellerCard key={s.id} seller={s} />)}
        </div>
        {!loading && filtered.length === 0 && (
          <div className="mt-10 rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">
            No sellers match. Try clearing filters — or post the job and let sellers come to you.
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
