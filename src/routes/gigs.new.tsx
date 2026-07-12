import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { IndianRupee, Info, Plus, Trash2 } from "lucide-react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { categories, createGig, type NewGigPackage, type NewGigAddOn } from "@/lib/gigs-data";
import { getSession } from "@/lib/session";

export const Route = createFileRoute("/gigs/new")({
  head: () => ({
    meta: [
      { title: "Create a gig — GiggsDone" },
      { name: "description", content: "Offer your service. Set packages and start selling." },
    ],
  }),
  component: NewGig,
});

const TIERS = ["Basic", "Standard", "Premium"] as const;

function NewGig() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(categories[0].slug);
  const [workType, setWorkType] = useState<"physical" | "digital">("digital");
  const [tags, setTags] = useState("");
  const [packages, setPackages] = useState<NewGigPackage[]>([
    { tier: "Basic", price: 500, deliveryDays: 2, scope: "" },
  ]);
  const [addOns, setAddOns] = useState<NewGigAddOn[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getSession().then((s) => {
      if (!s) navigate({ to: "/auth", search: { mode: "signin", role: "seller" } });
    });
  }, [navigate]);

  const addTier = () => {
    const used = new Set(packages.map((p) => p.tier));
    const next = TIERS.find((t) => !used.has(t));
    if (next) setPackages([...packages, { tier: next, price: 1000, deliveryDays: 3, scope: "" }]);
  };
  const setPkg = (i: number, patch: Partial<NewGigPackage>) =>
    setPackages(packages.map((p, idx) => (idx === i ? { ...p, ...patch } : p)));
  const rmPkg = (i: number) => setPackages(packages.filter((_, idx) => idx !== i));

  const setAddOn = (i: number, patch: Partial<NewGigAddOn>) =>
    setAddOns(addOns.map((a, idx) => (idx === i ? { ...a, ...patch } : a)));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (!packages.length) throw new Error("Add at least one package.");
      const gigId = await createGig({
        title: title.trim(),
        category,
        workType,
        tags: tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        packages,
        addOns,
      });
      navigate({ to: "/gigs/$id", params: { id: gigId } });
    } catch (err: any) {
      setError(err?.message ?? "Could not create the gig. Are you signed in?");
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 sm:px-6 py-10">
        <h1 className="font-display text-3xl font-extrabold">Create a gig</h1>
        <p className="text-muted-foreground mt-1">
          Package your service like a pro. Buyers pick a tier and pay into escrow.
        </p>

        <form
          onSubmit={submit}
          className="mt-6 rounded-3xl border border-border bg-card p-6 md:p-8 space-y-5"
        >
          <div>
            <label className="text-sm font-semibold">Gig title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. I will design a modern logo for your brand"
              className="mt-1 w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none focus:border-primary"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-3 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold">Work type</label>
              <div className="mt-1 grid grid-cols-2 gap-2">
                {(["physical", "digital"] as const).map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => setWorkType(t)}
                    className={`rounded-xl border px-3 py-2.5 text-sm font-semibold ${workType === t ? "border-primary bg-primary/5" : "border-border"}`}
                  >
                    {t === "physical" ? "In-person" : "Remote"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold">Tags (comma separated)</label>
            <input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="logo, branding, minimal"
              className="mt-1 w-full rounded-xl border border-input bg-background px-4 py-3 text-sm"
            />
          </div>

          {/* Packages */}
          <div>
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold">Packages</label>
              {packages.length < 3 && (
                <button
                  type="button"
                  onClick={addTier}
                  className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1 text-xs font-semibold hover:border-primary/40"
                >
                  <Plus className="h-3.5 w-3.5" /> Add tier
                </button>
              )}
            </div>
            <div className="mt-2 space-y-3">
              {packages.map((p, i) => (
                <div key={i} className="rounded-2xl border border-border p-4">
                  <div className="flex items-center justify-between">
                    <select
                      value={p.tier}
                      onChange={(e) => setPkg(i, { tier: e.target.value as NewGigPackage["tier"] })}
                      className="rounded-lg border border-input bg-background px-2 py-1 text-xs font-bold uppercase text-primary"
                    >
                      {TIERS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    {packages.length > 1 && (
                      <button
                        type="button"
                        onClick={() => rmPkg(i)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <div className="relative">
                      <IndianRupee className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="number"
                        min={0}
                        value={p.price}
                        onChange={(e) => setPkg(i, { price: +e.target.value })}
                        placeholder="Price"
                        className="w-full rounded-xl border border-input bg-background pl-8 pr-3 py-2.5 text-sm"
                      />
                    </div>
                    <input
                      type="number"
                      min={1}
                      value={p.deliveryDays}
                      onChange={(e) => setPkg(i, { deliveryDays: +e.target.value })}
                      placeholder="Delivery days"
                      className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm"
                    />
                  </div>
                  <input
                    value={p.scope}
                    onChange={(e) => setPkg(i, { scope: e.target.value })}
                    placeholder="What's included (e.g. 2 concepts, source files)"
                    className="mt-3 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Add-ons */}
          <div>
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold">Add-ons (optional)</label>
              <button
                type="button"
                onClick={() => setAddOns([...addOns, { label: "", price: 200 }])}
                className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1 text-xs font-semibold hover:border-primary/40"
              >
                <Plus className="h-3.5 w-3.5" /> Add-on
              </button>
            </div>
            <div className="mt-2 space-y-2">
              {addOns.map((a, i) => (
                <div key={i} className="grid grid-cols-[1fr_auto_auto] gap-2 items-center">
                  <input
                    value={a.label}
                    onChange={(e) => setAddOn(i, { label: e.target.value })}
                    placeholder="e.g. Extra fast 24h delivery"
                    className="rounded-xl border border-input bg-background px-3 py-2.5 text-sm"
                  />
                  <div className="relative w-28">
                    <IndianRupee className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="number"
                      min={0}
                      value={a.price}
                      onChange={(e) => setAddOn(i, { price: +e.target.value })}
                      className="w-full rounded-xl border border-input bg-background pl-8 pr-2 py-2.5 text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setAddOns(addOns.filter((_, idx) => idx !== i))}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-surface border border-border p-4 text-sm flex gap-3">
            <Info className="h-4 w-4 mt-0.5 text-primary shrink-0" />
            <div>
              GiggsDone charges a flat <b>10% platform fee</b> on each order. Payment is held in
              escrow and released when the buyer marks the order complete.
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-destructive/10 text-destructive text-sm px-4 py-3">
              {error}
            </p>
          )}

          <button
            disabled={busy}
            className="w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground shadow-warm disabled:opacity-60"
          >
            {busy ? "Publishing…" : "Publish gig"}
          </button>
        </form>
      </main>
      <SiteFooter />
    </div>
  );
}
