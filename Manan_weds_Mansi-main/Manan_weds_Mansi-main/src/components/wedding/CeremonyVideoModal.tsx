import { useCallback, useEffect, useRef, useState } from "react";
import { Flame, Maximize2, Minimize2, Sparkles } from "lucide-react";
import type { WeddingEventItem } from "@/data/weddingData";
import { useCeremonyAudio } from "@/lib/ceremonyAudio";
import { CeremonyAudioBar } from "./CeremonyAudioBar";
import {
  CeremonyVideoPlayer,
  type CeremonyVideoPlayerHandle,
} from "./CeremonyVideoPlayer";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface CeremonyVideoModalProps {
  event: WeddingEventItem | null;
  onClose: () => void;
  onNavigateVenue: () => void;
  onNavigateMandap: () => void;
}

export default function CeremonyVideoModal({
  event,
  onClose,
  onNavigateVenue,
  onNavigateMandap,
}: CeremonyVideoModalProps) {
  const playerRef = useRef<CeremonyVideoPlayerHandle | null>(null);
  const theaterContainerRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const activeEventId = event?.id ?? "none";
  const audio = useCeremonyAudio({
    playerId: `event-${activeEventId}`,
    eventType: event?.icon ?? "ceremony",
    configuredAudioUrl: event?.audioUrl ?? "",
    isAudioPlaceholder: event?.isAudioPlaceholder ?? true,
    defaultVolume: event?.defaultVolume ?? 0.7,
  });

  const { stop: stopAudio } = audio;

  const stopAllMedia = useCallback(() => {
    playerRef.current?.pause();
    stopAudio();
  }, [stopAudio]);

  useEffect(() => {
    if (!event) {
      stopAllMedia();
      setIsFullscreen(false);
    }
  }, [event, stopAllMedia]);

  const handleClose = () => {
    if (document.fullscreenElement && typeof document.exitFullscreen === "function") {
      void document.exitFullscreen().catch(() => undefined);
    }
    setIsFullscreen(false);
    stopAllMedia();
    onClose();
  };

  const handleToggleFullscreen = () => {
    const next = !isFullscreen;
    setIsFullscreen(next);
    const el = theaterContainerRef.current;
    if (next && el && typeof el.requestFullscreen === "function" && !document.fullscreenElement) {
      void el.requestFullscreen().catch(() => undefined);
    } else if (!next && document.fullscreenElement && typeof document.exitFullscreen === "function") {
      void document.exitFullscreen().catch(() => undefined);
    }
  };

  return (
    <Dialog open={Boolean(event)} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent
        className={`bg-white/95 backdrop-blur-xl border border-amber-100/60 p-0 overflow-y-auto transition-all duration-300 rounded-2xl shadow-2xl shadow-amber-900/10 ${
          isFullscreen
            ? "w-[98vw] max-w-[98vw] max-h-[96vh]"
            : "sm:max-w-4xl max-h-[92vh]"
        }`}
      >
        {event && (
          <div>
            {/* Royal Cinematic Header */}
            <div
              className="px-6 py-6 sm:px-8 text-amber-50 border-b border-amber-100/20 pr-14 relative overflow-hidden"
              style={{
                background: `linear-gradient(135deg, #4A0718 0%, ${event.accentColor} 100%)`,
              }}
            >
              {/* Subtle overlay pattern for depth */}
              <div className="absolute inset-0 bg-black/10" />
              <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs tracking-[0.2em] uppercase text-amber-200/90 font-medium">
                    {event.isVideoPlaceholder
                      ? `${event.name} · Sample Preview`
                      : `${event.name} Film & Celebration`}
                  </p>
                  <DialogHeader className="mt-1.5 text-left">
                    <DialogTitle className="font-serif text-2xl sm:text-4xl text-white font-bold tracking-wide drop-shadow-sm">
                      {event.sceneTitle}
                    </DialogTitle>
                    <DialogDescription className="text-amber-100/80 text-sm pt-2 font-medium">
                      {event.date} · {event.time} · {event.venue}
                    </DialogDescription>
                  </DialogHeader>
                </div>

                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  aria-label={isFullscreen ? "Exit full-screen cinema" : "Enter full-screen cinema"}
                  aria-pressed={isFullscreen}
                  className="inline-flex items-center gap-2 rounded-full border border-amber-200/40 bg-black/30 hover:bg-black/50 px-4 py-2 text-[11px] uppercase tracking-[0.14em] font-semibold text-amber-100 transition-all duration-300 shrink-0 shadow-sm backdrop-blur-sm"
                >
                  {isFullscreen ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Standard View</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Full-Screen Cinema</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-7 space-y-5">
              {/* Cinematic Theater Container */}
              <div
                ref={theaterContainerRef}
                className="rounded-2xl p-3 sm:p-4 bg-[#1A030A] border border-amber-500/30 shadow-xl shadow-black/20 space-y-4"
              >
                <CeremonyVideoPlayer
                  ref={playerRef}
                  playerId={`event-${event.id}`}
                  title={event.name}
                  videoUrl={event.videoUrl}
                  posterUrl={event.posterUrl}
                  isPlaceholder={event.isVideoPlaceholder ?? true}
                  mediaSource={event.mediaSource}
                  preload="metadata"
                  pauseOnLeaveViewport
                />

                <CeremonyAudioBar
                  eventId={event.id}
                  musicLabel={event.musicLabel}
                  configuredAudioPath={event.audioUrl}
                  mediaSource={event.mediaSource}
                  isPlaying={audio.isPlaying}
                  isMuted={audio.isMuted}
                  volume={audio.volume}
                  hasCustomAudio={audio.hasCustomAudio}
                  audioSourceType={audio.audioSourceType}
                  audioError={audio.audioError}
                  uploadedFileName={audio.uploadedFileName}
                  onTogglePlay={audio.togglePlay}
                  onToggleMute={audio.toggleMute}
                  onChangeVolume={audio.changeVolume}
                  onUploadAudio={audio.handleUploadAudio}
                  onResetAudio={audio.resetUploadedAudio}
                />
              </div>

              <p className="text-base text-stone-700 leading-relaxed font-medium">
                {event.description}
              </p>

              {event.highlights.length > 0 && (
                <div className="space-y-3 pt-3 border-t border-amber-100/60">
                  <p className="text-xs uppercase tracking-[0.18em] text-amber-900/70 font-bold">
                    Celebration Highlights
                  </p>
                  <ul className="grid sm:grid-cols-2 gap-3">
                    {event.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-stone-700 bg-amber-50/50 p-2.5 rounded-lg border border-amber-100/50"
                      >
                        <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
                        <span className="font-medium">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {event.attire && (
                <div className="rounded-xl border border-amber-200/60 bg-amber-50/60 px-5 py-4 text-sm shadow-sm">
                  <span className="font-bold text-amber-950 block mb-1">Suggested Dress Code</span>
                  <span className="text-stone-600">{event.attire}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3 pt-4">
                {event.id === "ceremony" && (
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      onNavigateMandap();
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border-2 border-amber-500/50 bg-transparent text-xs uppercase tracking-[0.14em] font-bold text-amber-800 hover:bg-amber-50 hover:border-amber-500 transition-all duration-300 whitespace-nowrap shrink-0"
                  >
                    <Flame className="w-4 h-4 text-amber-600" aria-hidden="true" />
                    <span>Open Full Sacred Mandap</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    onNavigateVenue();
                  }}
                  className="px-6 py-2.5 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-white text-xs uppercase tracking-[0.16em] font-bold hover:from-amber-600 hover:to-amber-700 shadow-md hover:shadow-lg transition-all duration-300 whitespace-nowrap shrink-0"
                >
                  View Venue &amp; Directions
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-5 py-2.5 rounded-full border border-stone-300 text-xs uppercase tracking-[0.14em] font-semibold text-stone-600 hover:bg-stone-100 transition-colors whitespace-nowrap shrink-0"
                >
                  Close Celebration
                </button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}