import "./loadEnv";
import uploadRoutes from "./routes/upload";
import publishRoutes from "./routes/publish";
import songsRoutes from "./routes/songs";
import { pushSchemaToDatabase } from "./scripts/dbPush";
import express from "express";
import cors from "cors";
import http from "http";
import path from "path";
import type { Request, Response } from "express";

export function parseAllowedOrigins(raw?: string): string[] {
  if (!raw) return ["*"];
  const parsed = raw
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  return parsed.length > 0 ? parsed : ["*"];
}

export function buildCorsOptions(rawOrigins?: string): cors.CorsOptions {
  const allowedOrigins = parseAllowedOrigins(rawOrigins);
  return {
    origin: (origin, callback) => {
      // Allow non-browser requests (e.g. curl, mobile, server-to-server) or wildcard
      if (
        !origin ||
        allowedOrigins.includes("*") ||
        allowedOrigins.includes(origin)
      ) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  };
}

export const app = express();
const allowedOrigins = parseAllowedOrigins(process.env.ALLOWED_ORIGINS);
app.use(cors(buildCorsOptions(process.env.ALLOWED_ORIGINS)));
app.use(express.json());
app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")));

app.use("/", songsRoutes);
app.use("/", uploadRoutes);
app.use("/", publishRoutes);

app.get("/health", (_req: Request, res: Response) =>
  res.json({ status: "ok" }),
);

if (process.env.NODE_ENV !== "test") {
  const server = http.createServer(app);
  const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
    if (process.env.ALLOWED_ORIGINS) {
      console.log(`[CORS] Allowed origins: ${allowedOrigins.join(", ")}`);
    } else {
      console.log(
        "[CORS] ALLOWED_ORIGINS not set. Defaulting to allow all origins (*).",
      );
    }
    pushSchemaToDatabase().catch((err) => {
      console.error("Database table initialization notice:", err.message);
    });
  });
}

export default app;
