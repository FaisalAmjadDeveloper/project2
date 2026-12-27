"use client";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "./CartProvider";

export function Header({ loggedIn }: { loggedIn: boolean }) {
  const { count } = useCart();
  return (
    <header className="sticky top-0 z-40 border-b border-gold/15 bg-ink/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2">
        <Link href="/" aria-label="MY PERFECT COFFEE — home">
          <Image src="/assets/brand/logo-temporary.webp" alt="MY PERFECT COFFEE" width={90} height={66} priority className="h-12 w-auto" />
        </Link>
        <nav className="flex flex-wrap items-center justify-end gap-x-5 gap-y-1 text-sm text-cream/80">
          <Link href="/menu" className="hover:text-gold">Menu</Link>
          <Link href="/recommend" className="hover:text-gold">Find Your Coffee</Link>
          <Link href={loggedIn ? "/account" : "/login"} className="hover:text-gold">{loggedIn ? "Account" : "Log in"}</Link>
          <Link href="/#story" className="hover:text-gold">Our Story</Link>
          <Link href="/#visit" className="hover:text-gold">Visit</Link>
          <Link href="/cart" className="rounded-full bg-gold px-4 py-1.5 font-medium text-ink">
            Cart{count > 0 && <span className="ml-1.5 rounded-full bg-ink px-1.5 text-xs text-gold">{count}</span>}
          </Link>
        </nav>
      </div>
    </header>
  );
}
