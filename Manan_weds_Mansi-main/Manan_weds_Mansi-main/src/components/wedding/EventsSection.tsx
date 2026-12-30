import { lazy, Suspense, useRef, useState } from "react";
import { Calendar, MapPin, Music, Play, Sparkles } from "lucide-react";
import { OrnamentalDivider } from "./FloralOrnaments";
import { ScrollReveal } from "./ScrollReveal";
import type { WeddingEventItem } from "@/data/weddingData";
import { safePlayMedia } from "@/lib/ceremonyAudio";

const CeremonyVideoModal = lazy(() => import("./CeremonyVideoModal"));

const EVENT_ACCENT_CLASSES: Record<WeddingEventItem["icon"], string> = {
  haldi: "text-[#F5C563]",
  mehendi: "text-[#7CD4A4]",
  sangeet: "text-[#F2A7BE]",
  ceremony: "text-[#E8D5A3]",
  reception: "text-[#E8D5A3]",
};

interface EventsSectionProps {
  events: WeddingEventItem[];
  groomName: string;
  brideName: string;
  onNavigateVenue: () => void;
  onNavigateMandap: () => void;
}

const CeremonyVideoThumbnail = ({
  event,
  groomName,
  brideName,
}: {
  event: WeddingEventItem;
  groomName: string;
  brideName: string;
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [previewPlaying, setPreviewPlaying] = useState(false);

  const startMutedPreview = () => {
    const vid = videoRef.current;
    if (!vid || videoFailed) return;
    vid.muted = true;
    void safePlayMedia(vid).then((ok) => {
      if (ok) setPreviewPlaying(true);
    });
  };

  const stopMutedPreview = () => {
    const vid = videoRef.current;
    if (vid) {
      vid.pause();
    }
    setPreviewPlaying(false);
  };

  return (
    <div
      onMouseEnter={startMutedPreview}
      onMouseLeave={stopMutedPreview}
      className="relative aspect-video w-full rounded-xl overflow-hidden border border-amber-500/30 bg-[#1A030A] shadow-md transition-all duration-500"
    >
      {videoFailed ? (
        <img
          src={event.posterUrl}
          alt={`${event.name} ceremony celebration of ${groomName} and ${brideName}`}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-[center_20%] transition-transform duration-700 ease-out group-hover:scale-110"
        />
      ) : (
        <video
          ref={videoRef}
          key={event.videoUrl}
          src={event.videoUrl}
          poster={event.posterUrl}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={`${event.name} ceremony video thumbnail`}
          onError={() => setVideoFailed(true)}
          className="w-full h-full object-cover object-[center_20%] transition-transform duration-700 ease-out group-hover:scale-110"
        />
      )}

      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent transition-opacity duration-300 ${
          previewPlaying ? "opacity-40" : "opacity-100"
        }`}
      />
      
      {event.isVideoPlaceholder && (
        <span className="absolute top-3 left-3 rounded-full border border-amber-200/40 bg-[#4A0718]/80 backdrop-blur-md px-3 py-1 text-[10px] uppercase tracking-[0.16em] text-amber-200 font-bold shadow-sm">
          Preview
        </span>
      )}

      <div
        aria-hidden="true"
        className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
      >
        <span className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-[#3A0513] flex items-center justify-center shadow-lg shadow-amber-500/30 transition-all duration-300 group-hover:scale-110 group-hover:shadow-amber-500/60 group-hover:animate-pulse">
          <Play className="w-6 h-6 fill-current ml-1" />
        </span>
        <span className="mt-3 text-[11px] uppercase tracking-[0.2em] text-amber-100 font-bold drop-shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          {event.isVideoPlaceholder ? "Play Preview" : "Play Film"}
        </span>
      </div>
    </div>
  );
};

export const EventsSection = ({
  events,
  groomName,
  brideName,
  onNavigateVenue,
  onNavigateMandap,
}: EventsSectionProps) => {
  const [selectedEvent, setSelectedEvent] = useState<WeddingEventItem | null>(null);

  return (
    <section
      id="events"
      className="py-24 sm:py-32 px-5 gradient-romance border-b border-amber-100/30 relative overflow-hidden"
    >
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-amber-100/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        <div className="text-center mb-16 sm:mb-20">
          <p className="font-script text-4xl sm:text-5xl text-amber-600 mb-3 drop-shadow-sm">
            Auspicious Celebrations
          </p>
          <h2 className="font-serif-display text-4xl sm:text-6xl font-bold text-amber-200 tracking-wide drop-shadow-md">
            Wedding Events
          </h2>
          <OrnamentalDivider className="mt-6" />
          <p className="mt-6 text-base sm:text-lg text-amber-100/70 max-w-2xl mx-auto leading-relaxed font-medium">
            Select any ceremony below to open the cinematic wedding film, listen to dedicated
            ceremony music, and explore ritual highlights and attire details.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
          {events.map((ev, index) => (
            <ScrollReveal key={ev.id} delayMs={index * 70} className="h-full">
              <button
                type="button"
                aria-label={`${ev.name} — ${ev.sceneTitle}. Watch Celebration`}
                onClick={() => setSelectedEvent(ev)}
                className="w-full text-center rounded-2xl overflow-hidden h-full flex flex-col justify-between hover:-translate-y-2 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 transition-all duration-500 ease-out bg-[#2A0613]/90 backdrop-blur-md border border-amber-500/20 shadow-xl shadow-black/40 hover:shadow-2xl hover:shadow-amber-900/20 hover:border-amber-400/50 relative"
              >
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-300 via-amber-500 to-amber-300 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                <div className="p-5 sm:p-7 flex-1 flex flex-col justify-between w-full gap-5">
                  <div>
                    <CeremonyVideoThumbnail
                      event={ev}
                      groomName={groomName}
                      brideName={brideName}
                    />

                    <div className="mt-6 px-1">
                      <h3 className="font-serif-display text-2xl sm:text-3xl text-amber-50 font-bold group-hover:text-amber-300 transition-colors duration-300">
                        {ev.name}
                      </h3>
                      <p
                        className={`mt-1.5 font-script text-xl sm:text-2xl leading-snug ${
                          EVENT_ACCENT_CLASSES[ev.icon] ?? "text-amber-400"
                        }`}
                      >
                        {ev.sceneTitle}
                      </p>
                      <OrnamentalDivider className="my-3" />
                      <p className="text-sm text-amber-100/70 leading-relaxed font-medium">
                        {ev.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-5 px-1 border-t border-amber-500/20 space-y-3 text-sm text-amber-100/80">
                    <p className="flex items-center justify-center gap-2 bg-black/20 py-1.5 rounded-lg border border-amber-500/10">
                      <Calendar className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
                      <span className="font-semibold text-amber-200">
                        {ev.date} · {ev.time}
                      </span>
                    </p>
                    <p className="flex items-center justify-center gap-2 text-amber-100/80">
                      <MapPin className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
                      <span>{ev.venue}</span>
                    </p>
                    <p className="flex items-center justify-center gap-2 text-xs text-amber-100/60">
                      <Music className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
                      <span>{ev.musicLabel}</span>
                    </p>
                    {ev.attire && (
                      <div className="pt-2 flex justify-center">
                        <p
                          className={`text-xs font-bold uppercase tracking-wider bg-amber-900/40 text-amber-200 px-3 py-1 rounded-full border border-amber-500/30 ${
                            EVENT_ACCENT_CLASSES[ev.icon] ? "" : "text-amber-200"
                          }`}
                        >
                          Dress Code: {ev.attire}
                        </p>
                      </div>
                    )}

                    <div className="pt-4">
                      <span className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 group-hover:from-amber-400 group-hover:to-amber-500 text-[#3A0513] px-6 py-3 text-xs uppercase tracking-[0.16em] font-bold transition-all duration-300 shadow-md group-hover:shadow-lg group-hover:-translate-y-0.5 whitespace-nowrap shrink-0 w-full">
                        <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                        Watch Celebration
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            </ScrollReveal>
          ))}
        </div>
      </div>

      {selectedEvent && (
        <Suspense fallback={null}>
          <CeremonyVideoModal
            event={selectedEvent}
            onClose={() => setSelectedEvent(null)}
            onNavigateVenue={onNavigateVenue}
            onNavigateMandap={onNavigateMandap}
          />
        </Suspense>
      )}
    </section>
  );
};