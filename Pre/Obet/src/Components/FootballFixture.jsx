// Obet/src/Components/FootballFixture.jsx

import React, { useEffect, useState } from "react";
import champions from "../assets/icons/champion.png";
import premier from "../assets/icons/PREMIER.png";
import superlig from "../assets/icons/superlig.jpg";
import uefa from "../assets/icons/UEFA.png";
import womanlig from "../assets/icons/womanlig.jpg";

// Import flags/logos
import psg from "../assets/icons/psg.png";
import madrid from "../assets/icons/madrid.png";

// import footballData from "../server/matches.json";

const leagueLogos = { champions, premier, superlig, uefa, womanlig };
const teamLogos = { psg, madrid }; // add more as needed

export default function FootballFixture({
  selectDateChoice,
  selectedDate,
  selectedLeague,
  searchItem,
  searchQuery,
  getMatch
}) {
  
  // BACKEND CALL
  const [footballData, setData] = useState(null);
  const [selectedSport, setSelectedSport] = useState(null);

    
  useEffect(() => {
    // ✅ 1. Load data from localStorage first
    const cached = localStorage.getItem("matches");
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        setData(parsed);
      } catch (e) {
        console.error("Failed to parse localStorage data:", e);
      }
    }

    // ✅ 2. Define function to fetch fresh data
    const fetchMatches = () => {
      fetch("http://localhost/backend/server/matches.php")
        .then((res) => res.json())
        .then((response) => {
          // ✅ Update both state & localStorage
          setData(response);
          localStorage.setItem("matches", JSON.stringify(response));
        })
        .catch((err) => console.error("Failed to fetch matches:", err));
    };

    // ✅ 3. Fetch every 5 seconds
    fetchMatches();
    const interval = setInterval(fetchMatches, 5000);

    return () => clearInterval(interval);
  }, []);

  
  // ------------------------- Fallback loading -------------------------
  useEffect(() => {
    const sport = localStorage.getItem("selectedSport") || "Football";
    setSelectedSport(sport);
  }, []);

  if (
    !footballData ||
    !selectedSport ||
    !Array.isArray(footballData[selectedSport])
  ) {
    return (
      <div className="py-4 text-center text-gray-400 animate-pulse">
        Loading fixtures...
      </div>
    );
  }

  // ------------------------- Safe filtering -------------------------
  const fixtures = footballData[selectedSport].filter((match) => {
    const matchDate = new Date(match.date);
    const matchDay = matchDate.getDate();

    return (
      match.league === selectedLeague && // ✅ league name
      matchDay === selectDateChoice
    );
  });



  // // ✅ 4. Use fallback if footballData is not yet loaded
  // if (!footballData || !footballData.Basketball) {
  //   return (
  //     <div className="py-4 text-center text-gray-400 animate-pulse">
  //       Loading fixtures...
  //     </div>
  //   );
  // }

  // // ✅ 5. Safe filtering
  // const fixtures = footballData.Basketball.filter((match) => {
  //   const matchDate = new Date(match.date);
  //   const matchDay = matchDate.getDate();
  //   return match.league === selectedLeague && matchDay === selectDateChoice;
  // });

  if (!fixtures.length) {
    return (
      <div className="py-4 text-center text-gray-400">
        No matches found for{" "}
        <b className="font-bold text-light-text">
          {String(searchQuery)?.length > 0
            ? String(searchQuery).replace("undefined", "THAT")
            : selectedLeague}
        </b>{" "}
        on selected date, please change the date.
      </div>
    );
  }


  const selectedMatch = (matchDetails) => {
    getMatch(matchDetails);
  }
  
  
  return (
    <>
      {/* FOR NORMAL CARD  */}
      {searchItem.length > 0 ? (
        <>
          {searchItem.map((match, idx) => {
            const homeScore = match.score.home !== "-" ? match.score.home : "-";
            const awayScore = match.score.away !== "-" ? match.score.away : "-";
            const homeLeading =
              homeScore !== "-" && awayScore !== "-" && homeScore > awayScore;

            const homeLogo = teamLogos[match.home.logo] || psg;
            const awayLogo = teamLogos[match.away.logo] || madrid;

            return (
              <div
                key={idx}
                className="football-fixture-container"
              >
                <h2 className="m-2 text-light-text/70">
                  {match.league.length > 0 ? match.league : ''}
                </h2>
                <div className="football-fixture-wrapper">
                  <div className="football-fixture-card">
                    
                    {/* === HOME TEAM === */}
                    <div className="league-logo-wapper">
                      <div className="football-team-home">
                        <img src={match.home.logo} alt={match.home.team} className="league-team-logo" />
                      </div>
                      <div className="league-team-name !text-light-text">
                        {match.home.team}
                      </div>
                    </div>

                    {/* === MIDDLE SECTION === */}
                    <div className="flex flex-col items-center text-center football-fixture-middle">
                      {/* Match Time */}
                      <div className="mb-1 text-xs xs:text-[12px] df:text-[13px] dff:text-[14px] sm:text-[15px] md:text-[16px] fifa">
                        {new Date(match.date).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>

                      {/* Scores + LIVE Badge */}
                      <div className="flex items-center justify-center gap-2 xs:gap-1 df:gap-1 dff:gap-2 sm:gap-2 md:gap-3">

                        {/* HOME SCORE + BLINK */}
                        <div className="flex items-center space-x-1">
                          {/* Blink Dot (only if not '-') */}
                          {homeScore !== "-" && (
                            <div className="relative flex items-center justify-center w-4 h-4 xs:w-4 xs:h-4 md:w-5 md:h-5">
                              {/* Green blink if leading, red static if losing */}
                              {homeLeading ? (
                                <>
                                  <span className="absolute w-full h-full bg-green-500 rounded-full opacity-75 animate-ping"></span>
                                  <span className="relative flex items-center justify-center w-full h-full text-sm font-bold text-white bg-green-500 rounded-full">
                                    •
                                  </span>
                                </>
                              ) : awayScore !== "-" && awayScore > homeScore ? (
                                <span className="relative flex items-center justify-center w-full h-full text-sm font-bold text-white bg-red-500 rounded-full">
                                  •
                                </span>
                              ) : null}
                            </div>
                          )}
                          <span className="text-lg xs:text-[18px] df:text-[24px] dff:text-[32px] sm:text-xl md:text-2xl font-extrabold text-white px-1">
                            {homeScore}
                          </span>
                        </div>

                        {/* LIVE BADGE */}
                        <div
                          className={`!px-2 !py-1.5 xs:px-1 xs:py-0 text-xs xs:text-[10px] sm:text-xs md:text-sm font-semibold text-white rounded-full football-fixture-status cursor-pointer ${
                            match.status === "Live" ? "bg-red-600" : "bg-gray-600"
                          }`}
                          onClick={() => selectedMatch(match)}
                        >
                          {match.status}
                        </div>

                        {/* AWAY SCORE + BLINK */}
                        <div className="flex items-center space-x-1">
                          <span className="text-lg xs:text-[18px] df:text-[24px] dff:text-[32px] sm:text-xl md:text-2xl font-extrabold text-white px-1">
                            {awayScore}
                          </span>
                          
                          {/* Blink Dot (only if not '-') */}
                          {awayScore !== "-" && (
                            <div className="relative flex items-center justify-center w-full h-full xs:w-4 xs:h-4 md:w-5 md:h-5">
                              {/* Green blink if leading, red static if losing */}
                              {!homeLeading && homeScore !== "-" && awayScore > homeScore ? (
                                <>
                                  <span className="absolute w-full h-full bg-green-500 rounded-full opacity-75 animate-ping"></span>
                                  <span className="relative flex items-center justify-center w-full h-full text-sm font-bold text-white bg-green-500 rounded-full">
                                    •
                                  </span>
                                </>
                              ) : homeLeading && homeScore > awayScore ? (
                                <span className="relative flex items-center justify-center w-full h-full text-sm font-bold text-white bg-red-500 rounded-full">
                                  •
                                </span>
                              ) : null}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Prediction */}
                      <div className="mt-1 text-xs xs:text-[10px] df:text-[11px] dff:text-[12px] sm:text-sm md:text-[16px] text-gray-300 football-fixture-prediction">
                        {match.prediction}
                      </div>
                    </div>


                    {/* === AWAY TEAM === */}
                    <div className="league-logo-wapper">
                      <div className="football-team-home">
                        <img src={match.away.logo} alt={match.away.team} className="league-team-logo" />
                      </div>
                      <div className="league-team-name !text-light-text">
                        {match.away.team}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </>
      ) : (
        <>
          {/* FOR SEARCH CARDS  */}
          {fixtures.map((match, idx) => {
            const homeScore = match.score.home !== "-" ? match.score.home : "-";
            const awayScore = match.score.away !== "-" ? match.score.away : "-";
            const homeLeading =
              homeScore !== "-" && awayScore !== "-" && homeScore > awayScore;

            const homeLogo = teamLogos[match.home.logo] || psg;
            const awayLogo = teamLogos[match.away.logo] || madrid;

            return (
              <div
                key={idx}
                className="football-fixture-container"
              >
                <div className="football-fixture-wrapper">
                  <div className="football-fixture-card">
                    
                    {/* === HOME TEAM === */}
                    <div className="league-logo-wapper">
                      <div className="football-team-home">
                        <img src={match.home.logo} alt={match.home.team} className="league-team-logo" />
                      </div>
                      <div className="league-team-name !text-light-text">
                        {match.home.team}
                      </div>
                    </div>

                    {/* === MIDDLE SECTION === */}
                    <div className="flex flex-col items-center text-center football-fixture-middle">
                      {/* Match Time */}
                      <div className="mb-1 text-xs xs:text-[12px] df:text-[13px] dff:text-[14px] sm:text-[15px] md:text-[16px] fifa">
                        {new Date(match.date).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>

                      {/* Scores + LIVE Badge */}
                      <div className="flex items-center justify-center gap-2 xs:gap-1 df:gap-1 dff:gap-2 sm:gap-2 md:gap-3">

                        {/* HOME SCORE + BLINK */}
                        <div className="flex items-center space-x-1">
                          {/* Blink Dot (only if not '-') */}
                          {homeScore !== "-" && (
                            <div className="relative flex items-center justify-center w-4 h-4 xs:w-4 xs:h-4 md:w-5 md:h-5">
                              {/* Green blink if leading, red static if losing */}
                              {homeLeading ? (
                                <>
                                  <span className="absolute w-full h-full bg-green-500 rounded-full opacity-75 animate-ping"></span>
                                  <span className="relative flex items-center justify-center w-full h-full text-sm font-bold text-white bg-green-500 rounded-full">
                                    •
                                  </span>
                                </>
                              ) : awayScore !== "-" && awayScore > homeScore ? (
                                <span className="relative flex items-center justify-center w-full h-full text-sm font-bold text-white bg-red-500 rounded-full">
                                  •
                                </span>
                              ) : null}
                            </div>
                          )}
                          <span className="text-lg xs:text-[18px] df:text-[24px] dff:text-[32px] sm:text-xl md:text-2xl font-extrabold text-white px-1">
                            {homeScore}
                          </span>
                        </div>

                        {/* LIVE BADGE */}
                        <div
                          className={`!px-2 !py-1.5 xs:px-1 xs:py-0 text-xs xs:text-[10px] sm:text-xs md:text-sm font-semibold text-white rounded-full football-fixture-status cursor-pointer ${
                            match.status === "Live" ? "bg-red-600" : "bg-gray-600"
                          }`}
                          onClick={() => selectedMatch(match)}
                        >
                          {match.status}
                        </div>

                        {/* AWAY SCORE + BLINK */}
                        <div className="flex items-center space-x-1">
                          <span className="text-lg xs:text-[18px] df:text-[24px] dff:text-[32px] sm:text-xl md:text-2xl font-extrabold text-white px-1">
                            {awayScore}
                          </span>
                          {/* Blink Dot (only if not '-') */}
                          {awayScore !== "-" && (
                            <div className="relative flex items-center justify-center w-full h-full xs:w-4 xs:h-4 md:w-5 md:h-5">
                              {/* Green blink if leading, red static if losing */}
                              {!homeLeading && homeScore !== "-" && awayScore > homeScore ? (
                                <>
                                  <span className="absolute w-full h-full bg-green-500 rounded-full opacity-75 animate-ping"></span>
                                  <span className="relative flex items-center justify-center w-full h-full text-sm font-bold text-white bg-green-500 rounded-full">
                                    •
                                  </span>
                                </>
                              ) : homeLeading && homeScore > awayScore ? (
                                <span className="relative flex items-center justify-center w-full h-full text-sm font-bold text-white bg-red-500 rounded-full">
                                  •
                                </span>
                              ) : null}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Prediction */}
                      <div className="mt-1 text-xs xs:text-[10px] df:text-[11px] dff:text-[12px] sm:text-sm md:text-[16px] text-gray-300 football-fixture-prediction">
                        {match.prediction}
                      </div>
                    </div>


                    {/* === AWAY TEAM === */}
                    <div className="league-logo-wapper">
                      <div className="football-team-home">
                        <img src={match.away.logo} alt={match.away.team} className="league-team-logo" />
                      </div>
                      <div className="league-team-name !text-light-text">
                        {match.away.team}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </>
      )}
    </>
  );
}

