import React, { useState } from "react";
import footballIcon from "../assets/icons/football.png";
import basketballIcon from "../assets/icons/basketball.png";
import tennisIcon from "../assets/icons/tennis.png";
import cricketIcon from "../assets/icons/cricket.png";
import rugbyIcon from "../assets/icons/rugby.png";

const SportSwiper = ({ onSelectSport }) => {
  const sports = [
    { name: "Basketball", icon: basketballIcon },
    { name: "Football", icon: footballIcon },
    { name: "Tennis", icon: tennisIcon },
    { name: "Cricket", icon: cricketIcon },
    { name: "Rugby", icon: rugbyIcon },
  ];

  const [activeIndex, setActiveIndex] = useState(0);

  const handleClick = (index, sport) => {    
    setActiveIndex(index);
    onSelectSport && onSelectSport(sport.name); // 🟢 notify parent
  };

  return (
    <div className="w-full">
      <div className="no-scrollbar">
        {sports.map((sport, index) => (
          <button
            key={index}
            id={sport.name}
            onClick={() => handleClick(index, sport)}
            className={`sport-btn ${
              activeIndex === index
                ? "bg-[var(--color-dark-primary)] border-2 border-[var(--color-accent-green)] text-[var(--color-accent-green)] shadow-[0_0_15px_rgba(164,255,47,0.6)] scale-105"
                : "bg-[var(--color-dark-secondary)] text-[var(--color-main)] hover:border-2 hover:border-[var(--color-accent-green)] hover:text-[var(--color-accent-green)]"
            }`}
          >
            <div className="sport-btn-img-wrapper">
              <img
                src={sport.icon}
                alt={sport.name}
                className="sport-btn-img"
              />
            </div>
            <span className="sport-btn-text">{sport.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default SportSwiper;
