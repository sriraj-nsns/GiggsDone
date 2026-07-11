import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { IndianRupee, Info, MapPin } from "lucide-react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { categories, createJob } from "@/lib/gigs-data";

export const Route = createFileRoute("/jobs/new")({
  head: () => ({ meta: [{ title: "Post a job — GiggsDone" }, { name: "description", content: "Describe any task, set your budget, sellers will apply." }] }),
  component: PostJob,
});

function PostJob() {
  const navigate = useNavigate();
  const [workType, setWorkType] = useState<"physical" | "digital">("physical");
  const [category, setCategory] = useState(categories[0].slug);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [city, setCity] = useState("");
  const [budgetMin, setBudgetMin] = useState(1000);
  const [budgetMax, setBudgetMax] = useState(5000);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const fee = Math.round(budgetMax * 0.1);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const { error } = await createJob({
        title: title.trim(),
        description: description.trim(),
        category,
        workType,
        city: workType === "physical" ? city.trim() : "Remote",
        budgetMin,
        budgetMax,
      });
      if (error) throw error;
      navigate({ to: "/jobs" });
    } catch (err: any) {
      setError(err?.message ?? "Could not post the job. Are you signed in?");
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 sm:px-6 py-10">
        <h1 className="font-display text-3xl font-extrabold">Post any job</h1>
        <p className="text-muted-foreground mt-1">Describe it in your own words. Sellers will apply with quotes.</p>

        <form onSubmit={submit} className="mt-6 rounded-3xl border border-border bg-card p-6 md:p-8 space-y-5">
          <div>
            <label className="text-sm font-semibold">Title</label>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Fix my leaking kitchen sink today" className="mt-1 w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none focus:border-primary" />
          </div>

          <div>
            <label className="text-sm font-semibold">Describe the work</label>
            <textarea required rows={5} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Where, when, and what needs doing? Include anything a seller should know." className="mt-1 w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none focus:border-primary" />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-3 text-sm">
                {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold">Work type</label>
              <div className="mt-1 grid grid-cols-2 gap-2">
                {(["physical", "digital"] as const).map((t) => (
                  <button type="button" key={t} onClick={() => setWorkType(t)} className={`rounded-xl border px-3 py-2.5 text-sm font-semibold ${workType === t ? "border-primary bg-primary/5" : "border-border"}`}>
                    {t === "physical" ? "In-person" : "Remote"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {workType === "physical" && (
            <div>
              <label className="text-sm font-semibold flex items-center gap-1"><MapPin className="h-4 w-4" /> City / area</label>
              <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. HSR Layout, Bengaluru" className="mt-1 w-full rounded-xl border border-input bg-background px-4 py-3 text-sm" />
            </div>
          )}

          <div>
            <label className="text-sm font-semibold">Budget range (₹)</label>
            <div className="mt-1 grid grid-cols-2 gap-3">
              <div className="relative">
                <IndianRupee className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input type="number" value={budgetMin} onChange={(e) => setBudgetMin(+e.target.value)} className="w-full rounded-xl border border-input bg-background pl-8 pr-4 py-3 text-sm" />
              </div>
              <div className="relative">
                <IndianRupee className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input type="number" value={budgetMax} onChange={(e) => setBudgetMax(+e.target.value)} className="w-full rounded-xl border border-input bg-background pl-8 pr-4 py-3 text-sm" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-surface border border-border p-4 text-sm flex gap-3">
            <Info className="h-4 w-4 mt-0.5 text-primary shrink-0" />
            <div>
              GiggsDone charges a flat <b>10% platform fee</b>. On a ₹{budgetMax.toLocaleString("en-IN")} hire, that's ₹{fee.toLocaleString("en-IN")}.
              Payment is held in escrow and released to the seller when you mark the job done.
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-destructive/10 text-destructive text-sm px-4 py-3">{error}</p>
          )}

          <button disabled={busy} className="w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground shadow-warm disabled:opacity-60">
            {busy ? "Posting…" : "Post job to board"}
          </button>
        </form>
      </main>
      <SiteFooter />
    </div>
  );
}
