import { useCallback, useEffect, useRef, useState } from "react";
import type { EventIconType } from "@/data/weddingData";

type StopCallback = () => void;

const audioStoppers = new Map<string, StopCallback>();
let activeAudioId: string | null = null;

/**
 * Safely invokes HTMLMediaElement.play() across browsers and test environments
 * (e.g. JSDOM where HTMLMediaElement.prototype.play may return undefined).
 */
export async function safePlayMedia(media: HTMLMediaElement | null): Promise<boolean> {
  if (!media || typeof media.play !== "function") return false;
  try {
    const result = media.play();
    if (result && typeof result.then === "function") {
      await result;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Coordinates all audio sources (global ambient + per-ceremony players + unmuted videos)
 * so only ONE audio track plays at a time.
 */
export function registerAudioStopper(id: string, stopFn: StopCallback): () => void {
  audioStoppers.set(id, stopFn);
  return () => {
    audioStoppers.delete(id);
    if (activeAudioId === id) {
      activeAudioId = null;
    }
  };
}

export function notifyAudioStart(id: string): void {
  if (activeAudioId && activeAudioId !== id) {
    const prevStop = audioStoppers.get(activeAudioId);
    if (prevStop) prevStop();
  }
  activeAudioId = id;
}

export function notifyAudioStop(id: string): void {
  if (activeAudioId === id) {
    activeAudioId = null;
  }
}

export function getActiveAudioId(): string | null {
  return activeAudioId;
}

/**
 * Distinct, serene royalty-free Web Audio musical motifs used as clearly labelled
 * placeholders when no custom MP3/WAV has been configured or uploaded yet.
 */
const CEREMONY_MOTIFS: Record<
  EventIconType,
  { notes: number[]; intervalMs: number; wave: OscillatorType; drone: [number, number] }
> = {
  haldi: {
    // Bright morning Bhairav/Bilawal-inspired santoor chime
    notes: [293.66, 369.99, 440.0, 587.33, 440.0, 369.99],
    intervalMs: 1450,
    wave: "triangle",
    drone: [146.83, 220.0],
  },
  mehendi: {
    // Delicate garden afternoon sitar-like pluck
    notes: [261.63, 329.63, 392.0, 440.0, 523.25, 392.0],
    intervalMs: 1650,
    wave: "sine",
    drone: [130.81, 196.0],
  },
  sangeet: {
    // Festive celebratory evening rhythmic motif
    notes: [329.63, 392.0, 493.88, 523.25, 659.25, 523.25, 493.88, 392.0],
    intervalMs: 750,
    wave: "triangle",
    drone: [164.81, 246.94],
  },
  ceremony: {
    // Sacred mandap serene harmonic chime & tanpura fifth
    notes: [261.63, 293.66, 329.63, 392.0, 523.25, 392.0],
    intervalMs: 2100,
    wave: "sine",
    drone: [130.81, 196.0],
  },
  reception: {
    // Warm romantic gala string-pad progression
    notes: [293.66, 349.23, 440.0, 523.25, 587.33, 440.0],
    intervalMs: 1850,
    wave: "sine",
    drone: [146.83, 220.0],
  },
};

class CeremonySynthEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private timerId: number | null = null;
  private step = 0;
  private readonly motif: (typeof CEREMONY_MOTIFS)[EventIconType];

  constructor(type: EventIconType) {
    this.motif = CEREMONY_MOTIFS[type] || CEREMONY_MOTIFS.ceremony;
  }

  start(volume: number, muted: boolean) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = muted ? 0 : volume * 0.14;
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }

    if (!this.droneOsc1 && this.ctx && this.masterGain) {
      const droneGain = this.ctx.createGain();
      droneGain.gain.value = 0.15;
      droneGain.connect(this.masterGain);

      this.droneOsc1 = this.ctx.createOscillator();
      this.droneOsc1.type = "sine";
      this.droneOsc1.frequency.value = this.motif.drone[0];
      this.droneOsc1.connect(droneGain);
      this.droneOsc1.start();

      this.droneOsc2 = this.ctx.createOscillator();
      this.droneOsc2.type = "sine";
      this.droneOsc2.frequency.value = this.motif.drone[1];
      this.droneOsc2.connect(droneGain);
      this.droneOsc2.start();
    }

    if (this.timerId === null) {
      this.playNote();
      this.timerId = window.setInterval(() => this.playNote(), this.motif.intervalMs);
    }
  }

  private playNote() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();

    osc.type = this.motif.wave;
    osc.frequency.value = this.motif.notes[this.step % this.motif.notes.length];
    this.step += 1;

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.exponentialRampToValueAtTime(0.32, now + 0.14);
    noteGain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + Math.max(0.6, this.motif.intervalMs / 1000)
    );

    osc.connect(noteGain);
    noteGain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + Math.max(0.7, this.motif.intervalMs / 1000 + 0.1));
  }

  updateOutput(volume: number, muted: boolean) {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : volume * 0.14,
        this.ctx.currentTime,
        0.05
      );
    }
  }

  stop() {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.droneOsc1) {
      try {
        this.droneOsc1.stop();
      } catch {
        /* ignore */
      }
      this.droneOsc1 = null;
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

export type AudioSourceType = "uploaded" | "configured" | "placeholder";

export interface UseCeremonyAudioOptions {
  playerId: string;
  eventType: EventIconType;
  configuredAudioUrl?: string;
  isAudioPlaceholder?: boolean;
  defaultVolume?: number;
}

export function useCeremonyAudio({
  playerId,
  eventType,
  configuredAudioUrl = "",
  isAudioPlaceholder = false,
  defaultVolume = 0.7,
}: UseCeremonyAudioOptions) {
  const [uploadedAudioUrl, setUploadedAudioUrl] = useState<string>("");
  const [uploadedFileName, setUploadedFileName] = useState<string>("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(defaultVolume);
  const [audioError, setAudioError] = useState<string>("");
  const [missingConfiguredAudio, setMissingConfiguredAudio] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthRef = useRef<CeremonySynthEngine | null>(null);
  const volumeRef = useRef(volume);
  const isMutedRef = useRef(isMuted);
  volumeRef.current = volume;
  isMutedRef.current = isMuted;

  const trimmedConfiguredUrl = configuredAudioUrl.trim();
  const useConfiguredTrack =
    !uploadedAudioUrl && Boolean(trimmedConfiguredUrl) && !isAudioPlaceholder && !missingConfiguredAudio;
  const effectiveAudioUrl = uploadedAudioUrl || (useConfiguredTrack ? trimmedConfiguredUrl : "");

  const audioSourceType: AudioSourceType = uploadedAudioUrl
    ? "uploaded"
    : useConfiguredTrack
      ? "configured"
      : "placeholder";

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    if (synthRef.current) {
      synthRef.current.stop();
    }
    setIsPlaying(false);
    notifyAudioStop(playerId);
  }, [playerId]);

  useEffect(() => {
    return registerAudioStopper(playerId, stop);
  }, [playerId, stop]);

  // Reset transient upload, error, missing state, and volume when switching events or audio configuration
  useEffect(() => {
    setVolume(defaultVolume);
    setMissingConfiguredAudio(false);
    setAudioError("");
    setUploadedAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return "";
    });
    setUploadedFileName("");
  }, [defaultVolume, playerId, trimmedConfiguredUrl, isAudioPlaceholder]);

  useEffect(() => {
    setIsPlaying(false);
    notifyAudioStop(playerId);

    if (effectiveAudioUrl) {
      const audio = new Audio(effectiveAudioUrl);
      audio.loop = true;
      audio.preload = "none";
      audio.volume = volumeRef.current;
      audio.muted = isMutedRef.current;

      const handleError = () => {
        setIsPlaying(false);
        notifyAudioStop(playerId);
        if (!uploadedAudioUrl && trimmedConfiguredUrl) {
          setMissingConfiguredAudio(true);
          setAudioError(
            `Audio file missing at ${trimmedConfiguredUrl} — switched to Sample Preview melody.`
          );
        } else {
          setAudioError(
            "Could not play this audio file. Please upload a valid MP3/WAV file."
          );
        }
      };
      audio.addEventListener("error", handleError);
      audioRef.current = audio;

      return () => {
        audio.removeEventListener("error", handleError);
        audio.pause();
        audioRef.current = null;
      };
    }

    const engine = new CeremonySynthEngine(eventType);
    synthRef.current = engine;
    return () => {
      engine.dispose();
      synthRef.current = null;
    };
  }, [effectiveAudioUrl, eventType, playerId, trimmedConfiguredUrl, uploadedAudioUrl]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.muted = isMuted;
    }
    if (synthRef.current) {
      synthRef.current.updateOutput(volume, isMuted);
    }
  }, [volume, isMuted]);

  useEffect(() => {
    return () => {
      if (uploadedAudioUrl) {
        URL.revokeObjectURL(uploadedAudioUrl);
      }
    };
  }, [uploadedAudioUrl]);

  const play = useCallback(async () => {
    setAudioError("");
    notifyAudioStart(playerId);
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.muted = isMuted;
      const ok = await safePlayMedia(audioRef.current);
      if (ok) {
        setIsPlaying(true);
      } else {
        setIsPlaying(false);
        notifyAudioStop(playerId);
        if (!uploadedAudioUrl && trimmedConfiguredUrl) {
          setMissingConfiguredAudio(true);
          setAudioError(
            `Audio file missing at ${trimmedConfiguredUrl} — switched to Sample Preview melody.`
          );
        } else {
          setAudioError(
            "Audio playback failed. Check the audio file URL or upload a local MP3/WAV."
          );
        }
      }
      return;
    }
    if (synthRef.current) {
      synthRef.current.start(volume, isMuted);
      setIsPlaying(true);
    }
  }, [isMuted, playerId, trimmedConfiguredUrl, uploadedAudioUrl, volume]);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      stop();
    } else {
      void play();
    }
  }, [isPlaying, play, stop]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const changeVolume = useCallback(
    (nextVolume: number) => {
      const clamped = Math.max(0, Math.min(1, nextVolume));
      setVolume(clamped);
      if (clamped > 0 && isMuted) {
        setIsMuted(false);
      }
    },
    [isMuted]
  );

  const handleUploadAudio = useCallback(
    (file: File | null) => {
      if (!file) return;
      stop();
      setAudioError("");
      setUploadedAudioUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(file);
      });
      setUploadedFileName(file.name);
    },
    [stop]
  );

  const resetUploadedAudio = useCallback(() => {
    stop();
    setAudioError("");
    setUploadedAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return "";
    });
    setUploadedFileName("");
  }, [stop]);

  return {
    isPlaying,
    isMuted,
    volume,
    hasCustomAudio: Boolean(effectiveAudioUrl),
    audioSourceType,
    audioError,
    uploadedFileName,
    play,
    stop,
    togglePlay,
    toggleMute,
    changeVolume,
    handleUploadAudio,
    resetUploadedAudio,
  };
}
