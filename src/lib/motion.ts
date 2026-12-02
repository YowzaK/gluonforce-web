import type { Variants } from "motion/react";

export const EASE = [0.22, 1, 0.36, 1] as const;

// Scroll reveal: rise out of a soft blur. `custom` is the item's index in
// its row, so siblings arrive one after another.
export const rise: Variants = {
  hidden: { opacity: 0, y: 48, filter: "blur(6px)" },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.9, ease: EASE, delay: i * 0.12 },
  }),
};

// Spread onto a motion element to play its variants once as it scrolls in
export const inView = {
  initial: "hidden",
  whileInView: "show",
  viewport: { once: true, margin: "0px 0px -12% 0px" },
} as const;
