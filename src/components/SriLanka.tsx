"use client";

import { motion } from "motion/react";
import { clients, whyLanka } from "@/lib/content";
import { inView, rise } from "@/lib/motion";
import Flag from "./Flag";
import Globe from "./Globe";

export default function SriLanka() {
  return (
    <section id="srilanka" className="srilanka">
      <div className="shell">
        <div className="srilanka-grid">
          <Globe />
          <motion.div {...inView} variants={rise}>
            <p className="eyebrow">Who we work with</p>
            <h2 className="display">Built in Sri Lanka. Working across the world.</h2>
            <p className="srilanka-lede">
              Our teams work from Sri Lanka for clients in the United Kingdom, the United States and Malaysia. The island is a big
              part of why that works.
            </p>
            <ul className="why-list">
              {whyLanka.map((w) => (
                <li key={w.title}>
                  <strong>{w.title}</strong>
                  <span>{w.body}</span>
                </li>
              ))}
            </ul>
            <ul className="client-list" aria-label="Client locations">
              {clients.map((c) => (
                <li key={c.country}>
                  <Flag code={c.flag} />
                  {c.country}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
