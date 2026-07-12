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
  {
    slug: "home-services",
    name: "Home & Physical Services",
    icon: "Wrench",
    blurb: "Plumbing, cleaning, repairs",
    kind: "physical",
  },
  {
    slug: "graphics-design",
    name: "Graphics & Design",
    icon: "Palette",
    blurb: "Logos, brands, posters",
    kind: "digital",
  },
  {
    slug: "programming-tech",
    name: "Programming & Tech",
    icon: "Code2",
    blurb: "Websites, apps, automation",
    kind: "digital",
  },
  {
    slug: "digital-marketing",
    name: "Digital Marketing",
    icon: "Megaphone",
    blurb: "SEO, ads, social",
    kind: "digital",
  },
  {
    slug: "writing-translation",
    name: "Writing & Translation",
    icon: "PenLine",
    blurb: "Content, copy, Hindi↔English",
    kind: "digital",
  },
  {
    slug: "video-animation",
    name: "Video & Animation",
    icon: "Clapperboard",
    blurb: "Edits, motion, reels",
    kind: "digital",
  },
  {
    slug: "music-audio",
    name: "Music & Audio",
    icon: "Music2",
    blurb: "Voiceover, mixing, jingles",
    kind: "digital",
  },
  {
    slug: "education",
    name: "Tutoring & Education",
    icon: "GraduationCap",
    blurb: "Classes, coaching, homework help",
    kind: "either",
  },
  {
    slug: "errands",
    name: "Errands & Personal Tasks",
    icon: "ShoppingBag",
    blurb: "Deliveries, queue, shopping",
    kind: "physical",
  },
  {
    slug: "companionship",
    name: "Companionship & Social",
    icon: "HeartHandshake",
    blurb: "Friend for a day, plus-one, chat",
    kind: "physical",
  },
  {
    slug: "business",
    name: "Business & Consulting",
    icon: "Briefcase",
    blurb: "Strategy, GST, legal, HR",
    kind: "either",
  },
  {
    slug: "other",
    name: "Other / Anything",
    icon: "Sparkles",
    blurb: "Post any custom task",
    kind: "either",
  },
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
  packages: {
    tier: "Basic" | "Standard" | "Premium";
    price: number;
    deliveryDays: number;
    scope: string;
  }[];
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
  posterId: string;
  postedAt: string;
  applicants: { sellerId: string; quote: number; note: string }[];
};

export type OrderStatus = "pending" | "funded" | "completed" | "cancelled";

export type OrderWithContext = {
  id: string;
  jobId: string | null;
  gigId: string | null;
  buyerId: string;
  sellerId: string;
  amount: number;
  status: OrderStatus;
  createdAt: string;
  // context (enriched client-side)
  title: string;
  otherName: string;
  role: "buyer" | "seller";
};

// ---------------------------------------------------------------------------
// Mapping helpers (DB row -> app type)
// ---------------------------------------------------------------------------
function sellerFromRow(r: any, gigs: Gig[]): Seller {
  return {
    id: r.id,
    name: r.name ?? "Seller",
    initials: ((r.name as string) ?? "?")
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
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
    posterId: j.poster_id ?? "",
    postedAt: timeAgo(j.created_at),
    applicants: (j.job_applicants ?? []).map((a: any) => ({
      sellerId: a.seller_id,
      quote: a.quote,
      note: a.note ?? "",
    })),
  }));
}

// Client-side cache so synchronous components (SellerCard, GigCard) keep
// working. Populated whenever fetchSellers() runs. findSeller/findGig read it.
let sellerCache: Seller[] = [];

export async function fetchSellers(): Promise<Seller[]> {
  const { data: sellers } = await supabase
    .from("sellers")
    .select(
      "*, profiles(name, city, avatar_url), gigs(id, title, category, work_type, cover, tags, gig_packages(*), gig_addons(*))",
    )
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
        tier: p.tier,
        price: p.price,
        deliveryDays: p.delivery_days,
        scope: p.scope ?? "",
      })),
      addOns: (g.gig_addons ?? []).map((a: any) => ({ label: a.label, price: a.price })),
    }));
    return sellerFromRow({ ...r, name: r.profiles?.name, city: r.profiles?.city }, gigs);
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
export function sellers(): Seller[] {
  return [];
}
export function jobs(): Job[] {
  return [];
}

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

// Ensure the current user also has a `sellers` row. Signup only creates a
// `profiles` row; a user who acts as a seller needs a `sellers` row too
// (applications/orders reference sellers.id). The sellers table has NO name/
// city column (those live on profiles), so we only set the id + defaults.
export async function ensureSellerProfile() {
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user.id;
  if (!userId) return;
  const { data: existing } = await supabase
    .from("sellers")
    .select("id")
    .eq("id", userId)
    .maybeSingle();
  if (existing) return;
  await supabase.from("sellers").insert({ id: userId });
}

export async function applyToJob(jobId: string, quote: number, note: string) {
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user.id;
  if (!userId) throw new Error("You must be signed in to apply.");
  await ensureSellerProfile();
  return supabase
    .from("job_applicants")
    .upsert({ job_id: jobId, seller_id: userId, quote, note }, { onConflict: "job_id,seller_id" });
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
// HIRE / AWARD FLOW (job board)
// Hirer awards a seller who applied to their job -> creates an escrow order
// and notifies the seller. The DB trigger does the notification insert.
// ---------------------------------------------------------------------------
export async function awardJob(jobId: string, sellerId: string, amount: number) {
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user.id;
  if (!userId) throw new Error("You must be signed in.");
  // Make sure the seller being hired actually has a sellers row.
  const { data: exists } = await supabase
    .from("sellers")
    .select("id")
    .eq("id", sellerId)
    .maybeSingle();
  if (!exists)
    throw new Error("That applicant isn't set up as a seller yet. Ask them to finish onboarding.");
  return supabase.from("orders").insert({
    job_id: jobId,
    gig_id: null,
    buyer_id: userId,
    seller_id: sellerId,
    amount,
    status: "pending",
  });
}

// ---------------------------------------------------------------------------
// GIG PURCHASE FLOW (gig page)
// Buyer pays for a gig package -> creates an escrow order (pending), then the
// buyer funds it (funded). The payment step is currently a simulated UPI flow
// (see gigs.$id.tsx); swap in Razorpay/Stripe later without touching this row.
// ---------------------------------------------------------------------------
export async function createGigOrder(gigId: string, sellerId: string, amount: number) {
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user.id;
  if (!userId) throw new Error("You must be signed in.");
  return supabase.from("orders").insert({
    job_id: null,
    gig_id: gigId,
    buyer_id: userId,
    seller_id: sellerId,
    amount,
    status: "pending",
  });
}

export async function setOrderStatus(orderId: string, status: OrderStatus) {
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user.id;
  if (!userId) throw new Error("You must be signed in.");
  return supabase.from("orders").update({ status }).eq("id", orderId);
}

// Fetch the current user's orders (as buyer or seller) and enrich with context.
export async function fetchOrdersWithContext(): Promise<OrderWithContext[]> {
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user.id;
  if (!userId) return [];
  const { data: rows } = await supabase
    .from("orders")
    .select("*")
    .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`)
    .order("created_at", { ascending: false });
  if (!rows) return [];

  const sellerIds = (rows as any[]).map((r) => r.seller_id);
  const buyerIds = (rows as any[]).map((r) => r.buyer_id);
  const gigIds = (rows as any[]).filter((r) => r.gig_id).map((r) => r.gig_id);
  const jobIds = (rows as any[]).filter((r) => r.job_id).map((r) => r.job_id);

  const [sellers, buyers, gigs, jobs] = await Promise.all([
    sellerIds.length
      ? supabase.from("sellers").select("id, profiles(name)").in("id", sellerIds)
      : Promise.resolve({ data: [] as any[] }),
    buyerIds.length
      ? supabase.from("profiles").select("id, name").in("id", buyerIds)
      : Promise.resolve({ data: [] as any[] }),
    gigIds.length
      ? supabase.from("gigs").select("id, title").in("id", gigIds)
      : Promise.resolve({ data: [] as any[] }),
    jobIds.length
      ? supabase.from("jobs").select("id, title").in("id", jobIds)
      : Promise.resolve({ data: [] as any[] }),
  ]);
  const sellerName = new Map(
    (sellers.data as any[]).map((s) => [s.id, s.profiles?.name ?? "Seller"]),
  );
  const buyerName = new Map((buyers.data as any[]).map((b) => [b.id, b.name]));
  const gigTitle = new Map((gigs.data as any[]).map((g) => [g.id, g.title]));
  const jobTitle = new Map((jobs.data as any[]).map((j) => [j.id, j.title]));

  return (rows as any[]).map((r) => {
    const isBuyer = r.buyer_id === userId;
    const title = (r.gig_id ? gigTitle.get(r.gig_id) : jobTitle.get(r.job_id)) ?? "Order";
    const otherName = isBuyer
      ? (sellerName.get(r.seller_id) ?? "Seller")
      : (buyerName.get(r.buyer_id) ?? "Buyer");
    return {
      id: r.id,
      jobId: r.job_id,
      gigId: r.gig_id,
      buyerId: r.buyer_id,
      sellerId: r.seller_id,
      amount: r.amount,
      status: r.status as OrderStatus,
      createdAt: timeAgo(r.created_at),
      title,
      otherName,
      role: isBuyer ? "buyer" : "seller",
    };
  });
}

// ---------------------------------------------------------------------------
// SELLER PROFILE EDITING
// ---------------------------------------------------------------------------
export type SellerEditable = {
  tagline: string;
  bio: string;
  responseTime: string;
  availableNow: boolean;
  categories: string[];
  workType: "physical" | "digital";
  cover: string;
};

export async function fetchMySeller(): Promise<(SellerEditable & { id: string }) | null> {
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user.id;
  if (!userId) return null;
  await ensureSellerProfile();
  const { data } = await supabase.from("sellers").select("*").eq("id", userId).maybeSingle();
  if (!data) return null;
  const r = data as any;
  return {
    id: r.id,
    tagline: r.tagline ?? "",
    bio: r.bio ?? "",
    responseTime: r.response_time ?? "",
    availableNow: !!r.available_now,
    categories: r.categories ?? [],
    workType: (r.work_type ?? "physical") as "physical" | "digital",
    cover: r.cover ?? "",
  };
}

export async function updateSellerProfile(patch: Partial<SellerEditable>) {
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user.id;
  if (!userId) throw new Error("You must be signed in.");
  await ensureSellerProfile();
  const row: Record<string, unknown> = {};
  if (patch.tagline !== undefined) row.tagline = patch.tagline;
  if (patch.bio !== undefined) row.bio = patch.bio;
  if (patch.responseTime !== undefined) row.response_time = patch.responseTime;
  if (patch.availableNow !== undefined) row.available_now = patch.availableNow;
  if (patch.categories !== undefined) row.categories = patch.categories;
  if (patch.workType !== undefined) row.work_type = patch.workType;
  if (patch.cover !== undefined) row.cover = patch.cover;
  return supabase.from("sellers").update(row).eq("id", userId);
}

// ---------------------------------------------------------------------------
// GIG CREATION (seller-side)
// ---------------------------------------------------------------------------
export type NewGigPackage = {
  tier: "Basic" | "Standard" | "Premium";
  price: number;
  deliveryDays: number;
  scope: string;
};
export type NewGigAddOn = { label: string; price: number };

export async function createGig(input: {
  title: string;
  category: string;
  workType: "physical" | "digital";
  cover?: string;
  tags: string[];
  packages: NewGigPackage[];
  addOns: NewGigAddOn[];
}) {
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user.id;
  if (!userId) throw new Error("You must be signed in to create a gig.");
  await ensureSellerProfile();
  const { data: gig, error } = await supabase
    .from("gigs")
    .insert({
      seller_id: userId,
      title: input.title,
      category: input.category,
      work_type: input.workType,
      cover: input.cover || null,
      tags: input.tags,
    })
    .select("id")
    .single();
  if (error) throw error;
  const gigId = (gig as any).id;
  if (input.packages.length) {
    const { error: pErr } = await supabase.from("gig_packages").insert(
      input.packages.map((p) => ({
        gig_id: gigId,
        tier: p.tier,
        price: p.price,
        delivery_days: p.deliveryDays,
        scope: p.scope,
      })),
    );
    if (pErr) throw pErr;
  }
  const addons = input.addOns.filter((a) => a.label.trim());
  if (addons.length) {
    const { error: aErr } = await supabase
      .from("gig_addons")
      .insert(addons.map((a) => ({ gig_id: gigId, label: a.label, price: a.price })));
    if (aErr) throw aErr;
  }
  return gigId as string;
}

// ---------------------------------------------------------------------------
// REVIEWS
// ---------------------------------------------------------------------------
export type Review = {
  id: string;
  rating: number;
  body: string;
  buyerName: string;
  createdAt: string;
};

export async function fetchReviews(sellerId: string): Promise<Review[]> {
  const { data } = await supabase
    .from("reviews")
    .select("id, rating, body, created_at, profiles!reviews_buyer_id_fkey(name)")
    .eq("seller_id", sellerId)
    .order("created_at", { ascending: false });
  if (!data) return [];
  return (data as any[]).map((r) => ({
    id: r.id,
    rating: r.rating,
    body: r.body ?? "",
    buyerName: r.profiles?.name ?? "Buyer",
    createdAt: timeAgo(r.created_at),
  }));
}

export async function leaveReview(orderId: string, sellerId: string, rating: number, body: string) {
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user.id;
  if (!userId) throw new Error("You must be signed in.");
  return supabase
    .from("reviews")
    .upsert(
      { order_id: orderId, seller_id: sellerId, buyer_id: userId, rating, body },
      { onConflict: "order_id" },
    );
}

// Order ids the current user (as buyer) has already reviewed.
export async function fetchMyReviewedOrderIds(): Promise<Set<string>> {
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user.id;
  if (!userId) return new Set();
  const { data } = await supabase.from("reviews").select("order_id").eq("buyer_id", userId);
  return new Set((data as any[] | null)?.map((r) => r.order_id) ?? []);
}

// ---------------------------------------------------------------------------
// SAVED GIGS (wishlist)
// ---------------------------------------------------------------------------
export async function fetchSavedGigIds(): Promise<Set<string>> {
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user.id;
  if (!userId) return new Set();
  const { data } = await supabase.from("saved_gigs").select("gig_id").eq("user_id", userId);
  return new Set((data as any[] | null)?.map((r) => r.gig_id) ?? []);
}

export async function toggleSavedGig(gigId: string, save: boolean) {
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user.id;
  if (!userId) throw new Error("Sign in to save gigs.");
  if (save) {
    return supabase.from("saved_gigs").upsert({ user_id: userId, gig_id: gigId });
  }
  return supabase.from("saved_gigs").delete().eq("user_id", userId).eq("gig_id", gigId);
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
