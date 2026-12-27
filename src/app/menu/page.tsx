import { getCatalog } from "@/lib/catalog";
import { ProductCard } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Menu — MY PERFECT COFFEE" };

export default async function MenuPage() {
  const cat = await getCatalog();
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="font-display text-4xl">Menu</h1>
      {cat.source === "sample" && <p className="mt-2 text-xs text-cream/40">Sample menu and prices for development — not final.</p>}
      <nav className="sticky top-[64px] z-30 -mx-4 mt-6 flex gap-2 overflow-x-auto bg-ink/90 px-4 py-3 backdrop-blur">
        {cat.categories.map((c) => (
          <a key={c.id} href={`#${c.id}`} className="whitespace-nowrap rounded-full border border-gold/30 px-4 py-1.5 text-sm hover:border-gold hover:text-gold">{c.name}</a>
        ))}
      </nav>
      {cat.categories.map((c) => {
        const items = cat.products.filter((p) => p.categoryId === c.id);
        return (
          <section key={c.id} id={c.id} className="scroll-mt-32 pt-10">
            <h2 className="font-display text-2xl text-gold">{c.name}</h2>
            {items.length === 0 ? <p className="mt-3 text-cream/50">Nothing here yet.</p> : (
              <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
            )}
          </section>
        );
      })}
    </div>
  );
}
