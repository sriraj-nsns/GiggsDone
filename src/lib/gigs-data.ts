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

const covers = [
  "linear-gradient(135deg,#fca77c,#f57c3e)",
  "linear-gradient(135deg,#ffd08a,#f59e0b)",
  "linear-gradient(135deg,#ffb4a2,#e5989b)",
  "linear-gradient(135deg,#a7d8c9,#3ba99c)",
  "linear-gradient(135deg,#f9c6e0,#c39bd3)",
  "linear-gradient(135deg,#ffe0b3,#ff9a76)",
  "linear-gradient(135deg,#b8e0d2,#95b8d1)",
  "linear-gradient(135deg,#ffd6a5,#fdb5a4)",
];

export const sellers: Seller[] = [
  {
    id: "ravi-plumber",
    name: "Ravi Kumar",
    initials: "RK",
    tagline: "Certified plumber, 8+ years across Bengaluru",
    bio: "I handle taps, leaks, geysers, and full bathroom fittings. Same-day service in HSR, Koramangala, and Indiranagar.",
    city: "Bengaluru",
    level: "Top Rated",
    verifiedId: true,
    rating: 4.9,
    reviews: 432,
    responseTime: "under 1 hr",
    availableNow: true,
    distanceKm: 2.3,
    categories: ["home-services"],
    workType: "physical",
    cover: covers[0],
    gigs: [
      {
        id: "ravi-tap-fix",
        sellerId: "ravi-plumber",
        title: "I will fix any leaking tap or basin at your home today",
        category: "home-services",
        workType: "physical",
        cover: covers[0],
        packages: [
          { tier: "Basic", price: 299, deliveryDays: 1, scope: "1 tap fix, basic washer replacement" },
          { tier: "Standard", price: 599, deliveryDays: 1, scope: "Up to 3 fixtures, minor pipe work" },
          { tier: "Premium", price: 1499, deliveryDays: 1, scope: "Full bathroom check + fix, parts included up to ₹500" },
        ],
        addOns: [
          { label: "Same-hour service", price: 200 },
          { label: "Weekend visit", price: 150 },
        ],
        tags: ["Plumbing", "Same day", "Verified"],
      },
    ],
  },
  {
    id: "ananya-designer",
    name: "Ananya Iyer",
    initials: "AI",
    tagline: "Brand & logo designer for Indian D2C brands",
    bio: "10+ years building brand identities. Worked with 200+ startups from Mumbai to Chennai.",
    city: "Mumbai",
    level: "GiggsDonePro",
    verifiedId: true,
    rating: 5.0,
    reviews: 812,
    responseTime: "under 30 min",
    availableNow: false,
    categories: ["graphics-design"],
    workType: "digital",
    cover: covers[1],
    gigs: [
      {
        id: "ananya-logo",
        sellerId: "ananya-designer",
        title: "I will design a warm, distinctive logo & brand for your business",
        category: "graphics-design",
        workType: "digital",
        cover: covers[1],
        packages: [
          { tier: "Basic", price: 3500, deliveryDays: 3, scope: "2 logo concepts, 2 revisions, PNG+SVG" },
          { tier: "Standard", price: 8500, deliveryDays: 5, scope: "3 concepts, colour system, typography" },
          { tier: "Premium", price: 18000, deliveryDays: 7, scope: "Full brand kit + guidelines PDF" },
        ],
        addOns: [
          { label: "Extra fast delivery (48 hr)", price: 1500 },
          { label: "Social media kit", price: 2500 },
        ],
        tags: ["Logo", "Brand", "Guidelines"],
      },
    ],
  },
  {
    id: "vikram-tutor",
    name: "Vikram Shetty",
    initials: "VS",
    tagline: "IIT-B alum, Class 9–12 Maths & Physics tutor",
    bio: "Home tuitions in Powai + online across India. 400+ students taught, 95% board result improvement.",
    city: "Mumbai",
    level: "Top Rated",
    verifiedId: true,
    rating: 4.9,
    reviews: 287,
    responseTime: "under 2 hr",
    availableNow: true,
    distanceKm: 4.1,
    categories: ["education"],
    workType: "both",
    cover: covers[3],
    gigs: [
      {
        id: "vikram-maths",
        sellerId: "vikram-tutor",
        title: "I will tutor Class 9–12 Maths & Physics — home or online",
        category: "education",
        workType: "physical",
        cover: covers[3],
        packages: [
          { tier: "Basic", price: 600, deliveryDays: 1, scope: "1 hr online session" },
          { tier: "Standard", price: 4500, deliveryDays: 30, scope: "8 sessions/month online" },
          { tier: "Premium", price: 9000, deliveryDays: 30, scope: "8 sessions/month at your home" },
        ],
        addOns: [
          { label: "Weekly test + review", price: 500 },
          { label: "JEE topic deep-dive", price: 800 },
        ],
        tags: ["Maths", "Physics", "Home tuition"],
      },
    ],
  },
  {
    id: "meera-writer",
    name: "Meera Nair",
    initials: "MN",
    tagline: "SEO writer + Hindi/English translator",
    bio: "Long-form content, blog SEO, and translation for Indian publishers and D2C brands.",
    city: "Bengaluru",
    level: "Level 2",
    verifiedId: true,
    rating: 4.8,
    reviews: 156,
    responseTime: "under 1 hr",
    availableNow: false,
    categories: ["writing-translation"],
    workType: "digital",
    cover: covers[4],
    gigs: [
      {
        id: "meera-content",
        sellerId: "meera-writer",
        title: "I will write SEO-ready long-form content that actually ranks",
        category: "writing-translation",
        workType: "digital",
        cover: covers[4],
        packages: [
          { tier: "Basic", price: 1200, deliveryDays: 3, scope: "1000-word article, 1 revision" },
          { tier: "Standard", price: 2800, deliveryDays: 4, scope: "2000 words, keyword research, 2 revisions" },
          { tier: "Premium", price: 5500, deliveryDays: 6, scope: "3000 words + on-page SEO + meta" },
        ],
        addOns: [
          { label: "Hindi translation", price: 900 },
          { label: "24-hr delivery", price: 700 },
        ],
        tags: ["SEO", "Blogging", "Hindi"],
      },
    ],
  },
  {
    id: "arjun-dev",
    name: "Arjun Malhotra",
    initials: "AM",
    tagline: "Full-stack developer — React, Node, ships fast",
    bio: "Ex-Flipkart, now freelancing. I build MVPs in 2 weeks and full products in 6.",
    city: "Delhi",
    level: "GiggsDonePro",
    verifiedId: true,
    rating: 5.0,
    reviews: 194,
    responseTime: "under 30 min",
    availableNow: true,
    categories: ["programming-tech"],
    workType: "digital",
    cover: covers[6],
    gigs: [
      {
        id: "arjun-mvp",
        sellerId: "arjun-dev",
        title: "I will build a production-ready MVP web app in 2 weeks",
        category: "programming-tech",
        workType: "digital",
        cover: covers[6],
        packages: [
          { tier: "Basic", price: 25000, deliveryDays: 7, scope: "Landing + auth + 1 core flow" },
          { tier: "Standard", price: 55000, deliveryDays: 14, scope: "Full MVP: auth, dashboard, payments" },
          { tier: "Premium", price: 120000, deliveryDays: 30, scope: "Full product + admin + deployment" },
        ],
        addOns: [
          { label: "Mobile responsive polish", price: 8000 },
          { label: "1 month post-launch support", price: 15000 },
        ],
        tags: ["React", "Node", "MVP"],
      },
    ],
  },
  {
    id: "priya-cleaner",
    name: "Priya Devi",
    initials: "PD",
    tagline: "Deep-clean specialist, kitchens & bathrooms",
    bio: "Trained in eco-friendly deep cleaning. Serving South Delhi and Gurgaon.",
    city: "Delhi",
    level: "Level 2",
    verifiedId: true,
    rating: 4.7,
    reviews: 98,
    responseTime: "under 1 hr",
    availableNow: true,
    distanceKm: 3.7,
    categories: ["home-services"],
    workType: "physical",
    cover: covers[2],
    gigs: [
      {
        id: "priya-deep-clean",
        sellerId: "priya-cleaner",
        title: "I will deep-clean your kitchen and bathrooms in one visit",
        category: "home-services",
        workType: "physical",
        cover: covers[2],
        packages: [
          { tier: "Basic", price: 899, deliveryDays: 1, scope: "1 bathroom deep clean" },
          { tier: "Standard", price: 1799, deliveryDays: 1, scope: "Kitchen + 1 bathroom" },
          { tier: "Premium", price: 2999, deliveryDays: 1, scope: "Full 2BHK deep clean" },
        ],
        addOns: [
          { label: "Sofa shampoo", price: 500 },
          { label: "Fridge deep clean", price: 300 },
        ],
        tags: ["Cleaning", "Deep clean", "Eco"],
      },
    ],
  },
  {
    id: "rohan-editor",
    name: "Rohan Sen",
    initials: "RS",
    tagline: "Reels & short-form video editor",
    bio: "I edit 30–90s reels for creators and brands. Fast turnaround, trend-aware.",
    city: "Kolkata",
    level: "Level 1",
    verifiedId: true,
    rating: 4.8,
    reviews: 64,
    responseTime: "under 2 hr",
    availableNow: false,
    categories: ["video-animation"],
    workType: "digital",
    cover: covers[5],
    gigs: [
      {
        id: "rohan-reels",
        sellerId: "rohan-editor",
        title: "I will edit a scroll-stopping Instagram reel in 24 hours",
        category: "video-animation",
        workType: "digital",
        cover: covers[5],
        packages: [
          { tier: "Basic", price: 800, deliveryDays: 1, scope: "1 reel, up to 30s, 1 revision" },
          { tier: "Standard", price: 1800, deliveryDays: 2, scope: "1 reel up to 60s, captions, music, 2 revs" },
          { tier: "Premium", price: 4000, deliveryDays: 3, scope: "3 reels bundle + thumbnails" },
        ],
        addOns: [
          { label: "Custom motion graphics", price: 1200 },
          { label: "6-hr rush", price: 900 },
        ],
        tags: ["Reels", "Instagram", "Short-form"],
      },
    ],
  },
  {
    id: "sana-companion",
    name: "Sana Qureshi",
    initials: "SQ",
    tagline: "Friendly plus-one, event companion, city buddy",
    bio: "Fluent in Hindi, English, and Marathi. Wedding plus-one, event companion, or just show visitors around Pune.",
    city: "Pune",
    level: "Level 1",
    verifiedId: true,
    rating: 4.9,
    reviews: 41,
    responseTime: "under 3 hr",
    availableNow: true,
    distanceKm: 5.2,
    categories: ["companionship"],
    workType: "physical",
    cover: covers[7],
    gigs: [
      {
        id: "sana-plusone",
        sellerId: "sana-companion",
        title: "I will be your friendly plus-one or city companion for a day",
        category: "companionship",
        workType: "physical",
        cover: covers[7],
        packages: [
          { tier: "Basic", price: 1200, deliveryDays: 1, scope: "3 hrs coffee/lunch companion" },
          { tier: "Standard", price: 2500, deliveryDays: 1, scope: "6 hrs event / city tour companion" },
          { tier: "Premium", price: 4500, deliveryDays: 1, scope: "Full-day wedding / event plus-one" },
        ],
        addOns: [
          { label: "Travel outside Pune", price: 1000 },
          { label: "Dress code coordination", price: 400 },
        ],
        tags: ["Companion", "Verified", "Local"],
      },
    ],
  },
];

export const allGigs: Gig[] = sellers.flatMap((s) => s.gigs);

export function findSeller(id: string) {
  return sellers.find((s) => s.id === id);
}
export function findGig(id: string) {
  return allGigs.find((g) => g.id === id);
}
export function findCategory(slug: string) {
  return categories.find((c) => c.slug === slug);
}
export function gigsByCategory(slug: string) {
  return allGigs.filter((g) => g.category === slug);
}
export function sellersByCategory(slug: string) {
  return sellers.filter((s) => s.categories.includes(slug));
}

// --- Job board (custom requests posted by hirers) ---

export type Job = {
  id: string;
  title: string;
  description: string;
  category: string;
  workType: "physical" | "digital";
  city: string; // "Remote" for digital
  budgetMin: number;
  budgetMax: number;
  postedBy: string;
  postedAt: string; // relative
  applicants: {
    sellerId: string;
    quote: number;
    note: string;
  }[];
};

export const jobs: Job[] = [
  {
    id: "job-move-2bhk",
    title: "Help me move a 2BHK from Indiranagar to HSR this Sunday",
    description: "Small family move, mostly boxes + a bed + a fridge. Need 2 people + a tempo. Roughly 4 hours of work.",
    category: "errands",
    workType: "physical",
    city: "Bengaluru",
    budgetMin: 3000,
    budgetMax: 5000,
    postedBy: "Neha S.",
    postedAt: "2 hours ago",
    applicants: [
      { sellerId: "ravi-plumber", quote: 4200, note: "Can bring one helper + friend with tempo. Available Sunday 9 AM." },
    ],
  },
  {
    id: "job-logo-cafe",
    title: "Logo + menu design for a small filter coffee cafe in Chennai",
    description: "Opening a 20-seater filter coffee cafe. Need a warm, retro-Tamil-Nadu-vibe logo and A5 menu card. Budget is tight but this could turn into a longer relationship.",
    category: "graphics-design",
    workType: "digital",
    city: "Remote",
    budgetMin: 4000,
    budgetMax: 8000,
    postedBy: "Karthik R.",
    postedAt: "5 hours ago",
    applicants: [
      { sellerId: "ananya-designer", quote: 7500, note: "Love this brief. Can share 2 concepts by Friday." },
    ],
  },
  {
    id: "job-tutor-daughter",
    title: "Weekend Maths tutor for my Class 10 daughter in Powai",
    description: "Board exams next year, she's struggling with trigonometry and quadratic equations. Looking for someone patient, 2 sessions a week at home.",
    category: "education",
    workType: "physical",
    city: "Mumbai",
    budgetMin: 4000,
    budgetMax: 8000,
    postedBy: "Meena P.",
    postedAt: "1 day ago",
    applicants: [
      { sellerId: "vikram-tutor", quote: 6000, note: "I live 10 min from Powai. Free Sat + Sun evenings." },
    ],
  },
  {
    id: "job-reel-restaurant",
    title: "Edit 4 reels/month for our vegetarian restaurant",
    description: "We shoot the raw footage on iPhone. Need someone to edit 4 reels a month, trendy audio, captions, food-friendly cuts.",
    category: "video-animation",
    workType: "digital",
    city: "Remote",
    budgetMin: 6000,
    budgetMax: 12000,
    postedBy: "Aditi V.",
    postedAt: "1 day ago",
    applicants: [],
  },
  {
    id: "job-friend-airport",
    title: "Need a friendly companion to receive my mom at Delhi airport",
    description: "My mother (68) is flying alone from Kochi to Delhi next Thursday. I can't make it — need someone patient to receive her, help with luggage, and drop her to my apartment in Vasant Kunj (I'll book the cab).",
    category: "companionship",
    workType: "physical",
    city: "Delhi",
    budgetMin: 1500,
    budgetMax: 3000,
    postedBy: "Rahul K.",
    postedAt: "3 hours ago",
    applicants: [],
  },
  {
    id: "job-website-clinic",
    title: "5-page website for a physiotherapy clinic",
    description: "Simple, warm, trustworthy. Home, About, Services, Team, Contact. Need it live in 2 weeks.",
    category: "programming-tech",
    workType: "digital",
    city: "Remote",
    budgetMin: 20000,
    budgetMax: 45000,
    postedBy: "Dr. Nikhil J.",
    postedAt: "2 days ago",
    applicants: [
      { sellerId: "arjun-dev", quote: 35000, note: "Can deliver in 10 days with hosting + basic SEO setup." },
    ],
  },
];

export function findJob(id: string) {
  return jobs.find((j) => j.id === id);
}
