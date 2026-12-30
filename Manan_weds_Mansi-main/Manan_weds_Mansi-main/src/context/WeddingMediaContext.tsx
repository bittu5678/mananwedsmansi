import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  WEDDING_DATA,
  type WeddingConfig,
  type WeddingEventItem,
} from "@/data/weddingData";
import {
  fetchMediaConfig,
  logoutOwnerSession,
  type CeremonyMediaKey,
  type CeremonyOverridesMap,
  type StorageProviderType,
} from "@/lib/mediaStorageClient";

interface StorageInfo {
  storageProvider: StorageProviderType;
  cloudConfigured: boolean;
  bucketName: string;
  vercelMissingCloudStorage: boolean;
}

interface WeddingMediaContextValue {
  weddingData: WeddingConfig;
  events: WeddingEventItem[];
  overrides: CeremonyOverridesMap;
  storageInfo: StorageInfo;
  ownerToken: string | null;
  setOwnerToken: (token: string | null) => void;
  signOutOwner: () => void;
  applyOverrides: (next: CeremonyOverridesMap) => void;
  refreshMediaConfig: () => Promise<void>;
  isMediaStudioOpen: boolean;
  openMediaStudio: (initialCeremony?: CeremonyMediaKey) => void;
  closeMediaStudio: () => void;
  studioInitialCeremony: CeremonyMediaKey;
  // New states for better UX
  isLoadingConfig: boolean;
  configError: string | null;
}

const DEFAULT_STORAGE_INFO: StorageInfo = {
  storageProvider: "local",
  cloudConfigured: false,
  bucketName: "wedding-media",
  vercelMissingCloudStorage: false,
};

const WeddingMediaContext = createContext<WeddingMediaContextValue | null>(null);

// Helper function to merge base data with overrides
function mergeCeremonyOverrides(
  baseConfig: WeddingConfig,
  overrides: CeremonyOverridesMap
): WeddingConfig {
  const mergedEvents = baseConfig.events.map((ev) => {
    const ov = overrides[ev.icon];
    if (!ov) return ev;
    return {
      ...ev,
      videoUrl: ov.videoUrl ?? ev.videoUrl,
      isVideoPlaceholder:
        ov.isVideoPlaceholder !== undefined ? ov.isVideoPlaceholder : ev.isVideoPlaceholder,
      audioUrl: ov.audioUrl ?? ev.audioUrl,
      isAudioPlaceholder:
        ov.isAudioPlaceholder !== undefined ? ov.isAudioPlaceholder : ev.isAudioPlaceholder,
      musicLabel: ov.musicLabel ?? ev.musicLabel,
      mediaSource: ov.mediaSource ?? ev.mediaSource,
    };
  });

  const ceremonyOverride = overrides.ceremony;
  const mergedMandap = ceremonyOverride
    ? {
        ...baseConfig.mandap,
        videoUrl: ceremonyOverride.videoUrl ?? baseConfig.mandap.videoUrl,
        isVideoPlaceholder:
          ceremonyOverride.isVideoPlaceholder !== undefined
            ? ceremonyOverride.isVideoPlaceholder
            : baseConfig.mandap.isVideoPlaceholder,
        audioUrl: ceremonyOverride.audioUrl ?? baseConfig.mandap.audioUrl,
        isAudioPlaceholder:
          ceremonyOverride.isAudioPlaceholder !== undefined
            ? ceremonyOverride.isAudioPlaceholder
            : baseConfig.mandap.isAudioPlaceholder,
        musicLabel: ceremonyOverride.musicLabel ?? baseConfig.mandap.musicLabel,
        mediaSource: ceremonyOverride.mediaSource ?? baseConfig.mandap.mediaSource,
      }
    : baseConfig.mandap;

  return {
    ...baseConfig,
    events: mergedEvents,
    mandap: mergedMandap,
  };
}

export const WeddingMediaProvider = ({ children }: { children: ReactNode }) => {
  const [overrides, setOverrides] = useState<CeremonyOverridesMap>({});
  const [storageInfo, setStorageInfo] = useState<StorageInfo>(DEFAULT_STORAGE_INFO);
  // Owner auth token kept strictly in JS/React memory (never localStorage/sessionStorage)
  const [ownerToken, setOwnerToken] = useState<string | null>(null);
  const [isMediaStudioOpen, setIsMediaStudioOpen] = useState(false);
  const [studioInitialCeremony, setStudioInitialCeremony] =
    useState<CeremonyMediaKey>("haldi");

  // Naye states for loading and error tracking
  const [isLoadingConfig, setIsLoadingConfig] = useState(true);
  const [configError, setConfigError] = useState<string | null>(null);

  const refreshMediaConfig = useCallback(async () => {
    setIsLoadingConfig(true);
    setConfigError(null);
    
    try {
      const cfg = await fetchMediaConfig();
      setOverrides(cfg.overrides ?? {});
      setStorageInfo({
        storageProvider: cfg.storageProvider,
        cloudConfigured: cfg.cloudConfigured,
        bucketName: cfg.bucketName,
        vercelMissingCloudStorage: Boolean(cfg.vercelMissingCloudStorage),
      });
    } catch (err) {
      // Agar backend down hai ya koi error aayi toh safely handle karo
      setConfigError("Could not load live media updates. Using local data.");
      console.warn("Media config fetch failed:", err);
    } finally {
      setIsLoadingConfig(false);
    }
  }, []);

  useEffect(() => {
    void refreshMediaConfig();
  }, [refreshMediaConfig]);

  const signOutOwner = useCallback(() => {
    setOwnerToken(null);
    void logoutOwnerSession();
  }, []);

  const openMediaStudio = useCallback((initialCeremony: CeremonyMediaKey = "haldi") => {
    setStudioInitialCeremony(initialCeremony);
    setIsMediaStudioOpen(true);
  }, []);

  const closeMediaStudio = useCallback(() => {
    setIsMediaStudioOpen(false);
  }, []);

  // Data memoization (taaki baar-baar data re-render na ho aur website fast chale)
  const weddingData = useMemo(
    () => mergeCeremonyOverrides(WEDDING_DATA, overrides),
    [overrides]
  );

  const value = useMemo<WeddingMediaContextValue>(
    () => ({
      weddingData,
      events: weddingData.events,
      overrides,
      storageInfo,
      ownerToken,
      setOwnerToken,
      signOutOwner,
      applyOverrides: setOverrides,
      refreshMediaConfig,
      isMediaStudioOpen,
      openMediaStudio,
      closeMediaStudio,
      studioInitialCeremony,
      isLoadingConfig,
      configError,
    }),
    [
      closeMediaStudio,
      isMediaStudioOpen,
      openMediaStudio,
      overrides,
      ownerToken,
      refreshMediaConfig,
      signOutOwner,
      storageInfo,
      studioInitialCeremony,
      weddingData,
      isLoadingConfig,
      configError,
    ]
  );

  return (
    <WeddingMediaContext.Provider value={value}>{children}</WeddingMediaContext.Provider>
  );
};

export function useWeddingMedia(): WeddingMediaContextValue {
  const ctx = useContext(WeddingMediaContext);
  if (!ctx) {
    // Safe fallback agar component Provider ke bahar use ho jaye
    return {
      weddingData: WEDDING_DATA,
      events: WEDDING_DATA.events,
      overrides: {},
      storageInfo: DEFAULT_STORAGE_INFO,
      ownerToken: null,
      setOwnerToken: () => undefined,
      signOutOwner: () => undefined,
      applyOverrides: () => undefined,
      refreshMediaConfig: async () => undefined,
      isMediaStudioOpen: false,
      openMediaStudio: () => undefined,
      closeMediaStudio: () => undefined,
      studioInitialCeremony: "haldi",
      isLoadingConfig: false,
      configError: null,
    };
  }
  return ctx;
}