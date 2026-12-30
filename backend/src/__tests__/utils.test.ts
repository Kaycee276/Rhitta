import test from "node:test";
import assert from "node:assert/strict";
import { Keypair } from "@stellar/stellar-sdk";
import { formatDate } from "../utils/formatDate";
import { generateFileName } from "../utils/generateFileName";
import { parseAllowedOrigins, buildCorsOptions } from "../index";
import {
  getBackendKeypair,
  getConfiguredBackendKeypair,
} from "../services/stellar/stellarConfig";

test("formatDate converts ISO strings into millisecond timestamps", () => {
  const iso = "2026-01-15T12:00:00.000Z";
  assert.equal(formatDate(iso), Date.parse(iso));
});

test("generateFileName preserves extension and prefix", () => {
  const generated = generateFileName("my-track.mp3", "audio");
  assert.match(generated, /^audio-\d+-[a-z0-9]+\.mp3$/);
});

test("parseAllowedOrigins falls back to wildcard when unset or blank", () => {
  assert.deepEqual(parseAllowedOrigins(undefined), ["*"]);
  assert.deepEqual(parseAllowedOrigins(""), ["*"]);
  assert.deepEqual(parseAllowedOrigins("   ,  "), ["*"]);
});

test("parseAllowedOrigins trims and splits comma-separated origins", () => {
  assert.deepEqual(
    parseAllowedOrigins(" https://rhitta.vercel.app , http://localhost:4444 "),
    ["https://rhitta.vercel.app", "http://localhost:4444"],
  );
});

test("buildCorsOptions enforces configured origin allow-list", async () => {
  const opts = buildCorsOptions("https://rhitta.vercel.app");
  assert.equal(typeof opts.origin, "function");
  const originFn = opts.origin as (
    origin: string | undefined,
    cb: (err: Error | null, allow?: boolean) => void,
  ) => void;

  const checkOrigin = (origin: string | undefined) =>
    new Promise<boolean | undefined>((resolve, reject) => {
      originFn(origin, (err, allow) => {
        if (err) reject(err);
        else resolve(allow);
      });
    });

  assert.equal(await checkOrigin("https://rhitta.vercel.app"), true);
  assert.equal(await checkOrigin(undefined), true);
  assert.equal(await checkOrigin("https://malicious.example.com"), false);
});

test("getConfiguredBackendKeypair validates STELLAR_SECRET_KEY", () => {
  const prev = process.env.STELLAR_SECRET_KEY;
  try {
    delete process.env.STELLAR_SECRET_KEY;
    assert.equal(getConfiguredBackendKeypair(), null);
    assert.throws(() => getBackendKeypair(), /STELLAR_SECRET_KEY/);

    const randomKeypair = Keypair.random();
    process.env.STELLAR_SECRET_KEY = randomKeypair.secret();
    const loaded = getConfiguredBackendKeypair();
    assert.ok(loaded);
    assert.equal(loaded.publicKey(), randomKeypair.publicKey());
  } finally {
    if (prev === undefined) {
      delete process.env.STELLAR_SECRET_KEY;
    } else {
      process.env.STELLAR_SECRET_KEY = prev;
    }
  }
});
