import { Link, useNavigate } from "@tanstack/react-router";
import { Menu, MessageCircle, LayoutDashboard, LogOut, User } from "lucide-react";
import { useEffect, useState } from "react";
import { signOut, getSession, onAuthChange, type Session } from "@/lib/session";
import { NotificationsBell } from "@/components/site/NotificationsBell";

export function SiteHeader() {
  const [session, setSessionState] = useState<Session | null>(null);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    getSession().then((s) => {
      if (active) setSessionState(s);
    });
    const off = onAuthChange((s) => {
      if (active) setSessionState(s);
    });
    return () => {
      active = false;
      off();
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 max-w-7xl px-4 sm:px-6 h-16 sm:flex sm:flex-wrap">
        <Link to="/" className="flex min-w-0 items-center gap-2 shrink-0">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-warm text-primary-foreground font-display font-bold shadow-warm">
            G
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight truncate">
            GiggsDone
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
          <Link to="/sellers" className="hover:text-foreground">
            Browse sellers
          </Link>
          <Link to="/jobs" className="hover:text-foreground">
            Job board
          </Link>
          <Link to="/jobs/new" className="hover:text-foreground">
            Post a job
          </Link>
          <Link to="/gigs/new" className="hover:text-foreground font-semibold text-foreground">
            Sell a service
          </Link>
          <a href="/#how" className="hover:text-foreground">
            How it works
          </a>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {session ? (
            <>
              <NotificationsBell />
              <Link
                to="/messages"
                className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-muted"
                aria-label="Messages"
              >
                <MessageCircle className="h-4 w-4" />
              </Link>
              <Link
                to="/dashboard"
                className="hidden sm:inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-sm hover:border-primary/50"
              >
                <LayoutDashboard className="h-4 w-4" /> Dashboard
              </Link>
              <button
                onClick={() => {
                  signOut();
                  navigate({ to: "/" });
                }}
                className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-muted"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
              <span className="hidden md:inline-flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-secondary-foreground text-xs font-bold">
                {session.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </span>
            </>
          ) : (
            <>
              <Link
                to="/auth"
                className="hidden sm:inline-flex px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground"
              >
                Sign in
              </Link>
              <Link
                to="/auth"
                search={{ mode: "signup" }}
                className="inline-flex items-center rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 shadow-warm transition"
              >
                Join GiggsDone
              </Link>
            </>
          )}
          <button
            className="md:hidden p-2 text-muted-foreground"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>
      {open && (
        <div className="md:hidden border-t border-border bg-card px-4 py-3 flex flex-col gap-2 text-sm">
          <Link to="/sellers" onClick={() => setOpen(false)}>
            Browse sellers
          </Link>
          <Link to="/jobs" onClick={() => setOpen(false)}>
            Job board
          </Link>
          <Link to="/jobs/new" onClick={() => setOpen(false)}>
            Post a job
          </Link>
          <Link to="/gigs/new" onClick={() => setOpen(false)}>
            Sell a service
          </Link>
          {session ? (
            <>
              <Link to="/dashboard" onClick={() => setOpen(false)}>
                Dashboard
              </Link>
              <Link to="/profile/edit" onClick={() => setOpen(false)}>
                Edit seller profile
              </Link>
              <Link to="/messages" onClick={() => setOpen(false)}>
                Messages
              </Link>
              <button
                onClick={() => {
                  signOut();
                  setOpen(false);
                  navigate({ to: "/" });
                }}
                className="text-left text-destructive"
              >
                Sign out
              </button>
            </>
          ) : (
            <Link to="/auth" onClick={() => setOpen(false)}>
              Sign in / Join
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
