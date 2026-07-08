# Giggsdone — Build Plan

A Fiverr-style services marketplace with a bold dark & neon aesthetic (jet black `#0a0a0a`, neon green `#00ff88`, off-white `#f4f4f5`, graphite `#18181b`). Display font: **Space Grotesk**. Body: **Inter**.

I'll ship this in 4 phases so you get a working preview quickly and we layer complexity on top.

---

## Phase 1 — Design system + marketing landing
- Rewrite `src/styles.css` with the neon-on-black token set, radii, shadows (`--shadow-neon`), and gradient tokens.
- Space Grotesk + Inter via `@fontsource` in `src/main.tsx`.
- New landing route (`/`) with:
  - Sticky glass nav (logo "giggsdone", categories, Become a Seller, Sign in, Join)
  - Neon hero with animated search ("Find any service, done.") + popular-search chips
  - Category rail (icons, hover glow)
  - "Popular services" gig-card grid (seeded)
  - How-it-works triptych
  - Seller CTA band + testimonials + footer
- Update `__root.tsx` head: real title, description, OG/Twitter.
- `sitemap.xml` route + `robots.txt`.

## Phase 2 — Browse + gig detail (seeded data)
- `/categories/$slug` — category landing with filter rail (delivery time, budget, rating) and gig grid.
- `/gigs/$id` — gallery, seller card, 3-tier packages (Basic/Standard/Premium), description, FAQ, reviews.
- Seed data as a typed TS module so pages render before Cloud is wired.

## Phase 3 — Lovable Cloud + auth + seller dashboard
- Enable Lovable Cloud.
- Email/password + Google sign-in (managed).
- Schema: `profiles`, `user_roles` (buyer/seller/admin via has_role), `gigs`, `gig_packages`, `gig_images`, `orders`, `reviews`. RLS + GRANTs per template.
- `/dashboard` (protected): seller stats, my gigs list.
- `/dashboard/gigs/new` and `/dashboard/gigs/$id/edit`: multi-step gig editor.
- Public gig pages read from DB (fall back to seeded until user creates content).

## Phase 4 — Orders + payments
- Run `recommend_payment_provider`; likely **Stripe** (digital services). Enable `enable_stripe_payments` with tax calculation as fits your seller country.
- Products created per gig package via `batch_create_product`.
- Checkout server function → `orders` row on webhook success.
- `/orders` (buyer) and `/dashboard/orders` (seller) with status timeline (Placed → In progress → Delivered → Completed).

---

## Technical notes
- Stack: TanStack Start (already scaffolded), Tailwind v4, shadcn.
- All colors via semantic tokens in `src/styles.css` — no hardcoded hex in components.
- Gig cards: variants defined on a `<GigCard>` component, not ad-hoc utility soup.
- Auth: integration-managed `_authenticated` layout; dashboards live under it.
- Seller-only routes gated by `has_role(uid, 'seller')` check + RLS.
- Roles stored in `user_roles` (never on profile) — required for safe auth.

---

## What I need from you
1. **OK to proceed with all 4 phases?** I'll ship Phase 1 first so you can react to the look, then continue.
2. **Seller country for Stripe** (for tax handling): US/EU/UK/CA etc.? (Only needed at Phase 4.)

Reply "go" and I'll start with Phase 1.