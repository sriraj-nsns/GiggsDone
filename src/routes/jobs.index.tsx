import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { IndianRupee, MapPin, Plus } from "lucide-react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { categories, fetchJobs, type Job } from "@/lib/gigs-data";

export const Route = createFileRoute("/jobs/")({
  head: () => ({ meta: [{ title: "Job board — GiggsDone" }, { name: "description", content: "Browse open jobs posted by hirers across India. Apply directly." }] }),
  component: JobBoard,
});

function JobBoard() {
  const [type, setType] = useState<"all" | "physical" | "digital">("all");
  const [cat, setCat] = useState("");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchJobs().then((j) => { if (active) { setJobs(j); setLoading(false); } });
    return () => { active = false; };
  }, []);

  const filtered = jobs.filter((j) => {
    if (type !== "all" && j.workType !== type) return false;
    if (cat && j.category !== cat) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 sm:px-6 py-8">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 sm:flex sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h1 className="font-display text-3xl font-extrabold">Job board</h1>
            <p className="text-muted-foreground mt-1">Custom jobs posted by hirers. Sellers — apply directly.</p>
          </div>
          <Link to="/jobs/new" className="shrink-0 inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-4 py-2.5 text-sm font-semibold shadow-warm">
            <Plus className="h-4 w-4" /> Post a job
          </Link>
        </div>

        <div className="mt-6 rounded-2xl border border-border bg-card p-4 flex flex-wrap items-center gap-3">
          {(["all","physical","digital"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`rounded-full px-3 py-1.5 text-sm font-semibold ${type===t ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}
            >
              {t === "all" ? "All work" : t === "physical" ? "In-person" : "Remote"}
            </button>
          ))}
          <select value={cat} onChange={(e)=>setCat(e.target.value)} className="ml-auto rounded-xl border border-input bg-background px-3 py-2 text-sm">
            <option value="">All categories</option>
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        </div>

        <div className="mt-6 space-y-3">
          {loading ? (
            <div className="rounded-2xl border border-dashed border-border p-8 text-center text-muted-foreground">Loading jobs…</div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-8 text-center text-muted-foreground">No jobs match your filters yet.</div>
          ) : filtered.map((j) => (
            <Link key={j.id} to="/jobs/$id" params={{ id: j.id }} className="block rounded-2xl border border-border bg-card p-5 hover:border-primary/50 hover:shadow-warm transition">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-secondary text-secondary-foreground px-2 py-0.5 font-semibold">
                  {j.workType === "physical" ? <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> {j.city}</span> : "Remote"}
                </span>
                <span className="rounded-full bg-muted text-muted-foreground px-2 py-0.5 font-semibold">
                  {categories.find(c=>c.slug===j.category)?.name}
                </span>
                <span className="text-muted-foreground">{j.postedAt} · by {j.postedBy}</span>
              </div>
              <div className="mt-2 font-display font-bold text-lg leading-snug">{j.title}</div>
              <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{j.description}</p>
              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="font-bold inline-flex items-center"><IndianRupee className="h-3.5 w-3.5" />{j.budgetMin.toLocaleString("en-IN")}–{j.budgetMax.toLocaleString("en-IN")}</span>
                <span className="text-muted-foreground">{j.applicants.length} applicant{j.applicants.length===1?"":"s"}</span>
              </div>
            </Link>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
