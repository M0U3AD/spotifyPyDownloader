import { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import { Download, Music, ListMusic, User as UserIcon, ChevronRight, CheckCircle2, AlertCircle, ExternalLink, Loader2, Sparkles, Search } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

const api = axios.create();

gsap.registerPlugin(useGSAP);

function Toast({ message, type, onClose }) {
  const [exiting, setExiting] = useState(false);
  const onCloseRef = useRef(onClose);
  const timerRef = useRef();

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      setExiting(true);
      setTimeout(() => onCloseRef.current(), 250);
    }, 3000);
    return () => clearTimeout(timerRef.current);
  }, []);

  const icons = {
    success: <CheckCircle2 size={18} className="text-[#1DB954]" />,
    error: <AlertCircle size={18} className="text-red-400" />,
    info: <Sparkles size={18} className="text-blue-400" />,
  };

  return (
    <div className={`toast flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl backdrop-blur-xl ${exiting ? 'exiting' : ''}`}
      style={{ background: 'rgba(24,24,24,0.95)', border: '1px solid rgba(255,255,255,0.06)' }}>
      {icons[type] || icons.info}
      <span className="text-sm font-medium text-zinc-200">{message}</span>
    </div>
  );
}

function useToast() {
  const [toasts, setToasts] = useState([]);
  const addToast = useCallback((message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);
  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);
  return { toasts, addToast, removeToast };
}

function LoadingScreen() {
  return (
    <div className="loading-screen fixed inset-0 flex flex-col items-center justify-center bg-[#121212] z-50">
      <div className="relative mb-8">
        <div className="w-20 h-20 bg-[#1DB954] rounded-full flex items-center justify-center animate-pulse-glow">
          <Music size={36} className="text-black" />
        </div>
        <div className="absolute -inset-4 rounded-full border-2 border-[#1DB954]/20 animate-ping opacity-30" />
      </div>
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 bg-[#1DB954] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
        <div className="w-2 h-2 bg-[#1DB954] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
        <div className="w-2 h-2 bg-[#1DB954] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
    </div>
  );
}

function LandingPage({ login }) {
  const features = [
    { icon: ListMusic, title: "Browse Library", desc: "View all your Spotify playlists in one place" },
    { icon: Search, title: "Drag & Drop", desc: "Drop any playlist link to load it instantly" },
    { icon: Download, title: "Download Tracks", desc: "Save your favorite tracks as high-quality MP3" },
  ];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-[#1DB954]/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '0s' }} />
        <div className="absolute -bottom-40 -left-40 w-[30rem] h-[30rem] bg-[#1DB954]/8 rounded-full blur-3xl animate-float" style={{ animationDelay: '-3s' }} />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[40rem] h-[40rem] bg-[#1DB954]/3 rounded-full blur-3xl animate-float" style={{ animationDelay: '-1.5s' }} />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center max-w-2xl mx-auto animate-slide-up">
        <div className="mb-6">
          <div className="w-20 h-20 bg-[#1DB954] rounded-[2rem] flex items-center justify-center shadow-2xl glow-green mx-auto mb-6 rotate-3 hover:rotate-0 transition-transform duration-500">
            <Download size={40} className="text-black" />
          </div>
        </div>

        <h1 className="text-6xl md:text-7xl font-black tracking-tight mb-4">
          <span className="text-gradient">Spotify</span>{" "}
          <span className="text-gradient-white">Downloader</span>
        </h1>
        <p className="text-lg md:text-xl text-zinc-400 font-medium mb-3 max-w-lg">
          Browse, explore, and download your Spotify playlists
        </p>
        <p className="text-sm text-zinc-600 mb-10 max-w-md">
          Connect your Spotify account to view your library, then download any track as MP3
        </p>

        <button
          onClick={login}
          className="group relative bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold py-4 px-10 rounded-full text-lg transition-all duration-300 glow-green flex items-center gap-3"
        >
          <Music size={20} />
          Connect with Spotify
          <ChevronRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-16 w-full max-w-2xl">
          {features.map((f, i) => (
            <div key={i} className="glass-light rounded-2xl p-5 text-center card-hover" style={{ animationDelay: `${i * 0.15}s` }}>
              <div className="w-10 h-10 bg-[#1DB954]/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                <f.icon size={20} className="text-[#1DB954]" />
              </div>
              <h3 className="text-white font-semibold text-sm mb-1">{f.title}</h3>
              <p className="text-zinc-500 text-xs">{f.desc}</p>
            </div>
          ))}
        </div>

        <p className="mt-12 text-xs text-zinc-700 font-medium tracking-widest uppercase">Powered by Spotify API</p>
      </div>
    </div>
  );
}

function PlaylistImage({ src }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <ListMusic size={18} className="text-zinc-600" />;
  return <img src={src} alt="" className="w-full h-full object-cover" onError={() => setFailed(true)} />;
}

function PlaylistSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex items-center gap-4 p-3 rounded-lg">
          <div className="w-12 h-12 skeleton-pulse rounded flex-shrink-0" />
          <div className="flex-1">
            <div className="h-4 skeleton-pulse rounded w-3/4 mb-2" />
            <div className="h-3 skeleton-pulse rounded w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

function TrackSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <div key={i} className="flex items-center gap-4 p-3 rounded-xl">
          <div className="w-4 h-4 skeleton-pulse rounded flex-shrink-0" />
          <div className="flex-1">
            <div className="h-4 skeleton-pulse rounded w-2/3 mb-2" />
            <div className="h-3 skeleton-pulse rounded w-1/3" />
          </div>
          <div className="w-9 h-9 skeleton-pulse rounded-full flex-shrink-0" />
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [playlists, setPlaylists] = useState([]);
  const [playlistsLoading, setPlaylistsLoading] = useState(false);
  const [tracks, setTracks] = useState([]);
  const [tracksLoading, setTracksLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [downloadingTracks, setDownloadingTracks] = useState(new Set());
  const [currentPlaylistName, setCurrentPlaylistName] = useState("");

  const { toasts, addToast, removeToast } = useToast();
  const containerRef = useRef();
  const mainRef = useRef();

  useGSAP(() => {
    const headers = gsap.utils.toArray(".header-anim", containerRef.current);
    if (headers.length > 0) {
      gsap.from(headers, { opacity: 0, y: -20, duration: 0.8, stagger: 0.1, ease: "power3.out" });
    }
  }, { scope: containerRef, dependencies: [user] });

  useGSAP(() => {
    if (playlists.length > 0) {
      const items = gsap.utils.toArray(".playlist-item", containerRef.current);
      if (items.length > 0) {
        gsap.from(items, { opacity: 0, x: -20, duration: 0.5, stagger: 0.04, ease: "power2.out" });
      }
    }
  }, { scope: containerRef, dependencies: [playlists] });

  useGSAP(() => {
    if (tracks.length > 0) {
      const items = gsap.utils.toArray(".track-item", containerRef.current);
      if (items.length > 0) {
        gsap.from(items, { opacity: 0, y: 10, duration: 0.4, stagger: 0.03, ease: "power2.out" });
      }
    }
  }, { scope: containerRef, dependencies: [tracks] });

  useEffect(() => {
    let cancelled = false;
    api.get("http://127.0.0.1:3000/me")
      .then((res) => {
        if (cancelled) return;
        setUser(res.data);
        setPlaylistsLoading(true);
        return api.get("http://127.0.0.1:3000/playlists");
      })
      .then((r) => {
        if (cancelled || !r) return;
        setPlaylists(r.data);
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      })
      .finally(() => {
        if (!cancelled) {
          setPlaylistsLoading(false);
          setLoading(false);
        }
      });
    return () => { cancelled = true; };
  }, []);

  const login = () => {
    window.location.href = "http://127.0.0.1:3000/login";
  };

  const getPlaylists = useCallback(async () => {
    try {
      setPlaylistsLoading(true);
      const res = await api.get("http://127.0.0.1:3000/playlists");
      setPlaylists(res.data);
      setTracks([]);
      setCurrentPlaylistName("");
    } catch {
      addToast("Login first to see your playlists", "error");
    } finally {
      setPlaylistsLoading(false);
    }
  }, [addToast]);

  const openPlaylist = useCallback(async (id) => {
    try {
      setTracksLoading(true);
      setTracks([]);
      const playlist = playlists.find((p) => p.id === id);
      setCurrentPlaylistName(playlist?.name || "");
      const res = await api.get(`http://127.0.0.1:3000/playlist/${id}`);
      setTracks(res.data);
    } catch (err) {
      addToast("Can't open playlist: " + (err.response?.data?.error || err.message), "error");
    } finally {
      setTracksLoading(false);
    }
  }, [playlists, addToast]);

  const downloadTrack = useCallback(async (track) => {
    const key = `${track.artist} - ${track.name}`;
    if (downloadingTracks.has(key)) return;
    setDownloadingTracks((prev) => new Set(prev).add(key));
    try {
      await api.post("http://127.0.0.1:3000/download", { artist: track.artist, title: track.name });
      addToast(`Downloaded "${track.name}"`, "success");
    } catch {
      addToast(`Failed to download "${track.name}"`, "error");
    } finally {
      setDownloadingTracks((prev) => { const next = new Set(prev); next.delete(key); return next; });
    }
  }, [downloadingTracks, addToast]);

  useEffect(() => {
    const handleDragOver = (e) => { e.preventDefault(); if (user) setIsDragging(true); };
    const handleDragLeave = (e) => { e.preventDefault(); if (e.clientX === 0 || e.clientY === 0) setIsDragging(false); };
    const handleDrop = async (e) => {
      e.preventDefault();
      setIsDragging(false);
      const text = e.dataTransfer.getData("URL") || e.dataTransfer.getData("text/uri-list") || e.dataTransfer.getData("text/plain");
      const match = text?.match(/(?:playlist\/|spotify:playlist:)([a-zA-Z0-9]+)/);
      if (match?.[1]) {
        addToast("Loading dropped playlist...", "info");
        openPlaylist(match[1]);
      } else {
        addToast("Valid Spotify playlist link not found", "error");
      }
    };
    window.addEventListener("dragover", handleDragOver);
    window.addEventListener("dragleave", handleDragLeave);
    window.addEventListener("drop", handleDrop);
    return () => {
      window.removeEventListener("dragover", handleDragOver);
      window.removeEventListener("dragleave", handleDragLeave);
      window.removeEventListener("drop", handleDrop);
    };
  }, [user, addToast, openPlaylist]);

  if (loading) return <LoadingScreen />;

  if (!user) {
    return (
      <>
        <LandingPage login={login} />
        <div className="toast-container">
          {toasts.map((t) => (
            <Toast key={t.id} message={t.message} type={t.type} onClose={() => removeToast(t.id)} />
          ))}
        </div>
      </>
    );
  }

  return (
    <div ref={containerRef} className="min-h-screen text-white font-sans overflow-x-hidden relative">
      <div className="toast-container">
        {toasts.map((t) => (
          <Toast key={t.id} message={t.message} type={t.type} onClose={() => removeToast(t.id)} />
        ))}
      </div>

      {isDragging && (
        <div className="fixed inset-0 z-50 flex items-center justify-center flex-col animate-fade-in backdrop-blur-sm"
          style={{ background: 'rgba(29, 185, 84, 0.12)' }}>
          <div className="glass rounded-[2rem] p-16 flex flex-col items-center">
            <div className="w-20 h-20 bg-[#1DB954]/20 rounded-full flex items-center justify-center mb-6">
              <ListMusic size={48} className="text-[#1DB954]" />
            </div>
            <h2 className="text-3xl font-black text-white tracking-tight mb-2">Drop Playlist Here</h2>
            <p className="text-zinc-400 font-medium text-sm">Any Spotify playlist link works</p>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-40 glass border-b border-white/[0.03]">
        <div className="max-w-7xl mx-auto px-6 md:px-10 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#1DB954] rounded-xl flex items-center justify-center shadow-lg shadow-[#1DB954]/20">
              <Download size={18} className="text-black" />
            </div>
            <span className="font-bold text-lg tracking-tight">
              <span className="text-gradient">Spotify</span>
              <span className="text-zinc-400 ml-1 font-medium">Downloader</span>
            </span>
          </div>

          <div className="flex items-center gap-4">
            {user && (
              <div className="flex items-center gap-3 bg-white/[0.04] px-3 py-1.5 pr-4 rounded-full border border-white/[0.06]">
                <div className="w-7 h-7 bg-[#1DB954]/20 rounded-full flex items-center justify-center">
                  <UserIcon size={14} className="text-[#1DB954]" />
                </div>
                <span className="text-sm font-medium truncate max-w-[120px] text-zinc-200">
                  {user.display_name || user.id}
                </span>
              </div>
            )}
            <button
              onClick={getPlaylists}
              className="text-xs font-bold tracking-widest text-zinc-500 hover:text-white transition-colors uppercase"
            >
              Refresh
            </button>
          </div>
        </div>
      </header>

      <main ref={mainRef} className="max-w-7xl mx-auto px-6 md:px-10 py-8">
        {/* URL Input Bar */}
        <div className="mb-8 animate-fade-in">
          <div className="glass rounded-2xl p-1.5 flex items-center gap-2 max-w-xl">
            <div className="pl-4">
              <Search size={16} className="text-zinc-500" />
            </div>
            <input
              type="text"
              placeholder="Paste a Spotify playlist URL or ID..."
              className="bg-transparent text-sm w-full outline-none py-2.5 text-zinc-200 placeholder-zinc-600 font-medium"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.target.value) {
                  const match = e.target.value.match(/(?:playlist\/|spotify:playlist:)([a-zA-Z0-9]+)/);
                  if (match?.[1]) { openPlaylist(match[1]); e.target.value = ''; }
                  else addToast("Invalid playlist URL", "error");
                }
              }}
            />
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Playlists Sidebar */}
          <div className="w-full lg:w-[320px] flex-shrink-0">
            <div className="glass rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-white/[0.04] flex items-center justify-between">
                <h2 className="font-bold text-sm flex items-center gap-2">
                  <ListMusic size={16} className="text-[#1DB954]" />
                  Your Library
                </h2>
                <span className="text-xs font-medium text-zinc-600">{playlists.length} playlists</span>
              </div>

              <div className="p-2 max-h-[60vh] overflow-y-auto custom-scrollbar">
                {playlistsLoading ? (
                  <PlaylistSkeleton />
                ) : playlists.length === 0 ? (
                  <div className="p-8 text-center">
                    <div className="w-12 h-12 bg-zinc-800 rounded-xl flex items-center justify-center mx-auto mb-4">
                      <ListMusic size={24} className="text-zinc-600" />
                    </div>
                    <p className="text-zinc-500 text-sm font-medium mb-4">No playlists loaded yet</p>
                    <button
                      onClick={getPlaylists}
                      className="bg-white text-black font-bold py-2.5 px-6 rounded-full hover:scale-105 transition-transform text-sm"
                    >
                      Load Playlists
                    </button>
                  </div>
                ) : (
                  playlists.map((playlist) => (
                    <div
                      key={playlist.id}
                      onClick={() => openPlaylist(playlist.id)}
                      className={`playlist-item group cursor-pointer p-2.5 rounded-xl flex items-center gap-3 transition-all ${
                        currentPlaylistName === playlist.name
                          ? 'bg-[#1DB954]/10 border border-[#1DB954]/20'
                          : 'hover:bg-white/[0.04] border border-transparent'
                      }`}
                    >
                      <div className="w-11 h-11 bg-zinc-800 rounded-lg flex-shrink-0 flex items-center justify-center overflow-hidden shadow-lg">
                        <PlaylistImage src={playlist.images?.[0]?.url} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-zinc-200 text-sm truncate group-hover:text-white transition-colors">
                          {playlist.name}
                        </h3>
                        <p className="text-xs font-medium text-zinc-500 truncate mt-0.5">
                          {playlist.tracks} tracks
                        </p>
                      </div>
                      <ChevronRight size={14} className="text-zinc-700 opacity-0 group-hover:opacity-100 transition-all -mr-1" />
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Tracks Panel */}
          <div className="flex-1 w-full min-w-0">
            <div className="glass rounded-2xl overflow-hidden min-h-[50vh]">
              <div className="px-6 py-4 border-b border-white/[0.04] flex items-center justify-between">
                <h2 className="font-bold text-sm flex items-center gap-2">
                  <Music size={16} className="text-[#1DB954]" />
                  {currentPlaylistName || "Tracks"}
                </h2>
                {tracks.length > 0 && (
                  <span className="text-xs font-medium text-zinc-600">{tracks.length} songs</span>
                )}
              </div>

              <div className="p-3">
                {tracksLoading ? (
                  <TrackSkeleton />
                ) : tracks.length === 0 && playlists.length > 0 ? (
                  <div className="flex flex-col items-center justify-center py-20">
                    <div className="w-16 h-16 bg-zinc-800/50 rounded-2xl flex items-center justify-center mb-5">
                      <Music size={32} className="text-zinc-700" />
                    </div>
                    <p className="text-zinc-500 font-medium text-sm mb-1">Select a playlist to view tracks</p>
                    <p className="text-zinc-700 text-xs">Or drop a link above</p>
                  </div>
                ) : null}

                <div className="flex flex-col gap-1">
                  {tracks.map((track, index) => {
                    const key = `${track.artist} - ${track.name}`;
                    const isDownloading = downloadingTracks.has(key);
                    return (
                      <div
                        key={key}
                        className="track-item group flex items-center justify-between p-2.5 rounded-xl hover:bg-white/[0.03] transition-all"
                      >
                        <div className="flex items-center gap-4 overflow-hidden min-w-0">
                          <div className="w-7 h-7 bg-zinc-800/50 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold text-zinc-600 group-hover:bg-[#1DB954]/10 group-hover:text-[#1DB954] transition-all">
                            {index + 1}
                          </div>
                          <div className="flex flex-col truncate min-w-0">
                            <span className="text-zinc-100 font-medium text-sm truncate group-hover:text-white transition-colors">
                              {track.name}
                            </span>
                            <span className="text-xs font-medium text-zinc-500 truncate">
                              {track.artist}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => downloadTrack(track)}
                          disabled={isDownloading}
                          className={`opacity-0 group-hover:opacity-100 p-2.5 rounded-full transition-all flex-shrink-0 ml-3 ${
                            isDownloading
                              ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                              : 'bg-[#1DB954] hover:bg-[#1ed760] hover:scale-105 text-black shadow-lg shadow-[#1DB954]/20'
                          }`}
                          title={isDownloading ? "Downloading..." : "Download Track"}
                        >
                          {isDownloading ? (
                            <Loader2 size={15} className="animate-spin" />
                          ) : (
                            <Download size={15} fill="currentColor" />
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/[0.03] mt-12 py-6">
        <div className="max-w-7xl mx-auto px-6 md:px-10 flex items-center justify-between">
          <p className="text-xs text-zinc-700 font-medium">Spotify Downloader</p>
          <p className="text-xs text-zinc-800 flex items-center gap-1">
            Powered by Spotify API
            <ExternalLink size={10} />
          </p>
        </div>
      </footer>
    </div>
  );
}
