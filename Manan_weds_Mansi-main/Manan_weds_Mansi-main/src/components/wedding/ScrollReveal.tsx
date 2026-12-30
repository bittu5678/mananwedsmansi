import { useEffect, useRef, useState, type ReactNode } from "react";

type AnimationVariant = "up" | "down" | "left" | "right" | "zoom" | "fade";

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  /** Kis direction se animate hona chahiye */
  variant?: AnimationVariant;
  /** Duration of animation (default 900ms) */
  durationMs?: number;
  /** Screen par kitna dikhne ke baad animate ho (0 to 1) */
  threshold?: number;
  /** Ek baar animate hone ke baad repeat ho ya na ho */
  once?: boolean;
}

export const ScrollReveal = ({
  children,
  className = "",
  delayMs = 0,
  variant = "up",
  durationMs = 900,
  threshold = 0.1,
  once = true,
}: ScrollRevealProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setVisible(true);
      return;
    }

    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setVisible(false); // Agar once=false hai, toh scroll wapas aane par reset hoga
        }
      },
      { threshold, rootMargin: "0px 0px -40px 0px" } // Thoda pehle trigger hoga
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [once, threshold]);

  // Variants ke hisaab se hidden states (shuru me kaisa dikhega)
  const hiddenStateClass = {
    up: "opacity-0 translate-y-10 scale-95",
    down: "opacity-0 -translate-y-10 scale-95",
    left: "opacity-0 -translate-x-12 scale-95",
    right: "opacity-0 translate-x-12 scale-95",
    zoom: "opacity-0 scale-75",
    fade: "opacity-0",
  }[variant];

  // Har variant ke liye ek smooth cubic-bezier curve taaki ekdum premium lage
  const transitionStyle = {
    transitionDelay: `${delayMs}ms`,
    transitionDuration: `${durationMs}ms`,
    transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)", // Apple-style smooth easing
  };

  return (
    <div
      ref={ref}
      style={transitionStyle}
      className={`relative will-change-transform transition-all motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
        visible 
          ? "opacity-100 translate-y-0 translate-x-0 scale-100 blur-0" 
          : `${hiddenStateClass} blur-[3px]`
      } ${className}`}
    >
      {children}
    </div>
  );
};

/** 
 * 🚀 BONUS COMPONENT: Agar aapko ek saath multiple items animate karne hain 
 * (Jaise grid ya list me ek ke baad ek items aana)
 */
export const StaggeredReveal = ({ 
  children, 
  baseDelayMs = 150,
  variant = "up"
}: { 
  children: ReactNode[], 
  baseDelayMs?: number,
  variant?: AnimationVariant 
}) => {
  return (
    <>
      {children.map((child, index) => (
        <ScrollReveal key={index} delayMs={index * baseDelayMs} variant={variant}>
          {child}
        </ScrollReveal>
      ))}
    </>
  );
};