"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown } from "lucide-react";
import ParallaxBackground from "./ParallaxBackground";
import { media, profile } from "@/data/portfolio";
import { usePrefersReducedMotion } from "@/lib/scroll";

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

  // The subject sinks faster than the page moves, so the headline is uncovered
  // early in the scroll, while it is still on screen.
  const subjectY = useTransform(scrollYProgress, [0, 0.4], ["0%", "24%"]);

  return (
    <section
      ref={ref}
      id="home"
      data-nav="home"
      data-theme="dark"
      className="relative h-svh min-h-[600px] overflow-hidden bg-surface"
    >
      <ParallaxBackground />

      <div className="absolute inset-x-0 top-[24svh] z-10 px-4 text-center sm:top-[19svh]">
        <p className="mb-4 text-sm font-medium text-fg/90">{profile.heroKicker}</p>
        <h1 className="font-display text-[min(15.5vw,6rem)] font-extrabold uppercase leading-[0.9] tracking-tight [text-shadow:0_4px_30px_rgb(10_8_20/0.8)] sm:text-[min(11.5vw,11rem)]">
          {profile.heroTitle.map((line, i) => (
            <motion.span
              key={line}
              className="block"
              initial={{ opacity: 0, y: "35svh" }}
              animate={{ opacity: 1, y: "0svh" }}
              transition={{ duration: 1.1, delay: 0.15 + i * 0.12, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* one word per line on phones, so the type stays oversized */}
              {line.split(" ").map((word) => (
                <span key={word} className="block sm:inline">{word} </span>
              ))}
            </motion.span>
          ))}
        </h1>
      </div>

      <motion.div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 mx-auto h-[60svh] max-w-2xl"
        style={{ y: reduced ? 0 : subjectY }}
      >
        <Image
          src={media.heroCutout}
          alt={`Portrait of ${profile.name}`}
          fill
          priority
          sizes="(max-width: 672px) 100vw, 672px"
          className="object-contain object-bottom"
        />
      </motion.div>

      <div className="absolute inset-x-0 bottom-0 z-30 h-32 bg-gradient-to-t from-[#12151c] to-transparent" />
      <a
        href="#about"
        className="absolute bottom-6 right-6 z-40 grid h-11 w-11 place-items-center rounded-full border border-line bg-surface/60 backdrop-blur"
        aria-label="Scroll to About"
      >
        <ArrowDown size={18} aria-hidden />
      </a>
    </section>
  );
}