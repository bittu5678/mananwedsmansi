// @vitest-environment node
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../../server/app";

describe("Express Media Storage & Owner Authentication API", () => {
  let tmpDataDir: string;
  let server: http.Server;
  let baseUrl: string;
  let ownerToken: string;

  beforeAll(async () => {
    delete process.env.WEDDING_OWNER_PASSCODE;
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;

    tmpDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "wedding-media-test-"));
    const app = createApp({
      dataDir: tmpDataDir,
      sessionSecret: "test-session-secret-only",
    });

    await new Promise<void>((resolve) => {
      server = app.listen(0, "127.0.0.1", () => {
        const addr = server.address();
        if (addr && typeof addr === "object") {
          baseUrl = `http://127.0.0.1:${addr.port}`;
        }
        resolve();
      });
    });
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    fs.rmSync(tmpDataDir, { recursive: true, force: true });
  });

  it("blocks unauthenticated mutations and supports first-run owner claim + login", async () => {
    const unauthSave = await fetch(`${baseUrl}/api/media/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ceremonyId: "haldi", musicLabel: "Hijack" }),
    });
    expect(unauthSave.status).toBe(401);

    const statusBefore = await fetch(`${baseUrl}/api/media/auth/status`).then((r) => r.json());
    expect(statusBefore.authMode).toBe("unclaimed");
    expect(statusBefore.authenticated).toBe(false);

    const claimRes = await fetch(`${baseUrl}/api/media/auth/claim`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode: "royal-secret-2026" }),
    });
    expect(claimRes.status).toBe(201);
    const claimBody = (await claimRes.json()) as { token: string };
    expect(claimBody.token).toBeTruthy();

    // Duplicate claim must fail
    const secondClaim = await fetch(`${baseUrl}/api/media/auth/claim`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode: "another-secret" }),
    });
    expect(secondClaim.status).toBe(409);

    // Wrong login fails
    const badLogin = await fetch(`${baseUrl}/api/media/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode: "wrong-passcode" }),
    });
    expect(badLogin.status).toBe(401);

    // Valid login succeeds
    const goodLogin = await fetch(`${baseUrl}/api/media/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode: "royal-secret-2026" }),
    });
    expect(goodLogin.status).toBe(200);
    ownerToken = ((await goodLogin.json()) as { token: string }).token;
  });

  it("uploads and persists MP4 & MP3 for one ceremony independently, rejects unsafe URLs, and resets cleanly", async () => {
    // Reject unsafe javascript: URL
    const unsafeSave = await fetch(`${baseUrl}/api/media/save`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        ceremonyId: "haldi",
        videoUrl: "javascript:alert(1)",
      }),
    });
    expect(unsafeSave.status).toBe(400);

    // Request signed upload session for Haldi MP4
    const fakeMp4 = Buffer.from("ftypmp42-sample-binary-payload");
    const sessionRes = await fetch(`${baseUrl}/api/media/upload-session`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        ceremonyId: "haldi",
        mediaType: "video",
        fileName: "haldi-film.mp4",
        contentType: "video/mp4",
        fileSize: fakeMp4.length,
      }),
    });
    expect(sessionRes.status).toBe(200);
    const session = (await sessionRes.json()) as {
      uploadUrl: string;
      publicUrl: string;
    };

    const putRes = await fetch(`${baseUrl}${session.uploadUrl}`, {
      method: "PUT",
      headers: {
        "Content-Type": "video/mp4",
        Authorization: `Bearer ${ownerToken}`,
      },
      body: fakeMp4,
    });
    expect(putRes.status).toBe(200);

    // Verify uploaded file is served cleanly over HTTP
    const servedRes = await fetch(`${baseUrl}${session.publicUrl}`);
    expect(servedRes.status).toBe(200);

    // Save Haldi override
    const saveRes = await fetch(`${baseUrl}/api/media/save`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        ceremonyId: "haldi",
        videoUrl: session.publicUrl,
        isVideoPlaceholder: false,
        mediaSource: "Family Film Studio",
      }),
    });
    expect(saveRes.status).toBe(200);

    const cfg = await fetch(`${baseUrl}/api/media/config`).then((r) => r.json());
    expect(cfg.overrides.haldi.videoUrl).toBe(session.publicUrl);
    expect(cfg.overrides.haldi.isVideoPlaceholder).toBe(false);
    expect(cfg.overrides.mehendi).toBeUndefined();

    // Reset Haldi back to defaults
    const resetRes = await fetch(`${baseUrl}/api/media/reset`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({ ceremonyId: "haldi" }),
    });
    expect(resetRes.status).toBe(200);
    const resetBody = (await resetRes.json()) as { overrides: Record<string, unknown> };
    expect(resetBody.overrides.haldi).toBeUndefined();
  });

  it("validates, persists wishes privately on /api/wishes, and never exposes mobile numbers publicly", async () => {
    // Reject invalid mobile number and script payloads
    const invalidMobileRes = await fetch(`${baseUrl}/api/wishes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Asha Aunty",
        countryCode: "+91",
        mobileNumber: "123",
        wish: "Blessings to the couple!",
      }),
    });
    expect(invalidMobileRes.status).toBe(400);

    const scriptRes = await fetch(`${baseUrl}/api/wishes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Guest",
        countryCode: "+91",
        mobileNumber: "9876543210",
        wish: "<script>alert(1)</script> Best wishes",
      }),
    });
    expect(scriptRes.status).toBe(400);

    // Valid wish persists cleanly and strips mobile number from response
    const validRes = await fetch(`${baseUrl}/api/wishes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Suresh Mama",
        countryCode: "+91",
        mobileNumber: "98765-43210",
        wish: "Wishing Vikram and Anjali lifelong harmony and joy!",
      }),
    });
    expect(validRes.status).toBe(201);
    const postPayloadText = await validRes.text();
    expect(postPayloadText).not.toContain("9876543210");
    expect(postPayloadText).not.toContain("+91");

    // GET /api/wishes returns public wish without leaking mobile number
    const getRes = await fetch(`${baseUrl}/api/wishes`);
    expect(getRes.status).toBe(200);
    const getPayloadText = await getRes.text();
    expect(getPayloadText).toContain("Suresh Mama");
    expect(getPayloadText).toContain("Wishing Vikram and Anjali lifelong harmony and joy!");
    expect(getPayloadText).not.toContain("9876543210");
    expect(getPayloadText).not.toContain("mobileNumber");

    // Verify private number WAS actually saved on server storage
    const storedFile = JSON.parse(
      fs.readFileSync(path.join(tmpDataDir, "wishes.json"), "utf8")
    ) as { wishes: Array<{ name: string; countryCode: string; mobileNumber: string }> };
    expect(storedFile.wishes[0].name).toBe("Suresh Mama");
    expect(storedFile.wishes[0].countryCode).toBe("+91");
    expect(storedFile.wishes[0].mobileNumber).toBe("9876543210");
  });

  it("refuses to fake-save wishes on Vercel when Supabase Storage is unconfigured", async () => {
    const prevVercel = process.env.VERCEL;
    process.env.VERCEL = "1";
    try {
      const vercelApp = createApp({ dataDir: tmpDataDir });
      const vercelServer = await new Promise<http.Server>((resolve) => {
        const srv = vercelApp.listen(0, "127.0.0.1", () => resolve(srv));
      });
      try {
        const addr = vercelServer.address();
        const url =
          addr && typeof addr === "object" ? `http://127.0.0.1:${addr.port}` : "";
        const res = await fetch(`${url}/api/wishes`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "Kavita",
            countryCode: "+91",
            mobileNumber: "9811122334",
            wish: "Heartfelt congratulations!",
          }),
        });
        expect(res.status).toBe(503);
        const body = (await res.json()) as { code?: string };
        expect(body.code).toBe("STORAGE_UNCONFIGURED");
      } finally {
        await new Promise<void>((resolve) => vercelServer.close(() => resolve()));
      }
    } finally {
      if (prevVercel === undefined) {
        delete process.env.VERCEL;
      } else {
        process.env.VERCEL = prevVercel;
      }
    }
  });
});
