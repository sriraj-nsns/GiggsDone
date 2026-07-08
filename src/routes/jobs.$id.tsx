import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { IndianRupee, MapPin, MessageCircle } from "lucide-react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { LevelBadge, Rating, VerifiedBadge } from "@/components/site/Badges";
import { categories, findJob, findSeller } from "@/lib/gigs-data";

export const Route = createFileRoute("/jobs/$id")({
  loader: ({ params }) => {
    const job = findJob(params.id);
    if (!job) throw notFound();
    return { job };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [{ title: `${loaderData.job.title} — GiggsDone` }, { name: "description", content: loaderData.job.description.slice(0, 155) }]
      : [{ title: "Job not found — GiggsDone" }, { name: "robots", content: "noindex" }],
  }),
  notFoundComponent: () => (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <div className="mx-auto max-w-xl p-10 text-center">
        <h1 className="font-display text-2xl font-bold">Job not found</h1>
        <Link to="/jobs" className="mt-4 inline-block text-primary hover:underline">Back to job board</Link>
      </div>
    </div>
  ),
  errorComponent: ({ error }) => <div className="p-10 text-center text-destructive">{String(error)}</div>,
  component: JobDetail,
});

function JobDetail() {
  const { job } = Route.useLoaderData();
  const cat = categories.find((c) => c.slug === job.category);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 sm:px-6 py-8">
        <div className="rounded-3xl border border-border bg-card p-6 md:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-secondary text-secondary-foreground px-2 py-0.5 font-semibold">
              {job.workType === "physical" ? <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> {job.city}</span> : "Remote"}
            </span>
            <span className="rounded-full bg-muted text-muted-foreground px-2 py-0.5 font-semibold">{cat?.name}</span>
            <span className="text-muted-foreground">{job.postedAt} · by {job.postedBy}</span>
          </div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold mt-3">{job.title}</h1>
          <p className="text-muted-foreground mt-3 leading-relaxed whitespace-pre-line">{job.description}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
            <span className="font-bold inline-flex items-center text-lg"><IndianRupee className="h-4 w-4" />{job.budgetMin.toLocaleString("en-IN")}–{job.budgetMax.toLocaleString("en-IN")}</span>
            <span className="text-muted-foreground">Budget range</span>
          </div>
          <div className="mt-6 flex gap-2">
            <button className="rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-semibold shadow-warm hover:opacity-90">
              Apply to this job
            </button>
            <Link to="/messages" className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold">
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
            {job.applicants.map((a: any) => {
              const s = findSeller(a.sellerId);
              if (!s) return null;
              return (
                <div key={a.sellerId} className="rounded-2xl border border-border bg-card p-5 grid gap-4 md:grid-cols-[auto_1fr_auto] items-center">
                  <div className="h-12 w-12 rounded-2xl bg-warm text-primary-foreground grid place-items-center font-bold">{s.initials}</div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link to="/sellers/$id" params={{id:s.id}} className="font-display font-bold hover:text-primary">{s.name}</Link>
                      <LevelBadge level={s.level} />
                      {s.verifiedId && <VerifiedBadge />}
                      <Rating rating={s.rating} reviews={s.reviews} />
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{a.note}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-muted-foreground">Quote</div>
                    <div className="font-display font-extrabold text-lg inline-flex items-center"><IndianRupee className="h-4 w-4" />{a.quote.toLocaleString("en-IN")}</div>
                    <div className="mt-2 flex gap-2 justify-end">
                      <Link to="/messages" className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold">Chat</Link>
                      <button className="rounded-full bg-primary text-primary-foreground px-3 py-1.5 text-xs font-semibold">Hire</button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
