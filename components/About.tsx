"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, FileText, Mail } from "lucide-react";
import { media, profile } from "@/data/portfolio";
import { scrollToSection } from "@/lib/scroll";

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.3 },
  transition: { duration: 0.6 },
} as const;

export default function About() {
  const trackPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--x", `${event.clientX - box.left}px`);
    event.currentTarget.style.setProperty("--y", `${event.clientY - box.top}px`);
  };

  const jump = (event: React.MouseEvent, id: string) => {
    event.preventDefault();
    scrollToSection(id);
  };

  return (
    <section id="about" data-nav="about" data-theme="dark" className="bg-surface px-5 py-24 sm:py-32">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_1.1fr_1fr]">
        <motion.div {...reveal}>
          <p className="mb-3 font-medium text-accent">{profile.greeting}</p>
          <h2 className="font-display text-4xl font-bold leading-tight sm:text-5xl">{profile.headline}</h2>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={profile.cvUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-on-accent transition-transform hover:-translate-y-0.5"
            >
              <FileText size={16} aria-hidden /> View CV
            </a>
            <a
              href="#contact"
              onClick={(e) => jump(e, "contact")}
              className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-3 text-sm font-semibold transition-colors hover:bg-raised"
            >
              <Mail size={16} aria-hidden /> Say hello
            </a>
          </div>
        </motion.div>

        <div
          onPointerMove={trackPointer}
          className="spotlight-host fade-bottom relative mx-auto aspect-[4/5] w-full max-w-sm"
        >
          <Image
            src={media.portraitCutout}
            alt={`${profile.name}, cutout portrait`}
            fill
            sizes="(max-width: 1024px) 90vw, 400px"
            className="object-contain object-bottom brightness-90 grayscale"
          />
          <Image
            src={media.portraitCutout}
            alt=""
            aria-hidden
            fill
            sizes="(max-width: 1024px) 90vw, 400px"
            className="spotlight object-contain object-bottom brightness-110 saturate-150"
          />
        </div>

        <motion.div {...reveal} className="rounded-3xl border border-line bg-white/5 p-7 backdrop-blur-md">
          <p className="leading-relaxed text-muted">{profile.summary}</p>
          <a
            href="#portfolio"
            onClick={(e) => jump(e, "portfolio")}
            className="group mt-6 inline-flex items-center gap-2 font-semibold"
          >
            Jump to Portfolio
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
