import Image from "next/image";
import Link from "next/link";
import { getCatalog } from "@/lib/catalog";
import { ProductCard, Soon } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function Home() {
  const cat = await getCatalog();
  const featured = cat.products.filter((p) => p.available && p.image).slice(0, 4);
  return (
    <>
      <section className="relative isolate overflow-hidden">
        <Image src="/assets/campaigns/hero.webp" alt="A steaming latte in a MY PERFECT COFFEE cup beside a sack of coffee beans" fill priority sizes="100vw" className="-z-10 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/90 via-ink/40 to-transparent" />
        <div className="mx-auto flex min-h-[70vh] max-w-6xl items-center px-4 py-20">
          <div className="max-w-md">
            <p className="text-sm uppercase tracking-[0.25em] text-gold">Premium café · Pakistan</p>
            <h1 className="mt-3 font-display text-4xl leading-tight md:text-6xl">Your Mood. Your Taste. Your Perfect Coffee.</h1>
            <p className="mt-4 text-cream/80">Handcrafted coffee, cold drinks and fresh bakery — for delivery or pickup.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/menu" className="rounded-full bg-gold px-6 py-3 font-medium text-ink">Order Now</Link>
              <Link href="/menu" className="rounded-full border border-gold/60 px-6 py-3 text-gold">Explore the Menu</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-20">
        <h2 className="font-display text-3xl">Explore the menu</h2>
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {cat.categories.map((c) => (
            <Link key={c.id} href={`/menu#${c.id}`} className="rounded-xl border border-gold/20 bg-roast px-4 py-6 text-center font-display text-lg hover:border-gold">
              {c.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-20">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-3xl">Favourites</h2>
          <Link href="/menu" className="text-sm text-gold">View full menu →</Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">{featured.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        {cat.source === "sample" && <p className="mt-3 text-xs text-cream/40">Sample menu and prices for development — not final.</p>}
      </section>

      <section id="story" className="mx-auto grid max-w-6xl items-center gap-8 px-4 pt-24 md:grid-cols-2">
        <Image src="/assets/story/barista.webp" alt="Barista pouring steamed milk into a latte" width={756} height={305} className="rounded-2xl" />
        <div>
          <h2 className="font-display text-3xl">Our story</h2>
          <p className="mt-3 text-cream/75">From the first bean to the last sip, every cup is made to match your mood. The full brand story will be supplied by the owner.</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-24">
        <div className="grid items-center gap-6 rounded-3xl border border-gold/20 bg-roast p-6 md:grid-cols-2 md:p-10">
          <div>
            <h2 className="font-display text-3xl">Find your perfect experience</h2>
            <p className="mt-3 text-cream/75">Tell us your mood, taste and budget — we&apos;ll build the order.</p>
            <Link href="/recommend" className="mt-5 inline-block rounded-full bg-gold px-6 py-3 font-medium text-ink">Start</Link>
          </div>
          <Image src="/assets/story/experience.webp" alt="Two friends enjoying coffee" width={760} height={335} className="rounded-2xl" />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-12">
        <div className="grid items-center gap-6 rounded-3xl border border-gold/20 bg-roast p-6 md:grid-cols-2 md:p-10">
          <Image src="/assets/story/coffee-club.webp" alt="Coffee Club member card with a latte and gift" width={756} height={335} className="rounded-2xl" />
          <div>
            <h2 className="font-display text-3xl">Coffee Club</h2>
            <p className="mt-3 text-cream/75">Earn points and rewards on every order.</p>
            <div className="mt-5"><Soon why="coming in a later release">Join Now</Soon></div>
          </div>
        </div>
      </section>

      <section id="visit" className="mx-auto max-w-6xl px-4 pt-24">
        <h2 className="font-display text-3xl">Visit us</h2>
        <p className="mt-3 text-cream/70">Café address, hours and phone to be provided by the owner.</p>
      </section>
    </>
  );
}
