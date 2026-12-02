"use client";

import { motion } from "motion/react";
import { services } from "@/lib/content";
import { inView, rise } from "@/lib/motion";

export default function Services() {
  return (
    <section id="services" className="services">
      <div className="shell">
        <motion.div className="section-head" {...inView} variants={rise}>
          <h2 className="display">Three ways we bind work together.</h2>
          <p>
            People where you need judgment. Automation where you need scale. Both, when you want them to make each other
            better.
          </p>
        </motion.div>
        <div className="service-grid">
          {services.map((service, i) => (
            <motion.article
              key={service.title}
              className="card service"
              {...inView}
              variants={rise}
              custom={i}
              whileHover={{ y: -4, transition: { duration: 0.35, ease: "easeOut" } }}
            >
              <h3>{service.title}</h3>
              <p>{service.body}</p>
              <ul>
                {service.points.map((point) => (
                  <li key={point}>
                    <span style={{ color: service.color }}>+</span>
                    {point}
                  </li>
                ))}
              </ul>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
