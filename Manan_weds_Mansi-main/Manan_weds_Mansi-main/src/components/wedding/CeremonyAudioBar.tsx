import { useRef } from "react";
import { Music, Pause, Play, RotateCcw, Upload, Volume2, VolumeX } from "lucide-react";
import type { AudioSourceType } from "@/lib/ceremonyAudio";

interface CeremonyAudioBarProps {
  eventId: string;
  musicLabel: string;
  configuredAudioPath?: string;
  mediaSource?: string;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  hasCustomAudio: boolean;
  audioSourceType?: AudioSourceType;
  audioError?: string;
  uploadedFileName: string;
  onTogglePlay: () => void;
  onToggleMute: () => void;
  onChangeVolume: (next: number) => void;
  onUploadAudio: (file: File | null) => void;
  onResetAudio: () => void;
}

export const CeremonyAudioBar = ({
  eventId,
  musicLabel,
  configuredAudioPath,
  mediaSource,
  isPlaying,
  isMuted,
  volume,
  hasCustomAudio,
  audioSourceType,
  audioError,
  uploadedFileName,
  onTogglePlay,
  onToggleMute,
  onChangeVolume,
  onUploadAudio,
  onResetAudio,
}: CeremonyAudioBarProps) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploadButtonLabel =
    eventId === "sangeet" ? "Upload Sangeet Song" : "Upload Audio";

  const resolvedSourceType: AudioSourceType =
    audioSourceType ?? (uploadedFileName ? "uploaded" : hasCustomAudio ? "configured" : "placeholder");

  const statusText =
    resolvedSourceType === "uploaded"
      ? "Uploaded custom audio active"
      : resolvedSourceType === "configured"
        ? mediaSource || "Licensed ceremony audio active"
        : configuredAudioPath
          ? `Sample Preview melody · Add ${configuredAudioPath} or upload MP3/WAV`
          : "Sample Preview melody · Upload MP3/WAV anytime";

  return (
    <div className="rounded-2xl border border-amber-100/20 bg-[#3A0513]/80 backdrop-blur-md px-4 py-4 text-[#FFF8EA] shadow-lg shadow-black/20 transition-all duration-300 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-4">
        
        {/* Music Info Section */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#4A0718] border border-amber-200/30">
            <Music className="h-5 w-5 text-amber-200" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-sm font-semibold text-amber-50 truncate tracking-wide">
                {uploadedFileName || musicLabel}
              </p>
              {resolvedSourceType === "placeholder" && (
                <span className="rounded-full border border-amber-200/30 bg-amber-900/40 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-200 shrink-0">
                  Preview
                </span>
              )}
              {resolvedSourceType === "uploaded" && (
                <span className="rounded-full border border-emerald-200/30 bg-emerald-900/40 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-200 shrink-0">
                  Custom
                </span>
              )}
            </div>
            <p className="text-[11px] text-amber-200/60 truncate mt-0.5">{statusText}</p>
          </div>
        </div>

        {/* Controls Section */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? `Pause ${musicLabel}` : `Play ${musicLabel}`}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-300 to-amber-500 hover:from-amber-400 hover:to-amber-600 text-[#352018] px-4 py-2 text-xs font-bold transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5 whitespace-nowrap shrink-0"
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Play</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? `Unmute ${musicLabel}` : `Mute ${musicLabel}`}
            aria-pressed={isMuted}
            className="p-2.5 rounded-full border border-amber-200/30 bg-[#4A0718]/50 hover:bg-[#4A0718] hover:border-amber-200/60 text-amber-200 transition-all duration-300"
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <label className="flex items-center gap-2 text-[11px] text-amber-200/80 bg-[#4A0718]/30 px-3 py-1.5 rounded-full border border-amber-200/10">
            <span className="sr-only">{musicLabel} volume</span>
            <input
              type="range"
              min={0}
              max={100}
              value={isMuted ? 0 : Math.round(volume * 100)}
              onChange={(e) => onChangeVolume(Number(e.target.value) / 100)}
              aria-label={`${musicLabel} volume`}
              className="w-16 sm:w-20 accent-amber-300 cursor-pointer"
            />
            <span className="tabular-nums w-7 text-right font-medium">
              {isMuted ? "0%" : `${Math.round(volume * 100)}%`}
            </span>
          </label>

          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            className="hidden"
            aria-label={uploadButtonLabel}
            onChange={(e) => {
              const file = e.target.files?.[0] ?? null;
              onUploadAudio(file);
              e.target.value = "";
            }}
          />
          
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title={uploadButtonLabel}
              className="inline-flex items-center justify-center rounded-full border border-amber-200/30 bg-[#4A0718]/50 hover:bg-[#4A0718] p-2.5 text-amber-200 hover:border-amber-200/60 transition-all duration-300 group"
            >
              <Upload className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" aria-hidden="true" />
            </button>

            {uploadedFileName && (
              <button
                type="button"
                onClick={onResetAudio}
                aria-label={`Reset ${musicLabel} to default`}
                className="p-2.5 rounded-full border border-amber-200/30 bg-[#4A0718]/50 hover:bg-rose-900/50 hover:border-rose-400/50 text-amber-200 hover:text-rose-200 transition-all duration-300 group"
                title="Revert to default track"
              >
                <RotateCcw className="w-4 h-4 group-hover:-rotate-90 transition-transform duration-300" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Error Message */}
      {audioError && (
        <div className="rounded-lg bg-rose-950/50 border border-rose-500/30 p-2 mt-2">
          <p role="status" className="text-[11px] text-rose-200/90 px-1 font-medium flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-400 animate-pulse shrink-0" />
            {audioError}
          </p>
        </div>
      )}
    </div>
  );
};