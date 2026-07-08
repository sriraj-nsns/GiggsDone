import { BadgeCheck, Sparkles, Star } from "lucide-react";
import type { SellerLevel } from "@/lib/gigs-data";

export function LevelBadge({ level }: { level: SellerLevel }) {
  if (level === "GiggsDonePro") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-pro px-2 py-0.5 text-[11px] font-bold text-pro-foreground">
        <Sparkles className="h-3 w-3" /> GiggsDonePro
      </span>
    );
  }
  const styles: Record<Exclude<SellerLevel, "GiggsDonePro">, string> = {
    "New Seller": "bg-muted text-muted-foreground",
    "Level 1": "bg-secondary text-secondary-foreground",
    "Level 2": "bg-accent text-accent-foreground",
    "Top Rated": "bg-warm text-primary-foreground",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${styles[level]}`}>
      {level}
    </span>
  );
}

export function VerifiedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-trust/10 px-2 py-0.5 text-[11px] font-semibold text-trust">
      <BadgeCheck className="h-3 w-3" /> ID verified
    </span>
  );
}

export function Rating({ rating, reviews }: { rating: number; reviews: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs">
      <Star className="h-3.5 w-3.5 fill-primary text-primary" />
      <span className="font-bold">{rating.toFixed(1)}</span>
      <span className="text-muted-foreground">({reviews})</span>
    </span>
  );
}

export function AvailableDot() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-trust/10 px-2 py-0.5 text-[11px] font-semibold text-trust">
      <span className="h-1.5 w-1.5 rounded-full bg-trust animate-pulse" /> Available now
    </span>
  );
}
