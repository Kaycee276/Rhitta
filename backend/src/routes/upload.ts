import "../loadEnv.ts";
import type { ReceivedSong } from "../types/types.ts";
import { publishSong } from "../services/stellar/stellarService.ts";
import { uploadMediaFile } from "../utils/uploadFile.ts";
import { getAudioDuration } from "../utils/getAudioDuration.ts";
import { generateFileName } from "../utils/generateFileName.ts";
import { markSongAsPublished } from "../services/stellar/publishSongsFromDatabase.ts";
import { formatDate } from "../utils/formatDate.ts";
import express from "express";
import type { Request, Response } from "express";
import multer from "multer";
import prisma from "../utils/prisma.ts";

const router = express.Router();

const receivedSongs: ReceivedSong[] = [];
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

router.post(
  "/new-upload",
  upload.fields([
    { name: "audioFile", maxCount: 1 },
    { name: "coverArtFile", maxCount: 1 },
  ]),
  async (req: Request, res: Response) => {
    try {
      const files = req.files as {
        [fieldname: string]: Express.Multer.File[];
      };
      const payload = req.body || {};

      const audioFile = files?.audioFile?.[0];
      const coverArtFile = files?.coverArtFile?.[0];

      // Validate required fields
      if (!audioFile) {
        return res.status(400).json({
          success: false,
          error: "Audio file is required",
        });
      }

      if (!payload.title) {
        return res.status(400).json({
          success: false,
          error: "Title is required",
        });
      }

      const audioFileName = generateFileName(audioFile.originalname, "audio");
      const coverArtFileName = coverArtFile
        ? generateFileName(coverArtFile.originalname, "cover")
        : null;

      const [audioUploadResult, coverArtUploadResult] = await Promise.all([
        uploadMediaFile(audioFile, "songs", audioFileName),
        coverArtFile
          ? uploadMediaFile(coverArtFile, "covers", coverArtFileName!)
          : Promise.resolve({ path: "", url: "", error: null }),
      ]);

      if (audioUploadResult.error) {
        const msg =
          audioUploadResult.error instanceof Error
            ? audioUploadResult.error.message
            : String(audioUploadResult.error);
        throw new Error(`Audio upload failed: ${msg}`);
      }
      if (coverArtUploadResult.error) {
        const msg =
          coverArtUploadResult.error instanceof Error
            ? coverArtUploadResult.error.message
            : String(coverArtUploadResult.error);
        throw new Error(`Cover art upload failed: ${msg}`);
      }

      let duration = 0;
      try {
        duration = await getAudioDuration(audioFile);
      } catch (error) {
        console.error("Error getting audio duration:", error);
      }

      const songId = payload.id || `song-${Date.now()}`;

      const insertedSong = await prisma.song.create({
        data: {
          id: songId,
          title: payload.title,
          artist: payload.artist || null,
          artistId: payload.artistId || null,
          genre: payload.genre || null,
          coverArt: coverArtUploadResult.url || null,
          audioUrl: audioUploadResult.url,
          duration,
          price: Number(payload.price) || 0,
          releaseDate: payload.releaseDate || null,
          metadata:
            typeof payload.metadata === "object"
              ? JSON.stringify(payload.metadata)
              : payload.metadata || null,
        },
      });

      let publishedOnChain = false;
      let txHash: string | undefined;
      let onChainError: string | undefined;

      if (insertedSong) {
        try {
          const publishResult = await publishSong({
            id: insertedSong.id,
            title: insertedSong.title,
            artist: insertedSong.artist || undefined,
            artist_id: insertedSong.artistId || undefined,
            cover_art: insertedSong.coverArt || undefined,
            audio_url: insertedSong.audioUrl,
            genre: insertedSong.genre || undefined,
            duration: insertedSong.duration,
            price: insertedSong.price,
          });
          if (publishResult.success) {
            await markSongAsPublished(insertedSong.id);
            publishedOnChain = true;
            txHash = publishResult.txHash;
          } else {
            onChainError = publishResult.error;
          }
        } catch (err) {
          onChainError =
            err instanceof Error ? err.message : "On-chain publication failed";
          console.error(
            `Stored song ${insertedSong.id} in DB, but Soroban publish failed:`,
            err,
          );
        }
      }

      const receivedSong: ReceivedSong = {
        id: songId,
        title: payload.title,
        artist: payload.artist,
        artistId: payload.artistId,
        duration,
        audioUrl: audioUploadResult.url,
        coverArt: coverArtUploadResult.url,
        genre: payload.genre,
        receivedAt: formatDate(new Date().toISOString()),
      };
      receivedSongs.push(receivedSong);

      console.log("Song successfully stored:", insertedSong);

      res.status(200).json({
        success: true,
        ok: true,
        publishedOnChain,
        txHash,
        onChainError,
        message: publishedOnChain
          ? "Song uploaded, stored, and published on Stellar"
          : "Song uploaded and stored (pending on-chain publication)",
        data: insertedSong,
        song: insertedSong,
        total: 1,
      });
    } catch (error) {
      console.error("Error in /new-upload:", error);
      res.status(500).json({
        success: false,
        ok: false,
        error: error instanceof Error ? error.message : "Upload failed",
        total: 0,
      });
    }
  },
);

router.get("/events", (_req: Request, res: Response) => {
  res.json({ data: receivedSongs });
});

export default router;
