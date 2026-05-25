"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Home, List, Search, UserRound } from "lucide-react";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Listings" },
  { href: "/search", label: "AI Search" },
  { href: "/dashboard", label: "Dashboard" },
];

const mobileItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/search", label: "Search", icon: Search },
  { href: "/listings", label: "Listings", icon: List },
  { href: "/dashboard", label: "Saved", icon: Heart },
  { href: "/login", label: "Profile", icon: UserRound },
];

export function Navbar() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
        <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8" aria-label="Primary">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary font-display text-lg font-bold text-white">
              N
            </span>
            <span>
              <span className="block font-display text-xl font-bold text-secondary">NestMate</span>
              <span className="block text-xs font-semibold text-secondary/55">Your home, away from home</span>
            </span>
          </Link>
          <div className="hidden items-center gap-7 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-bold transition hover:text-secondary ${isActive(item.href) ? "text-secondary" : "text-secondary/70"}`}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <Link
            href="/login"
            className="hidden min-h-11 items-center rounded-full bg-secondary px-5 text-sm font-bold text-white shadow-soft transition hover:bg-accent md:inline-flex"
          >
            Sign in
          </Link>
        </nav>
      </header>
      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-white md:hidden" aria-label="Mobile">
        <div className="grid grid-cols-5">
          {mobileItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-bold transition ${isActive(item.href) ? "text-primary" : "text-secondary/70"}`}
            >
              <item.icon className="h-5 w-5" aria-hidden="true" />
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
