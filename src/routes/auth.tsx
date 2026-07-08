import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { setSession } from "@/lib/session";

const searchSchema = z.object({
  mode: z.enum(["signin", "signup"]).optional(),
  role: z.enum(["hirer", "seller"]).optional(),
});

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Sign in — GiggsDone" }, { name: "description", content: "Sign in or create a GiggsDone account." }] }),
  validateSearch: (s) => searchSchema.parse(s),
  component: AuthPage,
});

function AuthPage() {
  const search = Route.useSearch();
  const [mode, setMode] = useState<"signin" | "signup">(search.mode ?? "signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim() || email.split("@")[0] || "You";
    setSession({
      name: cleanName,
      email: email.trim() || "you@example.com",
      role: search.role ?? "hirer",
      altRoleEnabled: false,
      city: "Bengaluru",
      workType: "physical",
    });
    navigate({ to: "/onboarding" });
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
          <form onSubmit={submit} className="mt-6 space-y-3">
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
              required type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email or mobile"
              className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none focus:border-primary"
            />
            <input
              required type="password" minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none focus:border-primary"
            />
            <button className="w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground shadow-warm hover:opacity-90">
              {mode === "signup" ? "Continue" : "Sign in"}
            </button>
          </form>
          <div className="mt-4 text-center text-sm text-muted-foreground">
            {mode === "signup" ? (
              <>Already have an account?{" "}
                <button className="text-primary font-semibold hover:underline" onClick={() => setMode("signin")}>Sign in</button>
              </>
            ) : (
              <>New here?{" "}
                <button className="text-primary font-semibold hover:underline" onClick={() => setMode("signup")}>Create account</button>
              </>
            )}
          </div>
          <p className="mt-6 text-[11px] text-muted-foreground text-center">
            Demo only — no real credentials are stored or sent.
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
