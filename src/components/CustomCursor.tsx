import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement[]>([]);
  const isPointerFine =
    typeof window !== 'undefined' &&
    window.matchMedia('(pointer: fine)').matches;

  useEffect(() => {
    if (!isPointerFine) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    const onMove = (e: MouseEvent) => {
      gsap.to(dot, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.05,
        ease: 'none',
      });
      gsap.to(ring, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.28,
        ease: 'power2.out',
      });

      // Trail effect
      trailRef.current.forEach((trail, i) => {
        gsap.to(trail, {
          x: e.clientX,
          y: e.clientY,
          duration: 0.3 + i * 0.05,
          ease: 'power2.out',
        });
      });
    };

    const onEnterInteractive = () => {
      gsap.to(ring, { scale: 2.5, opacity: 0.3, duration: 0.25 });
      gsap.to(dot, { scale: 0.5, duration: 0.25 });
    };

    const onLeaveInteractive = () => {
      gsap.to(ring, { scale: 1, opacity: 1, duration: 0.25 });
      gsap.to(dot, { scale: 1, duration: 0.25 });
    };

    window.addEventListener('mousemove', onMove);

    const interactives = document.querySelectorAll('a, button, [data-cursor-hover]');
    interactives.forEach((el) => {
      el.addEventListener('mouseenter', onEnterInteractive);
      el.addEventListener('mouseleave', onLeaveInteractive);
    });

    return () => {
      window.removeEventListener('mousemove', onMove);
      interactives.forEach((el) => {
        el.removeEventListener('mouseenter', onEnterInteractive);
        el.removeEventListener('mouseleave', onLeaveInteractive);
      });
    };
  }, [isPointerFine]);

  if (!isPointerFine) return null;

  return (
    <>
      {/* Cursor dot */}
      <div
        ref={dotRef}
        className="fixed z-[9999] pointer-events-none top-0 left-0"
        style={{ transform: 'translate(-50%, -50%)' }}
      >
        <div className="w-2 h-2 rounded-full bg-[#e8542f]" style={{ mixBlendMode: 'difference' }} />
      </div>

      {/* Cursor ring */}
      <div
        ref={ringRef}
        className="fixed z-[9998] pointer-events-none top-0 left-0"
        style={{ transform: 'translate(-50%, -50%)' }}
      >
        <div className="w-8 h-8 rounded-full border border-[#e8542f]/50" />
      </div>

      {/* Glow trail */}
      {[...Array(3)].map((_, i) => (
        <div
          key={i}
          ref={(el) => {
            if (el) trailRef.current[i] = el;
          }}
          className="fixed pointer-events-none top-0 left-0"
          style={{
            transform: 'translate(-50%, -50%)',
            zIndex: 9997 - i,
          }}
        >
          <div
            className="rounded-full bg-[#e8542f]"
            style={{
              width: `${6 - i * 1.5}px`,
              height: `${6 - i * 1.5}px`,
              opacity: 0.15 - i * 0.04,
              filter: `blur(${1 + i}px)`,
            }}
          />
        </div>
      ))}
    </>
  );
}
