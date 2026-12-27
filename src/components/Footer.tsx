import Link from "next/link";
export function Footer() {
  return (
    <footer className="mt-24 border-t border-gold/15 bg-ink py-10 text-sm text-cream/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 md:flex-row md:justify-between">
        <div>
          <p className="font-display text-lg text-gold">MY PERFECT COFFEE</p>
          <p>Your Mood. Your Taste. Your Perfect Coffee.</p>
        </div>
        <div className="flex gap-6"><Link href="/menu" className="hover:text-gold">Menu</Link><Link href="/cart" className="hover:text-gold">Cart</Link></div>
        <p>Pakistan · Prices in PKR</p>
      </div>
    </footer>
  );
}
