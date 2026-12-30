import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2, VolumeX, Play, Pause, Music } from "lucide-react";
import {
  notifyAudioStart,
  notifyAudioStop,
  registerAudioStopper,
  safePlayMedia,
} from "@/lib/ceremonyAudio";

interface MusicPlayerProps {
  audioUrl?: string;
  isAudioPlaceholder?: boolean;
  trackLabel: string;
  defaultVolume?: number;
  shouldStartPlaying: boolean;
}

class AmbientChimeEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timerId: number | null = null;
  private droneOsc: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private step = 0;

  private readonly notes = [261.63, 329.63, 392.0, 493.88, 523.25, 392.0, 329.63, 293.66];

  start(volume: number, muted: boolean) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = muted ? 0 : volume * 0.22;
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }

    if (!this.droneOsc && this.ctx && this.masterGain) {
      const droneGain = this.ctx.createGain();
      droneGain.gain.value = 0.16;
      droneGain.connect(this.masterGain);

      this.droneOsc = this.ctx.createOscillator();
      this.droneOsc.type = "sine";
      this.droneOsc.frequency.value = 130.81;
      this.droneOsc.connect(droneGain);
      this.droneOsc.start();

      this.droneOsc2 = this.ctx.createOscillator();
      this.droneOsc2.type = "sine";
      this.droneOsc2.frequency.value = 196.0;
      this.droneOsc2.connect(droneGain);
      this.droneOsc2.start();
    }

    if (this.timerId === null) {
      this.playChime();
      this.timerId = window.setInterval(() => this.playChime(), 2200);
    }
  }

  private playChime() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.value = this.notes[this.step % this.notes.length];
    this.step += 1;

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.exponentialRampToValueAtTime(0.35, now + 0.18);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);

    osc.connect(noteGain);
    noteGain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 2.0);
  }

  updateOutput(volume: number, muted: boolean) {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : volume * 0.22,
        this.ctx.currentTime,
        0.08
      );
    }
  }

  stop() {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.droneOsc) {
      try {
        this.droneOsc.stop();
      } catch {
        /* ignore */
      }
      this.droneOsc = null;
    }
    if (this.droneOsc2) {
      try {
        this.droneOsc2.stop();
      } catch {
        /* ignore */
      }
      this.droneOsc2 = null;
    }
    if (this.ctx) {
      void this.ctx.suspend();
    }
  }

  dispose() {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

const GLOBAL_MUSIC_ID = "global-ambient-music";

export const MusicPlayer = ({
  audioUrl,
  isAudioPlaceholder = false,
  trackLabel,
  defaultVolume = 0.35,
  shouldStartPlaying,
}: MusicPlayerProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(defaultVolume);
  const [missingConfiguredAudio, setMissingConfiguredAudio] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthRef = useRef<AmbientChimeEngine | null>(null);
  const hasAutoStartedRef = useRef(false);
  const volumeRef = useRef(volume);
  const isMutedRef = useRef(isMuted);
  volumeRef.current = volume;
  isMutedRef.current = isMuted;

  const stopPlayback = useCallback(() => {
    if (audioRef.current) audioRef.current.pause();
    if (synthRef.current) synthRef.current.stop();
    setIsPlaying(false);
    notifyAudioStop(GLOBAL_MUSIC_ID);
  }, []);

  useEffect(() => {
    return registerAudioStopper(GLOBAL_MUSIC_ID, stopPlayback);
  }, [stopPlayback]);

  useEffect(() => {
    setMissingConfiguredAudio(false);
  }, [audioUrl, isAudioPlaceholder]);

  const trimmedUrl = audioUrl?.trim() ?? "";
  const useConfiguredAudio =
    Boolean(trimmedUrl) && !isAudioPlaceholder && !missingConfiguredAudio;

  useEffect(() => {
    setIsPlaying(false);
    notifyAudioStop(GLOBAL_MUSIC_ID);

    if (useConfiguredAudio) {
      const audio = new Audio(trimmedUrl);
      audio.loop = true;
      audio.preload = "none";
      audio.volume = volumeRef.current;
      audio.muted = isMutedRef.current;
      audioRef.current = audio;

      const handleError = () => {
        setIsPlaying(false);
        notifyAudioStop(GLOBAL_MUSIC_ID);
        setMissingConfiguredAudio(true);
      };
      audio.addEventListener("error", handleError);

      return () => {
        audio.removeEventListener("error", handleError);
        audio.pause();
        audioRef.current = null;
      };
    }

    const engine = new AmbientChimeEngine();
    synthRef.current = engine;
    return () => {
      engine.dispose();
      synthRef.current = null;
    };
  }, [trimmedUrl, useConfiguredAudio]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.muted = isMuted;
    }
    if (synthRef.current) {
      synthRef.current.updateOutput(volume, isMuted);
    }
  }, [volume, isMuted]);

  const startPlayback = useCallback(async () => {
    notifyAudioStart(GLOBAL_MUSIC_ID);
    if (audioRef.current) {
      audioRef.current.volume = volumeRef.current;
      audioRef.current.muted = isMutedRef.current;
      const ok = await safePlayMedia(audioRef.current);
      if (ok) {
        setIsPlaying(true);
      } else {
        setIsPlaying(false);
        notifyAudioStop(GLOBAL_MUSIC_ID);
        setMissingConfiguredAudio(true);
      }
      return;
    }
    if (synthRef.current) {
      synthRef.current.start(volumeRef.current, isMutedRef.current);
      setIsPlaying(true);
    }
  }, []);

  useEffect(() => {
    if (!shouldStartPlaying) {
      hasAutoStartedRef.current = false;
      return;
    }
    if (hasAutoStartedRef.current) return;
    hasAutoStartedRef.current = true;
    void startPlayback();
  }, [shouldStartPlaying, startPlayback]);

  const togglePlay = () => {
    if (isPlaying) {
      stopPlayback();
    } else {
      void startPlayback();
    }
  };

  const toggleMute = () => {
    setIsMuted((prev) => !prev);
  };

  const handleVolumeChange = (nextVolume: number) => {
    const clamped = Math.max(0, Math.min(1, nextVolume));
    setVolume(clamped);
    if (clamped > 0 && isMuted) {
      setIsMuted(false);
    }
  };

  return (
    <div
      role="region"
      aria-label="Background wedding music controls"
      data-audio-source={useConfiguredAudio ? "configured" : "placeholder"}
      className="fixed bottom-6 right-6 z-40 flex items-center gap-2 rounded-full border border-amber-500/30 bg-[#2A0613]/90 text-amber-50 backdrop-blur-xl px-3 py-2 shadow-2xl shadow-black/50 transition-all duration-500 hover:shadow-[0_0_30px_rgba(245,158,11,0.2)] group"
    >
      {/* Animated Music Bars (when playing) */}
      {isPlaying && (
        <div className="flex items-end gap-0.5 h-4 px-1" aria-hidden="true">
          <span className="w-1 bg-amber-400 rounded-full animate-[bounce_1s_infinite] h-2" />
          <span className="w-1 bg-amber-400 rounded-full animate-[bounce_1.2s_infinite] h-4" />
          <span className="w-1 bg-amber-400 rounded-full animate-[bounce_0.8s_infinite] h-3" />
        </div>
      )}

      <button
        type="button"
        onClick={togglePlay}
        title={useConfiguredAudio ? trackLabel : `${trackLabel} (Sample Preview)`}
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold text-[#3A0513] bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 transition-all duration-300 whitespace-nowrap shadow-sm hover:shadow-md hover:scale-105 active:scale-95"
        aria-label={isPlaying ? `Pause ${trackLabel}` : `Play ${trackLabel}`}
      >
        {isPlaying ? (
          <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
        ) : (
          <Play className="w-3.5 h-3.5 fill-current ml-0.5" aria-hidden="true" />
        )}
        <span className="hidden sm:inline">{isPlaying ? "Pause" : "Play Music"}</span>
      </button>

      <span className="h-5 w-px bg-amber-500/30" aria-hidden="true" />

      <button
        type="button"
        onClick={toggleMute}
        className="p-2 rounded-full text-amber-200 hover:bg-amber-900/50 hover:text-amber-100 transition-colors"
        aria-label={isMuted ? "Unmute music" : "Mute music"}
        aria-pressed={isMuted}
      >
        {isMuted || volume === 0 ? (
          <VolumeX className="w-4 h-4" aria-hidden="true" />
        ) : (
          <Volume2 className="w-4 h-4" aria-hidden="true" />
        )}
      </button>

      <label className="hidden sm:flex items-center gap-2 pr-2 text-[11px] text-amber-200/80">
        <span className="sr-only">{trackLabel} volume</span>
        <input
          type="range"
          min={0}
          max={100}
          value={isMuted ? 0 : Math.round(volume * 100)}
          onChange={(e) => handleVolumeChange(Number(e.target.value) / 100)}
          aria-label={`${trackLabel} volume`}
          className="w-20 accent-amber-400 cursor-pointer"
        />
      </label>
    </div>
  );
};