import { useCallback, useEffect, useRef, useState } from "react";
import { Calendar, MapPin, Pause, Play, RotateCcw, Sparkles, Heart, Flame } from "lucide-react";
import { OrnamentalDivider } from "./FloralOrnaments";
import { CeremonyAudioBar } from "./CeremonyAudioBar";
import { CeremonyVideoPlayer, type CeremonyVideoPlayerHandle } from "./CeremonyVideoPlayer";
import { useCeremonyAudio } from "@/lib/ceremonyAudio";
import type { WeddingConfig } from "@/data/weddingData";

interface RoyalMandapSectionProps {
  data: WeddingConfig;
}

const TOTAL_PHERAS = 7;
const PHERA_SPEED_LAPS_PER_SEC = 0.28;

const PHERA_VOWS = [
  "Nourishment & Shared Provision",
  "Strength, Health & Harmony",
  "Prosperity & Spiritual Wisdom",
  "Family Love & Mutual Respect",
  "Joyful Blessings & Gratitude",
  "Lifelong Peace Through All Seasons",
  "Eternal Friendship & Devotion",
];

export const RoyalMandapSection = ({ data }: RoyalMandapSectionProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const playerRef = useRef<CeremonyVideoPlayerHandle | null>(null);
  const inlineVideoRef = useRef<HTMLVideoElement | null>(null);
  const [videoError, setVideoError] = useState(false);

  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const [inView, setInView] = useState(prefersReduced);
  const [isPlaying, setIsPlaying] = useState(!prefersReduced);
  const [progress, setProgress] = useState<number>(prefersReduced ? TOTAL_PHERAS : 0);

  const mandapAudio = useCeremonyAudio({
    playerId: "mandap-sacred-ceremony",
    eventType: "ceremony",
    configuredAudioUrl: data.mandap.audioUrl,
    isAudioPlaceholder: data.mandap.isAudioPlaceholder ?? true,
    defaultVolume: data.mandap.defaultVolume ?? 0.65,
  });

  const resolvedVideoUrl = "/videos/dulhan.webm";

  useEffect(() => {
    const el = sectionRef.current;
    if (prefersReduced) {
      setInView(true);
      setProgress(TOTAL_PHERAS);
      return;
    }
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (!entry.isIntersecting) {
          playerRef.current?.pause();
          inlineVideoRef.current?.pause();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [prefersReduced]);

  useEffect(() => {
    if (!inView || !isPlaying || prefersReduced || progress >= TOTAL_PHERAS) return;

    let rafId = 0;
    let lastTime = Date.now();

    const tick = () => {
      const now = Date.now();
      const dt = Math.min(0.1, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      setProgress((prev) => {
        const next = prev + dt * PHERA_SPEED_LAPS_PER_SEC;
        return next >= TOTAL_PHERAS ? TOTAL_PHERAS : next;
      });

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [inView, isPlaying, prefersReduced, progress]);

  useEffect(() => {
    const v = inlineVideoRef.current;
    if (!v || videoError) return;
    
    if (isPlaying && !prefersReduced) {
      v.play().catch((err) => {
        console.warn("Autoplay was prevented:", err);
      });
    } else {
      v.pause();
    }
  }, [isPlaying, prefersReduced, videoError]);

  const handleTogglePlay = useCallback(() => {
    if (progress >= TOTAL_PHERAS) {
      setProgress(0);
      setIsPlaying(true);
      void playerRef.current?.replay();
      if (inlineVideoRef.current) {
        inlineVideoRef.current.currentTime = 0;
        void inlineVideoRef.current.play();
      }
      return;
    }

    const nextPlaying = !isPlaying;
    setIsPlaying(nextPlaying);
    if (nextPlaying) {
      void playerRef.current?.play();
    } else {
      playerRef.current?.pause();
    }
  }, [isPlaying, progress]);

  const handleReplay = useCallback(() => {
    setProgress(0);
    setIsPlaying(true);
    void playerRef.current?.replay();
    if (inlineVideoRef.current) {
      inlineVideoRef.current.currentTime = 0;
      void inlineVideoRef.current.play();
    }
  }, []);

  const handleJumpToPhera = (pheraIndex: number) => {
    const target = pheraIndex === TOTAL_PHERAS ? TOTAL_PHERAS : Math.max(0, pheraIndex - 1 + 0.12);
    setProgress(target);
    if (pheraIndex < TOTAL_PHERAS && !prefersReduced) {
      setIsPlaying(true);
    }
  };

  const completedAll = progress >= TOTAL_PHERAS;
  const activePhera = completedAll ? TOTAL_PHERAS : Math.min(TOTAL_PHERAS, Math.floor(progress) + 1);

  return (
    <section
      id="mandap"
      ref={sectionRef}
      aria-labelledby="mandap-heading"
      className="section-royal palace-pattern py-20 sm:py-28 px-4 sm:px-6 text-[#FFF8EA] border-y border-[#C9A45C]/40 overflow-hidden relative"
    >
      {/* Background Floating Sparks */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="absolute w-1.5 h-1.5 rounded-full bg-[#FFD166] float-spark" style={{ left: `${8 + i * 12}%`, top: `${15 + (i % 4) * 20}%`, animationDelay: `${i * 0.8}s` }} />
        ))}
      </div>

      <div className="max-w-4xl mx-auto relative z-10">
        <div className="text-center mb-10 sm:mb-12">
          <p className="font-script text-3xl sm:text-4xl text-[#E8D5A3] mb-1.5">
            {data.mandap.kicker}
          </p>
          <h2 id="mandap-heading" className="font-serif-display text-4xl sm:text-5xl font-medium text-white">
            {data.mandap.title}
          </h2>
          <OrnamentalDivider light className="mt-4" />
        </div>

        {/* Compact & Royal Mandap Card */}
        <div className="relative rounded-3xl border border-[#C9A45C]/50 bg-[#2A030E]/95 p-5 sm:p-8 shadow-[0_0_50px_-10px_rgba(201,164,92,0.3)] backdrop-blur-md">
          
          {/* Top Status Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-5 border-b border-[#C9A45C]/20 mb-6">
            <div className="flex flex-col items-center sm:items-start gap-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C9A45C]/15 border border-[#C9A45C]/40">
                <Flame className="w-3.5 h-3.5 text-[#FFD166] flame-flicker" aria-hidden="true" />
                <span className="text-[10px] sm:text-xs uppercase tracking-[0.18em] text-[#E8D5A3] font-bold">
                  {completedAll ? "Ceremony Complete" : `Phera ${activePhera} of ${TOTAL_PHERAS}`}
                </span>
              </span>
              <span className="text-sm sm:text-base text-[#FFF8EA]/90 font-serif-display italic mt-1 text-center sm:text-left">
                "{PHERA_VOWS[activePhera - 1]}"
              </span>
            </div>

            {/* Elegant Controls */}
            <div className="flex items-center gap-2 bg-[#1C0208]/60 p-1.5 rounded-full border border-[#C9A45C]/30">
              {!prefersReduced && (
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="w-10 h-10 rounded-full flex items-center justify-center bg-[#C9A45C]/20 hover:bg-[#C9A45C] text-[#E8D5A3] hover:text-[#2A030E] transition-all duration-300"
                  title={isPlaying ? "Pause" : "Play"}
                >
                  {isPlaying && !completedAll ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                </button>
              )}
              <button
                type="button"
                onClick={handleReplay}
                className="w-10 h-10 rounded-full flex items-center justify-center bg-[#C9A45C]/20 hover:bg-[#C9A45C] text-[#E8D5A3] hover:text-[#2A030E] transition-all duration-300"
                title="Replay"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* ================= PREMIUM RECTANGULAR VIDEO ================= */}
          <div className="relative w-full max-w-4xl mx-auto">
            {/* Golden Gradient Frame */}
            <div className="relative rounded-2xl p-1.5 bg-gradient-to-br from-[#E8D5A3] via-[#C9A45C] to-[#9E7835] shadow-[0_20px_50px_-10px_rgba(0,0,0,0.8)]">
              
              <div className="relative rounded-xl overflow-hidden bg-black aspect-video ring-1 ring-black/50">
                {videoError ? (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-[#1C0208] text-[#E8D5A3] p-6 text-center">
                    <Flame className="w-10 h-10 mb-3 text-red-400" />
                    <p className="text-lg font-serif-display mb-1">Video Load Nahi Ho Rahi!</p>
                    <p className="text-xs opacity-70">Check file path: public/videos/dulhan.webm</p>
                  </div>
                ) : (
                  <video
                    ref={inlineVideoRef}
                    src={resolvedVideoUrl}
                    autoPlay={!prefersReduced}
                    muted
                    loop
                    playsInline
                    preload="auto"
                    onError={() => setVideoError(true)}
                    className="w-full h-full object-cover transition-transform duration-[10s] hover:scale-105"
                  >
                    Your browser does not support the video tag.
                  </video>
                )}

                {/* Cinematic Vignette & Grade */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1C0208]/90 via-transparent to-black/20 mix-blend-multiply" />
                <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10 rounded-xl" />

                {/* Top Left Badge */}
                <div className="absolute top-4 left-4 sm:top-5 sm:left-5 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 border border-[#C9A45C]/50 backdrop-blur-md shadow-lg">
                  <Sparkles className="w-3.5 h-3.5 text-[#FFD166]" />
                  <span className="text-[10px] uppercase tracking-[0.2em] text-white font-semibold">
                    {completedAll ? "Vows Complete" : `Phera ${activePhera}`}
                  </span>
                </div>
              </div>

            </div>
            
            {/* Central Bottom Vow Text - Glassmorphism Style */}
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-[95%] sm:w-auto text-center z-10">
              <div className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/10 border border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.5)] backdrop-blur-xl">
                <Heart className="w-4 h-4 text-[#F5B2C2] fill-current heart-beat" />
                <span className="text-[10px] sm:text-xs uppercase tracking-[0.15em] text-white font-semibold max-w-[200px] sm:max-w-none truncate drop-shadow-md">
                  {PHERA_VOWS[activePhera - 1]}
                </span>
              </div>
            </div>
          </div>

          {/* Music Bar */}
          <div className="mt-14 max-w-lg mx-auto">
            <CeremonyAudioBar
              eventId="ceremony-mandap"
              musicLabel={data.mandap.musicLabel}
              configuredAudioPath={data.mandap.audioUrl}
              mediaSource={data.mandap.mediaSource}
              isPlaying={mandapAudio.isPlaying}
              isMuted={mandapAudio.isMuted}
              volume={mandapAudio.volume}
              hasCustomAudio={mandapAudio.hasCustomAudio}
              audioSourceType={mandapAudio.audioSourceType}
              audioError={mandapAudio.audioError}
              uploadedFileName={mandapAudio.uploadedFileName}
              onTogglePlay={mandapAudio.togglePlay}
              onToggleMute={mandapAudio.toggleMute}
              onChangeVolume={mandapAudio.changeVolume}
              onUploadAudio={mandapAudio.handleUploadAudio}
              onResetAudio={mandapAudio.resetUploadedAudio}
            />
          </div>

          {/* 7 Pheras Tracker */}
          <div className="mt-8 pt-8 border-t border-[#C9A45C]/20 flex flex-col items-center gap-5">
            <div className="text-[10px] uppercase tracking-[0.25em] text-[#E8D5A3]/60 font-bold">
              The Seven Sacred Vows
            </div>
            
            <div role="group" aria-label="Pheras progress" className="flex flex-wrap items-center justify-center gap-2 sm:gap-4">
              {Array.from({ length: TOTAL_PHERAS }, (_, idx) => {
                const pheraNum = idx + 1;
                const illuminated = completedAll || pheraNum <= activePhera;
                const isCurrent = !completedAll && pheraNum === activePhera;

                return (
                  <button
                    key={pheraNum}
                    type="button"
                    onClick={() => handleJumpToPhera(pheraNum)}
                    title={PHERA_VOWS[idx]}
                    className={`relative w-8 h-8 sm:w-11 sm:h-11 rounded-full border flex items-center justify-center text-xs sm:text-sm font-serif-display transition-all duration-500 hover:scale-110 ${
                      illuminated
                        ? "border-[#FFE28A] bg-gradient-to-br from-[#FFE28A] to-[#C9A45C] text-[#2A030E] shadow-[0_0_15px_rgba(255,226,138,0.4)] font-bold"
                        : "border-[#C9A45C]/30 bg-transparent text-[#C9A45C]/50 hover:border-[#C9A45C]/80"
                    } ${isCurrent ? "ring-2 ring-[#FFE28A]/50 ring-offset-2 ring-offset-[#2A030E]" : ""}`}
                  >
                    {isCurrent && <span className="absolute inset-0 rounded-full bg-[#FFE28A]/30 animate-ping" />}
                    <span className="relative">{pheraNum}</span>
                  </button>
                );
              })}
            </div>

            {completedAll && (
              <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C9A45C]/20 to-transparent px-6 py-2 text-sm font-serif-display italic text-[#FFE28A] animate-fade-up">
                <Sparkles className="w-4 h-4" />
                <span>Seven Vows, One Lifetime Together.</span>
              </div>
            )}
          </div>

          {/* Footer Details */}
          <div className="mt-10 text-center space-y-2">
            <p className="text-xs uppercase tracking-[0.2em] text-[#E8D5A3]/80 font-medium">
              {data.mandap.muhuratLabel}
            </p>
            <p className="text-sm text-[#FFF8EA]/70 max-w-xl mx-auto leading-relaxed">
              {data.mandap.ritualNote}
            </p>
            <div className="pt-3 flex flex-wrap items-center justify-center gap-4 text-xs text-[#C9A45C]">
              <span className="inline-flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {data.dates.displayDate}</span>
              <span className="inline-flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {data.venue.name}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Animations */}
      <style>{`
        @keyframes flameFlicker { 0%, 100% { transform: scaleY(1); opacity: 0.9; } 50% { transform: scaleY(1.15); opacity: 1; } }
        .flame-flicker { animation: flameFlicker 1s ease-in-out infinite; transform-origin: bottom; }
        
        @keyframes heartBeat { 0%, 100% { transform: scale(1); } 25% { transform: scale(1.2); } 50% { transform: scale(1); } 75% { transform: scale(1.1); } }
        .heart-beat { animation: heartBeat 2s ease-in-out infinite; }
        
        @keyframes floatSpark { 0%, 100% { transform: translateY(0); opacity: 0.3; } 50% { transform: translateY(-30px); opacity: 0.9; box-shadow: 0 0 10px #FFD166; } }
        .float-spark { animation: floatSpark 4s ease-in-out infinite; }
        
        @keyframes fadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-up { animation: fadeUp 0.6s ease-out forwards; }
      `}</style>
    </section>
  );
};