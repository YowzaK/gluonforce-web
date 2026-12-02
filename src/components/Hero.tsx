"use client";

import { Fragment, useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { nav, nodes } from "@/lib/content";
import { EASE } from "@/lib/motion";
import HeroAtom from "./HeroAtom";
import Logo from "./Logo";

const HEADLINE = ["The", "force", "that", "binds", "world", "class", "teams."];

// Page-load sequence: header, headline words, lede, actions, footnotes
const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, ease: EASE, delay },
});

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  // As the hero scrolls away the atom recedes: it drifts down and shrinks
  // toward its centre, which keeps its callout clear of the footnotes.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const atomY = useTransform(scrollYProgress, [0, 1], [0, 50]);
  const atomScale = useTransform(scrollYProgress, [0, 1], [1, 0.9]);

  // The copy only starts to fade once it is leaving the top of the viewport
  const { scrollYProgress: copyExit } = useScroll({ target: copyRef, offset: ["start start", "end start"] });
  const copyOpacity = useTransform(copyExit, [0, 1], [1, 0.15]);

  return (
    <section ref={ref} id="top" className="hero">
      <motion.div
        className="hero-atom"
        style={reduce ? undefined : { y: atomY, scale: atomScale }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.8, ease: "easeOut", delay: 0.2 }}
      >
        <HeroAtom />
      </motion.div>

      <motion.header
        className="shell hero-header"
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: EASE }}
      >
        <a href="#top" className="brand">
          <Logo size={38} color="var(--accent)" />
          <span className="wordmark">GLUON FORCE</span>
        </a>
        <nav className="nav" aria-label="Main">
          {nav.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <motion.a href="#contact" className="btn btn--sm" whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
          Book a call
        </motion.a>
      </motion.header>

      <div className="shell hero-inner">
        <motion.div ref={copyRef} className="hero-copy" style={reduce ? undefined : { opacity: copyOpacity }}>
          <h1 className="hero-title">
            {HEADLINE.map((word, i) => (
              <Fragment key={word}>
                {i > 0 && " "}
                <span className="word-mask">
                  <motion.span
                    className={word === "binds" ? "word accent" : "word"}
                    initial={{ y: "115%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 1, ease: EASE, delay: 0.25 + i * 0.07 }}
                  >
                    {word}
                  </motion.span>
                </span>
              </Fragment>
            ))}
          </h1>
          <motion.p className="hero-lede" {...fadeUp(0.8)}>
            Gluon Force connects global companies with Sri Lanka’s best engineers, analysts and operators — and builds
            the AI workflows that let them move faster together.
          </motion.p>
          <motion.div className="hero-actions" {...fadeUp(0.95)}>
            <motion.a href="#contact" className="btn btn--primary" whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
              Hire Sri Lankan talent
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path
                  d="M3 8h10M9 4l4 4-4 4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </motion.a>
            <motion.a href="#services" className="btn" whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
              Automate a workflow
            </motion.a>
          </motion.div>
        </motion.div>
      </div>

      {/* The atom's node labels are drawn on canvas; this is their text equivalent */}
      <ul className="sr-only">
        {nodes.map((node) => (
          <li key={node.title}>
            {node.title}: {node.body}
          </li>
        ))}
      </ul>

      <motion.div
        className="shell hero-foot"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, delay: 1.3 }}
      >
        <span>Colombo UTC+05:30 ⟷ the world</span>
        <span>Hover a node · drag to spin</span>
      </motion.div>
    </section>
  );
}
