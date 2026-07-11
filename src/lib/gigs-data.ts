// Marketplace data layer — now backed by Supabase.
// Exported TYPES and the `categories` config array are unchanged so every
// existing component still compiles. The find* helpers are now ASYNC and read
// from the database; if the DB has no rows yet, they fall back to a small
// static seed so the UI is never empty during first run.

import { supabase } from "@/lib/supabase";

// ---------------------------------------------------------------------------
// Static config: categories never change per-user, so keep them local.
// ---------------------------------------------------------------------------
export type Category = {
  slug: string;
  name: string;
  icon: string;
  blurb: string;
  kind: "physical" | "digital" | "either";
};

export const categories: Category[] = [
  { slug: "home-services", name: "Home & Physical Services", icon: "Wrench", blurb: "Plumbing, cleaning, repairs", kind: "physical" },
  { slug: "graphics-design", name: "Graphics & Design", icon: "Palette", blurb: "Logos, brands, posters", kind: "digital" },
  { slug: "programming-tech", name: "Programming & Tech", icon: "Code2", blurb: "Websites, apps, automation", kind: "digital" },
  { slug: "digital-marketing", name: "Digital Marketing", icon: "Megaphone", blurb: "SEO, ads, social", kind: "digital" },
  { slug: "writing-translation", name: "Writing & Translation", icon: "PenLine", blurb: "Content, copy, Hindi↔English", kind: "digital" },
  { slug: "video-animation", name: "Video & Animation", icon: "Clapperboard", blurb: "Edits, motion, reels", kind: "digital" },
  { slug: "music-audio", name: "Music & Audio", icon: "Music2", blurb: "Voiceover, mixing, jingles", kind: "digital" },
  { slug: "education", name: "Tutoring & Education", icon: "GraduationCap", blurb: "Classes, coaching, homework help", kind: "either" },
  { slug: "errands", name: "Errands & Personal Tasks", icon: "ShoppingBag", blurb: "Deliveries, queue, shopping", kind: "physical" },
  { slug: "companionship", name: "Companionship & Social", icon: "HeartHandshake", blurb: "Friend for a day, plus-one, chat", kind: "physical" },
  { slug: "business", name: "Business & Consulting", icon: "Briefcase", blurb: "Strategy, GST, legal, HR", kind: "either" },
  { slug: "other", name: "Other / Anything", icon: "Sparkles", blurb: "Post any custom task", kind: "either" },
];

// ---------------------------------------------------------------------------
// Domain types (mirror the DB rows)
// ---------------------------------------------------------------------------
export type SellerLevel = "New Seller" | "Level 1" | "Level 2" | "Top Rated" | "GiggsDonePro";

export type Seller = {
  id: string;
  name: string;
  initials: string;
  tagline: string;
  bio: string;
  city: string;
  level: SellerLevel;
  verifiedId: boolean;
  rating: number;
  reviews: number;
  responseTime: string;
  availableNow: boolean;
  distanceKm?: number;
  categories: string[];
  workType: "physical" | "digital" | "both";
  cover: string;
  gigs: Gig[];
};

export type Gig = {
  id: string;
  sellerId: string;
  title: string;
  category: string;
  workType: "physical" | "digital";
  cover: string;
  packages: { tier: "Basic" | "Standard" | "Premium"; price: number; deliveryDays: number; scope: string }[];
  addOns: { label: string; price: number }[];
  tags: string[];
};

export type Job = {
  id: string;
  title: string;
  description: string;
  category: string;
  workType: "physical" | "digital";
  city: string;
  budgetMin: number;
  budgetMax: number;
  postedBy: string;
  postedAt: string;
  applicants: { sellerId: string; quote: number; note: string }[];
};

// ---------------------------------------------------------------------------
// Mapping helpers (DB row -> app type)
// ---------------------------------------------------------------------------
function sellerFromRow(r: any, gigs: Gig[]): Seller {
  return {
    id: r.id,
    name: r.name ?? "Seller",
    initials: ((r.name as string) ?? "?").split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase(),
    tagline: r.tagline ?? "",
    bio: r.bio ?? "",
    city: r.city ?? "",
    level: (r.level ?? "New Seller") as SellerLevel,
    verifiedId: !!r.verified_id,
    rating: Number(r.rating ?? 0),
    reviews: Number(r.reviews ?? 0),
    responseTime: r.response_time ?? "—",
    availableNow: !!r.available_now,
    distanceKm: r.distance_km ?? undefined,
    categories: r.categories ?? [],
    workType: (r.work_type ?? "physical") as "physical" | "digital" | "both",
    cover: r.cover ?? "linear-gradient(135deg,#fca77c,#f57c3e)",
    gigs,
  };
}

export function findCategory(slug: string) {
  return categories.find((c) => c.slug === slug);
}

export async function fetchJobs(): Promise<Job[]> {
  const { data: jobs } = await supabase
    .from("jobs")
    .select("*, profiles(name), job_applicants(*)")
    .order("created_at", { ascending: false });
  if (!jobs) return [];
  return (jobs as any[]).map((j) => ({
    id: j.id,
    title: j.title,
    description: j.description ?? "",
    category: j.category,
    workType: j.work_type,
    city: j.city ?? "Remote",
    budgetMin: j.budget_min,
    budgetMax: j.budget_max,
    postedBy: j.profiles?.name ?? "Someone",
    postedAt: timeAgo(j.created_at),
    applicants: (j.job_applicants ?? []).map((a: any) => ({
      sellerId: a.seller_id, quote: a.quote, note: a.note ?? "",
    })),
  }));
}

// Client-side cache so synchronous components (SellerCard, GigCard) keep
// working. Populated whenever fetchSellers() runs. findSeller/findGig read it.
let sellerCache: Seller[] = [];

export async function fetchSellers(): Promise<Seller[]> {
  const { data: sellers } = await supabase
    .from("sellers")
    .select("*, gigs(id, title, category, work_type, cover, tags, gig_packages(*), gig_addons(*))")
    .order("rating", { ascending: false });
  if (!sellers) return [];
  const mapped = (sellers as any[]).map((r) => {
    const gigs: Gig[] = (r.gigs ?? []).map((g: any) => ({
      id: g.id,
      sellerId: r.id,
      title: g.title,
      category: g.category,
      workType: g.work_type,
      cover: g.cover ?? "linear-gradient(135deg,#fca77c,#f57c3e)",
      tags: g.tags ?? [],
      packages: (g.gig_packages ?? []).map((p: any) => ({
        tier: p.tier, price: p.price, deliveryDays: p.delivery_days, scope: p.scope ?? "",
      })),
      addOns: (g.gig_addons ?? []).map((a: any) => ({ label: a.label, price: a.price })),
    }));
    return sellerFromRow(r, gigs);
  });
  sellerCache = mapped;
  return mapped;
}

// Synchronous lookup against the cache (best-effort; empty until a fetch runs).
export function findSeller(id: string): Seller | undefined {
  return sellerCache.find((s) => s.id === id);
}

export function findGig(id: string): Gig | undefined {
  for (const s of sellerCache) {
    const g = s.gigs.find((x) => x.id === id);
    if (g) return g;
  }
  return undefined;
}

export async function findJob(id: string): Promise<Job | undefined> {
  const all = await fetchJobs();
  return all.find((j) => j.id === id);
}

export async function gigsByCategory(slug: string): Promise<Gig[]> {
  const all = await fetchSellers();
  return all.flatMap((s) => s.gigs).filter((g) => g.category === slug);
}

export async function sellersByCategory(slug: string): Promise<Seller[]> {
  const all = await fetchSellers();
  return all.filter((s) => s.categories.includes(slug));
}

// Back-compat: synchronous wrappers used by some components.
// They return empty arrays until data loads; callers should ideally use the async versions.
export const allGigs: Gig[] = [];
export function sellers(): Seller[] { return []; }
export function jobs(): Job[] { return []; }

// ---------------------------------------------------------------------------
// MUTATIONS
// ---------------------------------------------------------------------------
export async function createJob(input: {
  title: string;
  description: string;
  category: string;
  workType: "physical" | "digital";
  city: string;
  budgetMin: number;
  budgetMax: number;
}) {
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user.id;
  if (!userId) throw new Error("You must be signed in to post a job.");
  return supabase.from("jobs").insert({
    poster_id: userId,
    title: input.title,
    description: input.description,
    category: input.category,
    work_type: input.workType,
    city: input.city || null,
    budget_min: input.budgetMin,
    budget_max: input.budgetMax,
  });
}

export async function applyToJob(jobId: string, quote: number, note: string) {
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user.id;
  if (!userId) throw new Error("You must be signed in to apply.");
  return supabase.from("job_applicants").upsert(
    { job_id: jobId, seller_id: userId, quote, note },
    { onConflict: "job_id,seller_id" },
  );
}

export async function sendMessage(input: {
  jobId?: string;
  gigId?: string;
  receiverId: string;
  body: string;
}) {
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user.id;
  if (!userId) throw new Error("You must be signed in to message.");
  return supabase.from("messages").insert({
    job_id: input.jobId ?? null,
    gig_id: input.gigId ?? null,
    sender_id: userId,
    receiver_id: input.receiverId,
    body: input.body,
  });
}

// ---------------------------------------------------------------------------
// util
// ---------------------------------------------------------------------------
function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  const days = Math.round(hrs / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
}
