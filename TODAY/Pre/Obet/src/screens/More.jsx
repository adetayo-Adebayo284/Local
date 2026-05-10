import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { FiGitlab, FiArrowLeft, FiArrowRight } from "react-icons/fi";
import { Pagination } from "swiper/modules";
import stadiumBg from "../assets/img/stadium.jpg";
import PageHeader from "../Components/PageHeader";
import MoreNames from "../Components/MoreNames";
import MoreShows from "../Components/MoreShows";
import Lineups from "../Components/Lineups";
import Stats from "../Components/Stats";
import Summary from "../Components/Summary";
import H2H from "../Components/H2H";


export default function More() {
  const location = useLocation();
  const selectedMatch = location.state?.match; // the match passed from LiveMatchSwiper

  const [slides, setSlides] = useState(selectedMatch ? [selectedMatch] : []);
  const [selectedSport, setSelectedSport] = useState("Line‑ups");

  if (!slides.length) {
    return <div>No match selected.</div>;
  }
  
  // 🏆 Handle league selection
  const onSelectSport = (sport) => {
    console.log(sport);
    if (sport !== selectedSport) setSelectedSport(sport);
  };

  // SUMMARY COMPONET DATA IT SHOULD BE FROM SPORTSMONKS 
  const homeStats = [
    { type: "possession", value: 55 },
    { type: "shots", value: 14 },
    { type: "shots_on_target", value: 6 },
    { type: "passes", value: 482 },
    { type: "fouls", value: 9 },
    { type: "corners", value: 7 },
  ];

  const awayStats = [
    { type: "possession", value: 45 },
    { type: "shots", value: 10 },
    { type: "shots_on_target", value: 4 },
    { type: "passes", value: 401 },
    { type: "fouls", value: 12 },
    { type: "corners", value: 3 },
  ]
  
  // HEAD 2 HEAD DATA FROM SPORTMONKS 
  const pastMatches = [
    {
      date: "2025-10-15T18:00:00Z",
      homeTeam: "Chelsea",
      awayTeam: "Man U",
      homeScore: 2,
      awayScore: 1,
      competition: "Premier League"
    },
    {
      date: "2025-04-12T15:30:00Z",
      homeTeam: "Man U",
      awayTeam: "Chelsea",
      homeScore: 1,
      awayScore: 1,
      competition: "FA Cup"
    },
    {
      date: "2024-11-05T20:00:00Z",
      homeTeam: "Chelsea",
      awayTeam: "Man U",
      homeScore: 3,
      awayScore: 0,
      competition: "Champions League"
    }
  ];


  const renderSelected = () => {
    switch (selectedSport) {
      case "Line‑ups":
        return <Lineups />;
      case "Stats":
        return <Stats />;
      case "Summary":
        return <Summary home={homeStats} away={awayStats} />;
      case "H2H":
        return <H2H matches={pastMatches} />;
      case "Events":
        return <div>Events Content</div>;
      case "Standings":
        return <div>Standings Content</div>;
      default:
        return <div>Select a tab</div>;
    }
  };
  console.log(slides);
  
<FiArrowLeft className="w-6 h-6 text-white" />
  return (
    <div className="main-container">
        <PageHeader title={slides[0].league} />
        <br />
      <div className="mx-5 live-match-container">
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
        <div className="sticky top-10 z-2 bg-dark">
          <MoreNames onSelectSport={onSelectSport} />
        </div>
        {/* Render selected tab */}
        <div className="tab-content">{renderSelected()}</div>
      </div>
    </div>
  );
}
