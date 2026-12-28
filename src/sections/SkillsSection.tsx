import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Code2, Server, Database, Layers, Cpu, Wrench, Brain } from "lucide-react";

import { PORTFOLIO } from "../data/portfolio";
import { SECTION_MOUNTED_EVENT } from "../lib/sectionMounted";

// ═══════════════════════════════════════════════════════════════
// SKILLS SECTION (lazy-loaded, below the fold)
// ═══════════════════════════════════════════════════════════════

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Code2,
  Server,
  Database,
  Layers,
  Cpu,
  Wrench,
  Brain,
};

function SkillIcon({ name }: { name: string }) {
  const Icon = ICON_MAP[name] ?? Code2;
  return <Icon className="w-5 h-5" />;
}


function SkillBar({ level, delay = 0 }: { level: number; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setIsVisible(true), delay);
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [delay]);

  return (
    <div
      ref={ref}
      className="w-full h-1 bg-ink/5 rounded-full overflow-hidden"
    >
      <motion.div
        className="h-full rounded-full"
        style={{
          background: "linear-gradient(90deg, #e8542f, #c93f1e)",
          boxShadow: "0 0 10px rgba(232, 84, 47, 0.3)",
        }}
        initial={{ width: "0%" }}
        animate={{ width: isVisible ? `${level}%` : "0%" }}
        transition={{
          duration: 1.5,
          ease: [0.16, 1, 0.3, 1],
          delay: delay / 1000,
        }}
      />
    </div>
  );
}

export default function SkillsSection() {
  useEffect(() => {
    // Let the app shell know this section exists now (scroll-spy observer).
    window.dispatchEvent(new Event(SECTION_MOUNTED_EVENT));
  }, []);

  return (
    <>
      {/* ═══ SKILLS ═══ */}
      <section
        id="skills"
        className="relative py-32 px-6 md:px-16 lg:px-28"
        style={{ borderTop: "1px solid rgb(var(--ink) / 0.04)" }}
      >
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <p className="section-label font-mono text-[#e8542f] text-[11px] tracking-[0.35em] uppercase flex items-center gap-3 mb-4">
              <span className="inline-block w-8 h-px bg-[#e8542f]" />
              Skills & Technologies
            </p>
            <h2
              className="font-display text-ink leading-none"
              style={{ fontSize: "clamp(2.5rem, 5vw, 4.5rem)" }}
            >
              My <span className="text-[#e8542f]">Toolbox</span>
            </h2>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {PORTFOLIO.skills.map((group, index) => (
              <motion.div
                key={group.category}
                className={`skill-card p-6 rounded-2xl transition-all duration-500 group hover-lift ${
                  group.category === "Frontend"
                    ? "sm:col-span-2 lg:col-span-3"
                    : ""
                }`}
                style={{
                  background:
                    "linear-gradient(145deg, rgb(var(--paper) / 0.8), rgb(var(--paper) / 0.95))",
                  border: "1px solid rgb(var(--ink) / 0.06)",
                }}
                whileHover={{
                  borderColor: "rgba(232, 84, 47, 0.15)",
                }}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{
                  duration: 0.7,
                  delay: index * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-[#e8542f] p-2 rounded-lg bg-[#e8542f]/5 group-hover:bg-[#e8542f]/10 transition-colors">
                      <SkillIcon name={group.icon} />
                    </span>
                    <h3 className="font-mono text-xs font-semibold text-ink uppercase tracking-[0.2em]">
                      {group.category}
                    </h3>
                  </div>
                  <span className="font-mono text-[10px] text-ink-soft">
                    {group.level}%
                  </span>
                </div>

                {/* Skill progress bar */}
                <SkillBar level={group.level} delay={index * 100} />

                <div className="flex flex-wrap gap-2 mt-4">
                  {group.items.map((item) => (
                    <motion.span
                      key={item}
                      className="font-mono text-[11px] px-3 py-1.5 rounded-full border text-ink-soft transition-all duration-300 cursor-default"
                      style={{
                        background: "rgb(var(--ink) / 0.03)",
                        borderColor: "rgb(var(--ink) / 0.06)",
                      }}
                      whileHover={{
                        backgroundColor: "rgba(232, 84, 47, 0.08)",
                        borderColor: "rgba(232, 84, 47, 0.2)",
                        color: "#e8542f",
                      }}
                    >
                      {item}
                    </motion.span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
