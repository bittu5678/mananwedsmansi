import { Share2, Copy, Check, Sparkles } from "lucide-react";
import { FloralCorner, OrnamentalDivider } from "./FloralOrnaments";
import { ScrollReveal } from "./ScrollReveal";
import type { WeddingConfig } from "@/data/weddingData";

interface FamilyBlessingsSectionProps {
  data: WeddingConfig;
  whatsappShareUrl: string;
  copiedLink: boolean;
  onCopyLink: () => void;
}

const GaneshaEmblem = ({ className = "" }: { className?: string }) => {
  return (
    <div className={`flex flex-col items-center justify-center gap-2 ${className}`}>
      {/* Floating Lotus */}
      <svg
        viewBox="0 0 100 50"
        className="w-20 h-auto text-pink-300 drop-shadow-[0_0_10px_rgba(249,168,212,0.5)] animate-[bounce_4s_infinite]"
        fill="none"
      >
        <path d="M50 45C40 30 20 25 15 35C25 45 35 45 50 45Z" fill="currentColor" fillOpacity="0.8" stroke="#FDE68A" strokeWidth="1.5" />
        <path d="M50 45C60 30 80 25 85 35C75 45 65 45 50 45Z" fill="currentColor" fillOpacity="0.8" stroke="#FDE68A" strokeWidth="1.5" />
        <path d="M50 10C42 25 42 40 50 45C58 40 58 25 50 10Z" fill="#FDE68A" fillOpacity="0.9" stroke="#D97706" strokeWidth="1.5" />
        <path d="M30 20C35 30 45 40 50 45C45 35 40 25 30 20Z" fill="currentColor" fillOpacity="0.9" stroke="#FDE68A" strokeWidth="1.5" />
        <path d="M70 20C65 30 55 40 50 45C55 35 60 25 70 20Z" fill="currentColor" fillOpacity="0.9" stroke="#FDE68A" strokeWidth="1.5" />
        <path d="M10 45 Q50 50 90 45" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" />
      </svg>

      {/* Pulsing Ganesha Circle */}
      <div className="relative flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24 rounded-full border-2 border-amber-400/80 bg-[#4A0718] shadow-[0_0_25px_rgba(245,158,11,0.4)] group-hover:scale-110 group-hover:shadow-[0_0_40px_rgba(245,158,11,0.6)] transition-all duration-500 ease-out">
        <div className="absolute inset-1 rounded-full border border-dashed border-amber-300/50 animate-[spin_10s_linear_infinite]" />
        <svg viewBox="0 0 64 64" className="w-10 h-10 sm:w-12 sm:h-12 text-amber-300 relative z-10 drop-shadow-md" fill="currentColor">
          <path d="M32 12c-4 0-7 3-7 7 0 2 1 4 3 5-3 1-5 4-5 7 0 4 3 8 8 8s8-4 8-8c0-3-2-6-5-7 2-1 3-3 3-5 0-4-3-7-7-7z" />
          <path d="M14 42c0 8 6 14 14 14h8c8 0 14-6 14-14v-4H14v4z" />
          <path d="M28 26c-1 1-3 1-4 0s-1-3 0-4" stroke="currentColor" strokeWidth="2" fill="none" />
          <path d="M36 26c1 1 3 1 4 0s1-3 0-4" stroke="currentColor" strokeWidth="2" fill="none" />
          <circle cx="32" cy="22" r="1.5" fill="currentColor" />
          <path d="M22 34c-3-2-5-6-5-10 0-1-2-1-2 0 0 5 3 10 7 12" stroke="currentColor" strokeWidth="2" fill="none" />
          <path d="M42 34c3-2 5-6 5-10 0-1 2-1 2 0 0 5-3 10-7 12" stroke="currentColor" strokeWidth="2" fill="none" />
        </svg>
      </div>
    </div>
  );
};

// Helper: Gagan Anand (Sonu) ko highlight karne ke liye
const renderGroomParents = (text: string) => {
  const highlight = "Sh. Gagan Anand (Sonu)";
  if (!text.includes(highlight)) return text;
  const parts = text.split(highlight);
  return parts.map((part, idx) => (
    <span key={idx}>
      {part}
      {idx < parts.length - 1 && (
        <span className="text-amber-300 font-bold underline decoration-amber-400/70 underline-offset-4">
          {highlight}
        </span>
      )}
    </span>
  ));
};

export const FamilyBlessingsSection = ({
  data,
  whatsappShareUrl,
  copiedLink,
  onCopyLink,
}: FamilyBlessingsSectionProps) => {
  const { couple, blessings } = data;

  return (
    <section
      id="blessings"
      aria-labelledby="blessings-heading"
      className="section-luxe py-20 sm:py-32 px-5 border-b border-amber-500/20 relative overflow-hidden"
    >
      {/* Magical Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-500/10 rounded-full blur-[100px] pointer-events-none animate-pulse" />

      <ScrollReveal className="max-w-3xl mx-auto relative z-10">
        
        {/* Animated Shimmering Border Wrapper */}
        <div className="relative p-[2px] rounded-3xl overflow-hidden group">
          
          {/* The rotating shimmer background */}
          <div className="absolute inset-[-100%] bg-[conic-gradient(from_90deg_at_50%_50%,transparent_0%,#FCD34D_50%,transparent_100%)] animate-[spin_4s_linear_infinite] opacity-70 group-hover:opacity-100 transition-opacity duration-500" />
          
          <div className="relative rounded-3xl px-6 py-12 sm:px-14 sm:py-16 text-center bg-[#1A030A]/95 backdrop-blur-2xl transition-all duration-500 ease-out group-hover:-translate-y-2 group-hover:shadow-[0_20px_50px_rgba(245,158,11,0.2)]">
            
            {/* Floral Corners with Hover Glow */}
            <div className="absolute inset-0 opacity-50 pointer-events-none group-hover:opacity-100 transition-opacity duration-700">
              <FloralCorner position="top-left" className="w-24 h-24 text-amber-500/60 absolute top-2 left-2 group-hover:scale-110 group-hover:text-amber-400 transition-all duration-500" />
              <FloralCorner position="top-right" className="w-24 h-24 text-amber-500/60 absolute top-2 right-2 group-hover:scale-110 group-hover:text-amber-400 transition-all duration-500" />
              <FloralCorner position="bottom-left" className="w-24 h-24 text-amber-500/60 absolute bottom-2 left-2 group-hover:scale-110 group-hover:text-amber-400 transition-all duration-500" />
              <FloralCorner position="bottom-right" className="w-24 h-24 text-amber-500/60 absolute bottom-2 right-2 group-hover:scale-110 group-hover:text-amber-400 transition-all duration-500" />
            </div>

            <div className="relative z-10">
              <GaneshaEmblem className="mb-8" />

              <p className="text-sm font-bold text-amber-300 tracking-widest mb-3 uppercase group-hover:text-amber-200 transition-colors duration-300">
                {blessings.sanskritOpening}
              </p>

              <p className="font-script text-3xl sm:text-4xl text-pink-300 mb-2 drop-shadow-md">
                blessings &amp; joy
              </p>
              <h2
                id="blessings-heading"
                className="font-serif-display text-3xl sm:text-5xl font-bold text-amber-100 tracking-wide drop-shadow-lg group-hover:text-white transition-colors duration-500"
              >
                {blessings.heading}
              </h2>
              <OrnamentalDivider className="mt-6 mb-10" />

              {/* Traditional Indian Family Invitation Layout */}
              <div className="space-y-6 text-sm sm:text-base text-amber-100/80 leading-relaxed max-w-xl mx-auto">
                
                {/* Parents Box with Inner Glow */}
                <div className="rounded-2xl border border-amber-500/30 bg-black/30 px-6 py-7 space-y-2 shadow-inner hover:bg-black/50 hover:border-amber-400/50 transition-all duration-500 group/parents">
                  <p className="text-amber-100 font-semibold text-base group-hover/parents:text-amber-300 transition-colors">
                    {renderGroomParents(couple.groomParents)}
                  </p>
                  <p className="font-script text-2xl text-amber-500 leading-none animate-pulse">&amp;</p>
                  <p className="text-amber-100 font-semibold text-base group-hover/parents:text-amber-300 transition-colors">{couple.brideParents}</p>
                </div>

                {blessings.messageParagraphs.map((paragraph, idx) => (
                  <p key={idx} className="font-medium hover:text-amber-50 transition-colors duration-300">{paragraph}</p>
                ))}

                {/* Special Blessing Box with Magical Glow */}
                {blessings.specialBlessing && (
                  <div className="relative overflow-hidden rounded-2xl border border-amber-500/40 bg-gradient-to-r from-amber-900/40 to-amber-800/20 px-6 py-5 text-amber-100 italic flex items-start justify-center gap-3 text-left sm:text-center shadow-lg group-hover:shadow-[0_0_20px_rgba(245,158,11,0.3)] transition-all duration-500">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-500/10 to-transparent -translate-x-full animate-[shimmer_3s_infinite]" />
                    <Sparkles
                      className="w-5 h-5 text-amber-400 shrink-0 mt-0.5 hidden sm:block animate-[pulse_2s_ease-in-out_infinite]"
                      aria-hidden="true"
                    />
                    <span className="font-medium relative z-10">{blessings.specialBlessing}</span>
                  </div>
                )}
              </div>

              <p className="mt-10 font-serif-display text-xl sm:text-2xl italic text-amber-300 font-medium hover:text-amber-200 transition-colors">
                {blessings.signature}
              </p>

              {/* WhatsApp Sharing & Copy Invitation Link */}
              <div className="mt-10 pt-8 border-t border-amber-500/20 flex flex-wrap items-center justify-center gap-4">
                <a
                  href={whatsappShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/btn inline-flex items-center gap-2.5 bg-gradient-to-r from-amber-500 to-amber-600 text-[#3A0513] px-7 py-3.5 rounded-full text-xs sm:text-sm font-bold tracking-wider uppercase transition-all duration-300 shadow-md hover:shadow-[0_10px_25px_rgba(245,158,11,0.4)] hover:-translate-y-1 hover:scale-105"
                >
                  <Share2 className="w-4 h-4 transition-transform duration-300 group-hover/btn:rotate-12 group-hover/btn:scale-110" aria-hidden="true" />
                  Share on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={onCopyLink}
                  className="group/btn inline-flex items-center gap-2 border-2 border-amber-500/40 bg-transparent text-amber-200 px-6 py-3.5 rounded-full text-xs sm:text-sm font-bold transition-all duration-300 hover:bg-amber-900/40 hover:border-amber-400 hover:-translate-y-1 hover:scale-105 hover:shadow-[0_10px_25px_rgba(245,158,11,0.2)]"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400 animate-[bounce_1s_infinite]" aria-hidden="true" />
                      Link Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-amber-400 transition-transform duration-300 group-hover/btn:scale-110 group-hover/btn:-rotate-6" aria-hidden="true" />
                      Copy Link
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
};