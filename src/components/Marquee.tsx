"use client";

import { motion } from "motion/react";
import { roles } from "@/lib/content";

export default function Marquee() {
  return (
    <div className="marquee" role="region" aria-label="Roles we place">
      {/* Two identical groups; sliding the track by half its width loops seamlessly */}
      <motion.div
        className="marquee-track"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 38, ease: "linear", repeat: Infinity }}
      >
        {[0, 1].map((group) => (
          <div key={group} className="marquee-group" aria-hidden={group === 1}>
            {roles.map((role) => (
              <span key={role} className="marquee-item">
                {role}
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
