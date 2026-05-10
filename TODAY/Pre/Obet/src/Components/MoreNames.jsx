// Obet/src/Components/MoreNames.jsx

import React, { useState } from "react";


const MoreNames = ({ onSelectSport }) => {
 const sports = [
  {
    name: "Line‑ups",
    icon: "https://img.icons8.com/color/48/000000/football-team.png"
  },
  {
    name: "Stats",
    icon: "https://img.icons8.com/color/48/000000/combo-chart.png"
  },
  {
    name: "Summary",
    icon: "https://img.icons8.com/color/48/000000/document.png"
  },
  {
    name: "H2H",
    icon: "https://img.icons8.com/color/48/000000/handshake.png"
  },
  {
    name: "Events",
    icon: "https://img.icons8.com/color/48/000000/calendar.png"
  },
  {
    name: "Standings",
    icon: "https://img.icons8.com/color/48/000000/medal.png"
  },
];

  const [activeIndex, setActiveIndex] = useState(0);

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

export default MoreNames;
