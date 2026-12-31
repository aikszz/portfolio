"use client";

import { motion, type Variants } from "framer-motion";
import { Briefcase, GraduationCap, type LucideIcon } from "lucide-react";
import { education, experience } from "@/data/portfolio";
import type { TimelineEntry } from "@/types";

const list: Variants = { hidden: {}, shown: { transition: { staggerChildren: 0.15 } } };
const item: Variants = {
  hidden: { opacity: 0, y: 28 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

function Column({ title, icon: Icon, entries }: { title: string; icon: LucideIcon; entries: TimelineEntry[] }) {
  return (
    <div>
      <h3 className="mb-8 flex items-center gap-3 font-display text-2xl font-bold">
        <Icon className="text-accent" aria-hidden /> {title}
      </h3>
      <motion.ol variants={list} initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.2 }}>
        {entries.map((entry, i) => (
          <motion.li key={entry.id} variants={item} className="relative pb-10 pl-14 last:pb-0">
            {i < entries.length - 1 && <span className="absolute bottom-0 left-[17px] top-9 w-px bg-line" aria-hidden />}
            <span className="absolute left-0 top-0 grid h-9 w-9 place-items-center rounded-full border border-line bg-raised text-sm font-bold">
              {i + 1}
            </span>
            <span className="inline-block rounded-full border border-line px-3 py-1 text-xs font-medium text-muted">
              {entry.period}
            </span>
            <h4 className="mt-3 text-lg font-semibold">{entry.title}</h4>
            <p className="text-sm font-medium text-accent">{entry.organization}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">{entry.description}</p>
          </motion.li>
        ))}
      </motion.ol>
    </div>
  );
}

export default function Timeline() {
  return (
    <section id="journey" data-nav="journey" data-theme="dark" className="bg-surface px-5 py-24">
      <div className="mx-auto max-w-5xl">
        <h2 className="mb-14 font-display text-4xl font-bold sm:text-5xl">The journey so far</h2>
        <div className="grid gap-16 md:grid-cols-2">
          <Column title="Education" icon={GraduationCap} entries={education} />
          <Column title="Experience" icon={Briefcase} entries={experience} />
        </div>
      </div>
    </section>
  );
}
