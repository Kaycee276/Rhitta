import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import MusicPlayer from "./components/MusicPlayer";
import Loader from "./components/Loader";
import Toast from "./components/Toast";
import { usePlayerStore } from "./store/playerStore";
import { useToastStore } from "./store/toastStore";
import { useSongStore } from "./store/songStore";
import { fetchSongs } from "./api/uploadClient";
import { fetchOnChainSongs, subscribe } from "./services/stellar";

// Lazy load page components
const Home = lazy(() => import("./pages/Home"));
const Discover = lazy(() => import("./pages/Discover"));
const Trending = lazy(() => import("./pages/Trending"));
const Library = lazy(() => import("./pages/Library"));
const AddSong = lazy(() => import("./pages/AddSong"));

const App = () => {
  const { playerState } = usePlayerStore();
  const { toasts, removeToast } = useToastStore();

  useEffect(() => {
    let canceled = false;
    let stopFn: (() => void) | undefined;

    (async () => {
      const { setLoading, setSongs } = useSongStore.getState();
      setLoading(true);
      try {
        const apiSongs = await fetchSongs();
        if (!canceled) {
          setSongs(apiSongs);
        }
      } catch {
        // Fallback to reading directly from Soroban RPC when backend is offline
        try {
          const onChainSongs = await fetchOnChainSongs();
          if (!canceled) {
            setSongs(onChainSongs);
          }
        } catch (chainErr) {
          console.debug("Could not hydrate catalog on startup:", chainErr);
          if (!canceled) {
            setSongs([]);
          }
        }
      }

      try {
        const stop = await subscribe();
        if (typeof stop === "function") stopFn = stop;
      } catch (err) {
        console.error("Failed to start Stellar subscribe:", err);
      }
    })();

    return () => {
      canceled = true;
      stopFn?.();
    };
  }, []);

  return (
    <Router>
      <div className="flex h-screen bg-(--bg) text-(--text) overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto pb-32 md:pb-24">
            <Suspense fallback={<Loader />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/discover" element={<Discover />} />
                <Route path="/trending" element={<Trending />} />
                <Route path="/library" element={<Library />} />
                <Route path="/add-song" element={<AddSong />} />
              </Routes>
            </Suspense>
          </main>
        </div>
        {playerState.currentSong && <MusicPlayer />}
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            onClose={() => removeToast(toast.id)}
          />
        ))}
      </div>
    </Router>
  );
};

export default App;
