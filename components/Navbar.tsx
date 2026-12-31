"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { media, navItems, profile } from "@/data/portfolio";
import { scrollToSection } from "@/lib/scroll";
import type { SectionId, SurfaceTheme } from "@/types";

/** A section is active while it crosses a thin band in the middle of the screen. */
function useScrollSpy() {
  const [state, setState] = useState<{ id: SectionId; theme: SurfaceTheme }>({
    id: "home",
    theme: "dark",
  });

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          setState({ id: el.dataset.nav as SectionId, theme: el.dataset.theme as SurfaceTheme });
        }
      },
      { rootMargin: "-48% 0px -51% 0px" },
    );
    document.querySelectorAll("section[data-nav]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return state;
}

function Mascot() {
  return (
    <motion.span
      layoutId="nav-mascot"
      transition={{ type: "spring", stiffness: 380, damping: 30 }}
      className="pointer-events-none absolute -top-[19px] left-1/2 -ml-3 block h-5 w-6"
      aria-hidden
    >
      <svg viewBox="0 0 24 20" className="h-full w-full">
        <path d="M2 20C2 8 6 4 12 4s10 4 10 16Z" fill="var(--accent)" />
        <path d="M5 8 4 1l6 4M19 8l1-7-6 4" fill="var(--accent)" />
        <circle cx="9" cy="12" r="1.7" fill="var(--on-accent)" />
        <circle cx="15" cy="12" r="1.7" fill="var(--on-accent)" />
      </svg>
    </motion.span>
  );
}

export default function Navbar() {
  const { id: activeId, theme } = useScrollSpy();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  const go = (event: React.MouseEvent, id: SectionId) => {
    event.preventDefault();
    setOpen(false);
    scrollToSection(id);
  };

  const glass =
    theme === "dark" ? "bg-[#12151c]/65 border-white/15" : "bg-white/70 border-black/10";
  const activeLabel = navItems.find((item) => item.id === activeId)?.label;

  return (
    <motion.nav
      layoutRoot
      data-theme={theme}
      aria-label="Primary"
      className="fixed inset-x-0 top-6 z-50 mx-auto w-fit max-w-[calc(100%-2rem)]"
    >
      <div
        className={`flex items-center gap-1 rounded-full border p-1.5 shadow-lg shadow-black/10 backdrop-blur-md transition-colors duration-500 ${glass}`}
      >
        <a
          href="#home"
          onClick={(e) => go(e, "home")}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full"
          aria-label={`${profile.name}, back to top`}
        >
          <Image src={media.brandLogo} alt="" width={32} height={32} />
        </a>

        <ul className="hidden md:flex">
          {navItems.map((item) => (
            <li key={item.id} className="relative">
              {activeId === item.id && <Mascot />}
              <a
                href={`#${item.id}`}
                onClick={(e) => go(e, item.id)}
                aria-current={activeId === item.id ? "location" : undefined}
                className={`block rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  activeId === item.id ? "bg-fg text-surface" : "text-muted hover:text-fg"
                }`}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <button
          type="button"
          className="relative flex items-center gap-3 rounded-full py-2 pl-3 pr-3 text-sm font-medium md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="min-w-20 text-left">{activeLabel}</span>
          {open ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
          <span className="sr-only">Toggle menu</span>
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.ul
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute inset-x-0 mt-2 rounded-3xl border border-line bg-raised p-2 shadow-xl md:hidden"
          >
            {navItems.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={(e) => go(e, item.id)}
                  aria-current={activeId === item.id ? "location" : undefined}
                  className={`block rounded-2xl px-4 py-3 text-sm font-medium ${
                    activeId === item.id ? "bg-fg text-surface" : "text-muted"
                  }`}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
