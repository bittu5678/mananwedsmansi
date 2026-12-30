import { useCallback, useEffect, useState } from "react";
import { MailOpen, Sparkles } from "lucide-react";
import { FloralCorner, OrnamentalDivider } from "./FloralOrnaments";
import type { WeddingConfig } from "@/data/weddingData";

interface RoyalEnvelopeProps {
  data: WeddingConfig;
  onOpened: () => void;
}

export const RoyalEnvelope = ({ data, onOpened }: RoyalEnvelopeProps) => {
  const [phase, setPhase] = useState<"closed" | "opening" | "exiting">("closed");

  const handleOpen = useCallback(() => {
    setPhase((currentPhase) => {
      if (currentPhase !== "closed") return currentPhase;

      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

      if (prefersReduced) {
        window.setTimeout(onOpened, 100);
        return "exiting";
      }

      window.setTimeout(() => {
        setPhase("exiting");
      }, 900);

      window.setTimeout(() => {
        onOpened();
      }, 1100);

      return "opening";
    });
  }, [onOpened]);

  // ✨ Auto-open envelope after 0.6 seconds (fast)
  useEffect(() => {
    if (phase !== "closed") return;
    const timer = window.setTimeout(() => {
      handleOpen();
    }, 600);
    return () => window.clearTimeout(timer);
  }, [phase, handleOpen]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Royal Wedding Envelope"
      className={`fixed inset-0 z-[75] bg-[#1A030A] text-amber-50 flex items-center justify-center p-4 sm:p-8 overflow-y-auto transition-all duration-700 ${
        phase === "exiting" ? "opacity-0 scale-[1.03] pointer-events-none" : "opacity-100 scale-100"
      }`}
    >
      {/* Magical Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-500/10 rounded-full blur-[100px] pointer-events-none animate-pulse" />

      {/* Corner Floral Ornaments */}
      <div className="fixed inset-0 pointer-events-none opacity-50">
        <FloralCorner position="top-left" className="w-24 h-24 sm:w-32 sm:h-32 text-amber-500/60 fixed top-2 left-2 sm:top-4 sm:left-4" />
        <FloralCorner position="top-right" className="w-24 h-24 sm:w-32 sm:h-32 text-amber-500/60 fixed top-2 right-2 sm:top-4 sm:right-4" />
        <FloralCorner position="bottom-left" className="w-24 h-24 sm:w-32 sm:h-32 text-amber-500/60 fixed bottom-2 left-2 sm:bottom-4 sm:left-4" />
        <FloralCorner position="bottom-right" className="w-24 h-24 sm:w-32 sm:h-32 text-amber-500/60 fixed bottom-2 right-2 sm:bottom-4 sm:right-4" />
      </div>

      {/* Hanging Top Palace Lanterns & Bells */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 inset-x-0 flex justify-around max-w-2xl mx-auto px-10 opacity-70 z-10"
      >
        {[0, 1].map((idx) => (
          <svg
            key={idx}
            viewBox="0 0 40 72"
            className="w-8 h-14 sm:w-10 sm:h-18 text-amber-300 animate-[sway_4s_ease-in-out_infinite]"
            style={{ animationDelay: `${idx * 0.7}s`, transformOrigin: "top center" }}
            fill="none"
          >
            <line x1="20" y1="0" x2="20" y2="28" stroke="currentColor" strokeWidth="1.5" />
            <path
              d="M12 36C12 28 28 28 28 36L31 50H9L12 36Z"
              fill="currentColor"
              fillOpacity="0.3"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <circle cx="20" cy="54" r="3" fill="currentColor" />
          </svg>
        ))}
      </div>

      {/* Center Envelope Stage */}
      <div className="relative z-20 w-full max-w-md flex flex-col items-center text-center my-auto pt-10">
        <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.3em] text-amber-300/90 mb-3 drop-shadow-sm">
          {data.envelope.subtitle}
        </p>
        <h1 className="font-serif-display text-4xl sm:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200 drop-shadow-lg mb-8">
          {data.envelope.title}
        </h1>

        {/* Royal Maroon & Antique Gold Envelope */}
        <div
          className="relative w-full max-w-[360px] sm:max-w-[400px] h-[250px] sm:h-[275px] mt-4 group"
          style={{ perspective: "1200px" }}
        >
          {/* Back of Envelope */}
          <div className="absolute inset-0 rounded-xl bg-[#2A0613] border-2 border-amber-500/50 shadow-2xl shadow-black/60" />

          {/* Sliding Ivory Invitation Letter */}
          <div
            className={`absolute inset-x-4 sm:inset-x-5 bottom-3 rounded-xl bg-[#FFF8EA] text-[#352018] border border-amber-300/60 px-6 py-6 shadow-2xl transition-all duration-700 ease-out ${
              phase === "closed"
                ? "translate-y-0 opacity-0"
                : "-translate-y-32 sm:-translate-y-36 opacity-100 z-20"
            }`}
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#70152C]">
              {data.envelope.letterHeading}
            </p>
            <p className="font-serif-display text-2xl sm:text-3xl font-bold text-[#4A0718] mt-1">
              {data.couple.groomName} &amp; {data.couple.brideName}
            </p>
            <OrnamentalDivider className="my-3" />
            <p className="text-xs sm:text-sm text-[#352018]/85 leading-relaxed font-medium">
              {data.envelope.letterNote}
            </p>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#70152C] mt-3">
              {data.dates.displayDate} · {data.dates.city}
            </p>
          </div>

          {/* Front Pocket of Envelope */}
          <div className="absolute inset-0 z-10 rounded-xl overflow-hidden pointer-events-none border-2 border-amber-400/60">
            <div
              className="w-full h-full"
              style={{
                background: "linear-gradient(155deg, #5A0B20 0%, #3A0513 65%, #2A0613 100%)",
              }}
            />
            {/* Diagonal Gold Fold Lines */}
            <svg viewBox="0 0 400 260" className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
              <path
                d="M0 260 L200 125 L400 260"
                fill="rgba(42, 6, 19, 0.85)"
                stroke="#FDE68A"
                strokeWidth="1.5"
                strokeOpacity="0.6"
              />
              <path
                d="M0 0 L200 138 L400 0"
                fill="none"
                stroke="#FDE68A"
                strokeWidth="1"
                strokeOpacity="0.3"
              />
            </svg>
          </div>

          {/* Animated Top Flap */}
          <div
            className={`absolute inset-x-0 top-0 h-[142px] sm:h-[155px] z-30 origin-top transition-transform duration-700 ease-in-out ${
              phase !== "closed" ? "[transform:rotateX(180deg)] z-0" : ""
            }`}
            style={{ transformStyle: "preserve-3d" }}
          >
            <svg viewBox="0 0 400 155" className="w-full h-full drop-shadow-xl" preserveAspectRatio="none">
              <path
                d="M2 2 L398 2 L200 150 Z"
                fill="#4A0718"
                stroke="#FDE68A"
                strokeWidth="2.5"
              />
            </svg>

            {/* Antique Gold Wax Seal Monogram */}
            <div
              className={`absolute left-1/2 bottom-2 -translate-x-1/2 w-16 h-16 rounded-full border-2 border-[#FFF8EA]/80 bg-gradient-to-br from-[#FDE68A] via-[#D97706] to-[#92400E] flex items-center justify-center shadow-[0_0_20px_rgba(245,158,11,0.4)] transition-all duration-500 ${
                phase !== "closed" ? "opacity-0 scale-90" : "opacity-100 scale-100 group-hover:scale-110"
              }`}
            >
              <span className="font-serif-display text-lg font-bold text-[#3A0513]">
                {data.couple.monogram}
              </span>
            </div>
          </div>
        </div>

        {/* Open Invitation CTA (manual fallback) */}
        <div className="mt-10 relative z-30">
          <button
            type="button"
            onClick={handleOpen}
            disabled={phase !== "closed"}
            className="inline-flex items-center justify-center gap-3 px-9 py-4 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-400 text-[#3A0513] font-bold text-sm uppercase tracking-[0.18em] shadow-[0_0_30px_rgba(245,158,11,0.5)] hover:shadow-[0_0_40px_rgba(245,158,11,0.8)] hover:scale-105 hover:-translate-y-1 transition-all duration-300 disabled:opacity-70 disabled:hover:scale-100 disabled:hover:translate-y-0 group"
          >
            <MailOpen className="w-5 h-5 group-hover:rotate-12 transition-transform" aria-hidden="true" />
            {data.envelope.buttonLabel}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes sway {
          0%, 100% { transform: rotate(-3deg); }
          50% { transform: rotate(3deg); }
        }
      `}</style>
    </div>
  );
};