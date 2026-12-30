import test from "node:test";
import assert from "node:assert/strict";
import { useSongStore } from "../store/songStore";
import { usePlayerStore } from "../store/playerStore";
import { useToastStore } from "../store/toastStore";
import type { Song } from "../types";

const sampleSong: Song = {
  id: "song-1",
  title: "Lumen Drift",
  artist: "Stella",
  artistId: "GBELXTVUSO745SBIL6OINE3FR3YB4BTXKOL5BY7LK6GC5AOQJCZOVMBX",
  duration: 210,
  coverArt: "https://example.com/cover.jpg",
  audioUrl: "https://example.com/audio.mp3",
  playCount: 3,
  listenerCount: 1,
  price: "1.5",
  likes: 0,
  isLiked: false,
  releaseDate: "2026-01-01",
  genre: "Electronic",
};

function resetStores() {
  useSongStore.setState({
    songs: [],
    isLoading: false,
    hasLoaded: false,
    searchQuery: "",
    selectedGenre: "All",
    likedSongIds: [],
  });
  usePlayerStore.setState({
    playerState: {
      currentSong: null,
      isPlaying: false,
      currentTime: 0,
      volume: 1,
      queue: [],
      shuffle: false,
      repeat: "off",
    },
    audioRef: null,
  });
  useToastStore.setState({ toasts: [] });
}

test("useSongStore sets and upserts songs preserving existing fields", () => {
  resetStores();
  useSongStore.getState().setSongs([sampleSong]);
  assert.equal(useSongStore.getState().songs.length, 1);
  assert.equal(useSongStore.getState().hasLoaded, true);

  useSongStore.getState().upsertSong({ id: "song-1", playCount: 10 });
  const updated = useSongStore.getState().songs[0];
  assert.equal(updated.title, "Lumen Drift");
  assert.equal(updated.playCount, 10);
});

test("useSongStore toggles likes and updates play counts", () => {
  resetStores();
  useSongStore.getState().setSongs([sampleSong]);

  useSongStore.getState().toggleLike("song-1");
  assert.equal(useSongStore.getState().songs[0].isLiked, true);
  assert.equal(useSongStore.getState().songs[0].likes, 1);

  useSongStore.getState().toggleLike("song-1");
  assert.equal(useSongStore.getState().songs[0].isLiked, false);
  assert.equal(useSongStore.getState().songs[0].likes, 0);

  useSongStore.getState().incrementPlayCount("song-1");
  assert.equal(useSongStore.getState().songs[0].playCount, 4);

  useSongStore.getState().updatePlayCount("song-1", 42);
  assert.equal(useSongStore.getState().songs[0].playCount, 42);
});

test("useSongStore updates search and genre filters", () => {
  resetStores();
  useSongStore.getState().setSearchQuery("lumen");
  useSongStore.getState().setSelectedGenre("Electronic");
  assert.equal(useSongStore.getState().searchQuery, "lumen");
  assert.equal(useSongStore.getState().selectedGenre, "Electronic");
});

test("usePlayerStore manages playback queue and modes", () => {
  resetStores();
  usePlayerStore.getState().playSong(sampleSong);
  assert.equal(usePlayerStore.getState().playerState.currentSong?.id, "song-1");
  assert.equal(usePlayerStore.getState().playerState.isPlaying, true);
  assert.equal(usePlayerStore.getState().playerState.queue.length, 1);

  usePlayerStore.getState().togglePlayPause();
  assert.equal(usePlayerStore.getState().playerState.isPlaying, false);

  usePlayerStore.getState().toggleShuffle();
  assert.equal(usePlayerStore.getState().playerState.shuffle, true);

  usePlayerStore.getState().toggleRepeat();
  assert.equal(usePlayerStore.getState().playerState.repeat, "all");
  usePlayerStore.getState().toggleRepeat();
  assert.equal(usePlayerStore.getState().playerState.repeat, "one");
});

test("useToastStore adds and removes toast notifications", () => {
  resetStores();
  useToastStore.getState().addToast("Published on Stellar", "success");
  const toasts = useToastStore.getState().toasts;
  assert.equal(toasts.length, 1);
  assert.equal(toasts[0].message, "Published on Stellar");

  useToastStore.getState().removeToast(toasts[0].id);
  assert.equal(useToastStore.getState().toasts.length, 0);
});
