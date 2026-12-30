/* Typed API client for Rhitta backend song catalog, uploads, and playback events. */
import type { Song } from "../types";

export type UploadPayload = {
  id: string;
  title?: string;
  artist?: string;
  artistId?: string;
  genre?: string;
  price?: string;
  coverArt?: string;
  coverArtFile?: File;
  audioUrl?: string;
  audioFile?: File;
};

export type ReceivedSong = {
  id: string;
  title?: string;
  artist?: string;
  artistId?: string;
  coverArt?: string;
  audioUrl?: string;
  genre?: string;
  price?: string | number;
  duration?: number;
  playCount?: number;
  contractId?: string;
  releaseDate?: string;
  receivedAt?: number;
};

export type UploadResponse = {
  ok: boolean;
  success?: boolean;
  publishedOnChain?: boolean;
  txHash?: string;
  onChainError?: string;
  total: number;
  song?: ReceivedSong;
  data?: ReceivedSong;
  error?: string;
  message?: string;
};

const DEFAULT_BASE =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_BACKEND_API_URL ||
  "http://localhost:4000";

function getBase(baseUrl?: string) {
  return (baseUrl || DEFAULT_BASE).replace(/\/$/, "");
}

export async function fetchSongs(options?: {
  genre?: string;
  search?: string;
  baseUrl?: string;
  signal?: AbortSignal;
}): Promise<Song[]> {
  const params = new URLSearchParams();
  if (options?.genre && options.genre !== "All") {
    params.set("genre", options.genre);
  }
  if (options?.search) {
    params.set("search", options.search);
  }

  const query = params.toString() ? `?${params.toString()}` : "";
  const url = `${getBase(options?.baseUrl)}/songs${query}`;
  const res = await fetch(url, { signal: options?.signal });
  if (!res.ok) {
    throw new Error(`Failed to load songs (${res.status})`);
  }
  const json = (await res.json()) as {
    success?: boolean;
    data?: Array<Partial<Song> & { id: string }>;
  };

  return (json.data || []).map((item) => ({
    id: item.id,
    title: item.title || item.id,
    artist: item.artist || "Unknown Artist",
    artistId: item.artistId || "",
    duration: typeof item.duration === "number" ? item.duration : 0,
    coverArt: item.coverArt || "",
    audioUrl: item.audioUrl || "",
    playCount: typeof item.playCount === "number" ? item.playCount : 0,
    listenerCount:
      typeof item.listenerCount === "number" ? item.listenerCount : 0,
    price: item.price !== undefined ? String(item.price) : "0",
    contractId: item.contractId,
    likes: typeof item.likes === "number" ? item.likes : 0,
    isLiked: false,
    releaseDate: item.releaseDate || new Date().toISOString().split("T")[0],
    genre: item.genre || "General",
  }));
}

export async function recordSongPlay(
  songId: string,
  options?: { baseUrl?: string; signal?: AbortSignal },
): Promise<{ playCount?: number }> {
  const url = `${getBase(options?.baseUrl)}/songs/${encodeURIComponent(songId)}/play`;
  const res = await fetch(url, {
    method: "POST",
    signal: options?.signal,
  });
  if (!res.ok) {
    return {};
  }
  const json = (await res.json()) as { data?: { playCount?: number } };
  return { playCount: json.data?.playCount };
}

export async function uploadSong(
  payload: UploadPayload,
  options?: { baseUrl?: string; signal?: AbortSignal },
): Promise<UploadResponse> {
  const url = `${getBase(options?.baseUrl)}/new-upload`;
  const hasFiles = !!(payload.coverArtFile || payload.audioFile);

  try {
    let res: Response;
    if (hasFiles) {
      const fd = new FormData();
      fd.append("id", payload.id);
      if (payload.title) fd.append("title", String(payload.title));
      if (payload.artist) fd.append("artist", String(payload.artist));
      if (payload.artistId) fd.append("artistId", String(payload.artistId));
      if (payload.genre) fd.append("genre", String(payload.genre));
      if (payload.price !== undefined)
        fd.append("price", String(payload.price));
      if (payload.coverArtFile) {
        fd.append(
          "coverArtFile",
          payload.coverArtFile,
          payload.coverArtFile.name,
        );
      }
      if (payload.audioFile) {
        fd.append("audioFile", payload.audioFile, payload.audioFile.name);
      }

      res = await fetch(url, {
        method: "POST",
        body: fd,
        signal: options?.signal,
      });
      const json = await res.json();
      return json as UploadResponse;
    } else {
      const body: Record<string, unknown> = {
        id: payload.id,
      };
      if (payload.title) body.title = payload.title;
      if (payload.artist) body.artist = payload.artist;
      if (payload.artistId) body.artistId = payload.artistId;
      if (payload.genre) body.genre = payload.genre;
      if (payload.price !== undefined) body.price = payload.price;
      if (payload.coverArt) body.coverArt = payload.coverArt;
      if (payload.audioUrl) body.audioUrl = payload.audioUrl;

      res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: options?.signal,
      });
      if (!res.ok) {
        const errorText = await res.text();
        console.error("Backend error response:", errorText);
        return {
          ok: false,
          total: 0,
          error: `Upload failed: ${res.status} ${res.statusText}`,
        };
      }

      const json = await res.json();
      return json as UploadResponse;
    }
  } catch (error) {
    console.error("Network error:", error);
    return {
      ok: false,
      total: 0,
      error: `Network error: ${
        error instanceof Error ? error.message : "Unknown error"
      }`,
    };
  }
}

export async function getEvents(options?: {
  baseUrl?: string;
  signal?: AbortSignal;
}) {
  const url = `${getBase(options?.baseUrl)}/events`;
  const res = await fetch(url, { signal: options?.signal });
  const json = await res.json();
  return json as { data: ReceivedSong[] };
}

export default { uploadSong, fetchSongs, recordSongPlay, getEvents };
