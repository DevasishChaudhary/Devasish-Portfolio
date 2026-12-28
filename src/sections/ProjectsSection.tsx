import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import gsap from "gsap";
import { Github, ExternalLink, Star, X, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";

import { PORTFOLIO } from "../data/portfolio";
import { SECTION_MOUNTED_EVENT } from "../lib/sectionMounted";

type Project = (typeof PORTFOLIO.projects)[0];

const PAGE_SIZE = 6;

// ═══════════════════════════════════════════════════════════════
// PROJECT DETAIL MODAL
// ═══════════════════════════════════════════════════════════════

function ProjectModal({
  project,
  index,
  onClose,
}: {
  project: Project;
  index: number;
  onClose: () => void;
}) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handler);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.07, delayChildren: 0.2 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { ease: [0.16, 1, 0.3, 1] as [number,number,number,number], duration: 0.6 },
    },
  };

  return (
    <>
      {/* Backdrop */}
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35 }}
        style={{ backdropFilter: "blur(18px)", background: "rgba(0,0,0,0.65)" }}
        onClick={onClose}
      >
        {/* Floating ambient particles */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full pointer-events-none"
            style={{
              width: `${60 + i * 30}px`,
              height: `${60 + i * 30}px`,
              background: `radial-gradient(circle, rgba(232,84,47,${0.08 - i * 0.01}), transparent 70%)`,
              left: `${10 + i * 14}%`,
              top: `${20 + (i % 3) * 20}%`,
            }}
            animate={{ y: [0, -20, 0], x: [0, 10, 0], scale: [1, 1.1, 1] }}
            transition={{ duration: 4 + i, repeat: Infinity, ease: "easeInOut", delay: i * 0.4 }}
          />
        ))}

        {/* Modal card */}
        <motion.div
          className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl"
          style={{
            background: "linear-gradient(160deg, rgb(var(--paper) / 0.98) 0%, rgb(var(--paper) / 0.96) 100%)",
            border: "1px solid rgb(var(--ink) / 0.08)",
            boxShadow: "0 0 0 1px rgba(232,84,47,0.12), 0 40px 100px -20px rgba(0,0,0,0.6), 0 0 80px -10px rgba(232,84,47,0.15)",
          }}
          initial={{ opacity: 0, scale: 0.7, y: 60, rotateX: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 40, rotateX: -4, filter: "blur(8px)" }}
          transition={{ type: "spring", damping: 22, stiffness: 280, mass: 0.8 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Animated shimmer header strip */}
          <div
            className="absolute top-0 left-0 right-0 h-[3px] rounded-t-3xl"
            style={{
              background: "linear-gradient(90deg, transparent, #e8542f, #ff8c5a, #e8542f, transparent)",
              backgroundSize: "200% 100%",
              animation: "shimmer 2.5s linear infinite",
            }}
          />

          {/* Noise texture */}
          <div
            className="absolute inset-0 rounded-3xl pointer-events-none opacity-[0.025]"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
            }}
          />

          {/* Close button */}
          <motion.button
            className="absolute top-5 right-5 z-20 p-2 rounded-xl text-ink-soft hover:text-ink transition-colors"
            style={{ background: "rgb(var(--ink) / 0.06)" }}
            onClick={onClose}
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
          >
            <X className="w-4 h-4" />
          </motion.button>

          {/* Content */}
          <motion.div
            className="p-8 md:p-10"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Top row */}
            <motion.div variants={itemVariants} className="flex items-center gap-3 mb-6">
              <span className="font-mono text-[#e8542f] text-xs tracking-widest">
                {String(index + 1).padStart(2, "0")}
              </span>
              {project.featured && (
                <span className="flex items-center gap-1.5 text-[10px] text-[#e8542f]/70 font-mono uppercase tracking-wider px-2.5 py-1 rounded-full border border-[#e8542f]/20 bg-[#e8542f]/[0.05]">
                  <Star className="w-3 h-3" />
                  Featured
                </span>
              )}
              {project.isLive && (
                <span className="flex items-center gap-1.5 ml-auto">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#e8542f] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#e8542f]" />
                  </span>
                  <span className="font-mono text-[10px] text-[#e8542f]">Live</span>
                </span>
              )}
            </motion.div>

            {/* Title */}
            <motion.h2
              variants={itemVariants}
              className="font-display text-ink leading-tight mb-4"
              style={{ fontSize: "clamp(1.8rem, 4vw, 2.6rem)" }}
            >
              {project.title}
            </motion.h2>

            {/* Divider */}
            <motion.div
              variants={itemVariants}
              className="h-px mb-6"
              style={{ background: "linear-gradient(90deg, rgba(232,84,47,0.4), transparent)" }}
            />

            {/* Full description */}
            <motion.p variants={itemVariants} className="text-ink-soft text-base leading-relaxed mb-8">
              {project.description}
            </motion.p>

            {/* Tech stack */}
            <motion.div variants={itemVariants} className="mb-8">
              <p className="font-mono text-[10px] text-ink-soft/50 uppercase tracking-widest mb-3">
                Tech Stack
              </p>
              <div className="flex flex-wrap gap-2">
                {project.tech.map((t, i) => (
                  <motion.span
                    key={t}
                    className="font-mono text-xs px-3 py-1.5 rounded-full bg-ink/[0.04] text-ink-soft border border-ink/[0.06] hover:border-[#e8542f]/40 hover:text-[#e8542f] transition-all duration-200"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + i * 0.04, ease: [0.16, 1, 0.3, 1], duration: 0.4 }}
                    whileHover={{ scale: 1.05 }}
                  >
                    {t}
                  </motion.span>
                ))}
              </div>
            </motion.div>

            {/* Year + CTAs */}
            <motion.div variants={itemVariants} className="flex items-center justify-between flex-wrap gap-4">
              <span className="font-mono text-xs text-ink-soft/50">{project.year}</span>
              <div className="flex gap-3">
                <motion.a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 font-mono text-xs px-4 py-2.5 rounded-xl text-ink-soft border border-ink/[0.1] hover:border-ink/30 hover:text-ink transition-all duration-200"
                  style={{ background: "rgb(var(--ink) / 0.03)" }}
                  whileHover={{ scale: 1.04, y: -1 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <Github className="w-3.5 h-3.5" />
                  GitHub
                </motion.a>
                {project.isLive && (
                  <motion.a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 font-mono text-xs px-4 py-2.5 rounded-xl text-white transition-all duration-200"
                    style={{
                      background: "linear-gradient(135deg, #e8542f, #c93f1e)",
                      boxShadow: "0 4px 20px rgba(232,84,47,0.35)",
                    }}
                    whileHover={{ scale: 1.04, y: -1 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    View Live
                  </motion.a>
                )}
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════
// PROJECT CARD (Enhanced 3D Tilt + click to expand)
// ═══════════════════════════════════════════════════════════════

function ProjectCard({
  project,
  index,
  onOpen,
  skipEntrance,
}: {
  project: Project;
  index: number;
  onOpen: () => void;
  skipEntrance: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const onMove = useCallback((e: React.MouseEvent) => {
    const card = cardRef.current;
    const wrap = wrapRef.current;
    if (!card || !wrap) return;
    const { left, top, width, height } = wrap.getBoundingClientRect();
    const x = (e.clientX - left) / width - 0.5;
    const y = (e.clientY - top) / height - 0.5;
    gsap.to(card, {
      rotateY: x * 10,
      rotateX: -y * 10,
      duration: 0.4,
      ease: "power2.out",
      transformPerspective: 1000,
    });
  }, []);

  const onLeave = useCallback(() => {
    setIsHovered(false);
    gsap.to(cardRef.current, {
      rotateY: 0,
      rotateX: 0,
      duration: 0.35,
      ease: "power3.out",
      transformPerspective: 1000,
    });
  }, []);

  return (
    <motion.div
      ref={wrapRef}
      onMouseMove={onMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={onLeave}
      className="h-full"
      initial={skipEntrance ? false : { opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.7, delay: (index % PAGE_SIZE) * 0.1, ease: [0.16, 1, 0.3, 1] }}
    >
      <div
        ref={cardRef}
        className="project-card relative h-full rounded-2xl p-6 overflow-hidden group flex flex-col"
        style={{
          transformStyle: "preserve-3d",
          background: "linear-gradient(145deg, rgb(var(--paper) / 0.9), rgb(var(--paper) / 0.95))",
          border: "1px solid rgb(var(--ink) / 0.06)",
          cursor: "pointer",
        }}
        onClick={onOpen}
      >
        {/* Animated border gradient */}
        <div
          className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
          style={{
            background: "linear-gradient(135deg, rgba(232, 84, 47,0.2), transparent 50%, rgba(79,70,229,0.15))",
            padding: "1px",
          }}
        />

        {/* Shine effect */}
        <div className="card-shine rounded-2xl" />

        {/* Glow on hover */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              className="absolute inset-0 rounded-2xl pointer-events-none"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              style={{ background: "radial-gradient(circle at 50% 0%, rgba(232, 84, 47,0.08), transparent 60%)" }}
            />
          )}
        </AnimatePresence>

        {/* Header */}
        <div className="relative z-10 flex items-start justify-between mb-5">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[#e8542f] text-xs tracking-widest">
              {String(index + 1).padStart(2, "0")}
            </span>
            {project.featured && (
              <span className="flex items-center gap-1 text-[10px] text-[#e8542f]/60 font-mono uppercase tracking-wider">
                <Star className="w-3 h-3" />
                Featured
              </span>
            )}
          </div>
          <div className="flex gap-3">
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink-soft hover:text-ink transition-colors duration-200 p-1 rounded-lg hover:bg-ink/5"
              onClick={(e) => e.stopPropagation()}
            >
              <Github className="w-4 h-4" />
            </a>
            {project.isLive && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink-soft hover:text-[#e8542f] transition-colors duration-200 p-1 rounded-lg hover:bg-ink/5"
                onClick={(e) => e.stopPropagation()}
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>

        {/* Content */}
        <h3 className="relative z-10 font-semibold text-ink text-xl mb-3 group-hover:text-[#e8542f] transition-colors duration-300">
          {project.title}
        </h3>
        <p
          className="relative z-10 text-ink-soft text-sm leading-relaxed mb-5 flex-grow"
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 4,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            minHeight: "5.5rem",
          }}
        >
          {project.description}
        </p>

        {/* Tech stack */}
        <div className="relative z-10 flex flex-wrap gap-2 mb-4">
          {project.tech.slice(0, 5).map((t) => (
            <span
              key={t}
              className="font-mono text-[10px] px-2.5 py-1 rounded-full bg-ink/[0.04] text-ink-soft border border-ink/[0.06] hover:border-[#e8542f]/30 hover:text-[#e8542f] transition-all duration-200"
            >
              {t}
            </span>
          ))}
          {project.tech.length > 5 && (
            <span className="font-mono text-[10px] px-2.5 py-1 rounded-full text-ink-soft">
              +{project.tech.length - 5}
            </span>
          )}
        </div>

        {/* Year + hint */}
        <div className="relative z-10 flex items-center justify-between">
          <span className="font-mono text-[10px] text-ink-soft">{project.year}</span>
          <div className="flex items-center gap-3">
            {project.isLive && (
              <span className="flex items-center gap-1.5">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#e8542f] opacity-75" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#e8542f]" />
                </span>
                <span className="font-mono text-[10px] text-[#e8542f]">Live</span>
              </span>
            )}
            <span className="font-mono text-[9px] text-ink-soft/40 group-hover:text-[#e8542f]/60 transition-colors duration-300 flex items-center gap-1">
              <ArrowUpRight className="w-3 h-3" />
              Details
            </span>
          </div>
        </div>

        {/* Bottom accent line */}
        <div
          className="absolute bottom-0 left-0 h-[2px] w-0 group-hover:w-full transition-all duration-700 ease-out"
          style={{ background: "linear-gradient(90deg, #e8542f, #c93f1e, transparent)" }}
        />
      </div>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════
// SECTION
// ═══════════════════════════════════════════════════════════════

export default function ProjectsSection() {
  const [selected, setSelected] = useState<{ project: Project; index: number } | null>(null);
  // dir: 1 next, -1 previous, 0 = never paged (first load keeps the normal card entrance)
  const [[page, dir], setPage] = useState<[number, number]>([0, 0]);
  const vortexRef = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const gridInView = useInView(gridRef, { amount: 0.15 });
  const pageCount = Math.ceil(PORTFOLIO.projects.length / PAGE_SIZE);
  const showArrows = pageCount > 1 && gridInView && !selected;

  // Screen point of the arrow on that side (falls back to the screen edge if arrows are hidden)
  const holeAt = (d: number) => {
    const el = document.querySelector<HTMLElement>(`[data-page-arrow="${d}"]`);
    if (el) {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    return { x: d > 0 ? window.innerWidth - 48 : 48, y: window.innerHeight / 2 };
  };

  // Items sorted nearest-first to a point, with their offset to it
  const offsetsTo = (pt: { x: number; y: number }) =>
    gsap.utils
      .toArray<HTMLElement>(".bh-item", gridRef.current)
      .map((el) => {
        const r = el.getBoundingClientRect();
        const dx = pt.x - (r.left + r.width / 2);
        const dy = pt.y - (r.top + r.height / 2);
        return { el, dx, dy, dist: Math.hypot(dx, dy) };
      })
      .sort((a, b) => a.dist - b.dist);

  const goTo = (next: number) => {
    if (busy.current || next === page) return;
    busy.current = true;
    const d = next > page ? 1 : -1;
    const finish = () => {
      setPage([next, d]);
      // a shorter page can leave the user scrolled past the grid, so bring its top back into view
      const grid = gridRef.current;
      if (grid && grid.getBoundingClientRect().top < 0) grid.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();

    // ── Black hole: the clicked arrow swallows every card ──
    const hole = holeAt(d);
    const tl = gsap.timeline({ onComplete: finish });
    tl.set(vortexRef.current, { left: hole.x, top: hole.y, xPercent: -50, yPercent: -50 })
      .fromTo(vortexRef.current, { scale: 0, opacity: 0, rotate: 0 }, { scale: 1, opacity: 1, rotate: -270, duration: 0.8, ease: "power2.out" }, 0);
    offsetsTo(hole).forEach(({ el, dx, dy }, k) => {
      const t = 0.12 + k * 0.07;
      // different easing on x and y bends the straight line into an inward spiral
      tl.to(el, { x: dx, duration: 0.75, ease: "power2.in" }, t)
        .to(el, { y: dy, duration: 0.75, ease: "power4.in" }, t)
        .to(el, { scale: 0.02, rotation: -d * (220 + k * 30), skewX: d * 12, filter: "blur(6px)", duration: 0.75, ease: "power3.in" }, t)
        .to(el, { opacity: 0, duration: 0.2, ease: "power1.in" }, t + 0.55);
    });
    // gulp, then collapse
    tl.to(vortexRef.current, { scale: 1.35, duration: 0.14, ease: "power1.out" })
      .to(vortexRef.current, { scale: 0, opacity: 0, rotate: "-=200", duration: 0.32, ease: "back.in(2)" });
  };

  // ── White hole: the new page's cards spin out of the opposite arrow ──
  useLayoutEffect(() => {
    if (dir === 0) return;
    const items = offsetsTo(holeAt(-dir));
    if (!items.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      busy.current = false;
      return;
    }
    const src = holeAt(-dir);
    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(items.map((i) => i.el), { clearProps: "transform,filter,opacity" });
        busy.current = false;
      },
    });
    tl.set(vortexRef.current, { left: src.x, top: src.y, xPercent: -50, yPercent: -50 })
      .fromTo(vortexRef.current, { scale: 0, opacity: 0, rotate: 0 }, { scale: 1, opacity: 1, rotate: 200, duration: 0.35, ease: "back.out(2)" }, 0);
    items.forEach(({ el, dx, dy }, k) => {
      tl.fromTo(
        el,
        { x: dx, y: dy, scale: 0.02, rotation: dir * (200 + k * 30), skewX: -dir * 12, filter: "blur(6px)", opacity: 0 },
        { x: 0, y: 0, scale: 1, rotation: 0, skewX: 0, filter: "blur(0px)", opacity: 1, duration: 0.85, ease: "power3.out" },
        0.15 + k * 0.07,
      );
    });
    tl.to(vortexRef.current, { scale: 0, opacity: 0, rotate: "+=200", duration: 0.45, ease: "power2.in" }, 0.15 + items.length * 0.07);
    return () => {
      tl.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  useEffect(() => {
    window.dispatchEvent(new Event(SECTION_MOUNTED_EVENT));
  }, []);

  return (
    <>
      {/* ═══ PROJECTS ═══ */}
      <section
        id="projects"
        className="relative py-32 px-6 md:px-16 lg:px-28"
        style={{ borderTop: "1px solid rgb(var(--ink) / 0.04)" }}
      >
        {/* Grid background */}
        <div className="absolute inset-0 grid-bg opacity-20 pointer-events-none" />

        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div
            className="mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <p className="section-label font-mono text-[#e8542f] text-[11px] tracking-[0.35em] uppercase flex items-center gap-3 mb-4">
              <span className="inline-block w-8 h-px bg-[#e8542f]" />
              Selected Work
            </p>
            <h2
              className="font-display text-ink leading-none"
              style={{ fontSize: "clamp(2.5rem, 5vw, 4.5rem)" }}
            >
              Featured <span className="text-[#e8542f]">Projects</span>
            </h2>
          </motion.div>

          <div ref={gridRef} className="scroll-mt-28">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {PORTFOLIO.projects.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map((project, j) => {
                const i = page * PAGE_SIZE + j;
                return (
                  <div key={project.title} className="bh-item will-change-transform">
                    <ProjectCard
                      project={project}
                      index={i}
                      skipEntrance={dir !== 0}
                      onOpen={() => setSelected({ project, index: i })}
                    />
                  </div>
                );
              })}
            </div>

            {pageCount > 1 && (
              <div className="mt-12 flex items-center justify-center gap-5">
                <span className="relative w-6 h-4 overflow-hidden font-mono text-[11px] text-[#e8542f] text-right">
                  <AnimatePresence mode="popLayout" custom={dir}>
                    <motion.span
                      key={page}
                      className="absolute right-0"
                      initial={{ y: dir * 16, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: dir * -16, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    >
                      {String(page + 1).padStart(2, "0")}
                    </motion.span>
                  </AnimatePresence>
                </span>
                <div className="flex items-center gap-2">
                  {Array.from({ length: pageCount }, (_, p) => (
                    <button
                      key={p}
                      aria-label={`Go to page ${p + 1}`}
                      onClick={() => p !== page && goTo(p)}
                      className="relative h-1.5 w-8 rounded-full bg-ink/[0.08] hover:bg-ink/[0.16] transition-colors duration-200 overflow-hidden"
                    >
                      {p === page && (
                        <motion.span
                          layoutId="project-page-dot"
                          className="absolute inset-0 rounded-full"
                          style={{ background: "linear-gradient(90deg, #e8542f, #ff8c5a)", boxShadow: "0 0 12px rgba(232,84,47,0.6)" }}
                          transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        />
                      )}
                    </button>
                  ))}
                </div>
                <span className="w-6 font-mono text-[11px] text-ink-soft/50">
                  {String(pageCount).padStart(2, "0")}
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ═══ BLACK HOLE (positioned and driven by GSAP in goTo) ═══ */}
      <div ref={vortexRef} className="fixed z-30 w-56 h-56 pointer-events-none" style={{ left: 0, top: 0, opacity: 0 }}>
        {/* accretion disk */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "conic-gradient(from 0deg, transparent, rgba(232,84,47,0.9), transparent 25%, rgba(255,140,90,0.75), transparent 50%, rgba(232,84,47,0.9), transparent 75%, rgba(255,140,90,0.75), transparent)",
            filter: "blur(10px)",
          }}
        />
        {/* event horizon */}
        <div
          className="absolute inset-[28%] rounded-full"
          style={{
            background: "radial-gradient(circle, #000 45%, rgba(0,0,0,0.85) 62%, transparent 72%)",
            boxShadow: "0 0 50px 12px rgba(232,84,47,0.45), inset 0 0 20px rgba(232,84,47,0.6)",
          }}
        />
      </div>

      {/* ═══ PAGE ARROWS (fixed to viewport while the grid is on screen) ═══ */}
      <AnimatePresence>
        {showArrows &&
          ([
            { dir: -1, side: "left-3 md:left-6", Icon: ChevronLeft, label: "Previous projects" },
            { dir: 1, side: "right-3 md:right-6", Icon: ChevronRight, label: "Next projects" },
          ] as const).map(({ dir: arrowDir, side, Icon, label }) => {
            const next = page + arrowDir;
            const disabled = next < 0 || next >= pageCount;
            return (
              <motion.button
                key={arrowDir}
                data-page-arrow={arrowDir}
                aria-label={label}
                disabled={disabled}
                onClick={() => goTo(next)}
                className={`page-arrow group fixed top-1/2 ${side} z-40 w-12 h-12 rounded-full flex items-center justify-center text-ink-soft backdrop-blur-md disabled:cursor-not-allowed`}
                style={{
                  y: "-50%",
                  background: "rgb(var(--paper) / 0.75)",
                  border: "1px solid rgb(var(--ink) / 0.08)",
                  boxShadow: "0 10px 30px -10px rgba(0,0,0,0.35)",
                }}
                initial={{ opacity: 0, x: arrowDir * 40, scale: 0.6 }}
                animate={{ opacity: disabled ? 0.3 : 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: arrowDir * 40, scale: 0.6 }}
                whileHover={disabled ? undefined : { scale: 1.12 }}
                whileTap={disabled ? undefined : { scale: 0.9 }}
                transition={{ type: "spring", stiffness: 300, damping: 22 }}
              >
                {/* Spinning orange ring + gradient fill on hover */}
                {!disabled && (
                  <>
                    <span className="page-arrow-ring absolute -inset-[2px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <span
                      className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      style={{ background: "linear-gradient(135deg, #e8542f, #c93f1e)", boxShadow: "0 0 30px rgba(232,84,47,0.5)" }}
                    />
                    {/* Soft pulse to hint there's more to see */}
                    <span className="absolute inset-0 rounded-full border border-[#e8542f]/50 animate-[arrowPulse_2.4s_ease-out_infinite] group-hover:hidden" />
                  </>
                )}
                <motion.span
                  className="relative z-10 group-hover:text-white transition-colors duration-200"
                  animate={disabled ? { x: 0 } : { x: [0, arrowDir * 3, 0] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Icon className="w-5 h-5" />
                </motion.span>
              </motion.button>
            );
          })}
      </AnimatePresence>

      {/* ═══ MODAL (portalled via AnimatePresence) ═══ */}
      <AnimatePresence>
        {selected && (
          <ProjectModal
            project={selected.project}
            index={selected.index}
            onClose={() => setSelected(null)}
          />
        )}
      </AnimatePresence>

      {/* Shimmer keyframe */}
      <style>{`
        @keyframes shimmer {
          0%   { background-position: -200% center; }
          100% { background-position:  200% center; }
        }
        @keyframes arrowPulse {
          0%   { transform: scale(1);   opacity: 0.7; }
          100% { transform: scale(1.6); opacity: 0; }
        }
        @keyframes arrowSpin { to { transform: rotate(360deg); } }
        .page-arrow-ring {
          background: conic-gradient(from 0deg, transparent, #e8542f, #ff8c5a, transparent 60%);
          animation: arrowSpin 1.6s linear infinite;
          -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1px));
                  mask: radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1px));
        }
      `}</style>
    </>
  );
}
