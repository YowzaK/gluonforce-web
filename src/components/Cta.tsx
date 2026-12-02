"use client";

import { motion, type Variants } from "motion/react";
import { EASE, inView, rise } from "@/lib/motion";
import ContactFlow from "./ContactFlow";
import Logo from "./Logo";

const mark: Variants = {
  hidden: { opacity: 0, scale: 0.7, rotate: -40 },
  show: { opacity: 1, scale: 1, rotate: 0, transition: { duration: 1.2, ease: EASE } },
};

export default function Cta() {
  return (
    <section id="contact" className="cta">
      <div className="shell">
        <motion.div {...inView} variants={mark}>
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 7, ease: "easeInOut", repeat: Infinity }}
          >
            <Logo size={140} color="var(--accent)" />
          </motion.div>
        </motion.div>
        <motion.h2 className="cta-title" {...inView} variants={rise}>
          Let’s create something <span className="accent">great.</span>
        </motion.h2>
        <motion.p className="cta-lede" {...inView} variants={rise}>
          Answer a few quick questions and we’ll take it from there. It takes under a minute.
        </motion.p>
        <motion.div className="cta-panel" {...inView} variants={rise}>
          <ContactFlow />
        </motion.div>
      </div>
    </section>
  );
}
