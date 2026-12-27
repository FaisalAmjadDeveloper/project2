import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { formatPkr } from "@/lib/pricing";

export function Soon({ children, why }: { children: React.ReactNode; why: string }) {
  return (
    <button disabled title={why} aria-label={`${children} — ${why}`}
      className="cursor-not-allowed rounded-full border border-gold/40 px-5 py-2.5 text-sm text-gold/60">
      {children} <span className="ml-1 text-xs">· {why}</span>
    </button>
  );
}

export function ProductImage({ product, className = "" }: { product: Product; className?: string }) {
  if (!product.image)
    return (
      <div className={`flex items-center justify-center bg-espresso text-center text-xs text-gold/60 ${className}`}>
        Photo coming soon
      </div>
    );
  return <Image src={product.image} alt={product.name} width={600} height={600} className={`object-cover ${className}`} />;
}

export function ProductCard({ p }: { p: Product }) {
  return (
    <Link href={`/menu/${p.id}`} className="group overflow-hidden rounded-2xl border border-gold/15 bg-roast transition hover:border-gold/50">
      <ProductImage product={p} className="aspect-square w-full transition duration-500 group-hover:scale-[1.03]" />
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg text-cream">{p.name}</h3>
          <span className="whitespace-nowrap text-sm text-gold">{formatPkr(p.pricePkr)}</span>
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-cream/60">{p.description}</p>
        {!p.available && <p className="mt-2 text-xs text-red-300">Currently unavailable</p>}
      </div>
    </Link>
  );
}
