import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  Film,
  HardDrive,
  Lock,
  LogOut,
  Music,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  Sparkles,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useWeddingMedia } from "@/context/WeddingMediaContext";
import {
  claimOwnerPasscode,
  fetchOwnerAuthStatus,
  loginOwnerPasscode,
  resetCeremonyMediaConfig,
  saveCeremonyMediaConfig,
  uploadCeremonyMediaWithProgress,
  validateMediaFile,
  type CeremonyMediaKey,
  type OwnerAuthMode,
} from "@/lib/mediaStorageClient";

const CEREMONY_TABS: Array<{ id: CeremonyMediaKey; label: string }> = [
  { id: "haldi", label: "Haldi" },
  { id: "mehendi", label: "Mehendi" },
  { id: "sangeet", label: "Sangeet" },
  { id: "ceremony", label: "Wedding" },
  { id: "reception", label: "Reception" },
];

export const MediaCustomizationModal = () => {
  const {
    events,
    overrides,
    storageInfo,
    ownerToken,
    setOwnerToken,
    signOutOwner,
    applyOverrides,
    isMediaStudioOpen,
    closeMediaStudio,
    studioInitialCeremony,
  } = useWeddingMedia();

  const [selectedCeremony, setSelectedCeremony] =
    useState<CeremonyMediaKey>(studioInitialCeremony);
  const [authMode, setAuthMode] = useState<OwnerAuthMode>("env");
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  const [passcodeInput, setPasscodeInput] = useState("");
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");

  const [pendingVideoFile, setPendingVideoFile] = useState<File | null>(null);
  const [pendingVideoPreviewUrl, setPendingVideoPreviewUrl] = useState("");
  const [videoProgress, setVideoProgress] = useState<number>(0);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  const [pendingAudioFile, setPendingAudioFile] = useState<File | null>(null);
  const [pendingAudioPreviewUrl, setPendingAudioPreviewUrl] = useState("");
  const [audioProgress, setAudioProgress] = useState<number>(0);
  const [uploadingAudio, setUploadingAudio] = useState(false);

  const [musicLabelInput, setMusicLabelInput] = useState("");
  const [mediaSourceInput, setMediaSourceInput] = useState("");
  const [savingMeta, setSavingMeta] = useState(false);

  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (isMediaStudioOpen) {
      setSelectedCeremony(studioInitialCeremony);
    }
  }, [isMediaStudioOpen, studioInitialCeremony]);

  useEffect(() => {
    if (!isMediaStudioOpen) return;
    let active = true;
    setAuthChecked(false);
    setAuthError("");

    fetchOwnerAuthStatus(ownerToken)
      .then((status) => {
        if (!active) return;
        setAuthMode(status.authMode);
        setAuthenticated(status.authenticated);
        if (!status.authenticated && ownerToken) {
          setOwnerToken(null);
        }
      })
      .catch((err) => {
        if (!active) return;
        setAuthError(
          err instanceof Error ? err.message : "Could not connect to media customization API."
        );
      })
      .finally(() => {
        if (active) setAuthChecked(true);
      });

    return () => {
      active = false;
    };
  }, [isMediaStudioOpen, ownerToken, setOwnerToken]);

  const activeEvent = events.find((e) => e.icon === selectedCeremony) ?? events[0];
  const activeOverride = overrides[selectedCeremony];

  useEffect(() => {
    if (activeEvent) {
      setMusicLabelInput(activeEvent.musicLabel);
      setMediaSourceInput(activeEvent.mediaSource ?? "");
    }
  }, [activeEvent]);

  useEffect(() => {
    setPendingVideoFile(null);
    setPendingVideoPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return "";
    });
    setPendingAudioFile(null);
    setPendingAudioPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return "";
    });
    setVideoProgress(0);
    setAudioProgress(0);
    setStatusMessage("");
    setErrorMessage("");
  }, [selectedCeremony]);

  useEffect(() => {
    return () => {
      if (pendingVideoPreviewUrl) URL.revokeObjectURL(pendingVideoPreviewUrl);
      if (pendingAudioPreviewUrl) URL.revokeObjectURL(pendingAudioPreviewUrl);
    };
  }, [pendingVideoPreviewUrl, pendingAudioPreviewUrl]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");

    if (authMode === "unclaimed") {
      if (passcodeInput.trim().length < 8) {
        setAuthError("Please choose an owner passcode with at least 8 characters.");
        return;
      }
      if (passcodeInput !== confirmPasscodeInput) {
        setAuthError("Passcodes do not match.");
        return;
      }
      setAuthBusy(true);
      try {
        const res = await claimOwnerPasscode(passcodeInput.trim());
        setOwnerToken(res.token);
        setAuthenticated(true);
        setAuthMode("claimed");
        setPasscodeInput("");
        setConfirmPasscodeInput("");
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : "Failed to set owner passcode.");
      } finally {
        setAuthBusy(false);
      }
      return;
    }

    if (!passcodeInput.trim()) {
      setAuthError("Please enter the owner passcode.");
      return;
    }
    setAuthBusy(true);
    try {
      const res = await loginOwnerPasscode(passcodeInput.trim());
      setOwnerToken(res.token);
      setAuthenticated(true);
      setPasscodeInput("");
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Invalid owner passcode.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSelectVideoFile = (file: File | null) => {
    setErrorMessage("");
    setStatusMessage("");
    if (!file) return;
    const validationErr = validateMediaFile(file, "video");
    if (validationErr) {
      setErrorMessage(validationErr);
      return;
    }
    setPendingVideoFile(file);
    setVideoProgress(0);
    setPendingVideoPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
  };

  const handleSelectAudioFile = (file: File | null) => {
    setErrorMessage("");
    setStatusMessage("");
    if (!file) return;
    const validationErr = validateMediaFile(file, "audio");
    if (validationErr) {
      setErrorMessage(validationErr);
      return;
    }
    setPendingAudioFile(file);
    setAudioProgress(0);
    setPendingAudioPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
  };

  const handleUploadAndSaveVideo = async () => {
    if (!ownerToken || !pendingVideoFile) return;
    setErrorMessage("");
    setStatusMessage("");
    setUploadingVideo(true);
    setVideoProgress(0);

    try {
      const uploaded = await uploadCeremonyMediaWithProgress({
        token: ownerToken,
        ceremonyId: selectedCeremony,
        mediaType: "video",
        file: pendingVideoFile,
        onProgress: setVideoProgress,
      });

      const nextSource =
        mediaSourceInput.trim() && !mediaSourceInput.includes("Sample Preview")
          ? mediaSourceInput.trim()
          : `Custom Couple Film (${pendingVideoFile.name})`;

      const nextOverrides = await saveCeremonyMediaConfig(ownerToken, {
        ceremonyId: selectedCeremony,
        videoUrl: uploaded.publicUrl,
        isVideoPlaceholder: false,
        mediaSource: nextSource,
      });

      applyOverrides(nextOverrides);
      setMediaSourceInput(nextSource);
      setPendingVideoFile(null);
      setPendingVideoPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return "";
      });
      setStatusMessage(
        `${activeEvent.name} video uploaded and saved persistently (${uploaded.provider === "supabase" ? "Supabase Cloud" : "Server Storage"}).`
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not upload and save ceremony video."
      );
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleUploadAndSaveAudio = async () => {
    if (!ownerToken || !pendingAudioFile) return;
    setErrorMessage("");
    setStatusMessage("");
    setUploadingAudio(true);
    setAudioProgress(0);

    try {
      const uploaded = await uploadCeremonyMediaWithProgress({
        token: ownerToken,
        ceremonyId: selectedCeremony,
        mediaType: "audio",
        file: pendingAudioFile,
        onProgress: setAudioProgress,
      });

      const nextOverrides = await saveCeremonyMediaConfig(ownerToken, {
        ceremonyId: selectedCeremony,
        audioUrl: uploaded.publicUrl,
        isAudioPlaceholder: false,
        musicLabel: musicLabelInput.trim() || pendingAudioFile.name.replace(/\.[^.]+$/, ""),
        mediaSource:
          mediaSourceInput.trim() && !mediaSourceInput.includes("Sample Preview")
            ? mediaSourceInput.trim()
            : `Custom Song (${pendingAudioFile.name})`,
      });

      applyOverrides(nextOverrides);
      setPendingAudioFile(null);
      setPendingAudioPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return "";
      });
      setStatusMessage(
        `${activeEvent.name} music uploaded and saved persistently (${uploaded.provider === "supabase" ? "Supabase Cloud" : "Server Storage"}).`
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not upload and save ceremony song."
      );
    } finally {
      setUploadingAudio(false);
    }
  };

  const handleSaveMetadata = async () => {
    if (!ownerToken) return;
    setErrorMessage("");
    setStatusMessage("");
    setSavingMeta(true);
    try {
      const nextOverrides = await saveCeremonyMediaConfig(ownerToken, {
        ceremonyId: selectedCeremony,
        musicLabel: musicLabelInput.trim(),
        mediaSource: mediaSourceInput.trim(),
      });
      applyOverrides(nextOverrides);
      setStatusMessage(`Updated track details for ${activeEvent.name}.`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to update ceremony track details."
      );
    } finally {
      setSavingMeta(false);
    }
  };

  const handleRemoveMedia = async (type: "video" | "audio") => {
    if (!ownerToken) return;
    setErrorMessage("");
    setStatusMessage("");
    setSavingMeta(true);
    try {
      const nextOverrides = await saveCeremonyMediaConfig(ownerToken, {
        ceremonyId: selectedCeremony,
        removeVideo: type === "video",
        removeAudio: type === "audio",
      });
      applyOverrides(nextOverrides);
      setStatusMessage(
        `Reset ${activeEvent.name} ${type} back to the default Sample Preview fallback.`
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to reset media.");
    } finally {
      setSavingMeta(false);
    }
  };

  const handleResetCeremony = async (ceremonyId?: CeremonyMediaKey) => {
    if (!ownerToken) return;
    setErrorMessage("");
    setStatusMessage("");
    setSavingMeta(true);
    try {
      const nextOverrides = await resetCeremonyMediaConfig(ownerToken, ceremonyId);
      applyOverrides(nextOverrides);
      setStatusMessage(
        ceremonyId
          ? `All media for ${activeEvent.name} has been reset to defaults.`
          : "All five ceremonies have been reset to default Sample Preview fallbacks."
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Reset failed.");
    } finally {
      setSavingMeta(false);
    }
  };

  return (
    <Dialog open={isMediaStudioOpen} onOpenChange={(open) => !open && closeMediaStudio()}>
      <DialogContent className="sm:max-w-5xl max-h-[92vh] overflow-y-auto bg-[#1A030A]/95 backdrop-blur-2xl border border-amber-500/30 p-0 shadow-2xl shadow-amber-900/20 rounded-2xl">
        
        {/* Royal Header */}
        <div className="px-6 py-6 sm:px-8 text-amber-50 border-b border-amber-500/20 bg-gradient-to-r from-[#3A0513] via-[#5E1025] to-[#3A0513] relative overflow-hidden">
          <div className="absolute inset-0 bg-black/10" />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-amber-300/80">
                Protected Couple &amp; Owner Studio
              </p>
              <DialogHeader className="mt-1.5 text-left">
                <DialogTitle className="font-serif-display text-2xl sm:text-4xl text-amber-100 font-bold tracking-wide drop-shadow-md">
                  Wedding Media Customization
                </DialogTitle>
                <DialogDescription className="text-amber-100/70 text-xs sm:text-sm pt-1 font-medium">
                  Upload and manage separate MP4 ceremony films and MP3 songs for every wedding function.
                </DialogDescription>
              </DialogHeader>
            </div>

            {authenticated && (
              <button
                type="button"
                onClick={() => {
                  signOutOwner();
                  setAuthenticated(false);
                }}
                className="inline-flex items-center gap-2 rounded-full border border-amber-500/40 bg-black/30 hover:bg-black/50 px-4 py-2 text-xs font-semibold text-amber-200 transition-all duration-300 shadow-sm"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>

        <div className="p-5 sm:p-8 space-y-6">
          
          {/* Storage Provider Status Banner */}
          <div className="rounded-xl border border-amber-500/20 bg-black/20 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-amber-100/90 font-medium">
              {storageInfo.cloudConfigured ? (
                <>
                  <Cloud className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>
                    <strong>Supabase Cloud Storage Connected</strong> (Bucket:{" "}
                    <code className="text-amber-300">{storageInfo.bucketName}</code>)
                  </span>
                </>
              ) : (
                <>
                  <HardDrive className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
                  <span>
                    <strong>Local Server Preview Storage Active</strong> — Configure{" "}
                    <code className="text-amber-300">SUPABASE_URL</code> &amp; <code className="text-amber-300">SUPABASE_SERVICE_ROLE_KEY</code> for persistent Vercel cloud storage.
                  </span>
                </>
              )}
            </div>
            <span className="text-[11px] text-amber-200/50">
              Local paths remain automatic fallbacks
            </span>
          </div>

          {storageInfo.vercelMissingCloudStorage && (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-950/30 px-4 py-3 text-xs text-rose-200 flex items-start gap-2 shadow-sm"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Running on Vercel without Supabase Storage credentials. Add{" "}
                <code className="text-rose-300">SUPABASE_URL</code> and <code className="text-rose-300">SUPABASE_SERVICE_ROLE_KEY</code> in Vercel Environment Variables to enable permanent uploads.
              </span>
            </div>
          )}

          {!authChecked ? (
            <div className="py-12 text-center text-sm font-medium text-amber-200/60 animate-pulse flex items-center justify-center gap-2">
              <Sparkles className="w-5 h-5 animate-spin" /> Verifying owner access...
            </div>
          ) : !authenticated ? (
            <form
              onSubmit={handleAuthSubmit}
              className="max-w-md mx-auto rounded-2xl border border-amber-500/30 bg-black/30 p-8 space-y-5 shadow-lg"
            >
              <div className="flex items-center gap-3 text-amber-300">
                <div className="p-2 bg-amber-900/40 rounded-full">
                  <Lock className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-serif-display text-xl font-bold text-amber-100">
                  {authMode === "unclaimed"
                    ? "Set Owner Passcode"
                    : "Owner Authentication"}
                </h3>
              </div>

              <p className="text-xs sm:text-sm text-amber-100/60 leading-relaxed font-medium">
                {authMode === "unclaimed"
                  ? "Create a private owner passcode (minimum 8 characters) to protect ceremony video and music uploads. Random wedding visitors cannot modify your media."
                  : "Enter your owner passcode to upload, replace, preview, or reset ceremony videos and songs."}
              </p>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="owner-passcode"
                    className="block text-xs font-bold text-amber-200/80 mb-1.5 uppercase tracking-wider"
                  >
                    {authMode === "unclaimed" ? "Create Owner Passcode" : "Owner Passcode"}
                  </label>
                  <input
                    id="owner-passcode"
                    type="password"
                    autoComplete={
                      authMode === "unclaimed" ? "new-password" : "current-password"
                    }
                    value={passcodeInput}
                    onChange={(e) => setPasscodeInput(e.target.value)}
                    placeholder="Enter at least 8 characters"
                    className="w-full px-4 py-3 rounded-xl border border-amber-500/30 bg-black/40 text-sm text-amber-50 placeholder:text-amber-200/30 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-500/20 transition-all"
                  />
                </div>

                {authMode === "unclaimed" && (
                  <div>
                    <label
                      htmlFor="confirm-owner-passcode"
                      className="block text-xs font-bold text-amber-200/80 mb-1.5 uppercase tracking-wider"
                    >
                      Confirm Passcode
                    </label>
                    <input
                      id="confirm-owner-passcode"
                      type="password"
                      autoComplete="new-password"
                      value={confirmPasscodeInput}
                      onChange={(e) => setConfirmPasscodeInput(e.target.value)}
                      placeholder="Re-enter passcode"
                      className="w-full px-4 py-3 rounded-xl border border-amber-500/30 bg-black/40 text-sm text-amber-50 placeholder:text-amber-200/30 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-500/20 transition-all"
                    />
                  </div>
                )}
              </div>

              {authError && (
                <p role="alert" className="text-xs text-rose-300 flex items-center gap-1.5 font-medium bg-rose-950/30 p-2 rounded-lg border border-rose-500/20">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{authError}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-60 text-[#3A0513] px-5 py-3 text-xs uppercase tracking-[0.16em] font-bold transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>
                  {authBusy
                    ? "Verifying..."
                    : authMode === "unclaimed"
                      ? "Claim Owner Studio"
                      : "Unlock Media Studio"}
                </span>
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              
              {/* 5 Independent Ceremony Tabs */}
              <div
                role="tablist"
                aria-label="Ceremony media settings tabs"
                className="flex flex-wrap gap-2 border-b border-amber-500/20 pb-4"
              >
                {CEREMONY_TABS.map((tab) => {
                  const isActive = tab.id === selectedCeremony;
                  const tabOverride = overrides[tab.id];
                  const hasCustom = Boolean(tabOverride?.videoUrl || tabOverride?.audioUrl);
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedCeremony(tab.id)}
                      className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold transition-all duration-300 border ${
                        isActive
                          ? "bg-gradient-to-r from-amber-500 to-amber-600 text-[#3A0513] border-transparent shadow-md"
                          : "bg-black/20 border-amber-500/30 text-amber-200 hover:bg-amber-900/40 hover:border-amber-400/50"
                      }`}
                    >
                      <span>{tab.label}</span>
                      {hasCustom && (
                        <span
                          aria-label="Customized"
                          className={`w-2 h-2 rounded-full ${
                            isActive ? "bg-[#3A0513]" : "bg-emerald-400"
                          } animate-pulse`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {statusMessage && (
                <div
                  role="status"
                  className="rounded-xl border border-emerald-500/30 bg-emerald-950/40 px-4 py-3 text-xs sm:text-sm text-emerald-200 flex items-center gap-2 shadow-sm animate-in fade-in slide-in-from-top-2"
                >
                  <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span className="font-medium">{statusMessage}</span>
                </div>
              )}

              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-500/30 bg-rose-950/40 px-4 py-3 text-xs sm:text-sm text-rose-200 flex items-center gap-2 shadow-sm animate-in fade-in slide-in-from-top-2"
                >
                  <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" aria-hidden="true" />
                  <span className="font-medium">{errorMessage}</span>
                </div>
              )}

              {activeEvent && (
                <div className="grid md:grid-cols-2 gap-6">
                  
                  {/* Left: Ceremony Video Upload & Preview */}
                  <div className="rounded-2xl border border-amber-500/30 bg-black/20 p-5 sm:p-6 space-y-5 shadow-lg">
                    <div className="flex items-center justify-between gap-2 border-b border-amber-500/20 pb-3">
                      <div className="flex items-center gap-2">
                        <Film className="w-5 h-5 text-amber-400" aria-hidden="true" />
                        <h4 className="font-serif-display text-lg font-bold text-amber-100">
                          {activeEvent.name} Video (.mp4)
                        </h4>
                      </div>
                      <span className="rounded-full border border-amber-500/30 bg-amber-900/30 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-amber-300">
                        {activeEvent.isVideoPlaceholder ? "Preview" : "Custom"}
                      </span>
                    </div>

                    <p className="text-[11px] text-amber-200/60 break-all font-mono">
                      Source: <code>{activeEvent.videoUrl}</code>
                    </p>

                    <div>
                      <label
                        htmlFor={`studio-video-input-${selectedCeremony}`}
                        className="block text-xs font-bold text-amber-200/80 mb-2 uppercase tracking-wider"
                      >
                        Choose New Video (MP4, WebM, MOV · max 150 MB)
                      </label>
                      <input
                        id={`studio-video-input-${selectedCeremony}`}
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime"
                        onChange={(e) => handleSelectVideoFile(e.target.files?.[0] ?? null)}
                        className="block w-full text-xs text-amber-200/60 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-amber-900/50 file:text-amber-200 hover:file:bg-amber-800/60 file:transition-colors cursor-pointer"
                      />
                    </div>

                    <div className="space-y-2">
                      <p className="text-[11px] font-bold text-amber-200/60 uppercase tracking-wider">
                        {pendingVideoPreviewUrl
                          ? `Pre-Save Preview (${pendingVideoFile?.name})`
                          : "Current Active Video"}
                      </p>
                      <div className="aspect-video w-full rounded-xl overflow-hidden border border-amber-500/30 bg-[#1A030A] shadow-inner">
                        <video
                          key={pendingVideoPreviewUrl || activeEvent.videoUrl}
                          src={pendingVideoPreviewUrl || activeEvent.videoUrl}
                          poster={activeEvent.posterUrl}
                          controls
                          muted
                          playsInline
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>

                    {uploadingVideo && (
                      <div className="space-y-2" aria-label="Video upload progress">
                        <div className="flex justify-between text-[11px] font-bold text-amber-300">
                          <span>Uploading video...</span>
                          <span className="tabular-nums">{videoProgress}%</span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-black/50 overflow-hidden border border-amber-500/20">
                          <div
                            className="h-full bg-gradient-to-r from-amber-400 to-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.6)] transition-all duration-150"
                            style={{ width: `${videoProgress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-2">
                      <button
                        type="button"
                        disabled={!pendingVideoFile || uploadingVideo}
                        onClick={() => void handleUploadAndSaveVideo()}
                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-50 disabled:hover:from-amber-500 disabled:hover:to-amber-600 text-[#3A0513] px-5 py-2.5 text-xs font-bold transition-all duration-300 shadow-sm"
                      >
                        <Upload className="w-4 h-4" aria-hidden="true" />
                        <span>{uploadingVideo ? "Uploading..." : "Upload & Save"}</span>
                      </button>

                      {pendingVideoFile && !uploadingVideo && (
                        <button
                          type="button"
                          onClick={() => {
                            setPendingVideoFile(null);
                            setPendingVideoPreviewUrl((prev) => {
                              if (prev) URL.revokeObjectURL(prev);
                              return "";
                            });
                          }}
                          className="rounded-full border border-amber-500/30 px-4 py-2 text-xs font-medium text-amber-200 hover:bg-amber-900/40 transition-colors"
                        >
                          Discard
                        </button>
                      )}

                      {activeOverride?.videoUrl && (
                        <button
                          type="button"
                          disabled={savingMeta}
                          onClick={() => void handleRemoveMedia("video")}
                          className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 text-rose-300 hover:bg-rose-950/40 px-4 py-2 text-xs font-medium transition-colors"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                          <span>Reset Video</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Right: Ceremony Music Upload & Preview */}
                  <div className="rounded-2xl border border-amber-500/30 bg-black/20 p-5 sm:p-6 space-y-5 shadow-lg">
                    <div className="flex items-center justify-between gap-2 border-b border-amber-500/20 pb-3">
                      <div className="flex items-center gap-2">
                        <Music className="w-5 h-5 text-amber-400" aria-hidden="true" />
                        <h4 className="font-serif-display text-lg font-bold text-amber-100">
                          {activeEvent.name} Song (.mp3)
                        </h4>
                      </div>
                      <span className="rounded-full border border-amber-500/30 bg-amber-900/30 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-amber-300">
                        {activeEvent.isAudioPlaceholder ? "Preview" : "Custom"}
                      </span>
                    </div>

                    <p className="text-[11px] text-amber-200/60 break-all font-mono">
                      Source: <code>{activeEvent.audioUrl}</code>
                    </p>

                    <div className="grid gap-4">
                      <div>
                        <label
                          htmlFor={`studio-music-label-${selectedCeremony}`}
                          className="block text-xs font-bold text-amber-200/80 mb-1.5 uppercase tracking-wider"
                        >
                          Display Song Title
                        </label>
                        <input
                          id={`studio-music-label-${selectedCeremony}`}
                          type="text"
                          maxLength={80}
                          value={musicLabelInput}
                          onChange={(e) => setMusicLabelInput(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-amber-500/30 bg-black/40 text-xs text-amber-50 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-500/20 transition-all"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`studio-media-source-${selectedCeremony}`}
                          className="block text-xs font-bold text-amber-200/80 mb-1.5 uppercase tracking-wider"
                        >
                          Attribution / Credit Note
                        </label>
                        <input
                          id={`studio-media-source-${selectedCeremony}`}
                          type="text"
                          maxLength={160}
                          value={mediaSourceInput}
                          onChange={(e) => setMediaSourceInput(e.target.value)}
                          placeholder="e.g., Royalty-free track or Family Wedding Film"
                          className="w-full px-4 py-2.5 rounded-xl border border-amber-500/30 bg-black/40 text-xs text-amber-50 placeholder:text-amber-200/30 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-500/20 transition-all"
                        />
                      </div>

                      <button
                        type="button"
                        disabled={savingMeta}
                        onClick={() => void handleSaveMetadata()}
                        className="inline-flex items-center justify-center gap-2 rounded-full border border-amber-500/40 bg-amber-900/30 hover:bg-amber-800/50 px-4 py-2 text-xs font-bold text-amber-200 w-fit transition-colors"
                      >
                        <Save className="w-4 h-4" aria-hidden="true" />
                        <span>Save Track Details</span>
                      </button>
                    </div>

                    <div className="pt-4 border-t border-amber-500/20 space-y-4">
                      <div>
                        <label
                          htmlFor={`studio-audio-input-${selectedCeremony}`}
                          className="block text-xs font-bold text-amber-200/80 mb-2 uppercase tracking-wider"
                        >
                          Choose New Song (MP3, WAV, OGG · max 30 MB)
                        </label>
                        <input
                          id={`studio-audio-input-${selectedCeremony}`}
                          type="file"
                          accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/mp4,audio/aac"
                          onChange={(e) => handleSelectAudioFile(e.target.files?.[0] ?? null)}
                          className="block w-full text-xs text-amber-200/60 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-amber-900/50 file:text-amber-200 hover:file:bg-amber-800/60 file:transition-colors cursor-pointer"
                        />
                      </div>

                      {(pendingAudioPreviewUrl || !activeEvent.isAudioPlaceholder) && (
                        <div className="space-y-2">
                          <p className="text-[11px] font-bold text-amber-200/60 uppercase tracking-wider">
                            {pendingAudioPreviewUrl
                              ? `Listen Before Saving (${pendingAudioFile?.name})`
                              : "Listen to Saved Ceremony Song"}
                          </p>
                          <audio
                            key={pendingAudioPreviewUrl || activeEvent.audioUrl}
                            src={pendingAudioPreviewUrl || activeEvent.audioUrl}
                            controls
                            className="w-full h-10 rounded-lg outline-none"
                          />
                        </div>
                      )}

                      {uploadingAudio && (
                        <div className="space-y-2" aria-label="Audio upload progress">
                          <div className="flex justify-between text-[11px] font-bold text-amber-300">
                            <span>Uploading song...</span>
                            <span className="tabular-nums">{audioProgress}%</span>
                          </div>
                          <div className="h-2.5 w-full rounded-full bg-black/50 overflow-hidden border border-amber-500/20">
                            <div
                              className="h-full bg-gradient-to-r from-amber-400 to-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.6)] transition-all duration-150"
                              style={{ width: `${audioProgress}%` }}
                            />
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={!pendingAudioFile || uploadingAudio}
                          onClick={() => void handleUploadAndSaveAudio()}
                          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-50 disabled:hover:from-amber-500 disabled:hover:to-amber-600 text-[#3A0513] px-5 py-2.5 text-xs font-bold transition-all duration-300 shadow-sm"
                        >
                          <Upload className="w-4 h-4" aria-hidden="true" />
                          <span>{uploadingAudio ? "Uploading..." : "Upload & Save"}</span>
                        </button>

                        {pendingAudioFile && !uploadingAudio && (
                          <button
                            type="button"
                            onClick={() => {
                              setPendingAudioFile(null);
                              setPendingAudioPreviewUrl((prev) => {
                                if (prev) URL.revokeObjectURL(prev);
                                return "";
                              });
                            }}
                            className="rounded-full border border-amber-500/30 px-4 py-2 text-xs font-medium text-amber-200 hover:bg-amber-900/40 transition-colors"
                          >
                            Discard
                          </button>
                        )}

                        {activeOverride?.audioUrl && (
                          <button
                            type="button"
                            disabled={savingMeta}
                            onClick={() => void handleRemoveMedia("audio")}
                            className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 text-rose-300 hover:bg-rose-950/40 px-4 py-2 text-xs font-medium transition-colors"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                            <span>Reset Song</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-amber-500/20">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={savingMeta || !activeOverride}
                    onClick={() => void handleResetCeremony(selectedCeremony)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 text-amber-200 hover:bg-amber-900/40 disabled:opacity-45 px-4 py-2 text-xs font-medium transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>Reset {activeEvent?.name}</span>
                  </button>
                  <button
                    type="button"
                    disabled={savingMeta || Object.keys(overrides).length === 0}
                    onClick={() => void handleResetCeremony()}
                    className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 text-rose-300 hover:bg-rose-950/40 disabled:opacity-45 px-4 py-2 text-xs font-medium transition-colors"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    <span>Reset All</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={closeMediaStudio}
                  className="rounded-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 px-6 py-2.5 text-xs uppercase tracking-[0.14em] font-bold text-[#3A0513] shadow-md transition-all duration-300 hover:-translate-y-0.5"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};