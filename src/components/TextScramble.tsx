import { useEffect, useRef, useState } from 'react';

const GLITCH_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*';

interface TextScrambleProps {
  text: string;
  className?: string;
  delay?: number;
  as?: 'span' | 'div' | 'h1' | 'h2' | 'h3' | 'p';
  once?: boolean;
}

export default function TextScramble({
  text,
  className = '',
  delay = 0,
  as: Component = 'span',
  once = true,
}: TextScrambleProps) {
  const [displayText, setDisplayText] = useState(text);
  const [hasPlayed, setHasPlayed] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && (!hasPlayed || !once)) {
            setHasPlayed(true);
            scramble();
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasPlayed, once, text]);

  const scramble = () => {
    const length = text.length;
    let iteration = 0;
    const maxIterations = length * 3;

    const queue: { from: string; to: string; start: number; end: number }[] = [];
    for (let i = 0; i < length; i++) {
      queue.push({
        from: GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)],
        to: text[i],
        start: Math.floor(Math.random() * maxIterations * 0.5),
        end: Math.floor(Math.random() * maxIterations * 0.5) + maxIterations * 0.5,
      });
    }

    const update = () => {
      let output = '';
      let complete = 0;

      for (let i = 0; i < length; i++) {
        const { from, to, start, end } = queue[i];

        if (iteration >= end) {
          output += to;
          complete++;
        } else if (iteration >= start) {
          if (to === ' ') {
            output += ' ';
          } else {
            output += GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
          }
        } else {
          output += from;
        }
      }

      setDisplayText(output);
      iteration++;

      if (complete < length) {
        frameRef.current = requestAnimationFrame(update);
      } else {
        setDisplayText(text);
      }
    };

    setTimeout(() => {
      frameRef.current = requestAnimationFrame(update);
    }, delay);

    return () => cancelAnimationFrame(frameRef.current);
  };

  return (
    <Component ref={ref as any} className={className}>
      {displayText}
    </Component>
  );
}
