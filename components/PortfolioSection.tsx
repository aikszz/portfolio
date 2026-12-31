"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, Eye, X } from "lucide-react";
import { categories, collage } from "@/data/portfolio";
import { setScrollLocked } from "@/lib/scroll";
import type { CategoryId, PortfolioItem } from "@/types";

function PreviewDialog({ item, onClose }: { item: PortfolioItem; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    ref.current?.showModal();
    setScrollLocked(true);
    return () => setScrollLocked(false);
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      aria-labelledby="preview-title"
      className="m-auto w-[min(720px,calc(100%-2rem))] rounded-3xl bg-raised p-0 text-fg backdrop:bg-black/70"
    >
      <div className="relative aspect-[4/3] w-full">
        <Image src={item.thumbnail} alt={item.imageAlt} fill sizes="720px" className="object-contain" />
      </div>
      <div className="p-6">
        <h3 id="preview-title" className="font-display text-2xl font-bold">{item.title}</h3>
        <p className="mt-2 text-muted">{item.description}</p>
        {item.externalUrl && (
          <a href={item.externalUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 font-semibold text-accent">
            Open link <ExternalLink size={16} aria-hidden />
          </a>
        )}
      </div>
      <button
        type="button"
        onClick={() => ref.current?.close()}
        className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-black/70 text-white"
        aria-label="Close preview"
      >
        <X size={18} aria-hidden />
      </button>
    </dialog>
  );
}

function Card({ item, action, onPreview }: { item: PortfolioItem; action: string; onPreview: () => void }) {
  return (
    <li className="group overflow-hidden rounded-3xl border border-line bg-raised shadow-sm transition-transform duration-300 hover:-translate-y-1">
      <button type="button" onClick={onPreview} className="relative block aspect-[4/3] w-full overflow-hidden" aria-label={`${action}: ${item.title}`}>
        <Image
          src={item.thumbnail}
          alt={item.imageAlt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute inset-0 grid place-items-center bg-black/55 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black">
            <Eye size={16} aria-hidden /> {action}
          </span>
        </span>
      </button>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-xl font-bold">{item.title}</h3>
          {item.externalUrl && (
            <a href={item.externalUrl} target="_blank" rel="noreferrer" aria-label={`Open ${item.title} in a new tab`}>
              <ExternalLink size={18} aria-hidden />
            </a>
          )}
        </div>
        <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {item.tags.map((tag) => (
            <li key={tag} className="rounded-full border border-line px-3 py-1 text-xs font-medium text-muted">{tag}</li>
          ))}
        </ul>
      </div>
    </li>
  );
}

function Collage() {
  if (collage.length === 0) return null;
  return (
    <ul className="mx-auto mt-20 flex max-w-5xl snap-x overflow-x-auto px-6 py-10 md:justify-center md:overflow-visible">
      {collage.map((photo) => (
        <motion.li
          key={photo.id}
          tabIndex={0}
          initial={{ rotate: photo.tilt }}
          whileHover={{ rotate: 0, scale: 1.14, zIndex: 10 }}
          whileFocus={{ rotate: 0, scale: 1.14, zIndex: 10 }}
          className="relative -ml-4 h-48 w-40 shrink-0 snap-center rounded-md bg-white p-2 pb-8 shadow-xl first:ml-0 md:h-56 md:w-48"
        >
          <span className="relative block h-full w-full overflow-hidden">
            <Image src={photo.src} alt={photo.alt} fill sizes="192px" className="object-cover" />
          </span>
        </motion.li>
      ))}
    </ul>
  );
}

interface Props {
  active: CategoryId;
  onChange: (id: CategoryId) => void;
}

export default function PortfolioSection({ active, onChange }: Props) {
  const [preview, setPreview] = useState<PortfolioItem | null>(null);
  const category = categories.find((c) => c.id === active) ?? categories[0];

  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const index = categories.findIndex((c) => c.id === active);
    const next = categories[(index + step + categories.length) % categories.length];
    onChange(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  };

  return (
    <section
      id="portfolio"
      data-nav="portfolio"
      data-theme="light"
      className="topography relative -mt-10 min-h-screen rounded-t-[2.5rem] px-5 py-28"
    >
      <div className="mx-auto max-w-6xl">
        <h2 className="text-center font-display text-4xl font-bold sm:text-5xl">Selected work</h2>

        <div role="tablist" aria-label="Portfolio categories" onKeyDown={onKeyDown} className="mx-auto mt-8 flex w-fit max-w-full rounded-full border border-line bg-raised p-1">
          {categories.map((c) => (
            <button
              key={c.id}
              id={`tab-${c.id}`}
              type="button"
              role="tab"
              aria-selected={c.id === active}
              aria-controls="portfolio-panel"
              tabIndex={c.id === active ? 0 : -1}
              onClick={() => onChange(c.id)}
              className={`relative rounded-full px-3 py-2 text-sm font-semibold sm:px-6 ${c.id === active ? "text-surface" : "text-muted"}`}
            >
              {c.id === active && (
                <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-full bg-fg" transition={{ type: "spring", stiffness: 400, damping: 34 }} />
              )}
              <span className="relative">{c.label}</span>
            </button>
          ))}
        </div>

        <div id="portfolio-panel" role="tabpanel" aria-labelledby={`tab-${active}`} className="mt-12">
          <AnimatePresence mode="wait" initial={false}>
            <motion.ul
              key={category.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.22 }}
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {category.items.map((item) => (
                <Card key={item.id} item={item} action={category.actionLabel} onPreview={() => setPreview(item)} />
              ))}
            </motion.ul>
          </AnimatePresence>
        </div>
      </div>
      <Collage />
      {preview && <PreviewDialog item={preview} onClose={() => setPreview(null)} />}
    </section>
  );
}
