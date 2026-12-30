import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import type { AddressInfo } from "node:net";
import { app } from "../index";
import { pushSchemaToDatabase } from "../scripts/dbPush";
import prisma from "../utils/prisma";

let server: http.Server;
let baseUrl: string;

before(async () => {
  await pushSchemaToDatabase();
  server = http.createServer(app);
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve());
  });
  const addr = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
  await prisma.$disconnect();
  const testDbPath = path.resolve(process.cwd(), "test.db");
  if (fs.existsSync(testDbPath)) {
    fs.unlinkSync(testDbPath);
  }
});

test("GET /health returns status ok", async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.equal(res.status, 200);
  const body = (await res.json()) as { status: string };
  assert.equal(body.status, "ok");
});

test("GET /events returns JSON array payload", async () => {
  const res = await fetch(`${baseUrl}/events`);
  assert.equal(res.status, 200);
  const body = (await res.json()) as { data: unknown[] };
  assert.ok(Array.isArray(body.data));
});

test("POST /new-upload rejects missing audio file with 400", async () => {
  const res = await fetch(`${baseUrl}/new-upload`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "No Audio Track" }),
  });
  assert.equal(res.status, 400);
  const body = (await res.json()) as { success: boolean; error: string };
  assert.equal(body.success, false);
  assert.match(body.error, /Audio file is required/i);
});

test("GET /songs/:id returns 404 for unknown song ID", async () => {
  const res = await fetch(`${baseUrl}/songs/does-not-exist-id`);
  assert.equal(res.status, 404);
  const body = (await res.json()) as { success: boolean; error: string };
  assert.equal(body.success, false);
});

test("POST /songs/:id/play increments playCount for stored song", async () => {
  const id = `song-test-${Date.now()}`;
  await prisma.song.create({
    data: {
      id,
      title: "Stellar Test Song",
      artist: "Test Artist",
      audioUrl: "https://example.com/audio.mp3",
      genre: "Electronic",
      duration: 120,
      price: 0,
      published: false,
    },
  });

  const getRes = await fetch(`${baseUrl}/songs/${id}`);
  assert.equal(getRes.status, 200);
  const getBody = (await getRes.json()) as {
    success: boolean;
    data: { id: string; playCount: number };
  };
  assert.equal(getBody.data.playCount, 0);

  const playRes = await fetch(`${baseUrl}/songs/${id}/play`, {
    method: "POST",
  });
  assert.equal(playRes.status, 200);
  const playBody = (await playRes.json()) as {
    success: boolean;
    data: { playCount: number };
  };
  assert.equal(playBody.data.playCount, 1);

  await prisma.song.delete({ where: { id } });
});
