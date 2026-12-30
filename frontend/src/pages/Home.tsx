import { TrendingUp, Music, Zap, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import SongCard from "../components/SongCard";
import SongCardSkeleton from "../components/SongCardSkeleton";
import { mockPlaylists } from "../data/mockData";
import { useSongStore } from "../store/songStore";

const Home = () => {
  const navigate = useNavigate();
  const songs = useSongStore((s) => s.songs);
  const isLoading = useSongStore((s) => s.isLoading);
  const trendingSongs = [...songs]
    .sort((a, b) => b.playCount - a.playCount)
    .slice(0, 6);
  const recentSongs = [...songs].slice(0, 6);

  const renderSongList = (list: typeof songs) => {
    if (isLoading) {
      return <SongCardSkeleton />;
    }
    if (list.length === 0) {
      return (
        <div className="rounded-xl border border-(--border) bg-(--bg-secondary) p-8 text-center space-y-3">
          <Music className="w-10 h-10 mx-auto text-(--text-tertiary)" />
          <p className="text-(--text-secondary)">
            No tracks published yet. Connect your Freighter wallet to publish
            the first track on Stellar!
          </p>
          <button
            onClick={() => navigate("/add-song")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-(--accent-primary) hover:bg-(--accent-dark) text-white text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Upload Track
          </button>
        </div>
      );
    }
    return list.map((song) => <SongCard key={song.id} song={song} />);
  };

  return (
    <div className="p-8 space-y-8">
      {/* Hero Section */}
      <div className="bg-linear-to-r from-(--accent-primary)/20 to-(--accent-primary)/10 rounded-2xl p-8 border border-(--accent-primary)/30">
        <h1 className="text-4xl font-bold mb-2">Welcome to Rhitta</h1>
        <p className="text-lg text-(--text-secondary) mb-6">
          Discover, stream, and publish music on the Stellar network
        </p>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-(--accent-primary)" />
            <span className="text-sm text-(--text-secondary)">
              Real-time streaming powered by Stellar & Soroban
            </span>
          </div>
        </div>
      </div>

      {/* Trending Now */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-(--accent-primary)" />
            Trending Now
          </h2>
        </div>
        <div className="space-y-2">{renderSongList(trendingSongs)}</div>
      </div>

      {/* Recently Added */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Music className="w-6 h-6 text-(--accent-primary)" />
            Recently Added
          </h2>
        </div>
        <div className="space-y-2">{renderSongList(recentSongs)}</div>
      </div>

      {/* Featured Playlists */}
      <div>
        <h2 className="text-2xl font-bold mb-6">Featured Playlists</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {mockPlaylists.map((playlist) => (
            <div
              key={playlist.id}
              onClick={() => navigate("/discover")}
              className="bg-(--bg-secondary) rounded-lg overflow-hidden border border-(--border) hover:border-(--accent-primary)/50 transition-colors cursor-pointer group"
            >
              <div className="relative h-48 bg-linear-to-br from-(--accent-primary)/20 to-(--bg-tertiary)">
                <img
                  src={playlist.coverArt}
                  alt={playlist.name}
                  className="w-full h-full object-cover opacity-50 group-hover:opacity-70 transition-opacity"
                />
              </div>
              <div className="p-4">
                <h3 className="font-semibold mb-1">{playlist.name}</h3>
                <p className="text-sm text-(--text-secondary) mb-2">
                  {playlist.description}
                </p>
                <p className="text-xs text-(--text-tertiary)">
                  {playlist.playCount.toLocaleString()} plays
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Home;
