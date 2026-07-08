import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SellerCard } from "@/components/site/SellerCard";
import { findCategory, sellersByCategory } from "@/lib/gigs-data";

export const Route = createFileRoute("/categories/$slug")({
  loader: ({ params }) => {
    const category = findCategory(params.slug);
    if (!category) throw notFound();
    return { category, sellers: sellersByCategory(params.slug) };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [{ title: `${loaderData.category.name} — GiggsDone` }, { name: "description", content: `Hire ${loaderData.category.name.toLowerCase()} professionals on GiggsDone. ${loaderData.category.blurb}.` }]
      : [{ title: "Not found — GiggsDone" }, { name: "robots", content: "noindex" }],
  }),
  notFoundComponent: () => (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <div className="mx-auto max-w-xl p-10 text-center">
        <h1 className="font-display text-2xl font-bold">Category not found</h1>
        <Link to="/sellers" className="mt-4 inline-block text-primary hover:underline">Browse all sellers</Link>
      </div>
    </div>
  ),
  errorComponent: ({ error }) => <div className="p-10 text-center text-destructive">{String(error)}</div>,
  component: CategoryPage,
});

function CategoryPage() {
  const { category, sellers } = Route.useLoaderData();
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
        <h1 className="font-display text-3xl font-extrabold">{category.name}</h1>
        <p className="text-muted-foreground mt-1">{category.blurb}</p>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {sellers.map((s: any) => <SellerCard key={s.id} seller={s} />)}
        </div>
        {sellers.length === 0 && (
          <div className="mt-10 rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">
            No sellers here yet. <Link to="/jobs/new" className="text-primary font-semibold">Post a job</Link> and let people apply.
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
