import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2, Check } from "lucide-react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import {
  categories,
  fetchMySeller,
  updateSellerProfile,
  type SellerEditable,
} from "@/lib/gigs-data";
import { getSession } from "@/lib/session";

export const Route = createFileRoute("/profile/edit")({
  head: () => ({
    meta: [{ title: "Edit seller profile — GiggsDone" }, { name: "robots", content: "noindex" }],
  }),
  component: EditProfile,
});

const COVERS = [
  "linear-gradient(135deg,#fca77c,#f57c3e)",
  "linear-gradient(135deg,#7cc4fc,#3e8ff5)",
  "linear-gradient(135deg,#9df57c,#3ef58f)",
  "linear-gradient(135deg,#c77cfc,#8f3ef5)",
  "linear-gradient(135deg,#fc7ca7,#f53e6f)",
];

function EditProfile() {
  const navigate = useNavigate();
  const [id, setId] = useState<string | null>(null);
  const [form, setForm] = useState<SellerEditable>({
    tagline: "",
    bio: "",
    responseTime: "",
    availableNow: false,
    categories: [],
    workType: "physical",
    cover: COVERS[0],
  });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getSession().then(async (s) => {
      if (!s) {
        navigate({ to: "/auth", search: { mode: "signin", role: "seller" } });
        return;
      }
      const me = await fetchMySeller();
      if (me) {
        setId(me.id);
        setForm({
          tagline: me.tagline,
          bio: me.bio,
          responseTime: me.responseTime,
          availableNow: me.availableNow,
          categories: me.categories,
          workType: me.workType,
          cover: me.cover || COVERS[0],
        });
      }
      setLoading(false);
    });
  }, [navigate]);

  const toggleCat = (slug: string) =>
    setForm((f) => ({
      ...f,
      categories: f.categories.includes(slug)
        ? f.categories.filter((c) => c !== slug)
        : [...f.categories, slug],
    }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    setSaved(false);
    try {
      const { error } = await updateSellerProfile(form);
      if (error) throw error;
      setSaved(true);
    } catch (err: any) {
      setError(err?.message ?? "Could not save profile.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <div className="mx-auto max-w-2xl p-10 text-center text-muted-foreground">Loading…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 sm:px-6 py-10">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-3xl font-extrabold">Edit seller profile</h1>
          {id && (
            <Link
              to="/sellers/$id"
              params={{ id }}
              className="text-sm text-primary font-semibold hover:underline"
            >
              View public profile →
            </Link>
          )}
        </div>
        <p className="text-muted-foreground mt-1">
          This is what buyers see. A complete profile gets hired faster.
        </p>

        <form
          onSubmit={submit}
          className="mt-6 rounded-3xl border border-border bg-card p-6 md:p-8 space-y-5"
        >
          <div>
            <label className="text-sm font-semibold">Tagline</label>
            <input
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              placeholder="e.g. Fast, reliable logo designer • 5+ yrs"
              className="mt-1 w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="text-sm font-semibold">Bio</label>
            <textarea
              rows={5}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Tell buyers about your experience, style, and what makes you reliable."
              className="mt-1 w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none focus:border-primary"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold">Typical response time</label>
              <input
                value={form.responseTime}
                onChange={(e) => setForm({ ...form, responseTime: e.target.value })}
                placeholder="e.g. within 1 hour"
                className="mt-1 w-full rounded-xl border border-input bg-background px-4 py-3 text-sm"
              />
            </div>
            <div>
              <label className="text-sm font-semibold">Primary work type</label>
              <div className="mt-1 grid grid-cols-2 gap-2">
                {(["physical", "digital"] as const).map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => setForm({ ...form, workType: t })}
                    className={`rounded-xl border px-3 py-2.5 text-sm font-semibold ${form.workType === t ? "border-primary bg-primary/5" : "border-border"}`}
                  >
                    {t === "physical" ? "In-person" : "Remote"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <label className="flex items-center gap-3 text-sm font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={form.availableNow}
              onChange={(e) => setForm({ ...form, availableNow: e.target.checked })}
              className="h-4 w-4 accent-primary"
            />
            Available now (shown as a green dot to buyers)
          </label>

          <div>
            <label className="text-sm font-semibold">Categories you work in</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {categories.map((c) => (
                <button
                  type="button"
                  key={c.slug}
                  onClick={() => toggleCat(c.slug)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${form.categories.includes(c.slug) ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"}`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold">Cover</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {COVERS.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setForm({ ...form, cover: c })}
                  style={{ background: c }}
                  className={`h-10 w-16 rounded-lg border-2 ${form.cover === c ? "border-primary" : "border-transparent"}`}
                  aria-label="Pick cover"
                />
              ))}
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-destructive/10 text-destructive text-sm px-4 py-3">
              {error}
            </p>
          )}

          <button
            disabled={busy}
            className="w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground shadow-warm disabled:opacity-60 inline-flex items-center justify-center gap-2"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : saved ? (
              <Check className="h-4 w-4" />
            ) : null}
            {saved ? "Saved" : "Save profile"}
          </button>
        </form>
      </main>
      <SiteFooter />
    </div>
  );
}
