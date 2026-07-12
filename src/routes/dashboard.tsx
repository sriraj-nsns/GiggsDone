import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  IndianRupee,
  Repeat,
  Star,
  TrendingUp,
  Users,
  Plus,
  Briefcase,
  HandCoins,
  Check,
  Loader2,
  Wallet,
} from "lucide-react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import {
  getSession,
  updateSession,
  onAuthChange,
  signOut,
  type Role,
  type Session,
} from "@/lib/session";
import {
  fetchJobs,
  fetchOrdersWithContext,
  setOrderStatus,
  leaveReview,
  fetchMyReviewedOrderIds,
  type Job,
  type OrderWithContext,
  type OrderStatus,
} from "@/lib/gigs-data";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [{ title: "Dashboard — GiggsDone" }, { name: "robots", content: "noindex" }],
  }),
  component: Dashboard,
});

function Dashboard() {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [myJobs, setMyJobs] = useState<Job[]>([]);
  const [myOrders, setMyOrders] = useState<OrderWithContext[]>([]);
  const [reviewedIds, setReviewedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const reload = async () => {
    const s = await getSession();
    if (!s) return;
    const [jobs, orders, reviewed] = await Promise.all([
      fetchJobs(),
      fetchOrdersWithContext(),
      fetchMyReviewedOrderIds(),
    ]);
    setMyJobs(jobs.filter((j) => j.posterId === s.userId));
    setMyOrders(orders);
    setReviewedIds(reviewed);
  };

  useEffect(() => {
    let active = true;
    getSession().then(async (s) => {
      if (!s) {
        navigate({ to: "/auth" });
        return;
      }
      if (active) setSession(s);
      const off = onAuthChange((sess) => {
        if (active && sess) {
          setSession(sess);
          reload();
        }
      });
      await reload();
      if (active) setLoading(false);
      return off;
    });
    return () => {
      active = false;
    };
  }, [navigate]);

  if (!session) return null;

  const switchRole = (role: Role) => updateSession({ role });
  const enableBoth = () => updateSession({ altRoleEnabled: true });
  const doSignOut = () => {
    signOut();
    navigate({ to: "/" });
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 items-center sm:flex sm:flex-wrap sm:justify-between">
          <div className="min-w-0">
            <h1 className="font-display text-3xl font-extrabold truncate">
              Hey, {session.name.split(" ")[0]} 👋
            </h1>
            <p className="text-muted-foreground mt-1">
              You're in <b>{session.city}</b> · viewing as{" "}
              <b>{session.role === "hirer" ? "Hirer" : "Seller"}</b>
            </p>
          </div>
          <div className="shrink-0 rounded-full border border-border bg-card p-1 flex text-sm">
            <button
              onClick={() => switchRole("hirer")}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-semibold ${session.role === "hirer" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
            >
              <HandCoins className="h-4 w-4" /> Hirer
            </button>
            <button
              onClick={() => switchRole("seller")}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-semibold ${session.role === "seller" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
            >
              <Briefcase className="h-4 w-4" /> Seller
            </button>
          </div>
        </div>

        {!session.altRoleEnabled && (
          <div className="mt-4 rounded-2xl border border-dashed border-primary/40 bg-primary/5 p-4 text-sm flex flex-wrap gap-3 items-center justify-between">
            <span>Want to use GiggsDone as both hirer and seller? Enable dual mode.</span>
            <button
              onClick={enableBoth}
              className="rounded-full bg-primary text-primary-foreground px-4 py-1.5 text-xs font-semibold"
            >
              Enable dual mode
            </button>
          </div>
        )}

        <div className="mt-8">
          <h2 className="font-display font-bold text-lg">Your orders & escrow</h2>
          <OrdersPanel orders={myOrders} reviewedIds={reviewedIds} onChanged={reload} />
        </div>

        {session.role === "seller" ? (
          <SellerDash />
        ) : (
          <HirerDash myJobs={myJobs} loading={loading} onSignOut={doSignOut} />
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

function OrdersPanel({
  orders,
  reviewedIds,
  onChanged,
}: {
  orders: OrderWithContext[];
  reviewedIds: Set<string>;
  onChanged: () => void;
}) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reviewFor, setReviewFor] = useState<OrderWithContext | null>(null);

  const act = async (id: string, status: OrderStatus) => {
    setBusyId(id);
    try {
      const { error } = await setOrderStatus(id, status);
      if (error) throw error;
      onChanged();
    } catch (e: any) {
      alert(e?.message ?? "Action failed.");
    } finally {
      setBusyId(null);
    }
  };

  if (orders.length === 0) {
    return (
      <div className="mt-3 rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
        No orders yet. Hire a seller or buy a gig to see escrow here.
      </div>
    );
  }

  return (
    <div className="mt-3 space-y-3">
      {orders.map((o) => (
        <div
          key={o.id}
          className="rounded-2xl border border-border bg-card p-5 grid gap-3 md:grid-cols-[1fr_auto] items-center"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold">{o.title}</span>
              <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                {o.role === "buyer" ? "You bought" : "You sold"}
              </span>
              <StatusBadge status={o.status} />
            </div>
            <div className="text-sm text-muted-foreground mt-1">
              with {o.otherName} · {o.createdAt}
            </div>
            <div className="font-display font-extrabold text-lg inline-flex items-center mt-1">
              <IndianRupee className="h-4 w-4" />
              {o.amount.toLocaleString("en-IN")}
            </div>
          </div>
          <div className="flex flex-wrap gap-2 justify-end">
            {o.role === "buyer" && o.status === "pending" && (
              <button
                disabled={busyId === o.id}
                onClick={() => act(o.id, "funded")}
                className="rounded-full bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold disabled:opacity-60 inline-flex items-center gap-1"
              >
                {busyId === o.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Wallet className="h-4 w-4" />
                )}{" "}
                Fund escrow
              </button>
            )}
            {o.status === "funded" && (
              <button
                disabled={busyId === o.id}
                onClick={() => act(o.id, "completed")}
                className="rounded-full bg-trust text-white px-4 py-2 text-sm font-semibold disabled:opacity-60 inline-flex items-center gap-1"
              >
                {busyId === o.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Check className="h-4 w-4" />
                )}{" "}
                {o.role === "buyer" ? "Mark complete & release" : "Mark complete"}
              </button>
            )}
            {o.status === "pending" && o.role === "seller" && (
              <span className="rounded-full border border-border px-4 py-2 text-sm text-muted-foreground">
                Awaiting payment
              </span>
            )}
            {o.role === "buyer" && o.status === "completed" && !reviewedIds.has(o.id) && (
              <button
                onClick={() => setReviewFor(o)}
                className="rounded-full bg-amber-400 text-amber-950 px-4 py-2 text-sm font-semibold inline-flex items-center gap-1"
              >
                <Star className="h-4 w-4" /> Leave review
              </button>
            )}
            {o.role === "buyer" && o.status === "completed" && reviewedIds.has(o.id) && (
              <span className="rounded-full border border-border px-4 py-2 text-sm text-muted-foreground inline-flex items-center gap-1">
                <Check className="h-4 w-4" /> Reviewed
              </span>
            )}
            {(o.status === "pending" || o.status === "funded") && (
              <button
                disabled={busyId === o.id}
                onClick={() => act(o.id, "cancelled")}
                className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-muted-foreground disabled:opacity-60"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      ))}
      {reviewFor && (
        <ReviewModal
          order={reviewFor}
          onClose={() => setReviewFor(null)}
          onDone={() => {
            setReviewFor(null);
            onChanged();
          }}
        />
      )}
    </div>
  );
}

function ReviewModal({
  order,
  onClose,
  onDone,
}: {
  order: OrderWithContext;
  onClose: () => void;
  onDone: () => void;
}) {
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const { error } = await leaveReview(order.id, order.sellerId, rating, body.trim());
      if (error) throw error;
      onDone();
    } catch (e: any) {
      setError(e?.message ?? "Could not submit review.");
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-3xl bg-card border border-border p-6 shadow-soft"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-display text-xl font-extrabold">Review {order.otherName}</h3>
        <p className="text-sm text-muted-foreground mt-1">{order.title}</p>

        <div className="mt-4 flex gap-1">
          {Array.from({ length: 5 }).map((_, i) => {
            const n = i + 1;
            return (
              <button
                key={n}
                type="button"
                onMouseEnter={() => setHover(n)}
                onMouseLeave={() => setHover(0)}
                onClick={() => setRating(n)}
              >
                <Star
                  className={`h-8 w-8 ${n <= (hover || rating) ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`}
                />
              </button>
            );
          })}
        </div>

        <textarea
          rows={4}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="How was your experience? (optional)"
          className="mt-4 w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none focus:border-primary"
        />

        {error && (
          <p className="mt-3 rounded-xl bg-destructive/10 text-destructive text-sm px-4 py-2">
            {error}
          </p>
        )}

        <div className="mt-4 flex gap-2 justify-end">
          <button
            onClick={onClose}
            className="rounded-full border border-border px-4 py-2 text-sm font-semibold"
          >
            Cancel
          </button>
          <button
            disabled={busy}
            onClick={submit}
            className="rounded-full bg-primary text-primary-foreground px-5 py-2 text-sm font-semibold disabled:opacity-60 inline-flex items-center gap-2"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} Submit review
          </button>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: OrderStatus }) {
  const map: Record<OrderStatus, string> = {
    pending: "bg-amber-100 text-amber-700",
    funded: "bg-blue-100 text-blue-700",
    completed: "bg-emerald-100 text-emerald-700",
    cancelled: "bg-gray-200 text-gray-600",
  };
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${map[status]}`}>
      {status}
    </span>
  );
}

function SellerDash() {
  const [orders, setOrders] = useState<OrderWithContext[]>([]);
  const [earnings, setEarnings] = useState(0);

  useEffect(() => {
    let active = true;
    fetchOrdersWithContext().then((o) => {
      if (!active) return;
      setOrders(o);
      setEarnings(
        o
          .filter((x) => x.role === "seller" && (x.status === "funded" || x.status === "completed"))
          .reduce((s, x) => s + x.amount, 0),
      );
    });
    return () => {
      active = false;
    };
  }, []);

  const incoming = orders.filter((o) => o.role === "seller" && o.status !== "cancelled");

  return (
    <>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          to="/gigs/new"
          className="inline-flex items-center gap-1 rounded-full bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold shadow-warm"
        >
          <Plus className="h-4 w-4" /> Create a gig
        </Link>
        <Link
          to="/profile/edit"
          className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold hover:border-primary/40"
        >
          Edit profile
        </Link>
        <Link
          to="/jobs"
          className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold hover:border-primary/40"
        >
          Find jobs to apply
        </Link>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Stat
          icon={IndianRupee}
          label="Earnings (held+released)"
          value={incoming.length ? `₹${earnings.toLocaleString("en-IN")}` : "₹0"}
        />
        <Stat icon={Briefcase} label="Active orders" value={String(incoming.length)} />
        <Stat icon={Star} label="Rating" value="New" />
      </div>
      <div className="mt-8 rounded-3xl border border-border bg-card p-6">
        <h2 className="font-display font-bold text-lg">Incoming orders</h2>
        {incoming.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            No orders yet. Apply to jobs or wait for buyers to hire your gigs. You'll be notified
            here and by bell.
          </p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            {incoming.map((o) => (
              <li
                key={o.id}
                className="rounded-2xl border border-border p-4 flex items-center justify-between"
              >
                <span>
                  <b className="text-foreground">{o.title}</b> from {o.otherName} ·{" "}
                  <IndianRupee className="inline h-3 w-3" />
                  {o.amount.toLocaleString("en-IN")}
                </span>
                <StatusBadge status={o.status} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

function HirerDash({
  myJobs,
  loading,
  onSignOut,
}: {
  myJobs: Job[];
  loading: boolean;
  onSignOut: () => void;
}) {
  return (
    <>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Stat
          icon={IndianRupee}
          label="Jobs posted"
          value={loading ? "…" : String(myJobs.length)}
        />
        <Stat icon={Users} label="Active hires" value="—" />
        <Stat icon={Repeat} label="Retainers" value="—" />
      </div>

      <div className="mt-8 grid lg:grid-cols-2 gap-6">
        <section className="rounded-3xl border border-border bg-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg">Your posted jobs</h2>
            <Link
              to="/jobs/new"
              className="inline-flex items-center gap-1 rounded-full bg-primary text-primary-foreground px-3 py-1.5 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" /> New job
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {loading ? (
              <div className="text-sm text-muted-foreground">Loading…</div>
            ) : myJobs.length === 0 ? (
              <div className="text-sm text-muted-foreground">You haven't posted any jobs yet.</div>
            ) : (
              myJobs.map((j) => (
                <Link
                  key={j.id}
                  to="/jobs/$id"
                  params={{ id: j.id }}
                  className="block rounded-2xl border border-border p-4 hover:border-primary/50"
                >
                  <div className="font-semibold text-sm line-clamp-1">{j.title}</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {j.applicants.length} applicants · ₹{j.budgetMin.toLocaleString("en-IN")}–₹
                    {j.budgetMax.toLocaleString("en-IN")}
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>

        <section className="rounded-3xl border border-border bg-card p-6">
          <h2 className="font-display font-bold text-lg">Account</h2>
          <p className="text-sm text-muted-foreground mt-2">
            Signed in via Supabase. Your session is real and secured by row-level security.
          </p>
          <button
            onClick={onSignOut}
            className="mt-4 rounded-full border border-border px-4 py-2 text-sm font-semibold hover:border-primary/40"
          >
            Sign out
          </button>
        </section>
      </div>
    </>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center gap-2 text-xs text-muted-foreground font-semibold">
        <Icon className="h-4 w-4" /> {label}
      </div>
      <div className="mt-2 font-display font-extrabold text-2xl">{value}</div>
    </div>
  );
}
