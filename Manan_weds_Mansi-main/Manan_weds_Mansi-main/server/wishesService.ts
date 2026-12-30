import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import express, { type Request, type Response, type Router } from "express";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getDataRoot } from "./mediaService.ts";

export interface StoredWishRecord {
  id: string;
  name: string;
  countryCode: string;
  mobileNumber: string;
  wish: string;
  createdAt: string;
}

export interface PublicWishRecord {
  id: string;
  name: string;
  wish: string;
  createdAt: string;
}

interface WishesManifestFile {
  version: 1;
  wishes: StoredWishRecord[];
}

export interface WishesRouterOptions {
  dataDir?: string;
}

const WISHES_OBJECT_PATH = "wishes/wishes.json";
const MAX_STORED_WISHES = 500;
const PUBLIC_WISH_LIMIT = 50;

function getWishesLocalPath(dataRoot: string): string {
  const resolvedBase = path.resolve(dataRoot);
  const candidate = path.resolve(resolvedBase, "wishes.json");
  if (!candidate.startsWith(resolvedBase + path.sep)) {
    throw new Error("Invalid wishes storage path.");
  }
  return candidate;
}

function getSupabaseWishesConfig(): {
  url: string;
  serviceRoleKey: string;
  bucket: string;
  configured: boolean;
} {
  const url = (process.env.SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
  const bucket = (process.env.SUPABASE_WISHES_BUCKET ?? "wedding-wishes").trim() || "wedding-wishes";
  return {
    url,
    serviceRoleKey,
    bucket,
    configured: Boolean(url && serviceRoleKey),
  };
}

function createSupabaseWishesClient(): { client: SupabaseClient; bucket: string } | null {
  const cfg = getSupabaseWishesConfig();
  if (!cfg.configured) return null;
  const client = createClient(cfg.url, cfg.serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return { client, bucket: cfg.bucket };
}

async function ensurePrivateBucket(client: SupabaseClient, bucket: string): Promise<void> {
  const { data: existing, error: getErr } = await client.storage.getBucket(bucket);
  if (existing && !getErr) return;
  const { error: createErr } = await client.storage.createBucket(bucket, {
    public: false,
    fileSizeLimit: 2 * 1024 * 1024,
  });
  if (createErr && !/already exists/i.test(createErr.message)) {
    throw new Error(`Could not initialize private wishes bucket "${bucket}": ${createErr.message}`);
  }
}

function sanitizePublicWish(entry: StoredWishRecord): PublicWishRecord {
  return {
    id: entry.id,
    name: entry.name,
    wish: entry.wish,
    createdAt: entry.createdAt,
  };
}

function normalizeControlChars(input: string): string {
  let out = "";
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    if ((code >= 32 && code !== 127) || code === 9 || code === 10) {
      out += input[i];
    }
  }
  return out.trim();
}

export function validateWishSubmission(body: unknown):
  | {
      ok: true;
      data: {
        name: string;
        countryCode: string;
        mobileNumber: string;
        wish: string;
      };
    }
  | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Invalid request payload." };
  }

  const raw = body as Record<string, unknown>;
  const name = typeof raw.name === "string" ? normalizeControlChars(raw.name).replace(/\s+/g, " ") : "";
  const countryCode = typeof raw.countryCode === "string" ? raw.countryCode.trim() : "";
  const rawMobile = typeof raw.mobileNumber === "string" ? raw.mobileNumber.trim() : "";
  const wish = typeof raw.wish === "string" ? normalizeControlChars(raw.wish) : "";

  if (name.length < 2 || name.length > 80) {
    return { ok: false, error: "Please enter your name (2 to 80 characters)." };
  }

  if (!/^\+\d{1,4}$/.test(countryCode)) {
    return { ok: false, error: "Please select a valid country code (e.g. +91)." };
  }

  const cleanedDigits = rawMobile.replace(/[\s\-().]/g, "");
  if (!/^\d{6,15}$/.test(cleanedDigits) || /^0+$/.test(cleanedDigits)) {
    return {
      ok: false,
      error: "Please enter a valid mobile number (6 to 15 digits).",
    };
  }

  if (wish.length < 3 || wish.length > 500) {
    return { ok: false, error: "Please write your wishes (3 to 500 characters)." };
  }

  if (/<\s*script|javascript:/i.test(wish) || /<\s*script|javascript:/i.test(name)) {
    return { ok: false, error: "Unsupported characters detected in your message." };
  }

  return {
    ok: true,
    data: {
      name,
      countryCode,
      mobileNumber: cleanedDigits,
      wish,
    },
  };
}

export function createWishesRouter(options: WishesRouterOptions = {}): {
  router: Router;
} {
  const router = express.Router();
  const dataRoot = getDataRoot(options.dataDir);
  const isVercelRuntime = process.env.VERCEL === "1";

  const ensureLocalDir = () => {
    fs.mkdirSync(dataRoot, { recursive: true });
  };

  async function readWishes(): Promise<StoredWishRecord[]> {
    const sb = createSupabaseWishesClient();
    if (sb) {
      try {
        await ensurePrivateBucket(sb.client, sb.bucket);
        const { data, error } = await sb.client.storage
          .from(sb.bucket)
          .download(WISHES_OBJECT_PATH);
        if (data && !error) {
          const parsed = JSON.parse(await data.text()) as Partial<WishesManifestFile>;
          if (Array.isArray(parsed?.wishes)) {
            return parsed.wishes;
          }
        }
      } catch {
        return [];
      }
      return [];
    }

    if (isVercelRuntime) {
      return [];
    }

    const localPath = getWishesLocalPath(dataRoot);
    if (!fs.existsSync(localPath)) {
      return [];
    }
    try {
      const parsed = JSON.parse(fs.readFileSync(localPath, "utf8")) as Partial<WishesManifestFile>;
      return Array.isArray(parsed?.wishes) ? parsed.wishes : [];
    } catch {
      return [];
    }
  }

  async function writeWishes(wishes: StoredWishRecord[]): Promise<void> {
    const manifest: WishesManifestFile = {
      version: 1,
      wishes: wishes.slice(0, MAX_STORED_WISHES),
    };
    const serialized = JSON.stringify(manifest, null, 2);

    const sb = createSupabaseWishesClient();
    if (sb) {
      await ensurePrivateBucket(sb.client, sb.bucket);
      const { error } = await sb.client.storage
        .from(sb.bucket)
        .upload(WISHES_OBJECT_PATH, Buffer.from(serialized, "utf8"), {
          contentType: "application/json",
          upsert: true,
        });
      if (error) {
        throw new Error(`Failed to save wedding wishes to Supabase Storage: ${error.message}`);
      }
      return;
    }

    if (isVercelRuntime) {
      throw new Error(
        "Wishes backend storage is not configured on Vercel. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel Environment Variables."
      );
    }

    ensureLocalDir();
    fs.writeFileSync(getWishesLocalPath(dataRoot), serialized, "utf8");
  }

  // Public: Fetch recently saved wishes (never exposing private mobile numbers)
  router.get("/", async (_req: Request, res: Response) => {
    try {
      const cfg = getSupabaseWishesConfig();
      const persistenceReady = cfg.configured || !isVercelRuntime;
      if (!persistenceReady) {
        res.json({
          storageProvider: "unconfigured",
          cloudConfigured: false,
          persistenceReady: false,
          wishes: [],
        });
        return;
      }

      const wishes = await readWishes();
      res.json({
        storageProvider: cfg.configured ? "supabase" : "local",
        cloudConfigured: cfg.configured,
        persistenceReady: true,
        wishes: wishes.slice(0, PUBLIC_WISH_LIMIT).map(sanitizePublicWish),
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : "Failed to load wedding wishes.",
      });
    }
  });

  // Public: Submit a new wedding wish (stores mobile number privately on server only)
  router.post("/", async (req: Request, res: Response) => {
    try {
      const cfg = getSupabaseWishesConfig();
      if (isVercelRuntime && !cfg.configured) {
        res.status(503).json({
          code: "STORAGE_UNCONFIGURED",
          error:
            "Persistent storage is not configured on this deployment. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel Environment Variables to store wishes.",
        });
        return;
      }

      const validation = validateWishSubmission(req.body);
      if (!validation.ok) {
        res.status(400).json({ error: validation.error });
        return;
      }

      const newEntry: StoredWishRecord = {
        id: `wish-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`,
        name: validation.data.name,
        countryCode: validation.data.countryCode,
        mobileNumber: validation.data.mobileNumber,
        wish: validation.data.wish,
        createdAt: new Date().toISOString(),
      };

      const existing = await readWishes();
      const updated = [newEntry, ...existing].slice(0, MAX_STORED_WISHES);
      await writeWishes(updated);

      res.status(201).json({
        ok: true,
        storageProvider: cfg.configured ? "supabase" : "local",
        wish: sanitizePublicWish(newEntry),
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : "Failed to save your wishes. Please try again.",
      });
    }
  });

  return { router };
}
