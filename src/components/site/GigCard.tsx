import { Link } from "@tanstack/react-router";
import { Clock } from "lucide-react";
import { findSeller, type Gig } from "@/lib/gigs-data";
import { LevelBadge, Rating } from "./Badges";

export function GigCard({ gig }: { gig: Gig }) {
  const seller = findSeller(gig.sellerId);
  const price = Math.min(...gig.packages.map((p) => p.price));
  const days = Math.min(...gig.packages.map((p) => p.deliveryDays));
  return (
    <Link
      to="/gigs/$id"
      params={{ id: gig.id }}
      className="group block rounded-3xl border border-border bg-card overflow-hidden shadow-soft hover:shadow-warm hover:-translate-y-0.5 transition"
    >
      <div className="aspect-[5/3] w-full" style={{ background: gig.cover }} />
      <div className="p-4 space-y-3">
        {seller && (
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-secondary text-secondary-foreground text-[11px] font-bold">
              {seller.initials}
            </span>
            <span className="text-sm font-semibold truncate">{seller.name}</span>
            <LevelBadge level={seller.level} />
          </div>
        )}
        <p className="text-sm leading-snug line-clamp-2 group-hover:text-primary transition">
          {gig.title}
        </p>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          {seller && <Rating rating={seller.rating} reviews={seller.reviews} />}
          <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {days}d</span>
        </div>
        <div className="border-t border-border pt-3 flex items-baseline justify-between">
          <span className="text-xs text-muted-foreground">From</span>
          <span className="font-display font-extrabold">₹{price.toLocaleString("en-IN")}</span>
        </div>
      </div>
    </Link>
  );
}
