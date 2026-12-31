"use client";

import Image from "next/image";
import { motion, type Variants } from "framer-motion";
import { categories } from "@/data/portfolio";
import type { Category, CategoryId } from "@/types";

const fan = [
  { rest: { x: -34, y: 0, rotate: -9 }, hover: { x: -74, y: -46, rotate: -17 } },
  { rest: { x: 34, y: 2, rotate: 8 }, hover: { x: 74, y: -46, rotate: 17 } },
  { rest: { x: 0, y: -8, rotate: -1 }, hover: { x: 0, y: -66, rotate: 0 } },
];

const flap: Variants = { rest: { rotateX: 0 }, hover: { rotateX: -18 } };

function Folder({ category, onSelect }: { category: Category; onSelect: (id: CategoryId) => void }) {
  const count = category.items.length;
  return (
    <motion.button
      type="button"
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileFocus="hover"
      whileTap={{ scale: 0.97 }}
      onClick={() => onSelect(category.id)}
      className="relative mx-auto block h-52 w-full max-w-72 rounded-2xl text-left"
      aria-label={`${category.label}: ${count} items. Show in portfolio`}
    >
      {/* back flap and tab */}
      <span className="absolute left-0 top-3 h-9 w-28 rounded-t-2xl bg-[#2a303d]" />
      <span className="absolute inset-x-0 bottom-0 top-9 rounded-2xl rounded-tl-none bg-[#2a303d]" />

      {category.items.slice(0, 3).map((entry, i) => (
        <motion.span
          key={entry.id}
          variants={fan[i]}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="absolute left-1/2 top-12 -ml-14 block h-24 w-28 overflow-hidden rounded-lg border-2 border-white/80 shadow-lg"
        >
          <Image src={entry.thumbnail} alt="" fill sizes="112px" className="object-cover" />
        </motion.span>
      ))}

      {/* front flap */}
      <motion.span
        variants={flap}
        style={{ transformOrigin: "bottom", transformPerspective: 700 }}
        className="absolute inset-x-0 bottom-0 flex h-28 items-end justify-between rounded-2xl border-t border-white/20 bg-gradient-to-br from-[#424a5c]/95 to-[#222734]/95 p-5 backdrop-blur-sm"
      >
        <span className="font-display text-xl font-bold">{category.label}</span>
        <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-semibold tabular-nums">{count}</span>
      </motion.span>
    </motion.button>
  );
}

export default function FolderGrid({ onSelect }: { onSelect: (id: CategoryId) => void }) {
  return (
    <section data-nav="journey" data-theme="dark" className="bg-surface px-5 pb-40 pt-12">
      <div className="mx-auto max-w-5xl">
        <h2 className="mb-16 text-center font-display text-3xl font-bold sm:text-4xl">Open a folder</h2>
        <div className="grid gap-14 md:grid-cols-3 md:gap-8">
          {categories.map((category) => (
            <Folder key={category.id} category={category} onSelect={onSelect} />
          ))}
        </div>
      </div>
    </section>
  );
}
