import { useEffect, useState } from "react";
import { Music, VolumeX, Heart, Sparkles } from "lucide-react";
import { FloralCorner, OrnamentalDivider } from "./FloralOrnaments";
import type { WeddingConfig } from "@/data/weddingData";

interface GrandWelcomeProps {
  data: WeddingConfig;
  onEnter: (withMusic: boolean) => void;
}

const GOLD_PARTICLES = [
  { left: "8%", size: 5, duration: "9s", delay: "0s" },
  { left: "15%", size: 4, duration: "11s", delay: "1.4s" },
  { left: "24%", size: 6, duration: "10s", delay: "0.7s" },
  { left: "34%", size: 4, duration: "12s", delay: "2.3s" },
  { left: "44%", size: 5, duration: "9.5s", delay: "3.1s" },
  { left: "53%", size: 6, duration: "11.5s", delay: "0.4s" },
  { left: "63%", size: 4, duration: "10.5s", delay: "2.0s" },
  { left: "72%", size: 5, duration: "12.5s", delay: "1.1s" },
  { left: "82%", size: 6, duration: "9.2s", delay: "2.8s" },
  { left: "91%", size: 4, duration: "11.2s", delay: "0.9s" },
];

const ROSE_PETALS = [
  { left: "12%", delay: "0.1s", duration: "4.8s", size: 13 },
  { left: "24%", delay: "0.8s", duration: "5.2s", size: 11 },
  { left: "36%", delay: "0.4s", duration: "4.5s", size: 14 },
  { left: "48%", delay: "1.1s", duration: "5.4s", size: 12 },
  { left: "58%", delay: "0.2s", duration: "4.9s", size: 13 },
  { left: "69%", delay: "0.9s", duration: "5.1s", size: 11 },
  { left: "80%", delay: "0.5s", duration: "4.7s", size: 14 },
  { left: "89%", delay: "1.3s", duration: "5.3s", size: 12 },
];

const SPARKLE_STARS = [
  { top: "10%", left: "18%", delay: "0s" },
  { top: "14%", left: "82%", delay: "0.5s" },
  { top: "48%", left: "8%", delay: "0.9s" },
  { top: "50%", left: "90%", delay: "0.3s" },
  { top: "82%", left: "22%", delay: "0.7s" },
  { top: "84%", left: "78%", delay: "1.1s" },
];

export const GrandWelcome = ({ data, onEnter }: GrandWelcomeProps) => {
  const [scene, setScene] = useState<number>(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return 6;
    }
    return 1;
  });
  const [withMusic, setWithMusic] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (scene >= 6) return;

    const schedule: { target: number; delayMs: number }[] = [
      { target: 2, delayMs: 850 },
      { target: 3, delayMs: 2050 },
      { target: 4, delayMs: 3500 },
      { target: 5, delayMs: 4550 },
      { target: 6, delayMs: 5350 },
    ];

    const timers = schedule
      .filter((item) => item.target > scene)
      .map((item) =>
        window.setTimeout(() => {
          setScene((prev) => Math.max(prev, item.target));
        }, item.delayMs)
      );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [scene]);

  const handleEnter = () => {
    if (exiting) return;
    setExiting(true);
    try {
      window.sessionStorage.setItem("wedding_welcome_seen", "true");
    } catch {
      /* ignore storage restrictions */
    }
    window.setTimeout(() => {
      onEnter(withMusic);
    }, 600);
  };

  // ✨ Auto-enter after scene 6 completes (no click needed)
  useEffect(() => {
    if (scene < 6 || exiting) return;
    const timer = window.setTimeout(() => {
      handleEnter();
    }, 1500);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, exiting]);

  const groomTransform =
    scene < 2
      ? "-translate-x-[55vw] opacity-0"
      : scene < 4
        ? "-translate-x-2 sm:-translate-x-5 opacity-100"
        : "translate-x-0 opacity-100";

  const brideTransform =
    scene < 3
      ? "translate-x-[55vw] opacity-0"
      : scene < 4
        ? "translate-x-2 sm:translate-x-5 opacity-100"
        : "translate-x-0 opacity-100";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Wedding Invitation Welcome Screen"
      className={`fixed inset-0 z-[70] bg-[#1A030A] text-amber-50 overflow-y-auto overflow-x-hidden transition-all duration-700 ease-out ${
        exiting ? "opacity-0 scale-[1.03] pointer-events-none" : "opacity-100 scale-100"
      }`}
    >
      {/* Background Soft Golden Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 flex items-center justify-center"
      >
        <div
          className={`w-[320px] h-[320px] sm:w-[520px] sm:h-[520px] rounded-full transition-all duration-1000 ${
            scene >= 4 ? "opacity-100 scale-110" : "opacity-60 scale-100"
          }`}
          style={{
            background:
              "radial-gradient(circle, rgba(245,158,11,0.2) 0%, rgba(180,83,9,0.1) 45%, transparent 70%)",
          }}
        />
      </div>

      {/* Golden Floating Particles */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        {GOLD_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-amber-300/60 blur-[1px]"
            style={{
              left: p.left,
              width: `${p.size}px`,
              height: `${p.size}px`,
              animation: `float-up ${p.duration} linear infinite`,
              animationDelay: p.delay,
              boxShadow: "0 0 10px rgba(245,158,11,0.5)",
            }}
          />
        ))}
      </div>

      {/* Corner Floral Decorations */}
      <div className="fixed inset-0 pointer-events-none opacity-50">
        <FloralCorner position="top-left" className="w-24 h-24 sm:w-32 sm:h-32 text-amber-500/60 fixed top-2 left-2 sm:top-4 sm:left-4 z-10" />
        <FloralCorner position="top-right" className="w-24 h-24 sm:w-32 sm:h-32 text-amber-500/60 fixed top-2 right-2 sm:top-4 sm:right-4 z-10" />
        <FloralCorner position="bottom-left" className="w-24 h-24 sm:w-32 sm:h-32 text-amber-500/60 fixed bottom-2 left-2 sm:bottom-4 sm:left-4 z-10" />
        <FloralCorner position="bottom-right" className="w-24 h-24 sm:w-32 sm:h-32 text-amber-500/60 fixed bottom-2 right-2 sm:bottom-4 sm:right-4 z-10" />
      </div>

      {/* Skip Intro Button */}
      {scene < 6 && (
        <button
          type="button"
          onClick={() => setScene(6)}
          className="fixed top-4 right-4 sm:top-6 sm:right-6 z-30 px-4 py-2 rounded-full border border-amber-500/40 bg-black/40 backdrop-blur-md text-xs uppercase tracking-[0.16em] text-amber-200 hover:bg-amber-500 hover:text-[#3A0513] transition-all duration-300"
        >
          Skip Intro
        </button>
      )}

      {/* Main Centered Royal Stage */}
      <div className="relative z-20 min-h-full flex flex-col items-center justify-center px-4 py-8 sm:py-10 text-center max-w-4xl mx-auto">
        <p className="text-xs sm:text-sm uppercase tracking-[0.3em] text-amber-300/90 mb-2 animate-pulse">
          {data.welcome.celebrationKicker}
        </p>

        {/* Gagan Anand (Sonu) Highlight */}
        <p className="text-[11px] sm:text-xs uppercase tracking-[0.2em] text-amber-200/80 mb-6">
          With best compliments from{" "}
          <span className="text-amber-300 font-bold underline decoration-amber-400/70 underline-offset-4">
            Gagan Anand (Sonu)
          </span>{" "}
          &amp; Family
        </p>

        {/* Couple Stage */}
        <div className="relative w-full max-w-[340px] sm:max-w-[500px] md:max-w-[560px] px-3 py-4 sm:px-6 sm:py-6">
          {/* Illuminated Frame */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 rounded-[28px] border transition-all duration-1000 ${
              scene >= 4
                ? "opacity-100 scale-100 border-amber-400/50 bg-black/20 shadow-[0_0_60px_-10px_rgba(245,158,11,0.4)]"
                : "opacity-0 scale-95 border-transparent"
            }`}
          >
            <FloralCorner position="top-left" className="w-16 h-16 sm:w-24 sm:h-24 text-amber-400/80 absolute top-1 left-1" />
            <FloralCorner position="top-right" className="w-16 h-16 sm:w-24 sm:h-24 text-amber-400/80 absolute top-1 right-1" />
            <FloralCorner position="bottom-left" className="w-16 h-16 sm:w-24 sm:h-24 text-amber-400/80 absolute bottom-1 left-1" />
            <FloralCorner position="bottom-right" className="w-16 h-16 sm:w-24 sm:h-24 text-amber-400/80 absolute bottom-1 right-1" />
          </div>

          {/* Sparkle Burst & Petals */}
          {scene >= 4 && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[28px]">
              <div
                className="absolute left-1/2 top-1/2 w-64 h-64 sm:w-80 sm:h-80 rounded-full -translate-x-1/2 -translate-y-1/2 animate-pulse"
                style={{
                  background:
                    "radial-gradient(circle, rgba(245,158,11,0.3) 0%, transparent 70%)",
                }}
              />
              {SPARKLE_STARS.map((star, idx) => (
                <span
                  key={idx}
                  className="absolute inline-flex animate-ping"
                  style={{
                    top: star.top,
                    left: star.left,
                    animationDelay: star.delay,
                    animationDuration: "2s",
                  }}
                >
                  <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300" />
                </span>
              ))}
              {ROSE_PETALS.map((petal, idx) => (
                <span
                  key={idx}
                  className="absolute top-0"
                  style={{
                    left: petal.left,
                    width: `${petal.size}px`,
                    height: `${petal.size * 1.2}px`,
                    animation: `fall ${petal.duration} linear infinite`,
                    animationDelay: petal.delay,
                  }}
                >
                  <svg viewBox="0 0 20 24" className="w-full h-full" fill="none">
                    <path
                      d="M10 1C15.5 6 18 12.5 15.5 18.5C13.5 22.5 6.5 22.5 4.5 18.5C2 12.5 4.5 6 10 1Z"
                      fill="hsl(345 78% 76% / 0.9)"
                    />
                  </svg>
                </span>
              ))}
            </div>
          )}

          {/* Groom & Bride Side-by-Side Portraits */}
          <div className="relative z-10 flex items-end justify-center gap-3 sm:gap-6">
            <div
              className={`w-[132px] sm:w-[200px] md:w-[225px] transition-all duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${groomTransform}`}
            >
              <div className={scene === 2 || scene === 3 ? "animate-bounce" : ""}>
                <div className="relative aspect-[3/4] rounded-t-full rounded-b-xl overflow-hidden border-2 border-amber-400/50 shadow-[0_15px_40px_-10px_rgba(0,0,0,0.8)] bg-[#4A0718]">
                  <img
                    src={data.couple.groomImage}
                    alt={`${data.couple.groomName} in royal ivory sherwani`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-700"
                  />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-amber-200/10" />
                </div>
              </div>
            </div>

            <div
              className={`w-[132px] sm:w-[200px] md:w-[225px] transition-all duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${brideTransform}`}
            >
              <div className={scene === 3 ? "animate-bounce" : ""}>
                <div className="relative aspect-[3/4] rounded-t-full rounded-b-xl overflow-hidden border-2 border-amber-400/50 shadow-[0_15px_40px_-10px_rgba(0,0,0,0.8)] bg-[#4A0718]">
                  <img
                    src={data.couple.brideImage}
                    alt={`${data.couple.brideName} in traditional red bridal lehenga`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-700"
                  />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-amber-200/10" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Names Reveal */}
        <div
          className={`mt-8 sm:mt-10 space-y-3 transition-all duration-1000 ease-out ${
            scene >= 5 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8 pointer-events-none"
          }`}
        >
          <p className="text-xs sm:text-sm uppercase tracking-[0.3em] text-amber-200/80">
            {data.welcome.togetherLabel}
          </p>

          <h2 className="font-serif-display text-4xl sm:text-6xl md:text-7xl font-bold tracking-wide flex flex-wrap items-center justify-center gap-3 sm:gap-5">
            <span className="bg-clip-text text-transparent bg-gradient-to-b from-amber-100 to-amber-400 drop-shadow-md">
              {data.couple.groomName}
            </span>
            <Heart
              className="w-8 h-8 sm:w-10 sm:h-10 text-pink-400 fill-pink-500 inline-block animate-[pulse_1.5s_ease-in-out_infinite] drop-shadow-[0_0_15px_rgba(244,63,94,0.8)]"
              aria-label="and"
            />
            <span className="bg-clip-text text-transparent bg-gradient-to-b from-amber-100 to-amber-400 drop-shadow-md">
              {data.couple.brideName}
            </span>
          </h2>

          <p className="font-script text-3xl sm:text-5xl text-pink-300 pt-2 drop-shadow-[0_0_15px_rgba(249,168,212,0.4)]">
            {data.welcome.journeySubtitle}
          </p>

          <OrnamentalDivider light className="pt-2" />

          <p className="text-xs sm:text-sm uppercase tracking-[0.25em] text-amber-100/80 pt-1 font-medium">
            {data.dates.displayDate} · {data.dates.city}
          </p>
        </div>

        {/* CTA & Music Toggle */}
        <div
          className={`mt-8 sm:mt-10 flex flex-col items-center gap-4 transition-all duration-1000 ease-out ${
            scene >= 6 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8 pointer-events-none"
          }`}
        >
          <button
            type="button"
            onClick={handleEnter}
            className="px-8 sm:px-10 py-4 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-400 text-[#3A0513] font-bold text-sm sm:text-base uppercase tracking-[0.18em] shadow-[0_0_30px_rgba(245,158,11,0.5)] hover:shadow-[0_0_40px_rgba(245,158,11,0.8)] hover:scale-105 hover:-translate-y-1 transition-all duration-300 active:scale-95"
          >
            {data.welcome.enterButtonLabel}
          </button>

          <button
            type="button"
            onClick={() => setWithMusic((prev) => !prev)}
            aria-pressed={withMusic}
            className={`inline-flex items-center gap-2 px-5 py-2 rounded-full border transition-all duration-300 text-xs sm:text-sm font-medium ${
              withMusic
                ? "bg-amber-900/40 border-amber-400/60 text-amber-200 shadow-[0_0_15px_rgba(245,158,11,0.2)]"
                : "bg-black/30 border-amber-200/20 hover:bg-black/50 text-amber-100/70 hover:text-amber-100"
            }`}
          >
            {withMusic ? (
              <>
                <Music className="w-4 h-4 text-amber-400 animate-pulse" aria-hidden="true" />
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes float-up {
          0% { transform: translateY(100vh) scale(0.5); opacity: 0; }
          20% { opacity: 1; }
          80% { opacity: 1; }
          100% { transform: translateY(-10vh) scale(1.2); opacity: 0; }
        }
        @keyframes fall {
          0% { transform: translateY(-10vh) rotate(0deg); opacity: 0; }
          10% { opacity: 1; }
          100% { transform: translateY(100vh) rotate(360deg); opacity: 0; }
        }
      `}</style>
    </div>
  );
};