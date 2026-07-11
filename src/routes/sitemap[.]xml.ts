import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { categories, fetchSellers, fetchJobs } from "@/lib/gigs-data";

const BASE_URL = "";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const [sellers, jobs] = await Promise.all([fetchSellers(), fetchJobs()]);
        const allGigs = sellers.flatMap((s) => s.gigs);
        const entries = [
          { path: "/", changefreq: "weekly", priority: "1.0" },
          ...categories.map((c) => ({ path: `/categories/${c.slug}`, changefreq: "weekly", priority: "0.8" })),
          ...allGigs.map((g) => ({ path: `/gigs/${g.id}`, changefreq: "weekly", priority: "0.6" })),
          ...sellers.map((s) => ({ path: `/sellers/${s.id}`, changefreq: "weekly", priority: "0.7" })),
          ...jobs.map((j) => ({ path: `/jobs/${j.id}`, changefreq: "daily", priority: "0.5" })),
        ];
        const urls = entries.map((e) =>
          `  <url>
    <loc>${BASE_URL}${e.path}</loc>
    <changefreq>${e.changefreq}</changefreq>
    <priority>${e.priority}</priority>
  </url>`
        );
        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");
        return new Response(xml, {
          headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
