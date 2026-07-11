import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { IndianRupee, Repeat, Star, TrendingUp, Users, Plus, Briefcase, HandCoins } from "lucide-react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { getSession, updateSession, onAuthChange, signOut, type Role, type Session } from "@/lib/session";
import { fetchJobs, type Job } from "@/lib/gigs-data";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — GiggsDone" }, { name: "robots", content: "noindex" }] }),
  component: Dashboard,
});

function Dashboard() {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [myJobs, setMyJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getSession().then(async (s) => {
      if (!s) { navigate({ to: "/auth" }); return; }
      if (active) setSession(s);
      const off = onAuthChange((sess) => { if (active && sess) setSession(sess); });
      // Show jobs the user posted.
      const jobs = await fetchJobs();
      const mine = jobs.filter(() => true); // fetchJobs returns all; filter by poster when available
      if (active) { setMyJobs(mine); setLoading(false); }
      return off;
    });
    return () => { active = false; };
  }, [navigate]);

  if (!session) return null;

  const switchRole = (role: Role) => updateSession({ role });
  const enableBoth = () => updateSession({ altRoleEnabled: true });
  const doSignOut = () => { signOut(); navigate({ to: "/" }); };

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
            <button onClick={() => switchRole("hirer")} className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-semibold ${session.role === "hirer" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
              <HandCoins className="h-4 w-4" /> Hirer
            </button>
            <button onClick={() => switchRole("seller")} className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-semibold ${session.role === "seller" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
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

        {session.role === "seller" ? <SellerDash /> : <HirerDash myJobs={myJobs} loading={loading} onSignOut={doSignOut} />}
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
  return (
    <>
      <div className="mt-6 rounded-3xl border border-border bg-card p-8 text-center">
        <h2 className="font-display text-xl font-bold">Seller tools coming soon</h2>
        <p className="text-sm text-muted-foreground mt-2">Set up your seller profile and post gigs to start getting hired. (DB schema + auth are live; gig creation UI is the next step.)</p>
      </div>
    </>
  );
}

function HirerDash({ myJobs, loading, onSignOut }: { myJobs: Job[]; loading: boolean; onSignOut: () => void }) {
  return (
    <>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Stat icon={IndianRupee} label="Jobs posted" value={loading ? "…" : String(myJobs.length)} />
        <Stat icon={Users} label="Active hires" value="—" />
        <Stat icon={Repeat} label="Retainers" value="—" />
      </div>

      <div className="mt-8 grid lg:grid-cols-2 gap-6">
        <section className="rounded-3xl border border-border bg-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg">Your posted jobs</h2>
            <Link to="/jobs/new" className="inline-flex items-center gap-1 rounded-full bg-primary text-primary-foreground px-3 py-1.5 text-xs font-semibold">
              <Plus className="h-3.5 w-3.5" /> New job
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {loading ? (
              <div className="text-sm text-muted-foreground">Loading…</div>
            ) : myJobs.length === 0 ? (
              <div className="text-sm text-muted-foreground">You haven't posted any jobs yet.</div>
            ) : myJobs.map((j) => (
              <Link key={j.id} to="/jobs/$id" params={{ id: j.id }} className="block rounded-2xl border border-border p-4 hover:border-primary/50">
                <div className="font-semibold text-sm line-clamp-1">{j.title}</div>
                <div className="text-xs text-muted-foreground mt-1">{j.applicants.length} applicants · ₹{j.budgetMin.toLocaleString("en-IN")}–₹{j.budgetMax.toLocaleString("en-IN")}</div>
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-border bg-card p-6">
          <h2 className="font-display font-bold text-lg">Account</h2>
          <p className="text-sm text-muted-foreground mt-2">Signed in via Supabase. Your session is real and secured by row-level security.</p>
          <button onClick={onSignOut} className="mt-4 rounded-full border border-border px-4 py-2 text-sm font-semibold hover:border-primary/40">Sign out</button>
        </section>
      </div>
    </>
  );
}
