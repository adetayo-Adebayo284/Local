// Obet/src/Components/LeagueNames.jsx

import React, { useEffect, useState } from "react";

const LeagueNames = ({ onSelectSport }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [data, setData] = useState({});
  const [sports, setSports] = useState([]);
  const [activeSport, setActiveSport] = useState(
    localStorage.getItem("selectedSport")
  ); // 👈 ONLY Basketball for now

  // ============================
  // Fetch matches (Basketball only)
  // ============================
  useEffect(() => {
    const fetchMatches = () => {
      fetch("http://localhost/backend/server/matches.php")
        .then((res) => res.json())
        .then((response) => {
          setData(response);
          localStorage.setItem("matches", JSON.stringify(response));

          // ----------------------------------
          // BUILD LEAGUES FOR ACTIVE SPORT ONLY
          // ----------------------------------
          const leagueMap = new Map();
          const matches = response[activeSport];

          if (Array.isArray(matches)) {
            matches.forEach((match) => {
              const leagueName = match.league;
              const leagueLogo = match.leagueLogo;

              if (leagueName && !leagueMap.has(leagueName)) {
                leagueMap.set(leagueName, {
                  name: leagueName,
                  icon: leagueLogo || "",
                });
              }
            });
          }

          setSports(Array.from(leagueMap.values()));
        })
        .catch((err) => console.error("Failed to fetch matches:", err));
    };

    // ============================
    // Load from cache first
    // ============================
    const cached = localStorage.getItem("matches");
    if (cached) {
      const parsed = JSON.parse(cached);
      setData(parsed);

      const leagueMap = new Map();
      const matches = parsed[activeSport];

      if (Array.isArray(matches)) {
        matches.forEach((match) => {
          if (match.league && !leagueMap.has(match.league)) {
            leagueMap.set(match.league, {
              name: match.league,
              icon: match.leagueLogo || "",
            });
          }
        });
      }

      setSports(Array.from(leagueMap.values()));
    }

    fetchMatches();
    const interval = setInterval(fetchMatches, 5000);
    return () => clearInterval(interval);
  }, [activeSport]); // 👈 reacts when sport changes


  

  const handleClick = (index, sport) => {
    if (index !== activeIndex) { // only update if actual change
      setActiveIndex(index);
      onSelectSport && onSelectSport(sport.name);
    }
  };


  return (
    <div className="w-full !mb-1">
      <div className="no-scrollbar">
        {sports.map((sport, index) => (          
          <button
            key={index}
            id={sport.name}
            onClick={() => handleClick(index, sport)}
            className={`sport-btn ${
              activeIndex === index
                ? "bg-[var(--color-accent-green)] border-0 border-[var(--color-accent-green)] text-[var(--color-dark-primary)] font-bold shadow-[0_0_15px_rgba(164,255,47,0.6)] scale-105"
                : "bg-[var(--color-dark-secondary)] text-[var(--color-main)] hover:border-2 hover:border-[var(--color-accent-green)] hover:text-[var(--color-accent-green)]"
            }`}
          >
            <div className="sport-btn-img-wrapper">
              <img
                src={sport.icon}
                alt={sport.name}
                className="rounded-full sport-btn-img"
              />
            </div>
            <span className="sport-btn-text">{sport.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default LeagueNames;
