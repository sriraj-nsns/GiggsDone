import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Search, Wrench, Palette, Code2, Megaphone, PenLine, Clapperboard,
  Music2, Sparkles, Briefcase, GraduationCap, ShoppingBag, HeartHandshake,
  ArrowRight, ShieldCheck, IndianRupee, MapPin, Zap, MessageCircle,
} from "lucide-react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SellerCard } from "@/components/site/SellerCard";
import { categories, fetchSellers, fetchJobs, type Seller, type Job } from "@/lib/gigs-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GiggsDone — Hire anyone for anything, across India" },
      { name: "description", content: "GiggsDone is India's everyday marketplace to hire anyone for anything — plumbers, tutors, designers, developers, companions. Post a job or browse verified sellers." },
      { property: "og:title", content: "GiggsDone — Hire anyone for anything, across India" },
      { property: "og:description", content: "GiggsDone is India's everyday marketplace to hire anyone for anything — plumbers, tutors, designers, developers, companions. Post a job or browse verified sellers." },
    ],
  }),
  component: Home,
});

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Wrench, Palette, Code2, Megaphone, PenLine, Clapperboard, Music2, GraduationCap,
  ShoppingBag, HeartHandshake, Briefcase, Sparkles,
};

const popularSearches = ["Plumber near me", "Logo designer", "Class 10 Maths tutor", "Reel editor", "Web developer", "Deep cleaning"];

function Home() {
  const [availableNow, setAvailableNow] = useState<Seller[]>([]);
  const [freshJobs, setFreshJobs] = useState<Job[]>([]);

  useEffect(() => {
    let active = true;
    Promise.all([fetchSellers(), fetchJobs()]).then(([s, j]) => {
      if (!active) return;
      setAvailableNow(s.filter((x) => x.availableNow).slice(0, 4));
      setFreshJobs(j.slice(0, 3));
    });
    return () => { active = false; };
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-hero pointer-events-none" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 pt-14 pb-16 md:pt-24 md:pb-24 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 backdrop-blur px-3 py-1 text-xs font-semibold text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-trust animate-pulse" /> Trusted by early users in 12 Indian cities
          </span>
          <h1 className="mt-6 font-display text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto">
            Hire anyone for <span className="text-primary">anything</span>.
            <br className="hidden sm:block" /> Get it done today.
          </h1>
          <p className="mt-5 max-w-2xl mx-auto text-lg text-muted-foreground">
            Fix a tap. Tutor your kid. Design a logo. Move furniture. Even find a friend for the day.
            India's everyday app — verified sellers, escrow-protected payments, flat 10% fee.
          </p>

          <div className="mt-8 mx-auto max-w-2xl rounded-2xl bg-card shadow-warm border border-border p-2 flex items-center gap-2">
            <Search className="h-5 w-5 ml-3 text-muted-foreground shrink-0" />
            <input
              className="flex-1 min-w-0 bg-transparent outline-none py-3 text-sm placeholder:text-muted-foreground"
              placeholder="What do you need done today?"
            />
            <Link to="/sellers" className="shrink-0 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
              Search
            </Link>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
            {popularSearches.map((p) => (
              <Link to="/sellers" key={p} className="rounded-full border border-border bg-card px-3 py-1 text-muted-foreground hover:text-foreground hover:border-primary/40">
                {p}
              </Link>
            ))}
          </div>

          <div className="mt-10 grid gap-3 sm:grid-cols-2 max-w-2xl mx-auto">
            <Link to="/sellers" className="group flex items-center justify-between rounded-2xl border border-border bg-card p-5 text-left hover:border-primary/60 hover:shadow-warm transition">
              <div>
                <div className="text-xs font-bold text-primary uppercase">Path 1</div>
                <div className="font-display font-bold text-lg mt-1">Browse sellers</div>
                <div className="text-sm text-muted-foreground">Skim gigs, pick someone verified nearby.</div>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:translate-x-1 transition" />
            </Link>
            <Link to="/jobs/new" className="group flex items-center justify-between rounded-2xl border border-border bg-card p-5 text-left hover:border-primary/60 hover:shadow-warm transition">
              <div>
                <div className="text-xs font-bold text-primary uppercase">Path 2</div>
                <div className="font-display font-bold text-lg mt-1">Post any job</div>
                <div className="text-sm text-muted-foreground">Describe it — sellers apply to you.</div>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:translate-x-1 transition" />
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-extrabold">Anything you can think of</h2>
            <p className="text-muted-foreground mt-1">From fixing a leak to launching an app — one place for all of it.</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {categories.map((c) => {
            const Icon = iconMap[c.icon] ?? Sparkles;
            return (
              <Link
                key={c.slug}
                to="/categories/$slug"
                params={{ slug: c.slug }}
                className="group rounded-2xl border border-border bg-card p-4 hover:border-primary/50 hover:shadow-warm transition"
              >
                <div className="h-10 w-10 rounded-xl bg-secondary text-secondary-foreground grid place-items-center group-hover:bg-warm group-hover:text-primary-foreground transition">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="mt-3 font-display font-bold text-sm">{c.name}</div>
                <div className="text-xs text-muted-foreground mt-1 line-clamp-1">{c.blurb}</div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Available Now */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-extrabold flex items-center gap-2">
              <Zap className="h-6 w-6 text-primary" /> Available right now
            </h2>
            <p className="text-muted-foreground mt-1">Nearby verified sellers ready to help today.</p>
          </div>
          <Link to="/sellers" className="text-sm text-primary hover:underline">See all →</Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {availableNow.map((s) => <SellerCard key={s.id} seller={s} />)}
        </div>
      </section>

      {/* Job board preview */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
        <div className="rounded-3xl bg-warm p-8 md:p-12 text-primary-foreground shadow-warm">
          <div className="grid md:grid-cols-[1fr_auto] gap-6 items-center">
            <div>
              <h2 className="font-display text-2xl md:text-3xl font-extrabold">Something not in the categories?</h2>
              <p className="mt-2 text-primary-foreground/90 max-w-xl">
                Post a free-form job — anything from "receive my mother at the airport" to "write my wedding speech." Sellers will apply.
              </p>
            </div>
            <Link to="/jobs/new" className="justify-self-start md:justify-self-end inline-flex items-center gap-2 rounded-full bg-card text-foreground px-5 py-3 font-semibold shadow-warm hover:-translate-y-0.5 transition">
              Post a job <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <div className="mt-8">
          <div className="flex items-end justify-between mb-4">
            <h3 className="font-display text-xl font-bold">Fresh open jobs</h3>
            <Link to="/jobs" className="text-sm text-primary hover:underline">Browse job board →</Link>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {freshJobs.map((j) => (
              <Link key={j.id} to="/jobs/$id" params={{ id: j.id }} className="rounded-2xl border border-border bg-card p-5 hover:border-primary/50 hover:shadow-warm transition">
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded-full bg-secondary text-secondary-foreground px-2 py-0.5 font-semibold">
                    {j.workType === "physical" ? <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> {j.city}</span> : "Remote"}
                  </span>
                  <span className="text-muted-foreground">{j.postedAt}</span>
                </div>
                <div className="mt-3 font-display font-bold leading-snug line-clamp-2">{j.title}</div>
                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">by {j.postedBy}</span>
                  <span className="font-bold flex items-center"><IndianRupee className="h-3.5 w-3.5" />{j.budgetMin.toLocaleString("en-IN")}–{j.budgetMax.toLocaleString("en-IN")}</span>
                </div>
                <div className="mt-2 text-xs text-muted-foreground">{j.applicants.length} seller{j.applicants.length===1?"":"s"} applied</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        <h2 className="font-display text-2xl md:text-3xl font-extrabold text-center">How GiggsDone works</h2>
        <div className="grid md:grid-cols-3 gap-4 mt-8">
          {[
            { icon: Search, title: "Find or post", body: "Browse verified sellers, or post any custom job." },
            { icon: MessageCircle, title: "Chat & confirm", body: "Message, negotiate, and confirm — with prices upfront." },
            { icon: ShieldCheck, title: "Escrow payment", body: "Pay via UPI. We hold it. Seller gets paid when you mark it done." },
          ].map((s) => (
            <div key={s.title} className="rounded-3xl border border-border bg-card p-6 shadow-soft">
              <div className="h-11 w-11 rounded-2xl bg-warm text-primary-foreground grid place-items-center">
                <s.icon className="h-5 w-5" />
              </div>
              <div className="font-display font-bold text-lg mt-4">{s.title}</div>
              <p className="text-sm text-muted-foreground mt-1">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* GiggsDonePro */}
      <section id="pro" className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
        <div className="rounded-3xl border border-pro/30 bg-card p-8 md:p-10 grid md:grid-cols-[1fr_auto] gap-6 items-center">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-pro text-pro-foreground px-2.5 py-0.5 text-xs font-bold">
              <Sparkles className="h-3 w-3" /> GiggsDonePro
            </span>
            <h2 className="mt-3 font-display text-2xl md:text-3xl font-extrabold">A vetted tier for higher-trust hires</h2>
            <p className="mt-2 text-muted-foreground max-w-2xl">
              Top-rated sellers, background-checked, with premium turnaround SLAs. For projects and hires where trust and quality are non-negotiable.
            </p>
          </div>
          <Link to="/sellers" search={{ pro: true }} className="justify-self-start md:justify-self-end inline-flex items-center gap-2 rounded-full bg-pro text-pro-foreground px-5 py-3 font-semibold hover:opacity-90 transition">
            Browse Pro sellers <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Become a seller */}
      <section id="become-seller" className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
        <div className="rounded-3xl border border-border bg-surface p-8 md:p-12 text-center">
          <h2 className="font-display text-2xl md:text-3xl font-extrabold">Have a skill? Get paid for it.</h2>
          <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">
            Whether you fix bikes, teach kids, or design apps — set up a profile in minutes and start getting hired.
            Get paid to UPI, with a transparent 10% platform fee.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/auth" search={{ mode: "signup", role: "seller" }} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-warm hover:opacity-90">
              Become a seller <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/jobs" className="inline-flex items-center rounded-full border border-border bg-card px-5 py-3 text-sm font-semibold">
              See open jobs
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
