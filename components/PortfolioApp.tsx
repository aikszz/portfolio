"use client";

import { useState } from "react";
import { MotionConfig } from "framer-motion";
import About from "./About";
import ContactGuestbook from "./ContactGuestbook";
import FolderGrid from "./FolderGrid";
import Hero from "./Hero";
import Navbar from "./Navbar";
import PortfolioSection from "./PortfolioSection";
import Timeline from "./Timeline";
import { scrollToSection, useSmoothScroll } from "@/lib/scroll";
import type { CategoryId } from "@/types";

export default function PortfolioApp() {
  const [category, setCategory] = useState<CategoryId>("projects");
  useSmoothScroll();

  const openCategory = (id: CategoryId) => {
    setCategory(id);
    scrollToSection("portfolio");
  };

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#about"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent"
      >
        Skip to content
      </a>
      <Navbar />
      <main>
        <Hero />
        <About />
        <Timeline />
        <FolderGrid onSelect={openCategory} />
        <PortfolioSection active={category} onChange={setCategory} />
        <ContactGuestbook />
      </main>
    </MotionConfig>
  );
}
