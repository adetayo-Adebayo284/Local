// Obet/src/Components/LiveMatchSwiper.jsx

import React, { useEffect, useMemo, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { useNavigate } from "react-router-dom";
import "swiper/css";
import "swiper/css/pagination";
import { Pagination } from "swiper/modules";
import football from "../assets/icons/football.png";
import franceFlag from "../assets/img/franceFlag.png";
import portugalFlag from "../assets/img/purtugarFlag.jpg";
import mbappe from "../assets/img/home_player.png";
import ronaldo from "../assets/img/ronaldo.png";
import stadiumBg from "../assets/img/stadium.jpg";
import LiveMatch from "../screens/LiveMatch";
import { Navigate } from "react-router-dom";
import More from "../screens/More";

// ------------------------- Date Parser --------------------------
function parseMatchDate(rawDate) {
  if (!rawDate) return null;
  const cleaned = rawDate.replace(";", "T").trim();
  let parsed = new Date(cleaned);
  if (isNaN(parsed)) {
    const [datePart, timePart] = rawDate.split(";");
    if (datePart && timePart) {
      const [y, m, d] = datePart.trim().split("-").map(Number);
      const [hh, mm, ss] = timePart.trim().split(":").map(Number);
      parsed = new Date(y, m - 1, d, hh, mm, ss || 0);
    }
  }
  return parsed;
}

// ------------------------- Format Elapsed Time --------------------------
function formatElapsed(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export default function LiveMatchSwiper({ selectedDate, selectedLeague }) {
  const [slides, setSlides] = useState([]);
  const [selectedMatchState, setSelectedMatchState] = useState(null); 
  const [selectedMatchShowState, setSelectedMatchShowState] = useState(null); 
  const [matchesJson, setData] = useState({});

  const navigate = useNavigate();
  
  // ------------------------- Backend fetch & localStorage -------------------------
  useEffect(() => {
    const fetchMatches = () => {
      fetch("http://localhost/backend/server/matches.php")
        .then((res) => res.json())
        .then((response) => {
          setData(response);
          localStorage.setItem("matches", JSON.stringify(response));
        })
        .catch((err) => console.error("Failed to fetch matches:", err));
    };

    const cached = localStorage.getItem("matches");
    if (cached) setData(JSON.parse(cached));

    fetchMatches();
    const interval = setInterval(fetchMatches, 5000);
    return () => clearInterval(interval);
  }, []);
  
  // ------------------------- Extract raw matches -------------------------
  const rawMatches = useMemo(() => {
    if (!matchesJson) return [];

    // Backend already returned an array
    if (Array.isArray(matchesJson)) return matchesJson;

    // 🔥 Dynamic sport key (Basketball, Football, etc.)
    if (
      selectedLeague &&
      matchesJson[selectedLeague] &&
      Array.isArray(matchesJson[selectedLeague])
    ) {
      return matchesJson[selectedLeague];
    }

    // Fallback: first array found in object
    const firstArray = Object.values(matchesJson).find((v) =>
      Array.isArray(v)
    );

    return firstArray || [];
  }, [matchesJson, selectedLeague]);

  // ------------------------- Compute slides -------------------------
  useEffect(() => {
    if (!rawMatches.length) return;

    const computeSlides = () => {
      const now = new Date();

      const processed = rawMatches.map((m, i) => {
        const start = parseMatchDate(m.date) || now;
        const diff = now - start;
        const duration = 2 * 60 * 60 * 1000;

        let status = "finished";
        if (diff >= 0 && diff <= duration) status = "live";
        else if (start > now) status = "upcoming";

        return {
          id: m.id ?? i,
          league: m.league ?? "League",
          leagueLogo: m.leagueLogo ?? "",
          stadium: m.stadium ?? "Arena",
          prediction: m.prediction ?? "",
          date: m.date ?? "",
          start,
          elapsed: diff > 0 ? formatElapsed(diff) : "0:00",
          status,
          score: {
            home: m.score?.home ?? "-",
            away: m.score?.away ?? "-",
          },
          displayScore:
            typeof m.score === "object"
              ? `${m.score.home ?? "-"}:${m.score.away ?? "-"}`
              : "-:-",
          home: {
            team: m.home?.team ?? "Home",
            logo: m.home?.logo ?? "",
            flag: franceFlag,
            player: mbappe,
          },
          away: {
            team: m.away?.team ?? "Away",
            logo: m.away?.logo ?? "",
            flag: portugalFlag,
            player: ronaldo,
          },
          videoId: m.videoId ?? "",
        };
      });

      return processed
        .filter((m) => m.status === "live" || m.status === "upcoming")
        .sort((a, b) => {
          if (a.status === "live" && b.status !== "live") return -1;
          if (b.status === "live" && a.status !== "live") return 1;
          return a.start - b.start;
        });
    };

    setSlides(computeSlides());
    const interval = setInterval(() => setSlides(computeSlides()), 5000);
    return () => clearInterval(interval);
  }, [rawMatches]);

  // ------------------------- Select match -------------------------
  const selectedMatch = (matchDetails) => {
    if (matchDetails) setSelectedMatchState(matchDetails);
  };

  const selectedMatchDetails = (matchDetails) => {
    if (matchDetails) {
      setSelectedMatchShowState(matchDetails);
      // Navigate to More screen and pass selected match via state
      navigate("/more", { state: { match: matchDetails } });
    }
  };

  if (!slides.length) {
    return (
      <div className="w-full h-[15rem] flex items-center justify-center text-gray-300">
        <img src={football} alt="" className="w-20 bl" />
        <div className="inline-block empty">
          No live or upcoming matches right now.
        </div>
      </div>
    );
  }

  // ------------------------- Live match overlay -------------------------
  if (selectedMatchState) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
        <LiveMatch match={selectedMatchState} />
        <button
          onClick={() => setSelectedMatchState(null)}
          className="absolute !px-4 !py-2 text-sm text-white bg-red-600 rounded-full top-4 right-4 hover:bg-red-700"
        >
          ✕ Close
        </button>
      </div>
    );
  }

  // ------------------------- Render Swiper -------------------------
  return (
    <div className="live-match-container">
      <div className="live-match-wraper">
        <Swiper
          pagination={{ clickable: true }}
          modules={[Pagination]}
          className="w-full mySwiper"
          spaceBetween={20}
          slidesPerView={1}
          grabCursor
        >
          {slides.map((match) => (
            <SwiperSlide key={match.id}>
              <div className="w-full h-[15rem] flex items-center justify-center select-none cursor-pointer rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.6)] overflow-hidden transition-transform duration-500 hover:scale-[1.02]">
                <div
                  className="relative w-full h-full bg-center bg-cover rounded-3xl"
                  style={{ backgroundImage: `url(${stadiumBg})` }}
                  onClick={() => selectedMatchDetails(match)}
                >
                  <div className="absolute inset-0 bg-black/50"></div>

                  {/* TOP BAR */}
                  <div className="absolute left-0 right-0 flex items-center justify-between !px-10 text-sm font-medium text-white top-2">
                    <span
                      className={`!px-3 !py-1 rounded-full text-xs font-semibold ${
                        match.status === "live" ? "bg-red-600" : "bg-yellow-600"
                      }`}
                      onClick={(e) => {
                        e.stopPropagation(); // prevent wrapper navigation
                        selectedMatch(match);
                      }}
                    >
                      {match.status.toUpperCase()}
                    </span>

                    <span>
                      {match.status === "live"
                        ? `${match.elapsed} ⏱`
                        : match.start.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                    </span>

                    <span className="italic">{match.prediction}</span>
                  </div>

                  {/* STADIUM */}
                  <div className="absolute top-[110px] left-1/2 -translate-x-1/2 text-white text-[13px] font-medium italic drop-shadow-md">
                    {match.stadium}
                  </div>

                  {/* PLAYERS */}
                  <img
                    src={match.home.player}
                    alt={match.home.team}
                    className="absolute bottom-16 left-[-15px] w-[120px] opacity-90"
                  />
                  <img
                    src={match.away.player}
                    alt={match.away.team}
                    className="absolute bottom-16 right-[-15px] w-[120px] opacity-90"
                  />

                  {/* SCORE CARD */}
                  <div className="absolute bottom-[20px] left-1/2 -translate-x-1/2 w-full !px-4">
                    <div className="flex items-center justify-between bg-white/10 backdrop-blur-md rounded-full py-2 px-4 border border-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:bg-white/20 transition-all duration-500">
                      <div className="w-[65px] h-[65px] bg-white rounded-full flex items-center justify-center hover:scale-110 transition-transform duration-300">
                        <img
                          src={match.home.logo}
                          className="w-full h-full rounded-full"
                          alt=""
                        />
                      </div>

                      <div className="text-white text-[40px] font-extrabold drop-shadow-lg">
                        {match.displayScore}
                      </div>

                      <div className="w-[65px] h-[65px] bg-white rounded-full flex items-center justify-center hover:scale-110 transition-transform duration-300">
                        <img
                          src={match.away.logo}
                          className="w-full h-full rounded-full"
                          alt=""
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  );
}
