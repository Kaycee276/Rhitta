import type { Song, Playlist } from "../types";

export const mockSongs: Song[] = [];

export const mockPlaylists: Playlist[] = [
  {
    id: "playlist1",
    name: "Trending Now",
    description: "The hottest tracks on Rhitta right now",
    coverArt:
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=500",
    songIds: ["1", "2", "3", "4"],
    createdBy: "Rhitta",
    createdAt: "2025-01-15",
    playCount: 45678,
  },
  {
    id: "playlist2",
    name: "Electronic Vibes",
    description: "Best electronic music collection",
    coverArt:
      "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=500",
    songIds: ["1", "4", "5"],
    createdBy: "Rhitta",
    createdAt: "2025-01-14",
    playCount: 23456,
  },
  {
    id: "playlist3",
    name: "Chill Space",
    description: "Relaxing ambient sounds",
    coverArt:
      "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=500",
    songIds: ["3", "6"],
    createdBy: "Rhitta",
    createdAt: "2025-01-13",
    playCount: 12345,
  },
];
