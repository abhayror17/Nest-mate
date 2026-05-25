"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Home, List, Plus, Search, UserRound, LogOut, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Listings" },
  { href: "/search", label: "AI Search" },
  { href: "/listings/create", label: "List your property" },
  { href: "/dashboard", label: "Dashboard" },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [showMenu, setShowMenu] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const mobileItems = [
    { href: "/", label: "Home", icon: Home },
    { href: "/search", label: "Search", icon: Search },
    { href: "/listings/create", label: "List", icon: Plus },
    { href: "/listings", label: "Listings", icon: List },
    { href: "/dashboard", label: "Saved", icon: Heart },
    { href: user ? "/dashboard" : "/login", label: "Profile", icon: UserRound },
  ];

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
                className={`text-sm font-bold transition hover:text-secondary ${
                  isActive(item.href) ? "text-secondary" : "text-secondary/70"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="hidden md:block">
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowMenu(!showMenu)}
                  className="flex min-h-11 items-center gap-2 rounded-full bg-surface px-4 text-sm font-bold text-secondary transition hover:bg-line"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                    {user.fullName.charAt(0).toUpperCase()}
                  </span>
                  {user.fullName.split(" ")[0]}
                </button>
                {showMenu && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                    <div className="absolute right-0 z-20 mt-2 w-48 rounded-2xl border border-line bg-white py-2 shadow-soft">
                      <Link
                        href="/dashboard"
                        className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-secondary/80 hover:bg-surface"
                        onClick={() => setShowMenu(false)}
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        Dashboard
                      </Link>
                      <hr className="mx-3 my-1 border-line" />
                      <button
                        type="button"
                        onClick={() => { logout(); setShowMenu(false); }}
                        className="flex w-full items-center gap-2 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-surface"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign out
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="inline-flex min-h-11 items-center rounded-full bg-secondary px-5 text-sm font-bold text-white shadow-soft transition hover:bg-accent"
              >
                Sign in
              </Link>
            )}
          </div>
        </nav>
      </header>
      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-white md:hidden" aria-label="Mobile">
        <div className="grid grid-cols-5">
          {mobileItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-bold transition ${
                isActive(item.href) ? "text-primary" : "text-secondary/70"
              }`}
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
