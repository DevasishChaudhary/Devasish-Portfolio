import { useEffect } from "react";
import { motion } from "framer-motion";
import { MapPin, Globe } from "lucide-react";

import { PORTFOLIO } from "../data/portfolio";
import { SECTION_MOUNTED_EVENT } from "../lib/sectionMounted";

// ═══════════════════════════════════════════════════════════════
// ABOUT SECTION (lazy-loaded, below the fold)
// ═══════════════════════════════════════════════════════════════

export default function AboutSection() {
  useEffect(() => {
    // Let the app shell know this section exists now (scroll-spy observer).
    window.dispatchEvent(new Event(SECTION_MOUNTED_EVENT));
  }, []);

  return (
    <>
      {/* ═══ ABOUT ═══ */}
      <section
        id="about"
        className="relative py-32 px-6 md:px-16 lg:px-28"
        style={{ borderTop: "1px solid rgb(var(--ink) / 0.04)" }}
      >
        {/* Decorative background */}
        <div className="absolute inset-0 hex-pattern opacity-30 pointer-events-none" />

        <div className="max-w-6xl mx-auto relative z-10">
          <div className="about-text space-y-8 max-w-3xl">
            <motion.p
              className="section-label font-mono text-[#e8542f] text-[11px] tracking-[0.35em] uppercase flex items-center gap-3"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-block w-8 h-px bg-[#e8542f]" />
              About Me
            </motion.p>

            <motion.h2
              className="font-display text-ink leading-none"
              style={{ fontSize: "clamp(2.5rem, 5vw, 4.5rem)" }}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.1 }}
            >
              Crafting Digital
              <br />
              <span className="text-[#e8542f]">Experiences</span>
            </motion.h2>

            <motion.p
              className="text-ink-soft leading-[1.9] text-base"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              {PORTFOLIO.about}
            </motion.p>

            <motion.div
              className="font-mono text-sm text-ink-soft flex items-center gap-2"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <MapPin className="w-4 h-4 text-[#e8542f]" />
              {PORTFOLIO.location}
              <span className="mx-2 text-ink-soft">|</span>
              <Globe className="w-4 h-4 text-[#e8542f]" />
              <span>Open to remote</span>
            </motion.div>

            {/* Stats cards */}
            <motion.div
              className="grid grid-cols-3 gap-4 pt-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              {PORTFOLIO.stats.map((s) => (
                <div
                  key={s.label}
                  className="about-card flex flex-col items-center justify-center p-5 rounded-2xl hover-lift"
                  style={{
                    background:
                      "linear-gradient(145deg, rgb(var(--paper) / 0.8), rgb(var(--paper) / 0.9))",
                    border: "1px solid rgb(var(--ink) / 0.06)",
                  }}
                >
                  <span className="font-display text-[2.5rem] text-[#e8542f] leading-none">
                    {s.value}
                  </span>
                  <span className="font-mono text-[9px] text-ink-soft uppercase tracking-widest mt-2 text-center">
                    {s.label}
                  </span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
