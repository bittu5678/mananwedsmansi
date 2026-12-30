import type { EventIconType } from "@/data/weddingData";

export type CeremonyMediaKey = EventIconType;
export type StorageProviderType = "supabase" | "local";
export type OwnerAuthMode = "env" | "claimed" | "unclaimed";

export interface CeremonyMediaOverride {
  videoUrl?: string;
  isVideoPlaceholder?: boolean;
  audioUrl?: string;
  isAudioPlaceholder?: boolean;
  musicLabel?: string;
  mediaSource?: string;
  updatedAt?: string;
}

export type CeremonyOverridesMap = Partial<Record<CeremonyMediaKey, CeremonyMediaOverride>>;

export interface MediaConfigResponse {
  storageProvider: StorageProviderType;
  cloudConfigured: boolean;
  bucketName: string;
  vercelMissingCloudStorage?: boolean;
  overrides: CeremonyOverridesMap;
}

export interface OwnerAuthStatusResponse {
  authMode: OwnerAuthMode;
  authenticated: boolean;
  storageProvider: StorageProviderType;
  cloudConfigured: boolean;
  bucketName: string;
  vercelMissingCloudStorage?: boolean;
}

interface UploadSessionResponse {
  provider: StorageProviderType;
  method: "PUT";
  uploadUrl: string;
  publicUrl: string;
  storagePath: string;
  headers?: Record<string, string>;
}

export interface SaveCeremonyMediaPayload {
  ceremonyId: CeremonyMediaKey;
  videoUrl?: string;
  isVideoPlaceholder?: boolean;
  audioUrl?: string;
  isAudioPlaceholder?: boolean;
  musicLabel?: string;
  mediaSource?: string;
  removeVideo?: boolean;
  removeAudio?: boolean;
}

const MAX_VIDEO_BYTES = 150 * 1024 * 1024;
const MAX_AUDIO_BYTES = 30 * 1024 * 1024;

const ALLOWED_VIDEO_EXTS = [".mp4", ".webm", ".mov"];
const ALLOWED_AUDIO_EXTS = [".mp3", ".wav", ".ogg", ".m4a", ".aac"];

export function validateMediaFile(file: File, mediaType: "video" | "audio"): string | null {
  if (!file || file.size <= 0) {
    return "Selected file is empty.";
  }

  const lowerName = file.name.toLowerCase();
  const mime = (file.type || "").toLowerCase();

  if (mediaType === "video") {
    if (file.size > MAX_VIDEO_BYTES) {
      return "Video file must be under 150 MB.";
    }
    const validExt = ALLOWED_VIDEO_EXTS.some((ext) => lowerName.endsWith(ext));
    const validMime = mime.startsWith("video/");
    if (!validExt && !validMime) {
      return "Please select an MP4, WebM, or MOV video file.";
    }
    return null;
  }

  if (file.size > MAX_AUDIO_BYTES) {
    return "Audio file must be under 30 MB.";
  }
  const validExt = ALLOWED_AUDIO_EXTS.some((ext) => lowerName.endsWith(ext));
  const validMime = mime.startsWith("audio/");
  if (!validExt && !validMime) {
    return "Please select an MP3, WAV, OGG, or M4A audio file.";
  }
  return null;
}

async function parseErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const data = (await res.json()) as { error?: string };
    return data?.error || fallback;
  } catch {
    return fallback;
  }
}

export async function fetchMediaConfig(): Promise<MediaConfigResponse> {
  const res = await fetch("/api/media/config", {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to load ceremony media configuration."));
  }
  return (await res.json()) as MediaConfigResponse;
}

export async function fetchOwnerAuthStatus(token?: string | null): Promise<OwnerAuthStatusResponse> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch("/api/media/auth/status", { headers });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Unable to verify owner session status."));
  }
  return (await res.json()) as OwnerAuthStatusResponse;
}

export async function claimOwnerPasscode(passcode: string): Promise<{ token: string }> {
  const res = await fetch("/api/media/auth/claim", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ passcode }),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Could not configure owner passcode."));
  }
  return (await res.json()) as { token: string };
}

export async function loginOwnerPasscode(passcode: string): Promise<{ token: string }> {
  const res = await fetch("/api/media/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ passcode }),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Invalid owner passcode."));
  }
  return (await res.json()) as { token: string };
}

export async function logoutOwnerSession(): Promise<void> {
  await fetch("/api/media/auth/logout", { method: "POST" }).catch(() => undefined);
}

export async function uploadCeremonyMediaWithProgress(params: {
  token: string;
  ceremonyId: CeremonyMediaKey;
  mediaType: "video" | "audio";
  file: File;
  onProgress: (percent: number) => void;
}): Promise<{ publicUrl: string; provider: StorageProviderType; storagePath: string }> {
  const { token, ceremonyId, mediaType, file, onProgress } = params;

  onProgress(5);
  const contentType =
    file.type || (mediaType === "video" ? "video/mp4" : "audio/mpeg");

  const sessionRes = await fetch("/api/media/upload-session", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      ceremonyId,
      mediaType,
      fileName: file.name,
      contentType,
      fileSize: file.size,
    }),
  });

  if (!sessionRes.ok) {
    throw new Error(await parseErrorMessage(sessionRes, "Could not start cloud upload."));
  }

  const session = (await sessionRes.json()) as UploadSessionResponse;
  onProgress(12);

  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(session.method || "PUT", session.uploadUrl, true);

    if (session.provider === "local") {
      xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    }
    if (session.headers) {
      for (const [k, v] of Object.entries(session.headers)) {
        xhr.setRequestHeader(k, v);
      }
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        const pct = Math.min(98, Math.max(12, Math.round((event.loaded / event.total) * 86) + 12));
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100);
        resolve();
      } else {
        let message = `Upload failed with status ${xhr.status}.`;
        try {
          const parsed = JSON.parse(xhr.responseText) as { error?: string; message?: string };
          message = parsed.error || parsed.message || message;
        } catch {
          /* ignore non-JSON body */
        }
        reject(new Error(message));
      }
    };

    xhr.onerror = () => {
      reject(new Error("Network error while uploading media file."));
    };

    xhr.send(file);
  });

  return {
    publicUrl: session.publicUrl,
    provider: session.provider,
    storagePath: session.storagePath,
  };
}

export async function saveCeremonyMediaConfig(
  token: string,
  payload: SaveCeremonyMediaPayload
): Promise<CeremonyOverridesMap> {
  const res = await fetch("/api/media/save", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to save ceremony media configuration."));
  }
  const data = (await res.json()) as { overrides: CeremonyOverridesMap };
  return data.overrides;
}

export async function resetCeremonyMediaConfig(
  token: string,
  ceremonyId?: CeremonyMediaKey
): Promise<CeremonyOverridesMap> {
  const res = await fetch("/api/media/reset", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(ceremonyId ? { ceremonyId } : {}),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to reset ceremony media."));
  }
  const data = (await res.json()) as { overrides: CeremonyOverridesMap };
  return data.overrides;
}
