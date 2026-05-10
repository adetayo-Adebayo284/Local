// Obet/src/Components/LiveMatchSwiper.jsx

import React, { useEffect, useMemo, useState } from "react";
// import { useNavigate } from "react-router-dom";

import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { Pagination } from "swiper/modules";
import football from "../assets/icons/football.png";
import franceFlag from "../assets/img/franceFlag.png";
import portugalFlag from "../assets/img/purtugarFlag.jpg";
import mbappe from "../assets/img/home_player.png";
import ronaldo from "../assets/img/ronaldo.png";
import stadiumBg from "../assets/img/stadium.jpg";
import League from "../Components/League";
import matchesJson from "../server/matches.json";
import LiveMatch from "../screens/LiveMatch";

/* --------------------------Navigation ---------------------------*/
// const navigateToMatch = (navigate, matchId) => { 
//   console.log();
// }

/* ------------------------- Date Parser -------------------------- */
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

/* ------------------------- Format Elapsed Time -------------------------- */
function formatElapsed(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export default function LiveMatchSwiper() {
  const [slides, setSlides] = useState([]);
  const [selectedMatchState, setSelectedMatchState] = useState(null); // 🟢 clicked match
  
  const rawMatches = useMemo(() => {
    if (!matchesJson) return [];
    if (Array.isArray(matchesJson)) return matchesJson;
    if (matchesJson.Football && Array.isArray(matchesJson.Football))
      return matchesJson.Football;
    const firstArray = Object.values(matchesJson).find((v) => Array.isArray(v));
    return firstArray || [];
  }, []);

  useEffect(() => {
    if (!rawMatches.length) return;

    const computeSlides = () => {
      const now = new Date();

      const processed = rawMatches.map((m, i) => {
        const parsed = parseMatchDate(m.date);
        const start = parsed || now;
        const diff = now - start;
        const duration = 2 * 60 * 60 * 1000; // 2 hours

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

      // Only show Live or Upcoming matches
      const activeMatches = processed
        .filter((m) => m.status === "live" || m.status === "upcoming")
        .sort((a, b) => {
          if (a.status === "live" && b.status !== "live") return -1;
          if (b.status === "live" && a.status !== "live") return 1;
          return a.start - b.start;
        });

      return activeMatches;
    };

    setSlides(computeSlides());
    const interval = setInterval(() => setSlides(computeSlides()), 5000);
    return () => clearInterval(interval);
  }, [rawMatches]);


  if (!slides.length)
    return (
      <div className="w-full h-[15rem] flex items-center justify-center text-gray-300">
        <img src={football} alt="" className="w-20 bl" />
        <div className="inline-block empty">
          No live or upcoming matches right now.
        </div>
        
      </div>
    );
  
  const selectedMatch = (matchDetails) => {
    if (matchDetails) {
      setSelectedMatchState(matchDetails)
    } else {
      console.log("No match data received");
    }
  }

  // ✅ If a match is selected, overlay LiveMatch fullscreen
  if (selectedMatchState) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black z-5">
        <LiveMatch match={selectedMatchState} />
        <button
          onClick={() => setSelectedMatchState(null)} // close video overlay
          className="absolute px-4 py-2 text-sm text-white bg-red-600 rounded-full top-4 right-4 hover:bg-red-700"
        >
          ✕ Close
        </button>
      </div>
    );
  }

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
            
            <SwiperSlide key={match.id}
              onClick={() => selectedMatch(match)}
            >
              <div className="w-full h-[15rem] flex items-center justify-center select-none cursor-pointer rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.6)] overflow-hidden transition-transform duration-500 hover:scale-[1.02]">
                <div
                  className="relative w-full h-full bg-center bg-cover rounded-3xl"
                  style={{ backgroundImage: `url(${stadiumBg})` }}
                >
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-black/50"></div>

                  {/* Header */}
                  <div className="absolute left-0 right-0 flex items-center justify-between px-10 text-sm font-medium text-white top-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        match.status === "live" ? "bg-red-600" : "bg-yellow-600"
                      }`}
                    >
                      {match.status}
                    </span>

                    {/* Replace LIVE NOW with elapsed or start time */}
                    <span>
                      {match.status === "Live"
                        ? `${match.elapsed} ⏱`
                        : match.start.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                    </span>

                    <span className="italic">{match.prediction}</span>
                  </div>

                  {/* Stadium */}
                  <div className="absolute top-[110px] left-1/2 -translate-x-1/2 text-white text-[13px] font-medium italic drop-shadow-md">
                    {match.stadium}
                  </div>

                  {/* Player Images */}
                  <img
                    src={match.home.player}
                    alt={match.home.name}
                    className="absolute bottom-16 left-[-15px] w-[120px] opacity-90"
                  />
                  <img
                    src={match.away.player}
                    alt={match.away.name}
                    className="absolute bottom-16 right-[-15px] w-[120px] opacity-90"
                  />

                  {/* Scoreboard */}
                  <div className="absolute bottom-[20px] left-1/2 -translate-x-1/2 w-full px-4">
                    <div className="flex items-center justify-between bg-white/10 backdrop-blur-md rounded-full py-2 px-4 border border-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:bg-white/20 transition-all duration-500">
                      <div className="w-[65px] h-[65px] bg-white rounded-full flex items-center justify-center hover:scale-110 transition-transform duration-300">
                        <img
                          src={match.home.flag}
                          className="w-full h-full rounded-full"
                        />
                      </div>

                      <div className="text-white text-[40px] font-extrabold drop-shadow-lg">
                        {match.displayScore}
                      </div>

                      <div className="w-[65px] h-[65px] bg-white rounded-full flex items-center justify-center hover:scale-110 transition-transform duration-300">
                        <img
                          src={match.away.flag}
                          className="w-full h-full rounded-full"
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