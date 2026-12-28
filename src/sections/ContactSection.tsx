import { useEffect } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, Github, Linkedin, ArrowUpRight } from "lucide-react";

import { PORTFOLIO } from "../data/portfolio";
import { SECTION_MOUNTED_EVENT } from "../lib/sectionMounted";

// ═══════════════════════════════════════════════════════════════
// CONTACT SECTION (lazy-loaded, below the fold)
// ═══════════════════════════════════════════════════════════════

export default function ContactSection() {
  useEffect(() => {
    // Let the app shell know this section exists now (scroll-spy observer).
    window.dispatchEvent(new Event(SECTION_MOUNTED_EVENT));
  }, []);

  return (
    <>
      {/* ═══ CONTACT ═══ */}
      <section
        id="contact"
        className="relative py-32 px-6 md:px-16 lg:px-28"
        style={{ borderTop: "1px solid rgb(var(--ink) / 0.04)" }}
      >
        <div className="max-w-5xl mx-auto">
          <motion.div
            className="mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <p className="section-label font-mono text-[#e8542f] text-[11px] tracking-[0.35em] uppercase flex items-center gap-3 mb-4">
              <span className="inline-block w-8 h-px bg-[#e8542f]" />
              Let's Talk
            </p>
            <h2
              className="font-display text-ink leading-none"
              style={{ fontSize: "clamp(2.5rem, 5vw, 4.5rem)" }}
            >
              Get In <span className="text-[#e8542f]">Touch</span>
            </h2>
          </motion.div>

          {/* Info cards */}
          <div className="contact-info grid md:grid-cols-2 gap-4">
            {[
              {
                Icon: Mail,
                label: "Email",
                value: PORTFOLIO.contact.email,
                href: `mailto:${PORTFOLIO.contact.email}`,
              },
              {
                Icon: Phone,
                label: "Phone",
                value: PORTFOLIO.contact.phone,
                href: `tel:${PORTFOLIO.contact.phone}`,
              },
              {
                Icon: Github,
                label: "GitHub",
                value: "Devasish Chaudhary",
                href: PORTFOLIO.contact.github,
              },
              {
                Icon: Linkedin,
                label: "LinkedIn",
                value: "Devasish Chaudhary",
                href: PORTFOLIO.contact.linkedin,
              },
            ].map(({ Icon, label, value, href }, i) => (
              <motion.a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 p-5 rounded-2xl group transition-all duration-300 hover-lift min-w-0"
                style={{
                  background:
                    "linear-gradient(145deg, rgb(var(--paper) / 0.8), rgb(var(--paper) / 0.95))",
                  border: "1px solid rgb(var(--ink) / 0.06)",
                }}
                initial={{ opacity: 0, x: -40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                whileHover={{
                  borderColor: "rgba(232, 84, 47, 0.2)",
                }}
              >
                <span className="w-12 h-12 rounded-xl bg-[#e8542f]/8 flex items-center justify-center shrink-0 group-hover:bg-[#e8542f]/15 transition-colors">
                  <Icon className="w-5 h-5 text-[#e8542f]" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-mono text-[10px] text-ink-soft uppercase tracking-widest mb-1">
                    {label}
                  </div>
                  <div className="text-sm text-ink group-hover:text-[#e8542f] transition-colors truncate">
                    {value}
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-ink-soft ml-auto shrink-0 group-hover:text-[#e8542f] transition-colors" />
              </motion.a>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
