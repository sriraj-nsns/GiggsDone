import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { supabase } from "@/lib/supabase";

const searchSchema = z.object({
  role: z.enum(["hirer", "seller"]).optional(),
});

export const Route = createFileRoute("/auth/callback")({
  head: () => ({
    meta: [{ title: "Signing you in — GiggsDone" }, { name: "robots", content: "noindex" }],
  }),
  validateSearch: (s) => searchSchema.parse(s),
  component: AuthCallback,
});

function AuthCallback() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let done = false;

    const finish = async () => {
      // detectSessionInUrl handles the token exchange; poll briefly for it.
      let session = null;
      for (let i = 0; i < 20 && !session; i++) {
        const { data } = await supabase.auth.getSession();
        session = data.session;
        if (!session) await new Promise((r) => setTimeout(r, 150));
      }
      if (done) return;
      if (!session?.user) {
        setError("Could not complete sign-in. The provider may not be enabled yet.");
        return;
      }

      // Ensure a profile row exists (the DB trigger normally creates it; this is
      // a safety net for OAuth accounts and older projects).
      const uid = session.user.id;
      const { data: profile } = await supabase
        .from("profiles")
        .select("id, city")
        .eq("id", uid)
        .maybeSingle();

      if (!profile) {
        const meta = session.user.user_metadata ?? {};
        await supabase.from("profiles").insert({
          id: uid,
          name: meta.full_name ?? meta.name ?? session.user.email?.split("@")[0] ?? "You",
          email: session.user.email,
          role: search.role ?? "hirer",
          avatar_url: meta.avatar_url ?? meta.picture ?? null,
        });
        navigate({ to: "/onboarding" });
        return;
      }

      // Returning user -> straight to dashboard.
      navigate({ to: "/dashboard" });
    };

    finish();
    return () => {
      done = true;
    };
  }, [navigate, search.role]);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-md px-4 py-24 text-center">
        {error ? (
          <>
            <h1 className="font-display text-2xl font-extrabold">Sign-in problem</h1>
            <p className="mt-2 text-sm text-muted-foreground">{error}</p>
            <button
              onClick={() => navigate({ to: "/auth" })}
              className="mt-6 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-warm"
            >
              Back to sign in
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-3 text-muted-foreground">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm">Signing you in…</p>
          </div>
        )}
      </main>
    </div>
  );
}
