"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { IconLogin, IconMenu2, IconUserPlus, IconX } from "@tabler/icons-react";

interface PublicPageHeaderProps {
  activePage: "about" | "contact";
}

const NAV_ITEMS = [
  { href: "/", label: "Home", key: "home" as const },
  { href: "/about", label: "About Us", key: "about" as const },
  { href: "/#features", label: "Features", key: "features" as const },
  { href: "/contact", label: "Contact", key: "contact" as const },
];

/**
 * Shared responsive header and mobile navigation drawer for public pages.
 */
export function PublicPageHeader({ activePage }: PublicPageHeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isMobileMenuOpen]);

  return (
    <>
      <nav
        aria-label="Primary navigation"
        className="fixed top-0 left-0 w-full z-50 bg-white/85 backdrop-blur-md border-b border-gray-100 shadow-sm transition-all duration-300 pt-[env(safe-area-inset-top,0px)]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center transition-transform hover:scale-105 min-h-[44px]"
          >
            <Image
              src="/logo.png"
              alt="Amader Mess Logo"
              width={120}
              height={120}
              className="h-12 sm:h-14 w-auto object-contain drop-shadow-sm"
              priority
            />
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {NAV_ITEMS.map((item) => {
              const isCurrent = item.key === activePage;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={isCurrent ? "page" : undefined}
                  className={
                    isCurrent
                      ? "text-[#FF6B00] font-bold text-base border-b-2 border-[#FF6B00] pb-1"
                      : "text-gray-700 hover:text-[#FF6B00] font-bold text-base transition-colors pb-1"
                  }
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="hidden sm:flex items-center gap-4">
            <Link
              href="/login"
              className="flex items-center gap-2 bg-[#FF6B00] hover:bg-orange-600 text-white px-6 py-2.5 rounded-full font-bold text-sm shadow-md shadow-orange-500/20 transition-all min-h-[44px]"
            >
              <IconLogin size={18} stroke={2.5} aria-hidden="true" />
              <span>Login</span>
            </Link>
            <Link
              href="/register"
              className="flex items-center gap-2 bg-white text-[#FF6B00] border border-[#FF6B00] hover:bg-orange-50 px-6 py-2.5 rounded-full font-bold text-sm transition-all min-h-[44px]"
            >
              <IconUserPlus size={18} stroke={2.5} aria-hidden="true" />
              <span>Create Account</span>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={isMobileMenuOpen}
            aria-controls="public-mobile-menu"
            className="sm:hidden w-11 h-11 flex items-center justify-center text-gray-700 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
          >
            <IconMenu2 size={26} aria-hidden="true" />
          </button>
        </div>
      </nav>

      {isMobileMenuOpen && (
        <div
          id="public-mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
          className="fixed inset-0 z-[100] bg-white flex flex-col sm:hidden pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)]"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <Image
              src="/logo.png"
              alt="Amader Mess Logo"
              width={100}
              height={100}
              className="h-10 w-auto object-contain"
            />
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="w-11 h-11 flex items-center justify-center text-gray-600 hover:bg-red-50 hover:text-red-600 rounded-xl transition-colors cursor-pointer"
            >
              <IconX size={26} aria-hidden="true" />
            </button>
          </div>

          <nav
            aria-label="Mobile links"
            className="flex flex-col flex-1 px-5 pt-6 gap-2 overflow-y-auto"
          >
            {NAV_ITEMS.map((item) => {
              const isCurrent = item.key === activePage;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={isCurrent ? "page" : undefined}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`min-h-[48px] px-4 rounded-2xl flex items-center text-lg transition-colors ${
                    isCurrent
                      ? "bg-orange-50 text-[#FF6B00] font-extrabold border-l-4 border-[#FF6B00]"
                      : "text-gray-800 hover:bg-gray-50 font-bold"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="p-5 border-t border-gray-100 space-y-3 bg-gray-50/70">
            <Link
              href="/login"
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-full min-h-[48px] flex items-center justify-center gap-2 bg-[#FF6B00] hover:bg-orange-600 text-white px-6 py-3 rounded-2xl font-bold text-base shadow-md shadow-orange-500/20 transition-all"
            >
              <IconLogin size={20} stroke={2.4} aria-hidden="true" />
              <span>Login</span>
            </Link>
            <Link
              href="/register"
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-full min-h-[48px] flex items-center justify-center gap-2 bg-white text-[#FF6B00] border border-[#FF6B00] hover:bg-orange-50 px-6 py-3 rounded-2xl font-bold text-base transition-all"
            >
              <IconUserPlus size={20} stroke={2.4} aria-hidden="true" />
              <span>Create Account</span>
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
