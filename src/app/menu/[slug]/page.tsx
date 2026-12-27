import { notFound } from "next/navigation";
import { getCatalog } from "@/lib/catalog";
import { ProductImage } from "@/components/ui";
import { ProductForm } from "./ProductForm";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = await getCatalog();
  const product = cat.products.find((p) => p.id === slug);
  if (!product) notFound();
  const groups = cat.groups.filter((g) => g.categoryId === product.categoryId);
  return (
    <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 md:grid-cols-2">
      <ProductImage product={product} className="aspect-square w-full rounded-2xl" />
      <div>
        <h1 className="font-display text-4xl">{product.name}</h1>
        <p className="mt-3 text-cream/75">{product.description}</p>
        <ProductForm product={product} groups={groups} />
      </div>
    </div>
  );
}
