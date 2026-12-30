import { Music, Filter } from "lucide-react";
import SongCard from "../components/SongCard";
import SongCardSkeleton from "../components/SongCardSkeleton";
import { useSongStore } from "../store/songStore";

const GENRES = [
  "All",
  "Electronic",
  "Synthwave",
  "Ambient",
  "EDM",
  "Pop",
  "Rock",
  "Hip-Hop",
  "Jazz",
  "Classical",
];

const Discover = () => {
  const songs = useSongStore((s) => s.songs);
  const isLoading = useSongStore((s) => s.isLoading);
  const selectedGenre = useSongStore((s) => s.selectedGenre);
  const setSelectedGenre = useSongStore((s) => s.setSelectedGenre);
  const searchQuery = useSongStore((s) => s.searchQuery);
  const setSearchQuery = useSongStore((s) => s.setSearchQuery);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredSongs = songs.filter((song) => {
    const matchesGenre =
      selectedGenre === "All" ||
      song.genre.toLowerCase() === selectedGenre.toLowerCase();
    const matchesSearch =
      !normalizedQuery ||
      song.title.toLowerCase().includes(normalizedQuery) ||
      song.artist.toLowerCase().includes(normalizedQuery) ||
      song.genre.toLowerCase().includes(normalizedQuery);
    return matchesGenre && matchesSearch;
  });

  const handleResetFilters = () => {
    setSelectedGenre("All");
    setSearchQuery("");
  };

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Music className="w-8 h-8 text-(--accent-primary)" />
          Discover Music
        </h1>
        {(selectedGenre !== "All" || searchQuery) && (
          <button
            onClick={handleResetFilters}
            className="flex items-center gap-2 px-4 py-2 bg-(--bg-tertiary) hover:bg-(--bg-secondary) border border-(--border) rounded-lg transition-colors text-sm"
          >
            <Filter className="w-4 h-4" />
            Reset Filters
          </button>
        )}
      </div>

      {/* Genre Filter */}
      <div className="flex items-center gap-3 flex-wrap">
        {GENRES.map((genre) => (
          <button
            key={genre}
            onClick={() => setSelectedGenre(genre)}
            className={`px-4 py-2 rounded-full transition-colors ${
              genre === selectedGenre
                ? "bg-(--accent-primary) text-white"
                : "bg-(--bg-secondary) text-(--text-secondary) hover:bg-(--bg-tertiary) hover:text-(--text) border border-(--border)"
            }`}
          >
            {genre}
          </button>
        ))}
      </div>

      {/* Filtered Songs */}
      <div>
        <h2 className="text-xl font-semibold mb-4">
          {selectedGenre === "All" ? "All Songs" : `${selectedGenre} Tracks`} (
          {filteredSongs.length})
        </h2>
        <div className="space-y-2">
          {isLoading ? (
            <SongCardSkeleton />
          ) : filteredSongs.length === 0 ? (
            <div className="rounded-xl border border-(--border) bg-(--bg-secondary) p-8 text-center text-(--text-secondary)">
              {songs.length === 0
                ? "No songs have been published to the catalog yet."
                : "No tracks match the current genre or search filter."}
            </div>
          ) : (
            filteredSongs.map((song) => <SongCard key={song.id} song={song} />)
          )}
        </div>
      </div>
    </div>
  );
};

export default Discover;
