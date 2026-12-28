import { useEffect, useRef } from "react";
import { ParticleField } from "../engine/field";


/**
 * Full-screen, pointer-events-none canvas fixed behind the interface.
 * Tracks the pointer at the window level so UI overlays never block it.
 */
export default function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new ParticleField(canvas);
    engine.resize();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // theme toggle flips <html class="dark"> — recolour the dots
    const themeObserver = new MutationObserver(() => {
      engine.syncTheme();
      if (reduced) engine.renderStatic();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    if (reduced) {
      engine.renderStatic();
      const onResizeReduced = () => {
        engine.resize();
        engine.renderStatic();
      };
      window.addEventListener("resize", onResizeReduced);
      return () => {
        themeObserver.disconnect();
        window.removeEventListener("resize", onResizeReduced);
      };
    }

    /* ---------- animation loop ---------- */
    let raf = 0;
    let last = performance.now();
    let running = true;

    const loop = (now: number) => {
      if (!running) return;
      const ms = now - last;
      last = now;
      engine.frame(ms);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    /* ---------- pointer ---------- */
    const onMove = (e: PointerEvent) => engine.setPointer(e.clientX, e.clientY);
    const onLeave = (e: PointerEvent) => {
      if (!e.relatedTarget) engine.releasePointer();
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest("button, a, input, [data-no-pulse]")) return;
      engine.pulse(e.clientX, e.clientY);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    /* ---------- resize (debounced) ---------- */
    let resizeTimer: number | undefined;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => engine.resize(), 120);
    };
    window.addEventListener("resize", onResize);

    /* ---------- visibility: pause the loop when hidden ---------- */
    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else {
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      themeObserver.disconnect();
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearTimeout(resizeTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 block"
    />
  );
}
