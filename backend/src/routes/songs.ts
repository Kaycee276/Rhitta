import express from "express";
import type { Request, Response } from "express";
import prisma from "../utils/prisma";
import {
  fetchOnChainSongs,
  recordPlayOnChain,
} from "../services/stellar/stellarService";
import { STELLAR_CONTRACT_ID } from "../services/stellar/stellarConfig";

const router = express.Router();

interface ApiSong {
  id: string;
  title: string;
  artist: string;
  artistId: string;
  genre: string;
  coverArt: string;
  audioUrl: string;
  duration: number;
  price: string;
  playCount: number;
  published: boolean;
  contractId: string;
  releaseDate: string;
}

function serializeDbSong(song: {
  id: string;
  title: string;
  artist: string | null;
  artistId: string | null;
  genre: string | null;
  coverArt: string | null;
  audioUrl: string;
  duration: number;
  price: number;
  playCount: number;
  published: boolean;
  releaseDate: string | null;
  createdAt: Date;
}): ApiSong {
  return {
    id: song.id,
    title: song.title,
    artist: song.artist || "Unknown Artist",
    artistId: song.artistId || "",
    genre: song.genre || "General",
    coverArt: song.coverArt || "",
    audioUrl: song.audioUrl,
    duration: song.duration,
    price: String(song.price ?? 0),
    playCount: song.playCount ?? 0,
    published: song.published,
    contractId: STELLAR_CONTRACT_ID,
    releaseDate: song.releaseDate || song.createdAt.toISOString().split("T")[0],
  };
}

router.get("/songs", async (req: Request, res: Response) => {
  try {
    const genre =
      typeof req.query.genre === "string" ? req.query.genre.trim() : "";
    const search =
      typeof req.query.search === "string"
        ? req.query.search.trim().toLowerCase()
        : "";

    const dbSongs = await prisma.song.findMany({
      orderBy: { createdAt: "desc" },
    });

    let songs: ApiSong[] = dbSongs.map(serializeDbSong);

    // If database is empty, attempt to hydrate catalog from on-chain Soroban storage
    if (songs.length === 0) {
      try {
        const onChain = await fetchOnChainSongs();
        songs = onChain.map((s) => ({
          id: s.id,
          title: s.title,
          artist: s.artistName,
          artistId: s.artist,
          genre: s.genre,
          coverArt: s.coverArt,
          audioUrl: s.audioUrl,
          duration: s.duration,
          price: String(s.price),
          playCount: s.playCount,
          published: true,
          contractId: STELLAR_CONTRACT_ID,
          releaseDate: new Date().toISOString().split("T")[0],
        }));
      } catch (chainErr) {
        console.warn("[Songs] Could not read on-chain catalog:", chainErr);
      }
    }

    if (genre && genre.toLowerCase() !== "all") {
      songs = songs.filter(
        (s) => s.genre.toLowerCase() === genre.toLowerCase(),
      );
    }

    if (search) {
      songs = songs.filter(
        (s) =>
          s.title.toLowerCase().includes(search) ||
          s.artist.toLowerCase().includes(search) ||
          s.genre.toLowerCase().includes(search),
      );
    }

    res.json({ success: true, data: songs, total: songs.length });
  } catch (error) {
    console.error("Error fetching songs:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch songs",
    });
  }
});

router.get("/songs/:id", async (req: Request, res: Response) => {
  try {
    const song = await prisma.song.findUnique({
      where: { id: req.params.id },
    });

    if (!song) {
      return res.status(404).json({
        success: false,
        error: "Song not found",
      });
    }

    res.json({ success: true, data: serializeDbSong(song) });
  } catch (error) {
    console.error("Error fetching song:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch song",
    });
  }
});

router.post("/songs/:id/play", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const existing = await prisma.song.findUnique({ where: { id } });

    if (!existing) {
      return res.status(404).json({
        success: false,
        error: "Song not found",
      });
    }

    const updated = await prisma.song.update({
      where: { id },
      data: { playCount: { increment: 1 } },
    });

    // Fire-and-forget on-chain play recording when published and signer is configured
    if (existing.published) {
      recordPlayOnChain(id).catch((err) => {
        console.warn(`[Stellar] Background record_play failed for ${id}:`, err);
      });
    }

    res.json({
      success: true,
      data: {
        id: updated.id,
        playCount: updated.playCount,
      },
    });
  } catch (error) {
    console.error("Error recording song play:", error);
    res.status(500).json({
      success: false,
      error: "Failed to record song play",
    });
  }
});

export default router;
