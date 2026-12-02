"use client";

import { motion, type Variants } from "motion/react";
import { steps } from "@/lib/content";
import { EASE, inView, rise } from "@/lib/motion";

// Each step's top rule draws in from the left as the step arrives
const rule: Variants = {
  hidden: { scaleX: 0 },
  show: (i: number = 0) => ({
    scaleX: 1,
    transition: { duration: 1.1, ease: EASE, delay: 0.2 + i * 0.12 },
  }),
};

export default function Process() {
  return (
    <section id="process" className="process">
      <div className="shell">
        <motion.div className="process-head" {...inView} variants={rise}>
          <p className="eyebrow">How it works</p>
          <h2 className="display">From first call to fused team.</h2>
        </motion.div>
        <ol className="steps">
          {steps.map((step, i) => (
            <motion.li key={step.n} className="step" {...inView} variants={rise} custom={i}>
              <motion.span className="step-rule" variants={rule} custom={i} />
              <span className="step-n">{step.n}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
