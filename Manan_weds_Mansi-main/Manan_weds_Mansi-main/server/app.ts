import express, { type Express } from "express";
import { createMediaRouter, type MediaRouterOptions } from "./mediaService.ts";
import { createWishesRouter } from "./wishesService.ts";

export function createApp(options: MediaRouterOptions = {}): Express {
  const app = express();
  app.disable("x-powered-by");

  // Strict JSON parsing for metadata, wishes & auth routes
  app.use(express.json({ limit: "1mb" }));

  const { router, uploadsDir } = createMediaRouter(options);
  const { router: wishesRouter } = createWishesRouter({ dataDir: options.dataDir });

  // Serve locally uploaded preview media with HTTP Range support for video seeking
  app.use(
    "/uploads/media",
    express.static(uploadsDir, {
      acceptRanges: true,
      maxAge: "1h",
    })
  );

  app.use("/api/media", router);
  app.use("/api/wishes", wishesRouter);

  return app;
}
