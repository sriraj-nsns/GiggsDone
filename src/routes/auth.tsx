import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { signUp, signIn, signInWithOAuth, type OAuthProvider } from "@/lib/session";

const searchSchema = z.object({
  mode: z.enum(["signin", "signup"]).optional(),
  role: z.enum(["hirer", "seller"]).optional(),
});

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — GiggsDone" },
      { name: "description", content: "Sign in or create a GiggsDone account." },
    ],
  }),
  validateSearch: (s) => searchSchema.parse(s),
  component: AuthPage,
});

function AuthPage() {
  const search = Route.useSearch();
  const [mode, setMode] = useState<"signin" | "signup">(search.mode ?? "signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === "signup") {
        const { error } = await signUp({
          name: name.trim() || email.split("@")[0] || "You",
          email: email.trim(),
          password,
          role: search.role ?? "hirer",
          city: "Bengaluru",
          workType: "physical",
        });
        if (error) throw error;
        navigate({ to: "/onboarding" });
      } else {
        const { error } = await signIn(email.trim(), password);
        if (error) throw error;
        navigate({ to: "/dashboard" });
      }
    } catch (err: any) {
      setError(err?.message ?? "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const oauth = async (provider: OAuthProvider) => {
    setError(null);
    setBusy(true);
    try {
      // Redirects away to the provider; on return, /auth/callback finishes up.
      await signInWithOAuth(provider, search.role ?? "hirer");
    } catch (err: any) {
      setError(
        err?.message ?? `Could not start ${provider} sign-in. The provider may not be enabled yet.`,
      );
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-3xl border border-border bg-card p-8 shadow-soft">
          <h1 className="font-display text-2xl font-extrabold">
            {mode === "signup" ? "Create your GiggsDone account" : "Welcome back"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {mode === "signup" ? "Takes 30 seconds. No credit card." : "Sign in to continue."}
          </p>

          <div className="mt-6 space-y-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => oauth("google")}
              className="w-full inline-flex items-center justify-center gap-3 rounded-xl border border-input bg-background py-3 text-sm font-semibold hover:bg-muted disabled:opacity-60"
            >
              <GoogleIcon /> Continue with Google
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => oauth("apple")}
              className="w-full inline-flex items-center justify-center gap-3 rounded-xl border border-input bg-black text-white py-3 text-sm font-semibold hover:opacity-90 disabled:opacity-60"
            >
              <AppleIcon /> Continue with Apple
            </button>
          </div>

          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" /> or use email{" "}
            <span className="h-px flex-1 bg-border" />
          </div>

          <form onSubmit={submit} className="space-y-3">
            {mode === "signup" && (
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none focus:border-primary"
              />
            )}
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email or mobile"
              className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none focus:border-primary"
            />
            <input
              required
              type="password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none focus:border-primary"
            />
            <button
              disabled={busy}
              className="w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground shadow-warm hover:opacity-90 disabled:opacity-60"
            >
              {busy ? "Please wait…" : mode === "signup" ? "Continue" : "Sign in"}
            </button>
          </form>
          <div className="mt-4 text-center text-sm text-muted-foreground">
            {mode === "signup" ? (
              <>
                Already have an account?{" "}
                <button
                  className="text-primary font-semibold hover:underline"
                  onClick={() => setMode("signin")}
                >
                  Sign in
                </button>
              </>
            ) : (
              <>
                New here?{" "}
                <button
                  className="text-primary font-semibold hover:underline"
                  onClick={() => setMode("signup")}
                >
                  Create account
                </button>
              </>
            )}
          </div>
          {error && (
            <p className="mt-4 rounded-xl bg-destructive/10 text-destructive text-sm px-4 py-3 text-center">
              {error}
            </p>
          )}
          <p className="mt-6 text-[11px] text-muted-foreground text-center">
            Real account — your email & password are stored securely via Supabase.
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.5 6.5 29.5 4.5 24 4.5 13.2 4.5 4.5 13.2 4.5 24S13.2 43.5 24 43.5 43.5 34.8 43.5 24c0-1.2-.1-2.3-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.5 6.5 29.5 4.5 24 4.5 16.3 4.5 9.7 8.9 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 43.5c5.4 0 10.3-2 14-5.3l-6.5-5.3C29.6 34.4 26.9 35.5 24 35.5c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.6 39 16.2 43.5 24 43.5z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.4l6.5 5.3C41.6 35.9 43.5 30.4 43.5 24c0-1.2-.1-2.3-.4-3.5z"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 384 512" fill="currentColor" aria-hidden="true">
      <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zM255.9 82.4c30.3-35.9 27.5-68.6 26.6-80.4-26.7 1.5-57.6 18.2-75.2 38.8-19.4 22.1-30.8 49.4-28.3 78.3 28.9 2.2 55.3-12.7 76.9-36.7z" />
    </svg>
  );
}
