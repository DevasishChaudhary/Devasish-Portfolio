import { useState, useEffect, useRef, Suspense, lazy } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  AnimatePresence,
} from "framer-motion";
import {
  Github,
  Linkedin,
  Mail,
  Download,
  Menu,
  X,
  Code2,
  ChevronRight,
  Sparkles,
  Zap,
  Sun,
  Moon,
} from "lucide-react";
import { useTheme } from "next-themes";

// Components
import ParticleCanvas from "./components/ParticleCanvas";
import CustomCursor from "./components/CustomCursor";
import LoadingScreen from "./components/LoadingScreen";
import TextScramble from "./components/TextScramble";
import MagneticButton from "./components/MagneticButton";

// Hooks
import { useLenis } from "./hooks/useLenis";
import { useMousePosition } from "./hooks/useMousePosition";

// Data
import { PORTFOLIO } from "./data/portfolio";

// Shared event used to wire up sections after they hydrate
import { SECTION_MOUNTED_EVENT } from "./lib/sectionMounted";

// Below-the-fold sections are code-split so the hero can paint first while
// the lower sections stream in right afterwards.
const AboutSection = lazy(() => import("./sections/AboutSection"));
const SkillsSection = lazy(() => import("./sections/SkillsSection"));
const ProjectsSection = lazy(() => import("./sections/ProjectsSection"));
const ContactSection = lazy(() => import("./sections/ContactSection"));

gsap.registerPlugin(ScrollTrigger);
// ═══════════════════════════════════════════════════════════════
// THEME TOGGLE
// ═══════════════════════════════════════════════════════════════

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  const btnRef = useRef<HTMLButtonElement>(null);
  const iconRef = useRef<HTMLSpanElement>(null);

  const handleToggle = () => {
    const nextTheme = dark ? "light" : "dark";

    // Animate icon via direct DOM — zero React re-render
    const icon = iconRef.current;
    if (icon) {
      icon.classList.add("theme-icon-spin");
      setTimeout(() => icon.classList.remove("theme-icon-spin"), 480);
    }

    // Use View Transitions API for circular ripple reveal
    if (!document.startViewTransition) {
      setTheme(nextTheme);
      return;
    }

    const btn = btnRef.current;
    const rect = btn?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;

    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const vt = document.startViewTransition(() => {
      setTheme(nextTheme);
    });

    // Always expand the NEW theme snapshot on top — never shrink the old one.
    // Shrinking the old snapshot revealed the browser's white ::view-transition
    // container behind it, causing the white flash on light→dark.
    vt.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 600,
          easing: "cubic-bezier(0.45, 0, 0.55, 1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    });
  };

  return (
    <button
      ref={btnRef}
      onClick={handleToggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="relative p-2 rounded-lg border border-ink/10 text-ink-soft hover:text-[#e8542f] hover:border-[#e8542f]/40 transition-colors overflow-hidden group"
    >
      <span className="absolute inset-0 rounded-lg bg-[#e8542f]/0 group-hover:bg-[#e8542f]/8 transition-all duration-300" />
      <span ref={iconRef} className="relative block">
        {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </span>
    </button>
  );
}

// ═══════════════════════════════════════════════════════════════
// ANIMATED COUNTER
// ═══════════════════════════════════════════════════════════════

function AnimatedCounter({
  value,
  label,
  start,
}: {
  value: string;
  label: string;
  start: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.5 },
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  // wait for the loader: the overlay doesn't stop IntersectionObserver firing
  const counting = isVisible && start;

  const numericValue = parseInt(value.replace(/\D/g, ""));
  const suffix = value.replace(/[0-9]/g, "");

  return (
    <div ref={ref} className="flex flex-col items-center">
      <div className="font-display text-[3.5rem] text-[#e8542f] leading-none">
        {counting ? (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <CountUp end={numericValue} suffix={suffix} />
          </motion.span>
        ) : (
          "0"
        )}
      </div>
      <span className="font-mono text-[10px] text-ink-soft uppercase tracking-widest mt-2 text-center">
        {label}
      </span>
    </div>
  );
}

function CountUp({ end, suffix }: { end: number; suffix: string }) {
  const [count, setCount] = useState(0);
  const countRef = useRef(0);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const duration = 2000;
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing function
      const easeOut = 1 - Math.pow(1 - progress, 3);
      countRef.current = Math.floor(easeOut * end);
      setCount(countRef.current);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [end]);

  return (
    <>
      {count}
      {suffix}
    </>
  );
}

// ═══════════════════════════════════════════════════════════════
// SCROLL PROGRESS BAR
// ═══════════════════════════════════════════════════════════════

function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-[2px] z-[9999] origin-left"
      style={{
        scaleX,
        background: "linear-gradient(90deg, #e8542f, #c93f1e)",
        boxShadow: "0 0 10px rgba(232, 84, 47, 0.5)",
      }}
    />
  );
}

// ═══════════════════════════════════════════════════════════════
// FLOATING ORBS
// ═══════════════════════════════════════════════════════════════

function FloatingOrbs() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      <motion.div
        className="absolute top-[20%] right-[15%] w-[500px] h-[500px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(232, 84, 47,0.08), transparent 65%)",
          filter: "blur(80px)",
        }}
        animate={{
          x: [0, 80, -40, 60, 0],
          y: [0, -60, 40, -30, 0],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      />
      <motion.div
        className="absolute bottom-[20%] left-[10%] w-[600px] h-[600px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(79,70,229,0.06), transparent 65%)",
          filter: "blur(90px)",
        }}
        animate={{
          x: [0, -60, 50, -40, 0],
          y: [0, 50, -40, 60, 0],
        }}
        transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
      />
      <motion.div
        className="absolute top-[50%] left-[50%] w-[400px] h-[400px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(229,0,108,0.05), transparent 65%)",
          filter: "blur(70px)",
        }}
        animate={{
          x: [0, 40, -60, 30, 0],
          y: [0, -40, 30, -50, 0],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// SECTION FALLBACK
// Reserves vertical space while a lazily-loaded section streams in, so the
// page never renders a blank hole or shifts once the section arrives.
// ═══════════════════════════════════════════════════════════════

function SectionFallback({ minHeight }: { minHeight: string }) {
  return (
    <section
      aria-hidden="true"
      className="py-32 px-6 md:px-16 lg:px-28"
      style={{ minHeight }}
    />
  );
}

// ═══════════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════════
const NAV_LINKS = [
  "home",
  "about",
  "skills",
  "projects",
  "contact",
];

export default function Portfolio() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [loading, setLoading] = useState(true);
  const heroTl = useRef<gsap.core.Timeline | null>(null);
  const [statsIn, setStatsIn] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  const navRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const mousePosition = useMousePosition();

  // Initialize Lenis smooth scroll
  useLenis();

  // Scroll progress for parallax
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 1000], [0, 300]);
  const heroOpacity = useTransform(scrollY, [0, 600], [1, 0]);

  // ═══════════════════════════════════════════════════════════
  // EFFECTS
  // ═══════════════════════════════════════════════════════════

  useEffect(() => {
    // Google Fonts
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Inter+Tight:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,400;1,500&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;700&display=swap";
    document.head.appendChild(link);
    return () => {
      document.head.removeChild(link);
    };
  }, []);

  useEffect(() => {
    // Back to top button
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 800);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    // GSAP Animations
    const ctx = gsap.context(() => {
      // Hero timeline
      const tl = gsap.timeline({ paused: true, delay: 0.1 });
      heroTl.current = tl;
      tl.from(".hero-eyebrow", { opacity: 0, y: 30, duration: 0.6 })
        .from(
          ".hero-name .char",
          {
            opacity: 0,
            y: 100,
            rotationX: -80,
            stagger: 0.035,
            duration: 1,
            ease: "back.out(1.5)",
          },
          "-=0.2",
        )
        .from(
          ".hero-role",
          { opacity: 0, x: -50, duration: 0.7, ease: "power3.out" },
          "-=0.5",
        )
        .from(".hero-tagline", { opacity: 0, y: 30, duration: 0.6 }, "-=0.4")
        .from(
          ".hero-cta > *",
          { opacity: 0, y: 30, stagger: 0.12, duration: 0.6 },
          "-=0.3",
        )
        .from(
          ".hero-stats > *",
          {
            opacity: 0,
            y: 40,
            stagger: 0.1,
            duration: 0.7,
            ease: "power2.out",
          },
          "-=0.4",
        )
        // count up as the stats fade in
        .call(() => setStatsIn(true), undefined, "<")
        .from(
          ".hero-social > *",
          { opacity: 0, x: 30, stagger: 0.1, duration: 0.6 },
          "-=0.5",
        )
        .from(".hero-scroll", { opacity: 0, y: 20, duration: 0.5 }, "-=0.3");

      // Below-the-fold sections register their own scroll animations in
      // their own components once they hydrate (they are lazy-loaded).
    });

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    // start the hero intro only once the loading screen is gone
    if (!loading) heroTl.current?.play();
  }, [loading]);

  useEffect(() => {
    // Active section tracker. Below-the-fold sections are lazy-loaded, so
    // they announce themselves once mounted and are added to the observer
    // at that point.
    const obs = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setActiveSection(e.target.id);
        }),
      { threshold: 0.3 },
    );
    const observeSections = () => {
      NAV_LINKS.forEach((id) => {
        const el = document.getElementById(id);
        if (el) obs.observe(el);
      });
    };
    observeSections();
    window.addEventListener(SECTION_MOUNTED_EVENT, observeSections);
    return () => {
      obs.disconnect();
      window.removeEventListener(SECTION_MOUNTED_EVENT, observeSections);
    };
  }, []);

  // ═══════════════════════════════════════════════════════════
  // HELPERS
  // ═══════════════════════════════════════════════════════════

  const scrollTo = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const splitChars = (text: string) =>
    text.split("").map((ch, i) => (
      <span key={i} className="char inline-block">
        {ch === " " ? "\u00A0" : ch}
      </span>
    ));

  // ═══════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════

  return (
    <div className="min-h-screen bg-paper text-ink overflow-x-hidden relative selection:bg-[#e8542f20] selection:text-[#e8542f]">
      {/* Loading Screen */}
      <AnimatePresence>
        {loading && <LoadingScreen onComplete={() => setLoading(false)} />}
      </AnimatePresence>

      {/* Particle Background */}
      <ParticleCanvas />

      {/* Floating Orbs */}
      <FloatingOrbs />

      {/* Noise Overlay */}
      <div className="noise-overlay" />

      {/* Custom Cursor */}
      <CustomCursor />

      {/* Scroll Progress */}
      <ScrollProgressBar />

      {/* ═══ NAVIGATION ═══ */}
      <motion.nav
        ref={navRef}
        className="fixed top-0 w-full z-50 h-[62px] flex items-center justify-between px-6 md:px-14"
        style={{
          background: "rgb(var(--paper) / 0.8)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          borderBottom: "1px solid rgb(var(--ink) / 0.04)",
        }}
        initial={{ y: -100 }}
        animate={{ y: loading ? -100 : 0 }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
      >
        <MagneticButton strength={0.3}>
          <a
            href="#home"
            onClick={(e) => scrollTo(e, "home")}
            className="font-display text-2xl text-[#e8542f] tracking-widest hover:opacity-75 transition-opacity"
          >
            {PORTFOLIO.initials}
          </a>
        </MagneticButton>

        <div className="flex items-center gap-4 md:gap-8">
          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((id) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={(e) => scrollTo(e, id)}
                className={`font-mono text-[11px] uppercase tracking-[0.2em] transition-all duration-300 relative ${
                  activeSection === id
                    ? "text-[#e8542f]"
                    : "text-ink-soft hover:text-ink"
                }`}
              >
                {id}
                {activeSection === id && (
                  <motion.div
                    className="absolute -bottom-1 left-0 right-0 h-[1px] bg-[#e8542f]"
                    layoutId="nav-indicator"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </a>
            ))}
            <MagneticButton strength={0.4}>
              <a
                href={PORTFOLIO.resumeUrl}
                download
                className="font-mono text-[11px] uppercase tracking-[0.2em] px-5 py-2.5 rounded-lg border border-[#e8542f]/20 text-[#e8542f] hover:bg-[#e8542f]/10 hover:border-[#e8542f]/40 transition-all duration-300 flex items-center gap-2"
              >
                <Download className="w-3 h-3" />
                Resume
              </a>
            </MagneticButton>
          </div>

          <ThemeToggle />

          {/* Mobile toggle */}
          <button
            className="md:hidden text-ink-soft hover:text-ink transition-colors p-2"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {menuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </motion.nav>

      {/* Mobile fullscreen menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-8"
            style={{
              background: "rgb(var(--paper) / 0.98)",
              backdropFilter: "blur(30px)",
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {NAV_LINKS.map((id, i) => (
              <motion.a
                key={id}
                href={`#${id}`}
                onClick={(e) => scrollTo(e, id)}
                className="font-display text-5xl text-ink hover:text-[#e8542f] transition-colors duration-200 uppercase"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08, duration: 0.4 }}
              >
                {id}
              </motion.a>
            ))}
            <motion.a
              href={PORTFOLIO.resumeUrl}
              download
              className="font-mono text-sm uppercase tracking-widest px-8 py-3 border border-[#e8542f]/30 text-[#e8542f] rounded-lg hover:bg-[#e8542f]/10 transition-colors mt-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              Download Resume
            </motion.a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══ HERO ═══ */}
      <motion.section
        id="home"
        ref={heroRef}
        className="relative min-h-screen flex flex-col justify-center px-6 md:px-16 lg:px-28 pt-[62px] overflow-hidden"
        style={{ y: heroY, opacity: heroOpacity }}
      >
        {/* Mouse-reactive gradient */}
        <div
          className="absolute inset-0 pointer-events-none z-0 opacity-30"
          style={{
            background: `radial-gradient(600px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(232, 84, 47,0.06), transparent 40%)`,
          }}
        />

        {/* Decorative elements */}
        <div className="absolute top-32 left-10 w-20 h-20 border border-[#e8542f]/10 rounded-lg rotate-12 hidden lg:block" />
        <div className="absolute bottom-40 right-20 w-16 h-16 border border-[#4f46e5]/10 rounded-full hidden lg:block" />
        <div className="absolute top-1/3 right-1/4 w-2 h-2 bg-[#e8542f]/30 rounded-full hidden lg:block" />

        {/* Content */}
        <div className="relative z-10 max-w-5xl">
          <motion.p className="hero-eyebrow font-mono text-[#e8542f] text-[11px] tracking-[0.35em] uppercase mb-8 flex items-center gap-3">
            <span className="inline-block w-10 h-px bg-[#e8542f]" />
            <span className="flex items-center gap-2">
              <Zap className="w-3 h-3" />
              Available for work
            </span>
          </motion.p>

          <h1
            className="font-display leading-none text-ink mb-6 whitespace-nowrap"
            style={{ fontSize: "min(7vw, 10rem)" }}
          >
            <span className="hero-name">{splitChars(PORTFOLIO.name)}</span>
          </h1>

          <motion.p
            className="hero-role font-display text-[#e8542f] mb-5"
            style={{ fontSize: "clamp(1.5rem, 4vw, 3rem)" }}
          >
            <TextScramble
              key={String(loading)}
              text={PORTFOLIO.role}
              delay={800}
            />
          </motion.p>

          <motion.p className="hero-tagline text-ink-soft text-lg max-w-lg leading-relaxed mb-12">
            {PORTFOLIO.tagline}
          </motion.p>

          <motion.div className="hero-cta flex flex-wrap gap-4 mb-16">
            <MagneticButton strength={0.3}>
              <a
                href="#projects"
                onClick={(e) => scrollTo(e, "projects")}
                className="px-8 py-3.5 rounded-lg bg-[#e8542f] text-paper font-semibold text-sm uppercase tracking-wider hover:bg-[#c93f1e] transition-all duration-300 flex items-center gap-2 glow-box"
              >
                <Sparkles className="w-4 h-4" />
                View Work
              </a>
            </MagneticButton>
            <MagneticButton strength={0.3}>
              <a
                href="#contact"
                onClick={(e) => scrollTo(e, "contact")}
                className="px-8 py-3.5 rounded-lg border border-ink/[0.12] text-ink font-semibold text-sm uppercase tracking-wider hover:border-[#e8542f]/40 hover:bg-ink/[0.02] transition-all duration-300"
              >
                Contact Me
              </a>
            </MagneticButton>
          </motion.div>

          {/* Stats */}
          <div className="hero-stats flex flex-wrap gap-12">
            {PORTFOLIO.stats.map((s) => (
              <AnimatedCounter
                key={s.label}
                value={s.value}
                label={s.label}
                start={statsIn}
              />
            ))}
          </div>
        </div>

        {/* Right-rail social icons */}
        <motion.div className="hero-social hidden lg:flex absolute right-8 top-1/2 -translate-y-1/2 flex-col items-center gap-5">
          {[
            {
              href: PORTFOLIO.contact.github,
              icon: <Github className="w-[15px] h-[15px]" />,
            },
            {
              href: PORTFOLIO.contact.linkedin,
              icon: <Linkedin className="w-[15px] h-[15px]" />,
            },
            {
              href: `mailto:${PORTFOLIO.contact.email}`,
              icon: <Mail className="w-[15px] h-[15px]" />,
            },
          ].map(({ href, icon }) => (
            <MagneticButton key={href} strength={0.6}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink-soft hover:text-[#e8542f] transition-colors duration-300 p-2 rounded-lg hover:bg-ink/5"
              >
                {icon}
              </a>
            </MagneticButton>
          ))}
          <div className="w-px h-14 bg-gradient-to-b from-transparent via-ink-soft to-transparent mt-2" />
        </motion.div>

        {/* Scroll indicator */}
        <motion.div className="hero-scroll absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
          <span className="font-mono text-ink-soft text-[10px] uppercase tracking-[0.25em]">
            Scroll
          </span>
          <motion.div
            className="w-px h-12 bg-gradient-to-b from-ink-soft to-transparent"
            animate={{ scaleY: [1, 0.6, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.div>
      </motion.section>

      {/* ═══ BELOW-THE-FOLD SECTIONS (lazy-loaded) ═══ */}
      <Suspense fallback={<SectionFallback minHeight="40rem" />}>
        <AboutSection />
      </Suspense>
      <Suspense fallback={<SectionFallback minHeight="52rem" />}>
        <SkillsSection />
      </Suspense>
      <Suspense fallback={<SectionFallback minHeight="44rem" />}>
        <ProjectsSection />
      </Suspense>
      <Suspense fallback={<SectionFallback minHeight="48rem" />}>
        <ContactSection />
      </Suspense>

      {/* ═══ FOOTER ═══ */}
      <footer
        className="relative py-12 px-6 md:px-14 flex flex-col md:flex-row items-center justify-between gap-4"
        style={{ borderTop: "1px solid rgb(var(--ink) / 0.04)" }}
      >
        <span className="font-display text-ink-soft text-sm tracking-widest uppercase">
          &copy; {new Date().getFullYear()} {PORTFOLIO.name}
        </span>
        <span className="font-mono text-[11px] text-ink-soft flex items-center gap-2">
          <Code2 className="w-3 h-3" />
          Built with React &middot; GSAP &middot; Framer Motion &middot;
          Tailwind CSS
        </span>
        <div className="flex gap-4 mr-7">
          {[
            {
              href: PORTFOLIO.contact.github,
              icon: <Github className="w-4 h-4" />,
            },
            {
              href: PORTFOLIO.contact.linkedin,
              icon: <Linkedin className="w-4 h-4" />,
            },
            {
              href: `mailto:${PORTFOLIO.contact.email}`,
              icon: <Mail className="w-4 h-4" />,
            },
          ].map(({ href, icon }) => (
            <a
              key={href}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink-soft hover:text-[#e8542f] transition-colors duration-300 p-2 rounded-lg hover:bg-ink/5"
            >
              {icon}
            </a>
          ))}
        </div>
      </footer>

      {/* ═══ BACK TO TOP ═══ */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            className="fixed bottom-8 right-8 z-50 w-12 h-12 rounded-full flex items-center justify-center"
            style={{
              background: "rgb(var(--paper) / 0.9)",
              border: "1px solid rgba(232, 84, 47,0.2)",
              backdropFilter: "blur(10px)",
            }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.8 }}
            whileHover={{ scale: 1.1, borderColor: "rgba(232, 84, 47,0.4)" }}
            whileTap={{ scale: 0.95 }}
          >
            <ChevronRight className="w-5 h-5 text-[#e8542f] -rotate-90" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
