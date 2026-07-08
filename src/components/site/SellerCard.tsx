import { Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import type { Seller } from "@/lib/gigs-data";
import { AvailableDot, LevelBadge, Rating, VerifiedBadge } from "./Badges";

export function SellerCard({ seller }: { seller: Seller }) {
  const startingPrice = Math.min(...seller.gigs.flatMap((g) => g.packages.map((p) => p.price)));
  return (
    <Link
      to="/sellers/$id"
      params={{ id: seller.id }}
      className="group block rounded-3xl border border-border bg-card overflow-hidden shadow-soft hover:shadow-warm hover:-translate-y-0.5 transition"
    >
      <div className="aspect-[5/3] w-full" style={{ background: seller.cover }} />
      <div className="p-4 space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          <LevelBadge level={seller.level} />
          {seller.verifiedId && <VerifiedBadge />}
          {seller.availableNow && <AvailableDot />}
        </div>
        <div>
          <div className="font-display font-bold leading-tight">{seller.name}</div>
          <div className="text-sm text-muted-foreground line-clamp-2">{seller.tagline}</div>
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3" /> {seller.city}
            {seller.distanceKm != null && <span className="ml-1">· {seller.distanceKm} km</span>}
          </span>
          <Rating rating={seller.rating} reviews={seller.reviews} />
        </div>
        <div className="border-t border-border pt-3 flex items-baseline justify-between">
          <span className="text-xs text-muted-foreground">Starting at</span>
          <span className="font-display font-extrabold">₹{startingPrice.toLocaleString("en-IN")}</span>
        </div>
      </div>
    </Link>
  );
}
