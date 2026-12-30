import { create } from "zustand";
import { mockSongs } from "../data/mockData";
import type { Song } from "../types";

const LIKED_SONGS_KEY = "rhitta_liked_songs";

function loadLikedIds(): string[] {
  try {
    const raw =
      typeof localStorage !== "undefined"
        ? localStorage.getItem(LIKED_SONGS_KEY)
        : null;
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

function saveLikedIds(ids: string[]) {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(LIKED_SONGS_KEY, JSON.stringify(ids));
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

type SongState = {
  songs: Song[];
  isLoading: boolean;
  hasLoaded: boolean;
  searchQuery: string;
  selectedGenre: string;
  likedSongIds: string[];
  setLoading: (loading: boolean) => void;
  setSearchQuery: (query: string) => void;
  setSelectedGenre: (genre: string) => void;
  setSongs: (s: Song[]) => void;
  upsertSong: (partial: Partial<Song> & { id: string }) => void;
  toggleLike: (songId: string) => void;
  incrementPlayCount: (songId: string) => void;
  updatePlayCount: (songId: string, playCount: number) => void;
  reset: () => void;
};

export const useSongStore = create<SongState>((set, get) => ({
  songs: [...mockSongs],
  isLoading: false,
  hasLoaded: false,
  searchQuery: "",
  selectedGenre: "All",
  likedSongIds: loadLikedIds(),
  setLoading: (isLoading) => set({ isLoading }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedGenre: (selectedGenre) => set({ selectedGenre }),
  setSongs: (s) => {
    const likedSet = new Set(get().likedSongIds);
    set({
      songs: s.map((song) => ({
        ...song,
        isLiked: likedSet.has(song.id) || Boolean(song.isLiked),
      })),
      hasLoaded: true,
      isLoading: false,
    });
  },
  upsertSong: (partial) => {
    const songs = [...get().songs];
    const likedSet = new Set(get().likedSongIds);
    const idx = songs.findIndex((x) => x.id === partial.id);
    const nowDate = new Date().toISOString().split("T")[0];
    const existing = idx >= 0 ? songs[idx] : undefined;

    const mergedSong: Song = {
      id: partial.id,
      title: partial.title ?? existing?.title ?? partial.id,
      artist: partial.artist ?? existing?.artist ?? "Unknown",
      artistId: partial.artistId ?? existing?.artistId ?? "unknown",
      coverArt: partial.coverArt ?? existing?.coverArt ?? "",
      duration:
        typeof partial.duration === "number"
          ? partial.duration
          : (existing?.duration ?? 0),
      audioUrl: partial.audioUrl ?? existing?.audioUrl ?? "",
      genre: partial.genre ?? existing?.genre ?? "",
      playCount:
        typeof partial.playCount === "number"
          ? partial.playCount
          : (existing?.playCount ?? 0),
      listenerCount:
        typeof partial.listenerCount === "number"
          ? partial.listenerCount
          : (existing?.listenerCount ?? 0),
      price: partial.price ?? existing?.price ?? "0",
      contractId: partial.contractId ?? existing?.contractId,
      likes:
        typeof partial.likes === "number"
          ? partial.likes
          : (existing?.likes ?? 0),
      isLiked:
        typeof partial.isLiked === "boolean"
          ? partial.isLiked
          : likedSet.has(partial.id) || Boolean(existing?.isLiked),
      releaseDate: partial.releaseDate ?? existing?.releaseDate ?? nowDate,
    };

    if (idx >= 0) {
      songs[idx] = mergedSong;
    } else {
      songs.unshift(mergedSong);
    }

    set({ songs, hasLoaded: true });
  },
  toggleLike: (songId) => {
    const currentLiked = new Set(get().likedSongIds);
    const nowLiked = !currentLiked.has(songId);
    if (nowLiked) {
      currentLiked.add(songId);
    } else {
      currentLiked.delete(songId);
    }
    const nextLikedIds = Array.from(currentLiked);
    saveLikedIds(nextLikedIds);

    set((state) => ({
      likedSongIds: nextLikedIds,
      songs: state.songs.map((song) =>
        song.id === songId
          ? {
              ...song,
              isLiked: nowLiked,
              likes: Math.max(0, song.likes + (nowLiked ? 1 : -1)),
            }
          : song,
      ),
    }));
  },
  incrementPlayCount: (songId) => {
    set((state) => ({
      songs: state.songs.map((song) =>
        song.id === songId ? { ...song, playCount: song.playCount + 1 } : song,
      ),
    }));
  },
  updatePlayCount: (songId, playCount) => {
    set((state) => ({
      songs: state.songs.map((song) =>
        song.id === songId ? { ...song, playCount } : song,
      ),
    }));
  },
  reset: () =>
    set({
      songs: [...mockSongs],
      isLoading: false,
      hasLoaded: false,
      searchQuery: "",
      selectedGenre: "All",
    }),
}));

export default useSongStore;
