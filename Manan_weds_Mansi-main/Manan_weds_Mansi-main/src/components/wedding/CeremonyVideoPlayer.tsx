import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import {
  Film,
  Pause,
  Play,
  RotateCcw,
  Upload,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  notifyAudioStart,
  notifyAudioStop,
  registerAudioStopper,
  safePlayMedia,
} from "@/lib/ceremonyAudio";

export interface CeremonyVideoPlayerHandle {
  play: () => Promise<boolean>;
  pause: () => void;
  replay: () => Promise<boolean>;
}

interface CeremonyVideoPlayerProps {
  playerId: string;
  title: string;
  videoUrl: string;
  posterUrl: string;
  isPlaceholder?: boolean;
  mediaSource?: string;
  ariaLabel?: string;
  preload?: "none" | "metadata" | "auto";
  pauseOnLeaveViewport?: boolean;
  onPlayStateChange?: (playing: boolean) => void;
}

export const CeremonyVideoPlayer = forwardRef<
  CeremonyVideoPlayerHandle,
  CeremonyVideoPlayerProps
>(
  (
    {
      playerId,
      title,
      videoUrl,
      posterUrl,
      isPlaceholder = true,
      mediaSource,
      ariaLabel,
      preload = "metadata",
      pauseOnLeaveViewport = false,
      onPlayStateChange,
    },
    ref
  ) => {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const onPlayStateChangeRef = useRef(onPlayStateChange);
    onPlayStateChangeRef.current = onPlayStateChange;

    const [videoPlaying, setVideoPlaying] = useState(false);
    const [videoMuted, setVideoMuted] = useState(false);
    const [videoVolume, setVideoVolume] = useState(0.8);
    const [uploadedVideoUrl, setUploadedVideoUrl] = useState("");
    const [uploadedVideoName, setUploadedVideoName] = useState("");
    const [videoError, setVideoError] = useState(false);

    const videoAudioId = `video-${playerId}`;
    const effectiveVideoUrl = uploadedVideoUrl || videoUrl;

    const muteVideoAudioOnly = useCallback(() => {
      setVideoMuted(true);
      if (videoRef.current) {
        videoRef.current.muted = true;
      }
      notifyAudioStop(videoAudioId);
    }, [videoAudioId]);

    useEffect(() => {
      return registerAudioStopper(videoAudioId, muteVideoAudioOnly);
    }, [muteVideoAudioOnly, videoAudioId]);

    // Reset transient upload/error/playback state when ceremony changes
    useEffect(() => {
      setVideoPlaying(false);
      setVideoError(false);
      setUploadedVideoName("");
      setUploadedVideoUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return "";
      });
      notifyAudioStop(videoAudioId);
      onPlayStateChangeRef.current?.(false);
    }, [playerId, videoAudioId, videoUrl]);

    useEffect(() => {
      return () => {
        if (uploadedVideoUrl) URL.revokeObjectURL(uploadedVideoUrl);
        notifyAudioStop(videoAudioId);
      };
    }, [uploadedVideoUrl, videoAudioId]);

    // Sync muted & volume properties onto <video> element
    useEffect(() => {
      const vid = videoRef.current;
      if (!vid) return;
      vid.volume = videoVolume;
      vid.muted = videoMuted;
    }, [videoVolume, videoMuted, effectiveVideoUrl]);

    // Optional viewport auto-pause
    useEffect(() => {
      if (!pauseOnLeaveViewport) return;
      const vid = videoRef.current;
      if (!vid || typeof IntersectionObserver === "undefined") return;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting && !vid.paused) {
            vid.pause();
            setVideoPlaying(false);
            notifyAudioStop(videoAudioId);
            onPlayStateChangeRef.current?.(false);
          }
        },
        { threshold: 0.1 }
      );
      observer.observe(vid);
      return () => observer.disconnect();
    }, [pauseOnLeaveViewport, videoAudioId]);

    const playVideo = useCallback(async () => {
      const vid = videoRef.current;
      if (!vid || videoError) return false;
      vid.volume = videoVolume;
      vid.muted = videoMuted;
      if (!videoMuted && videoVolume > 0) {
        notifyAudioStart(videoAudioId);
      }
      const ok = await safePlayMedia(vid);
      setVideoPlaying(ok);
      onPlayStateChangeRef.current?.(ok);
      if (!ok) {
        notifyAudioStop(videoAudioId);
      }
      return ok;
    }, [videoAudioId, videoError, videoMuted, videoVolume]);

    const pauseVideo = useCallback(() => {
      const vid = videoRef.current;
      if (vid) vid.pause();
      setVideoPlaying(false);
      notifyAudioStop(videoAudioId);
      onPlayStateChangeRef.current?.(false);
    }, [videoAudioId]);

    const replayVideo = useCallback(async () => {
      const vid = videoRef.current;
      if (!vid || videoError) return false;
      vid.currentTime = 0;
      return playVideo();
    }, [playVideo, videoError]);

    useImperativeHandle(
      ref,
      () => ({
        play: playVideo,
        pause: pauseVideo,
        replay: replayVideo,
      }),
      [pauseVideo, playVideo, replayVideo]
    );

    const handleToggleVideo = () => {
      if (!videoPlaying) {
        void playVideo();
      } else {
        pauseVideo();
      }
    };

    const handleToggleMute = () => {
      const nextMuted = !videoMuted;
      setVideoMuted(nextMuted);
      if (videoRef.current) {
        videoRef.current.muted = nextMuted;
      }
      if (nextMuted) {
        notifyAudioStop(videoAudioId);
      } else if (videoPlaying && videoVolume > 0) {
        notifyAudioStart(videoAudioId);
      }
    };

    const handleVolumeChange = (nextVolume: number) => {
      const clamped = Math.max(0, Math.min(1, nextVolume));
      setVideoVolume(clamped);
      const shouldUnmute = clamped > 0 && videoMuted;
      if (shouldUnmute) {
        setVideoMuted(false);
      }
      if (videoRef.current) {
        videoRef.current.volume = clamped;
        if (shouldUnmute) videoRef.current.muted = false;
      }
      if (clamped === 0) {
        notifyAudioStop(videoAudioId);
      } else if (videoPlaying) {
        notifyAudioStart(videoAudioId);
      }
    };

    const handleUploadVideo = (file: File | null) => {
      if (!file) return;
      pauseVideo();
      setVideoError(false);
      setUploadedVideoUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(file);
      });
      setUploadedVideoName(file.name);
    };

    const handleResetVideo = () => {
      pauseVideo();
      setVideoError(false);
      setUploadedVideoUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return "";
      });
      setUploadedVideoName("");
    };

    const showPlaceholderBadge = !uploadedVideoName && isPlaceholder;
    const statusMessage = videoError
      ? `Video file missing or unavailable · Add ${videoUrl} or upload MP4`
      : uploadedVideoName
        ? `Custom Video: ${uploadedVideoName}`
        : showPlaceholderBadge
          ? `Sample Preview · Replace ${videoUrl} with licensed footage or upload MP4`
          : mediaSource
            ? `${title} Ceremony Film · ${mediaSource}`
            : `${title} Ceremony Film`;

    return (
      <div className="space-y-3">
        {/* Status / Sample Preview Label Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-amber-200/90 font-medium">
          <span className="inline-flex items-center gap-1.5 min-w-0">
            <Film className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
            <span className="truncate">{statusMessage}</span>
          </span>
          {showPlaceholderBadge && !videoError && (
            <span className="rounded-full border border-amber-300/40 bg-[#4A0718]/80 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.16em] text-amber-200">
              Sample Preview
            </span>
          )}
          {videoError && (
            <span className="rounded-full border border-rose-300/45 bg-rose-950/60 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.16em] text-rose-200">
              File Missing
            </span>
          )}
        </div>

        {/* 16:9 Cinema Video Frame */}
        <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-amber-500/30 bg-black/95 shadow-inner shadow-black/50 group">
          {videoError ? (
            <div className="relative w-full h-full">
              <img
                src={posterUrl}
                alt={`${title} ceremony thumbnail`}
                className="w-full h-full object-cover object-[center_20%] opacity-60"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/65 px-5 text-center text-amber-50 space-y-2">
                <p className="text-sm font-semibold text-rose-300">
                  Video preview could not be loaded ({effectiveVideoUrl})
                </p>
                <p className="text-xs text-amber-200/85 max-w-md">
                  Add your MP4 file at <code className="underline">{videoUrl}</code> or use
                  &ldquo;Upload Custom Video (.mp4)&rdquo; below.
                </p>
              </div>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                key={effectiveVideoUrl}
                src={effectiveVideoUrl}
                poster={posterUrl}
                preload={preload}
                playsInline
                loop
                controls
                muted={videoMuted}
                onPlay={() => {
                  setVideoPlaying(true);
                  onPlayStateChange?.(true);
                  if (!videoMuted && videoVolume > 0) {
                    notifyAudioStart(videoAudioId);
                  }
                }}
                onPause={() => {
                  setVideoPlaying(false);
                  notifyAudioStop(videoAudioId);
                  onPlayStateChange?.(false);
                }}
                onVolumeChange={(e) => {
                  const vid = e.currentTarget;
                  setVideoMuted(vid.muted);
                  setVideoVolume(vid.volume);
                  if (vid.muted || vid.volume === 0) {
                    notifyAudioStop(videoAudioId);
                  } else if (!vid.paused) {
                    notifyAudioStart(videoAudioId);
                  }
                }}
                onError={() => {
                  setVideoError(true);
                  setVideoPlaying(false);
                  notifyAudioStop(videoAudioId);
                  onPlayStateChange?.(false);
                }}
                aria-label={ariaLabel || `${title} wedding video player`}
                className="w-full h-full object-cover object-[center_20%]"
              />

              {!videoPlaying && (
                <button
                  type="button"
                  onClick={handleToggleVideo}
                  aria-label={`Play ${title} video`}
                  className="absolute inset-x-0 top-0 bottom-12 flex flex-col items-center justify-center bg-gradient-to-t from-black/80 via-black/30 to-transparent text-white transition-opacity"
                >
                  <span className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-[#3A0513] flex items-center justify-center shadow-xl shadow-amber-500/30 group-hover:scale-110 transition-transform duration-300 ease-out">
                    <Play className="w-8 h-8 fill-current ml-1" aria-hidden="true" />
                  </span>
                  <span className="mt-3 text-xs uppercase tracking-[0.2em] text-amber-100 font-bold drop-shadow-md">
                    {showPlaceholderBadge ? "Play Sample Preview" : `Play ${title} Film`}
                  </span>
                </button>
              )}
            </>
          )}
        </div>

        {/* Custom Video Controls: Play/Pause, Replay, Mute, Volume, Upload & Reset */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-1 pt-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleToggleVideo}
              aria-label={videoPlaying ? "Pause celebration video" : "Play celebration video"}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-300 to-amber-500 hover:from-amber-400 hover:to-amber-600 text-[#352018] px-4 py-2 text-xs uppercase tracking-[0.14em] font-bold transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5 whitespace-nowrap shrink-0"
            >
              {videoPlaying ? (
                <>
                  <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span>Pause Video</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span>Play Video</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => void replayVideo()}
              aria-label="Replay celebration video"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#4A0718]/80 hover:bg-[#4A0718] border border-amber-200/30 hover:border-amber-200/60 px-4 py-2 text-xs uppercase tracking-[0.14em] text-amber-100 font-medium transition-all duration-300 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4 text-amber-300" aria-hidden="true" />
              <span>Replay</span>
            </button>

            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={videoMuted ? `Unmute ${title} video` : `Mute ${title} video`}
              aria-pressed={videoMuted}
              className="p-2.5 rounded-full border border-amber-200/30 bg-[#4A0718]/50 hover:bg-[#4A0718] hover:border-amber-200/60 text-amber-200 transition-all duration-300"
            >
              {videoMuted || videoVolume === 0 ? (
                <VolumeX className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <label className="flex items-center gap-2 text-[11px] text-amber-200/80 bg-[#4A0718]/30 px-3 py-1.5 rounded-full border border-amber-200/10">
              <span className="sr-only">{title} video volume</span>
              <input
                type="range"
                min={0}
                max={100}
                value={videoMuted ? 0 : Math.round(videoVolume * 100)}
                onChange={(e) => handleVolumeChange(Number(e.target.value) / 100)}
                aria-label={`${title} video volume`}
                className="w-16 sm:w-20 accent-amber-300 cursor-pointer"
              />
              <span className="tabular-nums w-7 text-right font-medium">
                {videoMuted ? "0%" : `${Math.round(videoVolume * 100)}%`}
              </span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="video/mp4,video/webm,video/*"
              className="hidden"
              aria-label={`Upload custom ${title} video`}
              onChange={(e) => {
                handleUploadVideo(e.target.files?.[0] ?? null);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-full border border-amber-200/30 bg-[#3A0513]/80 hover:bg-[#4A0718] hover:border-amber-200/60 px-4 py-2 text-xs text-amber-100 font-medium transition-all duration-300 whitespace-nowrap shrink-0 group"
            >
              <Upload className="w-4 h-4 text-amber-300 group-hover:-translate-y-0.5 transition-transform" aria-hidden="true" />
              <span>
                {uploadedVideoName ? "Change MP4 Video" : "Upload Custom Video"}
              </span>
            </button>

            {uploadedVideoName && (
              <button
                type="button"
                onClick={handleResetVideo}
                aria-label={`Reset ${title} video to default`}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/30 bg-[#4A0718]/50 hover:bg-rose-900/50 hover:border-rose-400/50 px-3 py-2 text-xs text-amber-200 hover:text-rose-200 transition-all duration-300"
                title="Revert to default video"
              >
                <RotateCcw className="w-4 h-4 group-hover:-rotate-90 transition-transform duration-300" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }
);

CeremonyVideoPlayer.displayName = "CeremonyVideoPlayer";