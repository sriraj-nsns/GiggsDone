import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { IndianRupee, Repeat, Star, TrendingUp, Users, Plus, Briefcase, HandCoins } from "lucide-react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { getSession, updateSession, type Role, type Session } from "@/lib/session";
import { jobs, sellers } from "@/lib/gigs-data";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — GiggsDone" }, { name: "robots", content: "noindex" }] }),
  component: Dashboard,
});

function Dashboard() {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    const s = getSession();
    if (!s) { navigate({ to: "/auth" }); return; }
    setSession(s);
    const sync = () => setSession(getSession());
    window.addEventListener("giggsdone:session", sync);
    return () => window.removeEventListener("giggsdone:session", sync);
  }, [navigate]);

  if (!session) return null;

  const switchRole = (role: Role) => updateSession({ role });
  const enableBoth = () => updateSession({ altRoleEnabled: true });

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 items-center sm:flex sm:flex-wrap sm:justify-between">
          <div className="min-w-0">
            <h1 className="font-display text-3xl font-extrabold truncate">Hey, {session.name.split(" ")[0]} 👋</h1>
            <p className="text-muted-foreground mt-1">You're in <b>{session.city}</b> · viewing as <b>{session.role === "hirer" ? "Hirer" : "Seller"}</b></p>
          </div>
          <div className="shrink-0 rounded-full border border-border bg-card p-1 flex text-sm">
            <button onClick={() => switchRole("hirer")} className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-semibold ${session.role==="hirer" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
              <HandCoins className="h-4 w-4" /> Hirer
            </button>
            <button onClick={() => switchRole("seller")} className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-semibold ${session.role==="seller" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
              <Briefcase className="h-4 w-4" /> Seller
            </button>
          </div>
        </div>

        {!session.altRoleEnabled && (
          <div className="mt-4 rounded-2xl border border-dashed border-primary/40 bg-primary/5 p-4 text-sm flex flex-wrap gap-3 items-center justify-between">
            <span>Want to use GiggsDone as both hirer and seller? Enable dual mode.</span>
            <button onClick={enableBoth} className="rounded-full bg-primary text-primary-foreground px-4 py-1.5 text-xs font-semibold">Enable dual mode</button>
          </div>
        )}

        {session.role === "seller" ? <SellerDash /> : <HirerDash />}
      </main>
      <SiteFooter />
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center gap-2 text-xs text-muted-foreground font-semibold">
        <Icon className="h-4 w-4" /> {label}
      </div>
      <div className="mt-2 font-display font-extrabold text-2xl">{value}</div>
    </div>
  );
}

function SellerDash() {
  const my = sellers[0]; // mock: pretend the user is Ravi
  return (
    <>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={IndianRupee} label="Earnings (this month)" value="₹42,300" />
        <Stat icon={Users} label="Active clients" value="7" />
        <Stat icon={Star} label="Avg rating" value={my.rating.toFixed(1)} />
        <Stat icon={TrendingUp} label="Response rate" value="98%" />
      </div>

      <div className="mt-8 grid lg:grid-cols-2 gap-6">
        <section className="rounded-3xl border border-border bg-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg">Your gigs</h2>
            <button className="inline-flex items-center gap-1 rounded-full bg-primary text-primary-foreground px-3 py-1.5 text-xs font-semibold">
              <Plus className="h-3.5 w-3.5" /> New gig
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {my.gigs.map((g) => (
              <div key={g.id} className="rounded-2xl border border-border p-4 flex gap-3 items-center">
                <div className="h-12 w-12 rounded-xl shrink-0" style={{ background: g.cover }} />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-sm truncate">{g.title}</div>
                  <div className="text-xs text-muted-foreground">From ₹{Math.min(...g.packages.map(p=>p.price)).toLocaleString("en-IN")}</div>
                </div>
                <span className="text-xs rounded-full bg-trust/10 text-trust px-2 py-0.5 font-semibold">Live</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-border bg-card p-6">
          <h2 className="font-display font-bold text-lg">Retainers & subscriptions</h2>
          <p className="text-sm text-muted-foreground">Recurring hires — monthly tutors, weekly cleaners, ongoing writers.</p>
          <div className="mt-4 rounded-2xl border border-border p-4 flex items-center gap-3">
            <Repeat className="h-5 w-5 text-primary" />
            <div className="flex-1">
              <div className="font-semibold text-sm">Weekly deep clean — Neha S.</div>
              <div className="text-xs text-muted-foreground">₹1,799 / week · every Sunday</div>
            </div>
            <span className="text-xs rounded-full bg-secondary text-secondary-foreground px-2 py-0.5 font-semibold">Active</span>
          </div>
        </section>

        <section className="lg:col-span-2 rounded-3xl border border-border bg-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg">Open jobs matching your skills</h2>
            <Link to="/jobs" className="text-sm text-primary hover:underline">See all →</Link>
          </div>
          <div className="mt-4 grid md:grid-cols-2 gap-3">
            {jobs.slice(0, 4).map((j) => (
              <Link key={j.id} to="/jobs/$id" params={{ id: j.id }} className="rounded-2xl border border-border p-4 hover:border-primary/50 hover:shadow-warm transition">
                <div className="font-semibold text-sm line-clamp-2">{j.title}</div>
                <div className="text-xs text-muted-foreground mt-1">₹{j.budgetMin.toLocaleString("en-IN")}–{j.budgetMax.toLocaleString("en-IN")} · {j.workType === "physical" ? j.city : "Remote"}</div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

function HirerDash() {
  return (
    <>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Stat icon={IndianRupee} label="Spent (this month)" value="₹8,700" />
        <Stat icon={Users} label="Active hires" value="2" />
        <Stat icon={Repeat} label="Retainers" value="1" />
      </div>

      <div className="mt-8 grid lg:grid-cols-2 gap-6">
        <section className="rounded-3xl border border-border bg-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg">Your orders</h2>
            <Link to="/sellers" className="text-sm text-primary hover:underline">Hire someone →</Link>
          </div>
          <div className="mt-4 space-y-3">
            {[
              { title: "Kitchen sink fix — Ravi Kumar", price: 599, status: "In progress" },
              { title: "Logo concepts — Ananya Iyer", price: 8500, status: "Awaiting delivery" },
            ].map((o) => (
              <div key={o.title} className="rounded-2xl border border-border p-4 flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm truncate">{o.title}</div>
                  <div className="text-xs text-muted-foreground">₹{o.price.toLocaleString("en-IN")} · payment in escrow</div>
                </div>
                <span className="text-xs rounded-full bg-secondary text-secondary-foreground px-2 py-0.5 font-semibold">{o.status}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-border bg-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg">Your posted jobs</h2>
            <Link to="/jobs/new" className="inline-flex items-center gap-1 rounded-full bg-primary text-primary-foreground px-3 py-1.5 text-xs font-semibold">
              <Plus className="h-3.5 w-3.5" /> New job
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {jobs.slice(0, 2).map((j) => (
              <Link key={j.id} to="/jobs/$id" params={{ id: j.id }} className="block rounded-2xl border border-border p-4 hover:border-primary/50">
                <div className="font-semibold text-sm line-clamp-1">{j.title}</div>
                <div className="text-xs text-muted-foreground mt-1">{j.applicants.length} applicants · ₹{j.budgetMin.toLocaleString("en-IN")}–{j.budgetMax.toLocaleString("en-IN")}</div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
