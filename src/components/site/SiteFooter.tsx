import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface mt-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid gap-8 md:grid-cols-4 text-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-2xl bg-warm text-primary-foreground font-display font-bold">G</span>
            <span className="font-display font-extrabold text-lg">GiggsDone</span>
          </div>
          <p className="mt-3 text-muted-foreground">
            India's everyday app to hire anyone for anything — physical, digital, professional, personal.
          </p>
        </div>
        <div>
          <div className="font-semibold mb-3">Discover</div>
          <ul className="space-y-2 text-muted-foreground">
            <li><Link to="/sellers" className="hover:text-foreground">Browse sellers</Link></li>
            <li><Link to="/jobs" className="hover:text-foreground">Job board</Link></li>
            <li><Link to="/jobs/new" className="hover:text-foreground">Post a job</Link></li>
          </ul>
        </div>
        <div>
          <div className="font-semibold mb-3">For sellers</div>
          <ul className="space-y-2 text-muted-foreground">
            <li><Link to="/auth" search={{ mode: "signup" }} className="hover:text-foreground">Become a seller</Link></li>
            <li><Link to="/dashboard" className="hover:text-foreground">Seller dashboard</Link></li>
            <li><a href="/#pro" className="hover:text-foreground">GiggsDonePro</a></li>
          </ul>
        </div>
        <div>
          <div className="font-semibold mb-3">Trust</div>
          <ul className="space-y-2 text-muted-foreground">
            <li>Verified ID for in-person work</li>
            <li>Escrow-protected payments</li>
            <li>10% flat platform fee, shown upfront</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} GiggsDone. Made in India.
      </div>
    </footer>
  );
}
