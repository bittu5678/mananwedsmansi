import { useCallback, useEffect, useRef, useState } from "react";
import {
  Calendar,
  MapPin,
  RotateCcw,
  Heart,
  Sparkles,
  Music,
  Music2,
  ChevronDown,
  ZoomIn,
  X,
  Crown,
} from "lucide-react";
import { FloralCorner, OrnamentalDivider } from "./FloralOrnaments";
import type { WeddingConfig } from "@/data/weddingData";

interface RoyalInvitationCardSectionProps {
  data: WeddingConfig;
}

/** Delicate multi-petal pink lotus motif with antique gold accents */
const PinkLotusBloom = ({
  inverted = false,
  className = "",
}: {
  inverted?: boolean;
  className?: string;
}) => (
  <svg
    viewBox="0 0 180 86"
    fill="none"
    aria-hidden="true"
    className={`pointer-events-none select-none ${inverted ? "rotate-180" : ""} ${className}`}
  >
    <path d="M90 8 C102 26 105 44 90 66 C75 44 78 26 90 8Z" fill="#F5B2C2" stroke="#C9A45C" strokeWidth="1.4" />
    <path d="M90 66 C66 56 54 34 60 18 C74 26 84 44 90 66Z" fill="#ECA0B4" stroke="#C9A45C" strokeWidth="1.3" />
    <path d="M90 66 C114 56 126 34 120 18 C106 26 96 44 90 66Z" fill="#ECA0B4" stroke="#C9A45C" strokeWidth="1.3" />
    <path d="M90 68 C56 64 36 48 34 30 C52 34 72 48 90 68Z" fill="#DF829B" stroke="#C9A45C" strokeWidth="1.2" />
    <path d="M90 68 C124 64 144 48 146 30 C128 34 108 48 90 68Z" fill="#DF829B" stroke="#C9A45C" strokeWidth="1.2" />
    <path d="M22 66 Q56 58 90 72 Q124 58 158 66 Q124 78 90 78 Q56 78 22 66Z" fill="#C9A45C" fillOpacity="0.32" stroke="#E8D5A3" strokeWidth="1.2" />
    <path d="M90 20 C97 34 97 50 90 65 C83 50 83 34 90 20Z" fill="#FFF8EA" fillOpacity="0.72" stroke="#C9A45C" strokeWidth="1" />
    <circle cx="90" cy="68" r="4" fill="#E8D5A3" />
    <circle cx="14" cy="64" r="2.2" fill="#E8D5A3" fillOpacity="0.8" />
    <circle cx="166" cy="64" r="2.2" fill="#E8D5A3" fillOpacity="0.8" />
  </svg>
);

/** Hanging golden marigold flower garland with brass bell tip */
const MarigoldGarland = ({ side, visible }: { side: "left" | "right"; visible: boolean }) => {
  const blossoms = [34, 72, 110, 148, 186, 224, 262, 300, 338, 376, 414];
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none flex gap-2 sm:gap-3 transition-all duration-1000 ${
        visible ? "opacity-95 translate-y-0" : "opacity-0 -translate-y-6"
      }`}
    >
      {[0, 1].map((strand) => {
        const count = strand === 0 ? blossoms : blossoms.slice(0, 8);
        return (
          <svg
            key={strand}
            viewBox="0 0 42 465"
            className={`garland-sway ${
              strand === 0 ? "w-6 sm:w-8 md:w-10 h-[340px] sm:h-[430px]" : "hidden md:block w-8 h-[330px]"
            }`}
            style={{ animationDelay: `${(side === "right" ? 0.5 : 0) + strand * 0.4}s` }}
            fill="none"
          >
            <line x1="21" y1="0" x2="21" y2={strand === 0 ? 430 : 320} stroke="#E8D5A3" strokeWidth="1.5" strokeOpacity="0.75" />
            {count.map((cy, idx) => (
              <g key={cy}>
                <circle cx="21" cy={cy} r={idx % 3 === 1 ? 10.5 : 13} fill={idx % 3 === 1 ? "#C83755" : idx % 2 === 0 ? "#F4B43A" : "#E5941E"} stroke="#FFF8EA" strokeWidth="0.9" />
                <circle cx="21" cy={cy} r={idx % 3 === 1 ? 4.5 : 6} fill={idx % 3 === 1 ? "#E8D5A3" : "#FFE28A"} />
              </g>
            ))}
            <path d={strand === 0 ? "M13 438 C13 428 29 428 29 438 L32 452 H10 Z" : "M14 328 C14 320 28 320 28 328 L31 340 H11 Z"} fill="#C9A45C" stroke="#FFF8EA" strokeWidth="1" />
            <circle cx="21" cy={strand === 0 ? 456 : 344} r="3" fill="#E8D5A3" />
          </svg>
        );
      })}
    </div>
  );
};

/** Traditional Ganesha emblem framed in a circular antique gold medallion */
const GaneshEmblemMedallion = ({ glowing }: { glowing: boolean }) => (
  <div className="relative inline-flex items-center justify-center">
    <div
      aria-hidden="true"
      className={`absolute -inset-3 rounded-full pointer-events-none ${glowing ? "ganesh-soft-glow" : "opacity-0"}`}
      style={{ background: "radial-gradient(circle, rgba(232,213,163,0.48) 0%, rgba(201,164,92,0.16) 52%, transparent 72%)" }}
    />
    <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full border-2 border-[#C9A45C] bg-gradient-to-b from-[#4A0718] to-[#70152C] p-1.5 shadow-[0_10px_30px_-8px_rgba(201,164,92,0.55)] flex items-center justify-center">
      <div className="w-full h-full rounded-full border border-[#E8D5A3]/70 flex items-center justify-center">
        <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14 text-[#E8D5A3]" role="img" aria-label="Sacred Ganesh Ji Emblem" fill="none">
          <path d="M32 22 L40 10 L48 22 Z" fill="#C9A45C" stroke="#FFF8EA" strokeWidth="1.2" />
          <path d="M29 24 H51" stroke="#E8D5A3" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M40 27 V33" stroke="#FFF8EA" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M27 29 C17 28 14 40 23 47 C26 49 28 46 28 41" stroke="currentColor" strokeWidth="1.8" fill="#C9A45C" fillOpacity="0.22" />
          <path d="M53 29 C63 28 66 40 57 47 C54 49 52 46 52 41" stroke="currentColor" strokeWidth="1.8" fill="#C9A45C" fillOpacity="0.22" />
          <path d="M28 31 C28 24 52 24 52 31 C52 39 47 45 43 47 C41 53 43 60 50 61 C54 61 56 58 54 55" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="35" cy="34" r="1.4" fill="#FFF8EA" />
          <circle cx="45" cy="34" r="1.4" fill="#FFF8EA" />
          <path d="M24 67 Q40 61 56 67" stroke="#C9A45C" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  </div>
);

/** Floating petals effect */
const FloatingPetals = ({ active }: { active: boolean }) => {
  const petals = [
    { left: "8%", delay: "0s", duration: "12s", size: "w-3 h-3", color: "#F5B2C2" },
    { left: "22%", delay: "2s", duration: "15s", size: "w-2 h-2", color: "#ECA0B4" },
    { left: "38%", delay: "4s", duration: "13s", size: "w-3.5 h-3.5", color: "#DF829B" },
    { left: "55%", delay: "1s", duration: "16s", size: "w-2.5 h-2.5", color: "#F5B2C2" },
    { left: "72%", delay: "3s", duration: "14s", size: "w-2 h-2", color: "#ECA0B4" },
    { left: "88%", delay: "5s", duration: "17s", size: "w-3 h-3", color: "#DF829B" },
  ];
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-1000 ${active ? "opacity-100" : "opacity-0"}`}
    >
      {petals.map((petal, i) => (
        <div
          key={i}
          className={`petal-fall absolute ${petal.size} rounded-full`}
          style={{ left: petal.left, background: petal.color, animationDelay: petal.delay, animationDuration: petal.duration }}
        />
      ))}
    </div>
  );
};

/** ✨ NEW: Ornate glowing picture frame for the couple with premium effects */
const RoyalCouplePortrait = ({
  couple,
  visible,
}: {
  couple: WeddingConfig["couple"];
  visible: boolean;
}) => {
  const [lightboxOpen, setLightboxOpen] = useState(false);

  return (
    <>
      <div
        className={`relative w-full max-w-[290px] sm:max-w-[340px] md:max-w-[380px] mx-auto transition-all duration-1000 ease-out ${
          visible ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-8 scale-90"
        }`}
      >
        {/* 🔮 Outer aura glow */}
        <div
          aria-hidden="true"
          className="absolute -inset-8 rounded-t-full rounded-b-3xl pointer-events-none portrait-aura"
          style={{
            background:
              "radial-gradient(ellipse at 50% 25%, rgba(255,215,120,0.45) 0%, rgba(201,164,92,0.18) 42%, transparent 75%)",
          }}
        />

        {/* 🌟 Rotating sparkle ring behind the frame */}
        <div aria-hidden="true" className="absolute -inset-4 pointer-events-none sparkle-rotate">
          <svg viewBox="0 0 400 500" className="w-full h-full" fill="none">
            {[...Array(12)].map((_, i) => {
              const angle = (i * 360) / 12;
              const rad = (angle * Math.PI) / 180;
              const cx = 200 + Math.cos(rad) * 195;
              const cy = 250 + Math.sin(rad) * 245;
              return (
                <circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r={i % 3 === 0 ? 3 : 1.8}
                  fill="#FFE28A"
                  opacity={0.85}
                />
              );
            })}
          </svg>
        </div>

        {/* 🖼️ Main frame — click to zoom */}
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label={`View ${couple.groomName} and ${couple.brideName} wedding portrait larger`}
          className="relative block w-full group cursor-zoom-in focus:outline-none focus-visible:ring-4 focus-visible:ring-[#E8D5A3]/70 rounded-t-full rounded-b-2xl"
        >
          {/* Outer gold border with animated conic shimmer */}
          <div className="relative rounded-t-full rounded-b-2xl p-[3px] portrait-gold-border">
            <div className="rounded-t-full rounded-b-2xl p-1.5 bg-gradient-to-b from-[#E8D5A3] via-[#C9A45C] to-[#9E7835] shadow-[0_25px_60px_-12px_rgba(0,0,0,0.85),0_0_40px_-8px_rgba(232,213,163,0.5)]">
              <div className="relative rounded-t-full rounded-b-xl overflow-hidden border-2 border-[#4A0718] bg-[#3A0513] aspect-[4/5]">
                {couple.couplePhoto ? (
                  <img
                    src={couple.couplePhoto}
                    alt={`${couple.groomName} and ${couple.brideName} wedding portrait`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center portrait-ken-burns transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full grid grid-cols-2">
                    <img
                      src={couple.groomImage}
                      alt={`${couple.groomName} portrait`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top border-r border-[#C9A45C]/55 portrait-ken-burns transition-transform duration-700 group-hover:scale-105"
                    />
                    <img
                      src={couple.brideImage}
                      alt={`${couple.brideName} portrait`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top portrait-ken-burns transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                )}

                {/* Cinematic color grade */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#4A0718]/60 via-transparent to-[#FFE28A]/15"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 portrait-vignette"
                />

                {/* Floating heart */}
                <div aria-hidden="true" className="absolute top-3 right-3 text-[#FFE28A] opacity-80 heart-beat">
                  <Heart className="w-5 h-5 fill-current drop-shadow-lg" />
                </div>

                {/* Zoom hint on hover */}
                <div className="absolute bottom-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#4A0718]/85 border border-[#E8D5A3]/60 text-[#E8D5A3] text-[10px] uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <ZoomIn className="w-3 h-3" />
                  <span>View</span>
                </div>
              </div>
            </div>
          </div>
        </button>

        {/* 👑 Crown ornament on top */}
        <div
          aria-hidden="true"
          className="absolute -top-5 left-1/2 -translate-x-1/2 flex items-center justify-center"
        >
          <div className="relative">
            <div
              className="absolute inset-0 rounded-full blur-md"
              style={{ background: "radial-gradient(circle, rgba(255,226,138,0.85), transparent 70%)" }}
            />
            <div className="relative w-10 h-10 rounded-full bg-gradient-to-b from-[#FFE28A] via-[#E8D5A3] to-[#C9A45C] border-2 border-[#4A0718] flex items-center justify-center shadow-[0_4px_16px_rgba(0,0,0,0.5)]">
              <Crown className="w-5 h-5 text-[#4A0718]" />
            </div>
          </div>
        </div>

        {/* 💫 Name plaques floating below photo */}
        <div
          className={`mt-4 flex items-center justify-center gap-3 transition-all duration-700 delay-300 ${
            visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
          }`}
        >
          <span className="px-3 py-1 rounded-full bg-[#3A0513]/80 border border-[#C9A45C]/60 text-[#E8D5A3] text-[10px] sm:text-xs uppercase tracking-[0.18em] backdrop-blur-sm">
            {couple.groomName}
          </span>
          <Heart className="w-3.5 h-3.5 text-[#E8D5A3] fill-[#E8D5A3] heart-beat" aria-hidden="true" />
          <span className="px-3 py-1 rounded-full bg-[#3A0513]/80 border border-[#C9A45C]/60 text-[#E8D5A3] text-[10px] sm:text-xs uppercase tracking-[0.18em] backdrop-blur-sm">
            {couple.brideName}
          </span>
        </div>
      </div>

      {/* 🔍 Lightbox */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Wedding portrait enlarged view"
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-[fadeIn_0.3s_ease-out]"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close enlarged view"
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-[#3A0513]/90 border-2 border-[#C9A45C] text-[#E8D5A3] hover:bg-[#70152C] flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl max-h-[90vh] rounded-3xl overflow-hidden shadow-[0_0_80px_rgba(255,226,138,0.4)] border-4 border-[#C9A45C]"
          >
            {couple.couplePhoto ? (
              <img
                src={couple.couplePhoto}
                alt={`${couple.groomName} and ${couple.brideName} wedding portrait enlarged`}
                referrerPolicy="no-referrer"
                className="max-w-full max-h-[85vh] object-contain"
              />
            ) : (
              <div className="grid grid-cols-2 max-h-[85vh]">
                <img src={couple.groomImage} alt={`${couple.groomName} enlarged portrait`} referrerPolicy="no-referrer" className="w-full h-full object-contain border-r-2 border-[#C9A45C]/60" />
                <img src={couple.brideImage} alt={`${couple.brideName} enlarged portrait`} referrerPolicy="no-referrer" className="w-full h-full object-contain" />
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export const RoyalInvitationCardSection = ({ data }: RoyalInvitationCardSectionProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const timersRef = useRef<number[]>([]);

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const [step, setStep] = useState<number>(() => (prefersReducedMotion ? 7 : 0));
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [showScrollHint, setShowScrollHint] = useState(false);

  const runSequence = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setStep(7);
      return;
    }

    setStep(1);
    const schedule = [
      { target: 2, delay: 320 },
      { target: 3, delay: 720 },
      { target: 4, delay: 1120 },
      { target: 5, delay: 1550 },
      { target: 6, delay: 1950 },
      { target: 7, delay: 2400 },
    ];

    timersRef.current = schedule.map((item) =>
      window.setTimeout(() => setStep((prev) => Math.max(prev, item.target)), item.delay)
    );
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      setStep(7);
      return;
    }
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      runSequence();
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          runSequence();
          setShowScrollHint(true);
          observer.disconnect();
        }
      },
      { threshold: 0.14 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, [prefersReducedMotion, runSequence]);

  const { couple, dates, venue, invitationCard } = data;
  const fullAddress = `${venue.name}, ${venue.addressLine}, ${venue.cityPostal}`;

  return (
    <section
      id="invitation"
      ref={sectionRef}
      aria-labelledby="royal-invitation-heading"
      className="relative section-royal palace-pattern py-20 sm:py-28 px-4 sm:px-6 text-[#FFF8EA] border-b border-[#C9A45C]/40 overflow-hidden"
    >
      {/* Background layers */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${step >= 1 ? "opacity-100" : "opacity-0"}`}
      >
        <div className="absolute inset-0" style={{ background: "radial-gradient(circle at 50% 35%, rgba(201,164,92,0.14) 0%, transparent 62%)" }} />
        <FloralCorner position="top-left" className="w-24 h-24 sm:w-32 sm:h-32 text-[#E8D5A3]/55 absolute top-3 left-3" />
        <FloralCorner position="top-right" className="w-24 h-24 sm:w-32 sm:h-32 text-[#E8D5A3]/55 absolute top-3 right-3" />
        <FloralCorner position="bottom-left" className="w-24 h-24 sm:w-32 sm:h-32 text-[#E8D5A3]/55 absolute bottom-3 left-3" />
        <FloralCorner position="bottom-right" className="w-24 h-24 sm:w-32 sm:h-32 text-[#E8D5A3]/55 absolute bottom-3 right-3" />
      </div>

      <FloatingPetals active={step >= 2} />

      {/* Garlands */}
      <div className="pointer-events-none absolute top-0 left-1 sm:left-4 lg:left-10 z-10">
        <MarigoldGarland side="left" visible={step >= 2} />
      </div>
      <div className="pointer-events-none absolute top-0 right-1 sm:right-4 lg:right-10 z-10">
        <MarigoldGarland side="right" visible={step >= 2} />
      </div>

      {/* Music toggle */}
      <button
        type="button"
        onClick={() => setMusicPlaying((p) => !p)}
        aria-label={musicPlaying ? "Pause background music" : "Play background music"}
        className={`absolute top-4 right-4 z-30 w-11 h-11 rounded-full flex items-center justify-center border-2 border-[#C9A45C] bg-[#3A0513]/85 hover:bg-[#70152C] text-[#E8D5A3] shadow-lg transition-all duration-500 hover:scale-110 ${
          step >= 3 ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
        }`}
      >
        {musicPlaying ? <Music2 className="w-5 h-5 animate-pulse" aria-hidden="true" /> : <Music className="w-5 h-5" aria-hidden="true" />}
      </button>

      <div className="relative z-20 max-w-xl md:max-w-2xl mx-auto px-5 sm:px-10 flex flex-col items-center text-center">
        {/* Top lotus */}
        <div className={`transition-all duration-700 ease-out ${step >= 2 ? "opacity-100 translate-y-0 scale-100" : "opacity-0 -translate-y-4 scale-90"}`}>
          <PinkLotusBloom className="w-36 sm:w-44 h-auto mx-auto lotus-sway" />
        </div>

        {/* Ganesh */}
        {invitationCard.showGaneshEmblem && (
          <div className={`mt-2 mb-5 transition-all duration-700 ease-out ${step >= 3 ? "opacity-100 scale-100" : "opacity-0 scale-90"}`}>
            <GaneshEmblemMedallion glowing={step >= 3} />
          </div>
        )}

        {/* 🖼️ ENHANCED COUPLE PORTRAIT */}
        <RoyalCouplePortrait couple={couple} visible={step >= 4} />

        {/* Typography */}
        <div className={`mt-7 transition-all duration-700 ease-out ${step >= 5 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>
          <p className="font-script text-3xl sm:text-4xl text-[#E8D5A3]">Shubh Vivah</p>
          <h2 id="royal-invitation-heading" className="font-serif-display text-4xl sm:text-5xl md:text-6xl font-medium text-white tracking-wide mt-0.5">
            {invitationCard.title}
          </h2>
          <OrnamentalDivider light className="mt-3" />
        </div>

        {/* Invitation card */}
        <article
          aria-label="Formal Wedding Invitation Card"
          className={`mt-7 w-full double-gold-card rounded-2xl px-6 py-9 sm:px-10 sm:py-12 text-[#352018] dark:text-[#F8F0DF] relative overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] card-hover-lift ${
            step >= 6 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
          }`}
        >
          <FloralCorner position="top-left" className="w-16 h-16 text-[#C9A45C]/65 absolute top-2 left-2" />
          <FloralCorner position="top-right" className="w-16 h-16 text-[#C9A45C]/65 absolute top-2 right-2" />
          <FloralCorner position="bottom-left" className="w-16 h-16 text-[#C9A45C]/65 absolute bottom-2 left-2" />
          <FloralCorner position="bottom-right" className="w-16 h-16 text-[#C9A45C]/65 absolute bottom-2 right-2" />

          <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
            <div className="card-shine-sweep" />
          </div>

          <div className={`relative z-10 space-y-5 transition-all duration-700 delay-150 ${step >= 7 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"}`}>
            <p className="text-xs sm:text-sm uppercase tracking-[0.2em] text-[#70152C] dark:text-[#E8D5A3] font-medium max-w-md mx-auto leading-relaxed">
              {invitationCard.leadLine}
            </p>
            <div className="py-2">
              <p className="font-script text-5xl sm:text-6xl text-[#70152C] dark:text-[#E8D5A3] leading-tight">{couple.groomName}</p>
              <p className="font-serif-display text-2xl sm:text-3xl italic text-[#C9A45C] my-0.5 ampersand-pulse">&amp;</p>
              <p className="font-script text-5xl sm:text-6xl text-[#70152C] dark:text-[#E8D5A3] leading-tight">{couple.brideName}</p>
            </div>
            <OrnamentalDivider className="my-2" />
            <div className="space-y-1.5 text-sm sm:text-base text-[#352018]/90 dark:text-[#F8F0DF]/90 font-serif-display">
              <p>{couple.groomParents}</p>
              <p className="text-xs uppercase tracking-[0.22em] text-[#C9A45C] font-sans">with</p>
              <p>{couple.brideParents}</p>
            </div>
            <div className="pt-3 border-t border-[#C9A45C]/35 space-y-2.5 text-sm text-[#352018] dark:text-[#F8F0DF]">
              <p className="inline-flex items-center justify-center gap-2 font-semibold text-[#4A0718] dark:text-[#E8D5A3]">
                <Calendar className="w-4 h-4 text-[#70152C] dark:text-[#E8D5A3] shrink-0" aria-hidden="true" />
                <span>{dates.displayDate}</span>
              </p>
              <p className="flex items-start justify-center gap-2 text-xs sm:text-sm text-[#352018]/85 dark:text-[#F8F0DF]/85 max-w-md mx-auto leading-relaxed">
                <MapPin className="w-4 h-4 text-[#70152C] dark:text-[#E8D5A3] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{fullAddress}</span>
              </p>
            </div>
            <p className="pt-2 text-sm sm:text-base italic font-serif-display text-[#70152C] dark:text-[#E8D5A3]/95 max-w-md mx-auto leading-relaxed">
              “{invitationCard.heartfeltMessage}”
            </p>
          </div>
        </article>

        {/* Bottom lotus */}
        <div className={`mt-6 transition-all duration-700 ease-out ${step >= 2 ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-4 scale-90"}`}>
          <PinkLotusBloom inverted className="w-36 sm:w-44 h-auto mx-auto lotus-sway" />
        </div>

        <div className="flex flex-col items-center gap-3 mt-5">
          <button
            type="button"
            onClick={runSequence}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#E8D5A3]/45 bg-[#3A0513]/70 hover:bg-white/10 hover:border-[#E8D5A3] text-xs uppercase tracking-[0.16em] text-[#E8D5A3] transition-all duration-300 hover:scale-105 shadow-lg"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Replay Invitation Card
          </button>

          {showScrollHint && (
            <div className={`text-[#E8D5A3]/70 flex flex-col items-center gap-1 transition-all duration-500 ${step >= 7 ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"}`}>
              <ChevronDown className="w-4 h-4 animate-bounce" aria-hidden="true" />
              <span className="text-[10px] uppercase tracking-[0.2em]">Scroll for more</span>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

        @keyframes petalFall {
          0% { transform: translateY(-20px) rotate(0deg); opacity: 0; }
          10% { opacity: 0.9; }
          90% { opacity: 0.7; }
          100% { transform: translateY(110vh) rotate(360deg); opacity: 0; }
        }
        .petal-fall {
          top: -20px;
          animation-name: petalFall;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
          box-shadow: 0 0 6px rgba(245, 178, 194, 0.4);
        }

        @keyframes lotusSway {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(1.5deg); }
        }
        .lotus-sway { animation: lotusSway 6s ease-in-out infinite; transform-origin: center bottom; }

        /* 🖼️ Premium portrait effects */
        @keyframes portraitKenBurns {
          0% { transform: scale(1.02) translate(0, 0); }
          50% { transform: scale(1.1) translate(-1.5%, -1.5%); }
          100% { transform: scale(1.02) translate(0, 0); }
        }
        .portrait-ken-burns { animation: portraitKenBurns 18s ease-in-out infinite; }

        @keyframes portraitAura {
          0%, 100% { opacity: 0.55; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.06); }
        }
        .portrait-aura { animation: portraitAura 5s ease-in-out infinite; }

        @keyframes sparkleRotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .sparkle-rotate {
          animation: sparkleRotate 40s linear infinite;
          opacity: 0.85;
        }

        @keyframes goldBorderShimmer {
          0% { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }
        .portrait-gold-border {
          background: linear-gradient(
            115deg,
            #9E7835 0%, #E8D5A3 25%, #FFF8EA 35%, #C9A45C 50%,
            #E8D5A3 65%, #FFF8EA 75%, #9E7835 100%
          );
          background-size: 200% 200%;
          animation: goldBorderShimmer 6s linear infinite;
        }

        .portrait-vignette {
          box-shadow: inset 0 0 60px 12px rgba(58, 5, 19, 0.55);
        }

        @keyframes heartBeat {
          0%, 100% { transform: scale(1); }
          25% { transform: scale(1.18); }
          50% { transform: scale(1); }
          75% { transform: scale(1.1); }
        }
        .heart-beat { animation: heartBeat 2.2s ease-in-out infinite; filter: drop-shadow(0 0 4px rgba(232, 213, 163, 0.6)); }

        @keyframes cardShineSweep {
          0% { transform: translateX(-120%) skewX(-20deg); }
          60% { transform: translateX(120%) skewX(-20deg); }
          100% { transform: translateX(120%) skewX(-20deg); }
        }
        .card-shine-sweep {
          position: absolute; top: 0; left: 0;
          width: 40%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 248, 234, 0.28), transparent);
          animation: cardShineSweep 6s ease-in-out infinite;
        }

        .card-hover-lift { transition: transform 0.4s ease, box-shadow 0.4s ease; }
        .card-hover-lift:hover { transform: translateY(-4px); box-shadow: 0 30px 60px -20px rgba(0, 0, 0, 0.5); }

        @keyframes ampersandPulse {
          0%, 100% { transform: scale(1); opacity: 0.9; }
          50% { transform: scale(1.15); opacity: 1; }
        }
        .ampersand-pulse { animation: ampersandPulse 3s ease-in-out infinite; }

        @media (prefers-reduced-motion: reduce) {
          .petal-fall, .lotus-sway, .portrait-ken-burns, .portrait-aura,
          .sparkle-rotate, .portrait-gold-border, .heart-beat, .card-shine-sweep,
          .ampersand-pulse { animation: none !important; }
        }
      `}</style>
    </section>
  );
};