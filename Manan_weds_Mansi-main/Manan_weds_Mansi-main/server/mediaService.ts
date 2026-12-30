import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import express, { type NextFunction, type Request, type Response, type Router } from "express";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type CeremonyMediaKey = "haldi" | "mehendi" | "sangeet" | "ceremony" | "reception";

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

interface OwnerCredentialRecord {
  salt: string;
  hash: string;
  claimedAt: string;
}

interface MediaManifestFile {
  version: 1;
  overrides: CeremonyOverridesMap;
}

const VALID_CEREMONIES = new Set<CeremonyMediaKey>([
  "haldi",
  "mehendi",
  "sangeet",
  "ceremony",
  "reception",
]);

const VIDEO_EXT_BY_MIME: Record<string, string> = {
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
};

const AUDIO_EXT_BY_MIME: Record<string, string> = {
  "audio/mpeg": ".mp3",
  "audio/mp3": ".mp3",
  "audio/wav": ".wav",
  "audio/x-wav": ".wav",
  "audio/ogg": ".ogg",
  "audio/mp4": ".m4a",
  "audio/x-m4a": ".m4a",
  "audio/aac": ".aac",
};

const MAX_VIDEO_BYTES = 150 * 1024 * 1024;
const MAX_AUDIO_BYTES = 30 * 1024 * 1024;
const TOKEN_TTL_MS = 4 * 60 * 60 * 1000;
const UPLOAD_TOKEN_TTL_MS = 10 * 60 * 1000;

export function getDataRoot(customDir?: string): string {
  return path.resolve(customDir ?? path.join(process.cwd(), ".data"));
}

export function getUploadsDir(dataRoot: string): string {
  return path.resolve(dataRoot, "uploads");
}

function getManifestLocalPath(dataRoot: string): string {
  return path.resolve(dataRoot, "ceremony-media.json");
}

function getOwnerAuthLocalPath(dataRoot: string): string {
  return path.resolve(dataRoot, "owner-auth.json");
}

function getSupabaseConfig(): {
  url: string;
  serviceRoleKey: string;
  bucket: string;
  configured: boolean;
} {
  const url = (process.env.SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
  const bucket = (process.env.SUPABASE_STORAGE_BUCKET ?? "wedding-media").trim() || "wedding-media";
  return {
    url,
    serviceRoleKey,
    bucket,
    configured: Boolean(url && serviceRoleKey),
  };
}

function createSupabaseAdminClient(): { client: SupabaseClient; bucket: string } | null {
  const cfg = getSupabaseConfig();
  if (!cfg.configured) return null;
  const client = createClient(cfg.url, cfg.serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return { client, bucket: cfg.bucket };
}

async function ensureSupabaseBucket(client: SupabaseClient, bucket: string): Promise<void> {
  const { data: existing, error: listErr } = await client.storage.getBucket(bucket);
  if (existing && !listErr) return;
  const { error: createErr } = await client.storage.createBucket(bucket, {
    public: true,
    fileSizeLimit: MAX_VIDEO_BYTES,
  });
  if (createErr && !/already exists/i.test(createErr.message)) {
    throw new Error(`Could not initialize Supabase Storage bucket "${bucket}": ${createErr.message}`);
  }
}

function resolveInsideDir(baseDir: string, ...segments: string[]): string | null {
  const resolvedBase = path.resolve(baseDir);
  const candidate = path.resolve(resolvedBase, ...segments);
  if (candidate === resolvedBase) return null;
  if (!candidate.startsWith(resolvedBase + path.sep)) return null;
  return candidate;
}

function isCeremonyKey(value: unknown): value is CeremonyMediaKey {
  return typeof value === "string" && VALID_CEREMONIES.has(value as CeremonyMediaKey);
}

function sanitizeSafeMediaUrl(url: unknown, supabaseUrl: string): string | null {
  if (typeof url !== "string") return null;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 1000) return null;
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return null;
  if (
    trimmed.startsWith("/uploads/media/") ||
    trimmed.startsWith("/videos/") ||
    trimmed.startsWith("/audio/")
  ) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    if (supabaseUrl) {
      const allowedHost = new URL(supabaseUrl).host;
      if (parsed.host !== allowedHost) return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function sanitizeText(value: unknown, maxLength: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim().slice(0, maxLength);
  return trimmed;
}

function deriveExtension(
  mediaType: "video" | "audio",
  contentType: string,
  fileName: string
): string | null {
  const normalizedMime = contentType.trim().toLowerCase().split(";")[0];
  const map = mediaType === "video" ? VIDEO_EXT_BY_MIME : AUDIO_EXT_BY_MIME;
  if (map[normalizedMime]) return map[normalizedMime];
  const ext = path.extname(fileName).toLowerCase();
  const allowedExts = new Set(Object.values(map));
  return allowedExts.has(ext) ? ext : null;
}

function scryptHash(passcode: string, saltHex: string): string {
  return crypto.scryptSync(passcode, Buffer.from(saltHex, "hex"), 64).toString("hex");
}

function timingSafeStringMatch(a: string, b: string): boolean {
  const digestA = crypto.createHash("sha256").update(a).digest();
  const digestB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function signHmacToken(payload: Record<string, unknown>, secret: Buffer): string {
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(encodedPayload).digest("base64url");
  return `${encodedPayload}.${sig}`;
}

function verifyHmacToken<T extends { exp?: number }>(token: string, secret: Buffer): T | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encodedPayload, sig] = parts;
  if (!encodedPayload || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");

  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8")) as T;
    if (typeof parsed.exp !== "number" || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export interface MediaRouterOptions {
  dataDir?: string;
  sessionSecret?: string;
}

export function createMediaRouter(options: MediaRouterOptions = {}): {
  router: Router;
  uploadsDir: string;
} {
  const router = express.Router();
  const dataRoot = getDataRoot(options.dataDir);
  const uploadsDir = getUploadsDir(dataRoot);
  const sessionSecret = options.sessionSecret
    ? crypto.createHash("sha256").update(options.sessionSecret).digest()
    : process.env.WEDDING_SESSION_SECRET
      ? crypto.createHash("sha256").update(process.env.WEDDING_SESSION_SECRET).digest()
      : crypto.randomBytes(32);

  const isVercelRuntime = process.env.VERCEL === "1";

  const ensureLocalDirs = () => {
    fs.mkdirSync(dataRoot, { recursive: true });
    fs.mkdirSync(uploadsDir, { recursive: true });
  };

  async function readManifest(): Promise<MediaManifestFile> {
    const sb = createSupabaseAdminClient();
    if (sb) {
      try {
        await ensureSupabaseBucket(sb.client, sb.bucket);
        const { data, error } = await sb.client.storage
          .from(sb.bucket)
          .download("config/ceremony-media.json");
        if (data && !error) {
          const text = await data.text();
          const parsed = JSON.parse(text) as Partial<MediaManifestFile>;
          if (parsed && typeof parsed.overrides === "object" && parsed.overrides !== null) {
            return { version: 1, overrides: parsed.overrides };
          }
        }
      } catch {
        // Fall through to default empty manifest if config file does not exist yet
      }
      return { version: 1, overrides: {} };
    }

    const localPath = getManifestLocalPath(dataRoot);
    if (!fs.existsSync(localPath)) {
      return { version: 1, overrides: {} };
    }
    try {
      const parsed = JSON.parse(fs.readFileSync(localPath, "utf8")) as Partial<MediaManifestFile>;
      return {
        version: 1,
        overrides:
          parsed && typeof parsed.overrides === "object" && parsed.overrides !== null
            ? parsed.overrides
            : {},
      };
    } catch {
      return { version: 1, overrides: {} };
    }
  }

  async function writeManifest(manifest: MediaManifestFile): Promise<void> {
    const serialized = JSON.stringify(manifest, null, 2);
    const sb = createSupabaseAdminClient();
    if (sb) {
      await ensureSupabaseBucket(sb.client, sb.bucket);
      const { error } = await sb.client.storage
        .from(sb.bucket)
        .upload("config/ceremony-media.json", Buffer.from(serialized, "utf8"), {
          contentType: "application/json",
          upsert: true,
        });
      if (error) {
        throw new Error(`Failed to save manifest to Supabase Storage: ${error.message}`);
      }
      return;
    }

    ensureLocalDirs();
    fs.writeFileSync(getManifestLocalPath(dataRoot), serialized, "utf8");
  }

  async function readClaimedOwner(): Promise<OwnerCredentialRecord | null> {
    const sb = createSupabaseAdminClient();
    if (sb) {
      try {
        await ensureSupabaseBucket(sb.client, sb.bucket);
        const { data, error } = await sb.client.storage
          .from(sb.bucket)
          .download("_auth/owner.json");
        if (data && !error) {
          const parsed = JSON.parse(await data.text()) as OwnerCredentialRecord;
          if (parsed?.salt && parsed?.hash) return parsed;
        }
      } catch {
        return null;
      }
      return null;
    }

    const authPath = getOwnerAuthLocalPath(dataRoot);
    if (!fs.existsSync(authPath)) return null;
    try {
      const parsed = JSON.parse(fs.readFileSync(authPath, "utf8")) as OwnerCredentialRecord;
      return parsed?.salt && parsed?.hash ? parsed : null;
    } catch {
      return null;
    }
  }

  async function writeClaimedOwner(record: OwnerCredentialRecord): Promise<boolean> {
    const serialized = JSON.stringify(record, null, 2);
    const sb = createSupabaseAdminClient();
    if (sb) {
      await ensureSupabaseBucket(sb.client, sb.bucket);
      const { error } = await sb.client.storage
        .from(sb.bucket)
        .upload("_auth/owner.json", Buffer.from(serialized, "utf8"), {
          contentType: "application/json",
          upsert: false,
        });
      return !error;
    }

    ensureLocalDirs();
    const authPath = getOwnerAuthLocalPath(dataRoot);
    try {
      const fd = fs.openSync(authPath, "wx", 0o600);
      try {
        fs.writeFileSync(fd, serialized, "utf8");
      } finally {
        fs.closeSync(fd);
      }
      return true;
    } catch {
      return false;
    }
  }

  async function resolveAuthState(): Promise<"env" | "claimed" | "unclaimed"> {
    if ((process.env.WEDDING_OWNER_PASSCODE ?? "").trim().length > 0) {
      return "env";
    }
    const claimed = await readClaimedOwner();
    return claimed ? "claimed" : "unclaimed";
  }

  function extractBearerToken(req: Request): string | null {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) return null;
    return header.slice("Bearer ".length).trim() || null;
  }

  function isAuthenticatedRequest(req: Request): boolean {
    const token = extractBearerToken(req);
    if (!token) return false;
    const payload = verifyHmacToken<{ role?: string; exp?: number }>(token, sessionSecret);
    return Boolean(payload && payload.role === "owner");
  }

  function requireOwnerAuth(req: Request, res: Response, next: NextFunction): void {
    if (!isAuthenticatedRequest(req)) {
      res.status(401).json({
        error: "Owner authentication required to modify ceremony videos or music.",
      });
      return;
    }
    next();
  }

  async function deleteStoredFileIfOwned(url?: string): Promise<void> {
    if (!url) return;
    const cfg = getSupabaseConfig();
    const sb = createSupabaseAdminClient();
    if (sb && cfg.url && url.startsWith(cfg.url)) {
      const marker = `/storage/v1/object/public/${cfg.bucket}/`;
      const idx = url.indexOf(marker);
      if (idx !== -1) {
        const objectPath = decodeURIComponent(url.slice(idx + marker.length).split("?")[0]);
        if (objectPath && !objectPath.startsWith("_auth/") && !objectPath.startsWith("config/")) {
          await sb.client.storage.from(sb.bucket).remove([objectPath]).catch(() => undefined);
        }
      }
      return;
    }

    if (url.startsWith("/uploads/media/")) {
      const relative = url.slice("/uploads/media/".length);
      const target = resolveInsideDir(uploadsDir, relative);
      if (target && fs.existsSync(target)) {
        fs.unlinkSync(target);
      }
    }
  }

  // Public: Read current ceremony overrides + storage status
  router.get("/config", async (_req: Request, res: Response) => {
    try {
      const cfg = getSupabaseConfig();
      const manifest = await readManifest();
      res.json({
        storageProvider: cfg.configured ? "supabase" : "local",
        cloudConfigured: cfg.configured,
        bucketName: cfg.bucket,
        vercelMissingCloudStorage: isVercelRuntime && !cfg.configured,
        overrides: manifest.overrides,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : "Failed to load ceremony media configuration.",
      });
    }
  });

  // Public: Check owner authentication mode & session validity
  router.get("/auth/status", async (req: Request, res: Response) => {
    try {
      const cfg = getSupabaseConfig();
      const authMode = await resolveAuthState();
      res.json({
        authMode,
        authenticated: isAuthenticatedRequest(req),
        storageProvider: cfg.configured ? "supabase" : "local",
        cloudConfigured: cfg.configured,
        bucketName: cfg.bucket,
        vercelMissingCloudStorage: isVercelRuntime && !cfg.configured,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : "Failed to inspect authentication status.",
      });
    }
  });

  // One-time first-run owner claim when WEDDING_OWNER_PASSCODE env var is not configured
  router.post("/auth/claim", async (req: Request, res: Response) => {
    try {
      const authMode = await resolveAuthState();
      if (authMode !== "unclaimed") {
        res.status(409).json({
          error: "Owner passcode is already configured. Please sign in instead.",
        });
        return;
      }
      const passcode = typeof req.body?.passcode === "string" ? req.body.passcode.trim() : "";
      if (passcode.length < 8 || passcode.length > 128) {
        res.status(400).json({
          error: "Choose a passcode between 8 and 128 characters.",
        });
        return;
      }

      const salt = crypto.randomBytes(16).toString("hex");
      const hash = scryptHash(passcode, salt);
      const claimed = await writeClaimedOwner({
        salt,
        hash,
        claimedAt: new Date().toISOString(),
      });
      if (!claimed) {
        res.status(409).json({ error: "Owner passcode was already claimed." });
        return;
      }

      const token = signHmacToken(
        { role: "owner", exp: Date.now() + TOKEN_TTL_MS },
        sessionSecret
      );
      res.status(201).json({ token, expiresInMs: TOKEN_TTL_MS, authMode: "claimed" });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : "Failed to set owner passcode.",
      });
    }
  });

  // Owner sign-in
  router.post("/auth/login", async (req: Request, res: Response) => {
    try {
      const passcode = typeof req.body?.passcode === "string" ? req.body.passcode.trim() : "";
      if (!passcode || passcode.length > 128) {
        res.status(400).json({ error: "Please enter the owner passcode." });
        return;
      }

      const envPasscode = (process.env.WEDDING_OWNER_PASSCODE ?? "").trim();
      if (envPasscode) {
        if (!timingSafeStringMatch(passcode, envPasscode)) {
          res.status(401).json({ error: "Invalid owner passcode." });
          return;
        }
      } else {
        const claimed = await readClaimedOwner();
        if (!claimed) {
          res.status(409).json({
            error: "No owner passcode configured yet. Set up your initial passcode first.",
          });
          return;
        }
        const computed = scryptHash(passcode, claimed.salt);
        if (!timingSafeStringMatch(computed, claimed.hash)) {
          res.status(401).json({ error: "Invalid owner passcode." });
          return;
        }
      }

      const token = signHmacToken(
        { role: "owner", exp: Date.now() + TOKEN_TTL_MS },
        sessionSecret
      );
      res.json({ token, expiresInMs: TOKEN_TTL_MS });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : "Failed to verify passcode.",
      });
    }
  });

  router.post("/auth/logout", (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Protected: Create signed upload session (Supabase direct PUT or local server PUT fallback)
  router.post("/upload-session", requireOwnerAuth, async (req: Request, res: Response) => {
    try {
      const { ceremonyId, mediaType, fileName, contentType, fileSize } = req.body ?? {};
      if (!isCeremonyKey(ceremonyId)) {
        res.status(400).json({ error: "Invalid ceremony identifier." });
        return;
      }
      if (mediaType !== "video" && mediaType !== "audio") {
        res.status(400).json({ error: "Invalid media type. Expected video or audio." });
        return;
      }
      if (typeof fileName !== "string" || typeof contentType !== "string") {
        res.status(400).json({ error: "File name and content type are required." });
        return;
      }

      const ext = deriveExtension(mediaType, contentType, fileName);
      if (!ext) {
        res.status(400).json({
          error:
            mediaType === "video"
              ? "Unsupported video format. Please upload MP4, WebM, or MOV."
              : "Unsupported audio format. Please upload MP3, WAV, OGG, or M4A.",
        });
        return;
      }

      const numericSize = typeof fileSize === "number" ? fileSize : 0;
      const maxSize = mediaType === "video" ? MAX_VIDEO_BYTES : MAX_AUDIO_BYTES;
      if (numericSize <= 0 || numericSize > maxSize) {
        const maxMb = Math.round(maxSize / (1024 * 1024));
        res.status(400).json({
          error: `File size must be greater than 0 and under ${maxMb} MB.`,
        });
        return;
      }

      const uniqueName = `${mediaType}-${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
      const storagePath = `ceremonies/${ceremonyId}/${uniqueName}`;
      const sb = createSupabaseAdminClient();

      if (sb) {
        await ensureSupabaseBucket(sb.client, sb.bucket);
        const { data, error } = await sb.client.storage
          .from(sb.bucket)
          .createSignedUploadUrl(storagePath, { upsert: true });

        if (error || !data?.signedUrl) {
          throw new Error(error?.message || "Failed to generate Supabase signed upload URL.");
        }

        const { data: pubData } = sb.client.storage.from(sb.bucket).getPublicUrl(storagePath);
        res.json({
          provider: "supabase",
          method: "PUT",
          uploadUrl: data.signedUrl,
          publicUrl: pubData.publicUrl,
          storagePath,
          headers: {
            "Content-Type": contentType.trim().split(";")[0],
          },
        });
        return;
      }

      if (isVercelRuntime) {
        res.status(503).json({
          error:
            "Persistent cloud storage is not configured on Vercel. Add SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and SUPABASE_STORAGE_BUCKET in Vercel Environment Variables.",
        });
        return;
      }

      // Local server fallback upload session (Node preview)
      const uploadToken = signHmacToken(
        {
          role: "owner-upload",
          ceremonyId,
          mediaType,
          uniqueName,
          maxSize,
          exp: Date.now() + UPLOAD_TOKEN_TTL_MS,
        },
        sessionSecret
      );

      res.json({
        provider: "local",
        method: "PUT",
        uploadUrl: `/api/media/local-upload/${encodeURIComponent(uploadToken)}`,
        publicUrl: `/uploads/media/${ceremonyId}/${uniqueName}`,
        storagePath: `${ceremonyId}/${uniqueName}`,
        headers: {
          "Content-Type": contentType.trim().split(";")[0],
        },
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : "Could not initiate media upload.",
      });
    }
  });

  // Protected: Local fallback binary upload target (when Supabase Storage is not configured)
  router.put(
    "/local-upload/:uploadToken",
    requireOwnerAuth,
    express.raw({
      type: ["video/*", "audio/*", "application/octet-stream"],
      limit: "155mb",
    }),
    (req: Request, res: Response) => {
      try {
        if (isVercelRuntime) {
          res.status(503).json({
            error: "Local filesystem uploads are disabled on Vercel. Configure Supabase Storage.",
          });
          return;
        }
        const uploadToken = req.params.uploadToken;
        const claims = verifyHmacToken<{
          role?: string;
          ceremonyId?: string;
          mediaType?: "video" | "audio";
          uniqueName?: string;
          maxSize?: number;
          exp?: number;
        }>(uploadToken, sessionSecret);

        if (
          !claims ||
          claims.role !== "owner-upload" ||
          !isCeremonyKey(claims.ceremonyId) ||
          !claims.uniqueName
        ) {
          res.status(401).json({ error: "Invalid or expired upload session." });
          return;
        }

        const body = req.body;
        if (!Buffer.isBuffer(body) || body.length === 0) {
          res.status(400).json({ error: "Uploaded file payload was empty." });
          return;
        }
        if (claims.maxSize && body.length > claims.maxSize) {
          res.status(413).json({ error: "Uploaded file exceeds size limit." });
          return;
        }

        ensureLocalDirs();
        const ceremonyDir = resolveInsideDir(uploadsDir, claims.ceremonyId);
        if (!ceremonyDir) {
          res.status(400).json({ error: "Invalid destination path." });
          return;
        }
        fs.mkdirSync(ceremonyDir, { recursive: true });

        const targetFile = resolveInsideDir(ceremonyDir, path.basename(claims.uniqueName));
        if (!targetFile) {
          res.status(400).json({ error: "Invalid upload filename." });
          return;
        }

        fs.writeFileSync(targetFile, body);
        res.status(200).json({
          ok: true,
          publicUrl: `/uploads/media/${claims.ceremonyId}/${path.basename(claims.uniqueName)}`,
        });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : "Failed to write uploaded media file.",
        });
      }
    }
  );

  // Protected: Save or remove per-ceremony media metadata & URLs
  router.post("/save", requireOwnerAuth, async (req: Request, res: Response) => {
    try {
      const {
        ceremonyId,
        videoUrl,
        audioUrl,
        musicLabel,
        mediaSource,
        isVideoPlaceholder,
        isAudioPlaceholder,
        removeVideo,
        removeAudio,
      } = req.body ?? {};

      if (!isCeremonyKey(ceremonyId)) {
        res.status(400).json({ error: "Invalid ceremony identifier." });
        return;
      }

      const cfg = getSupabaseConfig();
      const manifest = await readManifest();
      const current: CeremonyMediaOverride = { ...(manifest.overrides[ceremonyId] ?? {}) };
      const previousVideoUrl = current.videoUrl;
      const previousAudioUrl = current.audioUrl;

      if (removeVideo === true) {
        delete current.videoUrl;
        delete current.isVideoPlaceholder;
        if (previousVideoUrl) {
          await deleteStoredFileIfOwned(previousVideoUrl);
        }
      } else if (videoUrl !== undefined) {
        const cleanVideoUrl = sanitizeSafeMediaUrl(videoUrl, cfg.url);
        if (!cleanVideoUrl) {
          res.status(400).json({ error: "Invalid ceremony video URL." });
          return;
        }
        if (previousVideoUrl && previousVideoUrl !== cleanVideoUrl) {
          await deleteStoredFileIfOwned(previousVideoUrl);
        }
        current.videoUrl = cleanVideoUrl;
        current.isVideoPlaceholder = isVideoPlaceholder === true;
      }

      if (removeAudio === true) {
        delete current.audioUrl;
        delete current.isAudioPlaceholder;
        if (previousAudioUrl) {
          await deleteStoredFileIfOwned(previousAudioUrl);
        }
      } else if (audioUrl !== undefined) {
        const cleanAudioUrl = sanitizeSafeMediaUrl(audioUrl, cfg.url);
        if (!cleanAudioUrl) {
          res.status(400).json({ error: "Invalid ceremony audio URL." });
          return;
        }
        if (previousAudioUrl && previousAudioUrl !== cleanAudioUrl) {
          await deleteStoredFileIfOwned(previousAudioUrl);
        }
        current.audioUrl = cleanAudioUrl;
        current.isAudioPlaceholder = isAudioPlaceholder === true;
      }

      if (musicLabel !== undefined) {
        const cleanLabel = sanitizeText(musicLabel, 80);
        if (cleanLabel) {
          current.musicLabel = cleanLabel;
        } else {
          delete current.musicLabel;
        }
      }

      if (mediaSource !== undefined) {
        const cleanSource = sanitizeText(mediaSource, 160);
        if (cleanSource) {
          current.mediaSource = cleanSource;
        } else {
          delete current.mediaSource;
        }
      }

      const hasRemainingFields = Object.keys(current).some((k) => k !== "updatedAt");
      if (hasRemainingFields) {
        current.updatedAt = new Date().toISOString();
        manifest.overrides[ceremonyId] = current;
      } else {
        delete manifest.overrides[ceremonyId];
      }

      await writeManifest(manifest);
      res.json({ ok: true, overrides: manifest.overrides });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : "Failed to save ceremony media settings.",
      });
    }
  });

  // Protected: Reset one ceremony or all ceremonies to default sample fallbacks
  router.post("/reset", requireOwnerAuth, async (req: Request, res: Response) => {
    try {
      const { ceremonyId } = req.body ?? {};
      const manifest = await readManifest();

      if (ceremonyId !== undefined) {
        if (!isCeremonyKey(ceremonyId)) {
          res.status(400).json({ error: "Invalid ceremony identifier." });
          return;
        }
        const prev = manifest.overrides[ceremonyId];
        if (prev) {
          await deleteStoredFileIfOwned(prev.videoUrl);
          await deleteStoredFileIfOwned(prev.audioUrl);
          delete manifest.overrides[ceremonyId];
        }
      } else {
        for (const key of VALID_CEREMONIES) {
          const prev = manifest.overrides[key];
          if (prev) {
            await deleteStoredFileIfOwned(prev.videoUrl);
            await deleteStoredFileIfOwned(prev.audioUrl);
          }
        }
        manifest.overrides = {};
      }

      await writeManifest(manifest);
      res.json({ ok: true, overrides: manifest.overrides });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : "Failed to reset ceremony media.",
      });
    }
  });

  return { router, uploadsDir };
}
