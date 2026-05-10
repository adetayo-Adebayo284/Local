import React, { useEffect, useState } from "react";
// import data from "../server/matches.json";
import leagueLogo from "../assets/icons/football.png";
import psg from "../assets/icons/psg.png";
import madrid from "../assets/icons/madrid.png";


export default function MoreShows({ selectedSport, getSelectedMatch }) {
  // BACKEND CALL
  const [data, setData] = useState({});

  useEffect(() => {
    // 🔹 Auto detect current week (Sunday → Saturday)
    const getCurrentWeekRange = () => {
      const now = new Date();

      const day = now.getDay(); // 0 = Sunday, 1 = Monday, ... 6 = Saturday

      // Week start = previous Sunday
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - day);
      weekStart.setHours(0, 0, 0, 0);

      // Week end = next Saturday
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);

      return { weekStart, weekEnd };
    };

    const filterByWeek = (response) => {
      const { weekStart, weekEnd } = getCurrentWeekRange();

      const filtered = { ...response };

      Object.keys(filtered).forEach((category) => {
        filtered[category] = filtered[category].filter((match) => {
          const matchDate = new Date(match.date);
          return matchDate >= weekStart && matchDate <= weekEnd;
        });
      });

      return filtered;
    };

    const fetchMatches = () => {
      fetch("http://localhost/backend/server/matches.php")
        .then((res) => res.json())
        .then((response) => {
          const weekData = filterByWeek(response);

          setData(weekData);
          localStorage.setItem("matches", JSON.stringify(weekData));
        })
        .catch((err) => console.error("Failed to fetch matches:", err));
    };

    // Load cached data first
    const cached = localStorage.getItem("matches");
    if (cached) {
      setData(JSON.parse(cached));
    }

    // Initial fetch
    fetchMatches();

    // Auto refresh every 5 seconds
    const interval = setInterval(fetchMatches, 5000);

    return () => clearInterval(interval);

  }, []);



    
  return (
    
    <div className="league-container">
      <div className="league-card-wrapper">
        {selectedSport ? (
          data[selectedSport].map((fixture, index) => (
            <div className="league-slide-item" key={index}>
              <div
                className="league-card"
              >
                {/* HEADER */}
                <div className="league-card-header"
                  onClick={() => getSelectedMatch(fixture)} // ✅ pass full fixture on click
                >
                  <div className="flex mr-2 league-card-name">
                    <img
                      className="league-card-logo"
                      src={fixture.leagueLogo}
                      alt="League Logo"
                    />
                    <div className="league-title">
                      <h2 className="league-name">
                        {fixture.league.toUpperCase()}
                      </h2>
                    </div>
                  </div>
                  <h2 className="league-status">{fixture.status}</h2>
                </div>

                {/* BODY */}
                <div className="league-team-wraper">
                  {/* HOME */}
                  <div className="league-team-home">
                    <div className="league-logo-wapper">
                      <img className="league-team-logo" src={fixture.home.logo} alt="" />
                    </div>
                    <h2 className="league-team-name">
                      {fixture.home.team.toUpperCase()}
                    </h2>
                  </div>

                  {/* SCORE + DATE */}
                  <div className="league-fixture-date-wapper">
                    <div className="league-fixture-date scrollbar-hide">
                      {fixture.date}
                    </div>
                    <div className="score-versus">
                      <span className="home">{fixture.score.home}&nbsp;</span>
                      <span className="divider">:</span>
                      <span className="away">&nbsp;{fixture.score.away}</span>
                    </div>
                    <div className="league-fixture-prediction">
                      {fixture.prediction}
                    </div>
                  </div>

                  {/* AWAY */}
                  <div className="league-team-home">
                    <div className="league-logo-wapper">
                      <img
                        src={fixture.away.logo}
                        alt=""
                        className="league-team-logo"
                      />
                    </div>
                    <h2 className="league-team-name">
                      {fixture.away.team.toUpperCase()}
                    </h2>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <h1 className="text-2xl font-extrabold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-accent-green)] via-white to-[var(--color-accent-green)] drop-shadow-[0_0_10px_rgba(164,255,47,0.4)] animate-pulse text-center">
            {selectedSport} fixtures are not available
          </h1>
        )}
      </div>
    </div>
  );
}
