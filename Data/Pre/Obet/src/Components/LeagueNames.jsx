// Obet/src/Components/LeagueNames.jsx

import React, { useState } from "react";
import uefa from "../assets/icons/UEFA.png";
import champions from "../assets/icons/champion.png";
import premier from "../assets/icons/PREMIER.png";
import superlig from "../assets/icons/superlig.jpg";
import womanlig from "../assets/icons/womanlig.jpg";

const LeagueNames = ({ onSelectSport }) => {
  const sports = [
    { name: "Champions League", icon: champions },
    { name: "Premier League", icon: premier },
    { name: "Super League", icon: superlig },
    { name: "UEFA Europa League", icon: uefa },
    { name: "Women's League", icon: womanlig },
  ];

  const [activeIndex, setActiveIndex] = useState(0);

  const handleClick = (index, sport) => {
    if (index !== activeIndex) { // only update if actual change
      setActiveIndex(index);
      onSelectSport && onSelectSport(sport.name);
    }
  };


  return (
    <div className="w-full ">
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
