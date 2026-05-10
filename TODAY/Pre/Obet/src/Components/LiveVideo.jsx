



// Obet/src/Components/LiveVideo.jsx
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from '../assets/icons/basketball.png';

/**
 * LiveVideo - YouTube IFrame API controller
 *
 * Features:
 * - Loads YouTube IFrame API and creates YT.Player
 * - Real play/pause/seek/progress/quality/buffering via API events
 * - Progress bar synced to player; dragging seeks video
 * - Double-tap toggles full/small (uses requestFullscreen when available)
 * - Rotation uses screen.orientation.lock() if available, otherwise CSS fallback
 * - Bottom sheet (sheetOpen) slides up/down; disables overlay controls while open
 * - Haptic feedback via navigator.vibrate (if available)
 *
 * NOTE: This component requires the app to run on an HTTPS origin for
 * screen.orientation.lock() and fullscreen behavior to work on some browsers.
 */

export default function LiveVideo(props) {  
  const VIDEO_ID = props.match.videoId; // default test video id; change as needed
  const POLL_INTERVAL_MS = 500; // interval for updating time/progress
  
  const playerRef = useRef(null); // YT.Player instance
  const playerDivRef = useRef(null); // div id for YouTube player
  const containerRef = useRef(null);

  const [ytReady, setYtReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [isFull, setIsFull] = useState(true);
  const [isLandscape, setIsLandscape] = useState(false);
  const [duration, setDuration] = useState(0);
  const [current, setCurrent] = useState(0); // seconds
  const [progress, setProgress] = useState(0); // 0..100
  const [dragging, setDragging] = useState(false);
  const [isSeeking, setIsSeeking] = useState(false);
  const [quality, setQuality] = useState(null);
  const [availableQualities, setAvailableQualities] = useState([]);
  const [costomNavRoute, setCostomNavRoute] = useState(null);
  
  const navigate = useNavigate();

  // BACKEND CALL
  const [footballDatas, setDatas] = useState({});
  
  useEffect(() => {
    // ✅ Function to fetch data
    const fetchMatches = () => {
      fetch("http://localhost/backend/server/matches.php")
        .then((res) => res.json())
        .then((response) => {
          // Save to localStorage
          localStorage.setItem("matches", JSON.stringify(response));
        })
        .catch((err) => console.error("Failed to fetch matches:", err));
    };

    fetchMatches();

    // ✅ 3. Set interval to fetch every 5 seconds
    const interval = setInterval(fetchMatches, 5000);

    // ✅ 4. Cleanup interval on unmount
    return () => clearInterval(interval);
  }, []);
  // ENDS HERE

  useEffect(() => {
    if (!props.match || !props.match.id) return;

    const updateScore = () => {
      const storedData = localStorage.getItem("matches");
      if (!storedData) return;

      const matches = JSON.parse(storedData);

      // Get the Football array from localStorage
      const footballMatches = matches.Football;
      if (!footballMatches || !Array.isArray(footballMatches)) return;

      // Find the match that corresponds to props.match.id
      const matched = footballMatches.find((m) => m.id === props.match.id);

      if (matched) {
        setDatas({
          home: matched.score?.home ?? "-",
          away: matched.score?.away ?? "-",
          status: matched.status ?? null,
        });
      }
    };

    // Initial fetch
    updateScore();

    // Repeat every 5 seconds
    const interval = setInterval(updateScore, 5000);

    return () => clearInterval(interval);
  }, [props.match]);



  // double tap detection
  const lastTap = useRef(0);

  // load YouTube IFrame API (singleton loader)
  useEffect(() => {
    let canceled = false;
    function loadYouTubeAPI() {
      return new Promise((resolve) => {
        if (window.YT && window.YT.Player) return resolve(window.YT);
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        tag.async = true;
        window.onYouTubeIframeAPIReady = () => {
          resolve(window.YT);
        };
        document.head.appendChild(tag);
      });
    }

    loadYouTubeAPI().then((YT) => {
      if (canceled) return;
      // Create player
      const player = new YT.Player(playerDivRef.current, {
        videoId: VIDEO_ID,
        playerVars: {
          autoplay: 1,
          controls: 0,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
        },
        events: {
          onReady: (e) => {
            playerRef.current = player;
            setYtReady(true);
            // set initial states
            const dur = player.getDuration() || 0;
            setDuration(dur);
            setQuality(player.getPlaybackQuality && player.getPlaybackQuality());
            setAvailableQualities(player.getAvailableQualityLevels?.() || []);
            // try autoplay if allowed
            try {
              player.playVideo();
              setIsPlaying(true);
            } catch (err) {
              setIsPlaying(false);
            }
          },
          onStateChange: (e) => {
            // YT state constants: -1 unstarted, 0 ended, 1 playing, 2 paused, 3 buffering, 5 cued
            const state = e.data;
            if (state === window.YT.PlayerState.PLAYING) {
              setIsPlaying(true);
              setIsBuffering(false);
            } else if (state === window.YT.PlayerState.PAUSED) {
              setIsPlaying(false);
              setIsBuffering(false);
            } else if (state === window.YT.PlayerState.BUFFERING) {
              setIsBuffering(true);
            } else if (state === window.YT.PlayerState.ENDED) {
              setIsPlaying(false);
            }
            // update duration and qualities
            const dur = player.getDuration() || 0;
            setDuration(dur);
            const Q = player.getPlaybackQuality && player.getPlaybackQuality();
            setQuality(Q);
            const Qlevels = player.getAvailableQualityLevels?.() || [];
            setAvailableQualities(Qlevels);
          },
          onPlaybackQualityChange: (e) => {
            setQuality(e.data);
          },
          onError: (e) => {
            console.error("YT Player error", e);
          },
        },
      });
    });

    return () => {
      canceled = true;
      // destroy player on unmount
      if (playerRef.current && playerRef.current.destroy) {
        try {
          playerRef.current.destroy();
        } catch (e) {}
      }
    };
  }, []);

  // polling the player for time/progress
  useEffect(() => {
    let id;
    const poll = () => {
      const p = playerRef.current;
      if (!p || typeof p.getCurrentTime !== "function") return;
      try {
        const now = p.getCurrentTime();
        const dur = p.getDuration() || duration;
        setCurrent(now);
        setDuration(dur);
        if (!dragging && dur > 0) {
          const percent = Math.max(0, Math.min(100, (now / dur) * 100));
          setProgress(percent);
        }
      } catch (err) {
        // ignoring transient errors while player not ready
      }
    };
    id = setInterval(poll, POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [dragging, duration]);

  // helpers
  const play = () => {
    if (!playerRef.current) return;
    playerRef.current.playVideo();
    setIsPlaying(true);
    vibrate(10);
  };
  const pause = () => {
    if (!playerRef.current) return;
    playerRef.current.pauseVideo();
    setIsPlaying(false);
    vibrate(8);
  };
  const togglePlay = () => {
    if (!playerRef.current) return;
    const state = playerRef.current.getPlayerState();
    if (state === window.YT.PlayerState.PLAYING) pause();
    else play();
  };

  const seekToPercent = (percent, allowSeekAhead = true) => {
    if (!playerRef.current) return;
    const dur = playerRef.current.getDuration() || duration;
    const sec = (percent / 100) * dur;
    setIsSeeking(true);
    playerRef.current.seekTo(sec, allowSeekAhead);
    // small delayed reset of seeking flag (player will emit state)
    setTimeout(() => setIsSeeking(false), 400);
    vibrate(10);
  };

  // on range input change (during drag)
  const onRangeChange = (e) => {
    const val = Number(e.target.value);
    setProgress(val);
    setDragging(true);
  };
  const onRangeCommit = (e) => {
    const val = Number(e.target.value);
    setDragging(false);
    seekToPercent(val);
  };

  // small helpers for rewind/forward (seconds)
  const seekBySeconds = (deltaSec) => {
    if (!playerRef.current) return;
    const cur = playerRef.current.getCurrentTime() || 0;
    const dur = playerRef.current.getDuration() || duration || 0;
    let next = cur + deltaSec;
    next = Math.max(0, Math.min(dur, next));
    playerRef.current.seekTo(next, true);
    vibrate(10);
  };

  // double-tap toggle: full (use fullscreen) or small
  const onDoubleTap = () => {
    const now = Date.now();
    if (now - lastTap.current < 300) {
      // toggle fullscreen / size bump
      toggleFull();
      // small bump animation
      const el = containerRef.current;
      if (el) {
        el.animate(
          [
            { transform: el.style.transform || "none", filter: "brightness(1)" },
            { transform: "scale(1.03)", filter: "brightness(1.05)" },
            { transform: el.style.transform || "none", filter: "brightness(1)" },
          ],
          { duration: 260, easing: "ease-out" }
        );
      }
      vibrate(15);
    }
    lastTap.current = now;
  };

  const toggleFull = async () => {
    // try native fullscreen
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        if (el.requestFullscreen) await el.requestFullscreen();
        else setIsFull(true);
      } else {
        if (document.exitFullscreen) await document.exitFullscreen();
      }
      // update isFull state by checking fullscreenElement after a tick
      setTimeout(() => setIsFull(Boolean(document.fullscreenElement ?? true)), 120);
    } catch (err) {
      // fallback: toggle CSS-based full state
      setIsFull((s) => !s);
    }
  };

  // rotation using screen.orientation.lock()
  const toggleRotate = async () => {
    vibrate(10);
    if (screen && screen.orientation && screen.orientation.lock) {
      try {
        if (!isLandscape) {
          await screen.orientation.lock("landscape");
          setIsLandscape(true);
        } else {
          await screen.orientation.lock("portrait");
          setIsLandscape(false);
        }
      } catch (err) {
        // fallback: apply CSS rotation state
        setIsLandscape((s) => !s);
      }
    } else {
      // fallback
      setIsLandscape((s) => !s);
    }
  };

  // tiny utils
  const vibrate = (ms = 10) => {
    if (navigator && typeof navigator.vibrate === "function") navigator.vibrate(ms);
  };

  // update playback quality
  const setPlayerQuality = (q) => {
    if (!playerRef.current || !playerRef.current.setPlaybackQuality) return;
    try {
      playerRef.current.setPlaybackQuality(q);
    } catch (err) {
      console.warn("Quality set failed", err);
    }
  };

  // layout classes (CSS handled externally)
  const containerBase =
    "relative overflow-hidden bg-black border border-[#222] shadow-2xl rounded-[24px] transition-all duration-600 ease-in-out";
  const sizeClass = isFull ? "w-full h-screen" : "w-[92%] max-w-[420px] h-[600px]";
  const rotateClass = isLandscape ? "rotate-90 scale-[0.95]" : "rotate-0";

  // cleanup orientation lock on unmount (best effort)
  useEffect(() => {
    return () => {
      if (screen && screen.orientation && screen.orientation.unlock) {
        try {
          screen.orientation.unlock();
        } catch (e) {}
      }
    };
  }, []);

  // small UX: disable overlay while dragging range to avoid toggles
  const overlayClickable = !sheetOpen && !dragging;

  const handleRoute = (e) => {
    window.history.back();
    // e.preventDefault?.();

    // const fullUrl = e.target.baseURI;      // "http://localhost:5173/PreIndex"
    // const path = new URL(fullUrl).pathname; // "/PreIndex"

    // // Step 1 — go to base URL ("/")
    // navigate("/");

    // // Step 2 — AFTER navigation completes, go back to original path
    // // use a small delay so router can switch gracefully
    // setTimeout(() => {
    //   navigate(path);
    // }, 10);
  };



  
  return (
    <div className="min-h-screen bg-[#081208] text-white fixed inset-0 z-[5] flex items-center justify-center bg-opacity-95 ">
      <div
        ref={containerRef}
        onDoubleClick={onDoubleTap}
        className={`${containerBase} ${sizeClass} ${rotateClass}`}
        style={{ touchAction: "manipulation" }}
      >
        {/* Player placeholder div - YouTube injects iframe here */}
        <div
          id="yt-player"
          ref={playerDivRef}
          className="absolute inset-0 object-cover w-full h-full bg-black"
          aria-hidden={!ytReady}
        />

        {/* TOP BAR */}
        <div className="absolute left-0 right-0 z-50 pointer-events-none top-4">
          <div className="relative flex items-center justify-center">
            {/* left/back button (clickable) */}
            <div className="absolute pointer-events-auto left-4">
              <button
                onClick={handleRoute}
                className="!p-2 transition rounded-full bg-black/40 hover:bg-black/60"
                aria-label="back"
                title="Back"
              >
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="white">
                  <path d="M15 19l-7-7 7-7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>

            {/* centered Live badge */}
            <div className="pointer-events-auto">
              <div className="flex items-center text-dark bg-accent-green !px-4 !py-1.5 rounded-full shadow text-sm font-semibold">
                <span className="flex items-center justify-center w-5 h-5">
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="red"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path d="M17 10.5V6C17 4.89543 16.1046 4 15 4H5C3.89543 4 3 4.89543 3 6V18C3 19.1046 3.89543 20 5 20H15C16.1046 20 17 19.1046 17 18V13.5L21 17V5L17 8.5Z" />
                  </svg>
                </span>
                <span className="!ml-2">{footballDatas.status}</span>
              </div>
            </div>
            
            {/* 🟢 Dynamic Menu / Close icon */}
            <div className="absolute top-0 right-3 z-[99999] pointer-events-auto">
              <button
                onClick={() => setSheetOpen((s) => !s)}
                className="!p-2 transition rounded-full shadow-lg bg-black/60 hover:bg-black/80 active:scale-95"
                title={sheetOpen ? "Close options" : "Open options"}
                aria-label={sheetOpen ? "Close options" : "Open options"}
              >
                {sheetOpen ? (
                  // X Icon (when sheet open)
                  <svg
                    className="w-6 h-6"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                ) : (
                  // Menu Icon (when sheet closed)
                  <svg
                    className="w-6 h-6"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 6h18M3 12h18M3 18h18" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Overlay big play/pause (hidden when sheet open or while dragging) */}
        {overlayClickable && (
          <button
            onClick={togglePlay}
            className="absolute inset-0 z-30 flex items-center justify-center transition bg-black/10 hover:bg-black/20"
            aria-label="play-pause"
            title={isPlaying ? "Pause" : "Play"}
          >
            {/* Show play icon ONLY when paused */}
            {!isPlaying && (
              <div className="!p-4 rounded-full bg-black/60">
                <svg className="w-8 h-8" viewBox="0 0 24 24" fill="white">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            )}
          </button>
        )}

        {/* BOTTOM SHEET */}
        <div
          className={`absolute left-0 right-0 z-50 flex flex-col items-center transition-transform duration-400 ${
            sheetOpen ? "translate-y-0" : "translate-y-[62%]"
          }`}
          style={{ bottom: 0, pointerEvents: "auto" }}
        >
          <div
            className="w-full max-w-full bg-[#111317]/90 backdrop-blur-md rounded-t-[20px] border border-[#222] p-3 pt-2"
            style={{ boxShadow: "0 -10px 30px rgba(0,0,0,0.6)" }}
          >
            {/* handle */}
            <div className="flex justify-center w-full">
              <button
                onClick={() => setSheetOpen((s) => !s)}
                className="relative flex items-center justify-center h-6 transition rounded-full -top-2 w-14 bg-white/10 hover:bg-white/20"
                aria-label="toggle sheet"
                title={sheetOpen ? "Close" : "Open"}
              >
                <div className="w-10 h-1.5 rounded-full bg-white/20" />
              </button>
            </div>

            {/* header row */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3 group">
                {/* Logo container */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-12 h-12 transition-all duration-300 bg-white rounded-full hover:bg-transparent">
                    <img
                      src={props.match.leagueLogo}
                      alt="logo"
                      className="transition-transform duration-300 rounded-full h-11 w-11 hover:scale-110"
                    />
                  </div>

                  <div className="overflow-x-scroll xs:w-[70px] df:w-[120px] no-scrollbar scroll-smooth snap-x snap-mandatory text-nowrap">
                    <div className="font-semibold text-[20px]">{props.match.league}</div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center gap-2">
                {/* HOME TEAM */}
                <div className="relative w-12 h-12 p-2 transition bg-gray-800 rounded-full hover:bg-gray-700">
                  <img src={props.match.home.logo} alt="Home Logo" className="object-contain w-full h-full" />
                  <span className="absolute bottom-0 right-0 translate-x-[25%] translate-y-[25%] bg-amber-50 hover:bg-amber-50/70 text-black text-xs font-bold rounded-full px-2 py-[2px]">
                    { footballDatas.home }
                  </span>
                </div>

                {/* VS SPACE */}
                <span className="text-sm font-semibold text-gray-300">VS</span>

                {/* AWAY TEAM */}
                <div className="relative w-12 h-12 p-2 transition bg-gray-800 rounded-full hover:bg-gray-700">
                  <img src={props.match.away.logo} alt="Away Logo" className="object-contain w-full h-full" />
                  <span className="absolute bottom-0 left-0  translate-x-[-25%] translate-y-[25%] bg-amber-50 hover:bg-amber-50/70 text-black text-xs font-bold rounded-full px-2 py-[2px]">
                    {footballDatas.away}
                  </span>
                </div>
              </div>
            </div>
            
            {/* timer & progress */}
            <div className="flex justify-between mt-5 mb-1 text-xs text-light-text">
              <div className="timeReading">
                {duration ? `${Math.floor(current / 60)}:${String(Math.floor(current % 60)).padStart(2, "0")}` : "00:00"}{" "}
                / {duration ? `${Math.floor(duration / 60)}:${String(Math.floor(duration % 60)).padStart(2, "0")}` : "00:00"}
              </div>
              <div className="predictions">
                {props.match.prediction}
              </div>
            </div>

            <input
              type="range"
              min="0"
              max="100"
              step="0.01"
              value={progress}
              onChange={onRangeChange}
              onMouseUp={onRangeCommit}
              onTouchEnd={onRangeCommit}
              onTouchStart={() => setDragging(true)}
              onMouseDown={() => setDragging(true)}
              className="w-full h-1 mb-1 rounded-full cursor-pointer bg-dark-secondary accent-accent-green hover:bg-dark-secondary focus:outline-none"
            />

            {/* === VIDEO CONTROLS (HORIZONTAL SCROLL) === */}
            <div
              className="flex items-center gap-2 px-2 py-2 mt-3 overflow-x-auto select-none text-dark-secondary md:gap-3 no-scrollbar scroll-smooth"
            >

              {/* Rewind */}
              <button
                onClick={() => seekBySeconds(-10)}
                className="
                  flex-shrink-0 flex items-center gap-1 md:gap-2
                  px-3 py-1.5 md:px-4 md:py-2 rounded-xl
                  bg-dark-secondary hover:bg-dark-primary transition-all 
                  shadow-sm active:scale-95 text-xs md:text-sm text-light-text
                "
                title="Rewind 10 seconds"
              >
                <svg className="w-4 h-4 md:w-5 md:h-5" viewBox="0 0 24 24" fill="white">
                  <path d="M11 18V6l-8 6 8 6zm10 0V6l-8 6 8 6z" />
                </svg>
                <span>10s</span>
              </button>

              {/* Play / Pause */}
              <button
                onClick={() => (isPlaying ? pause() : play())}
                className={`
                  flex-shrink-0 flex items-center gap-1 md:gap-2
                  px-4 py-1.5 md:px-5 md:py-2.5 rounded-xl font-semibold
                  transition-all active:scale-95 text-xs md:text-sm
                  ${
                    isPlaying
                      ? "bg-c2 hover:bg-c1 text-white"
                      : "bg-accent-green hover:bg-accent-green/80 text-black"
                  }
                `}
                title={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? (
                  <svg className="w-4 h-4 md:w-5 md:h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M6 4h4v16H6zM14 4h4v16h-4z" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4 md:w-5 md:h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                )}
                <span>{isPlaying ? "Pause" : "Play"}</span>
              </button>

              {/* Forward */}
              <button
                onClick={() => seekBySeconds(10)}
                className="
                  flex-shrink-0 flex items-center gap-1 md:gap-2
                  px-3 py-1.5 md:px-4 md:py-2 rounded-xl
                  bg-dark-secondary hover:bg-dark-primary text-light-text
                  transition-all shadow-sm active:scale-95 text-xs md:text-sm
                "
                title="Forward 10 seconds"
              >
                <span>10s</span>
                <svg className="w-4 h-4 md:w-5 md:h-5" viewBox="0 0 24 24" fill="white">
                  <path d="M13 6v12l8-6-8-6zm-10 0v12l8-6-8-6z" />
                </svg>
              </button>

              {/* Reset */}
              <button
                onClick={() => {
                  if (playerRef.current) {
                    playerRef.current.seekTo(0);
                    setProgress(0);
                  }
                }}
                className="
                  flex-shrink-0 flex items-center gap-1 md:gap-2
                  px-3 py-1.5 md:px-4 md:py-2 rounded-xl
                  bg-dark-secondary hover:bg-dark-primary text-light-text
                  transition-all shadow-sm active:scale-95 text-xs md:text-sm
                "
                title="Restart Video"
              >
                <svg className="w-4 h-4 md:w-5 md:h-5" viewBox="0 0 24 24" fill="white">
                  <path d="M12 5V1L7 6l5 5V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z" />
                </svg>
                <span>Reset</span>
              </button>

              {/* Rotate */}
              <button
                onClick={toggleRotate}
                className="
                  flex-shrink-0 flex items-center gap-1 md:gap-2
                  px-3 py-1.5 md:px-4 md:py-2 rounded-xl
                  bg-dark-secondary hover:bg-dark-primary text-light-text
                  transition-all shadow-sm active:scale-95 text-xs md:text-sm
                "
                title="Rotate"
              >
                <svg className="w-4 h-4 md:w-5 md:h-5" viewBox="0 0 24 24" fill="white">
                  <path d="M12 2v4l3-3-3-3zm6.36 5.64A9 9 0 0 0 12 4V2a10.9 10.9 0 0 1 7.78 3.22L21 2v7h-7l2.36-2.36zM6.34 6.34A9 9 0 0 0 4 12h2a7 7 0 0 1 2.05-4.95L6.34 6.34z" />
                </svg>
                <span>Rotate</span>
              </button>

              {/* Quality Dropdown */}
              <select
                value={quality || ""}
                onChange={(e) => setPlayerQuality(e.target.value)}
                className="
                  flex-shrink-0 px-3 py-1.5 md:px-4 md:py-2
                  text-xs md:text-sm rounded-xl
                  bg-dark-secondary hover:bg-dark-primary text-light-text transition
                  border border-[#2b2b2b] focus:ring-1 focus:ring-[#00ff66] outline-none
                "
              >
                <option value="">{quality || "Auto"}</option>
                {availableQualities.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))}
              </select>

            </div>


            
          </div>
        </div>
      </div>
    </div>
  );
}


