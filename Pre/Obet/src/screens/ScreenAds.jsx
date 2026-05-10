import React from "react";
import { useNavigate } from "react-router-dom";
import "../index.css";
import "../theme.css";
import fifaTrophy from "../assets/fifa.png";

export default function ScreenAds() {
  const navigate = useNavigate();

  const routeToNextScreen = () => {
    navigate("/PreIndex");
  };

  return (
    <div className="profile-container">
      {/* === Main Section === */}
      <div className="profile-main">
        <h1 className="profile-year">SP</h1>

        <img
          src={fifaTrophy}
          alt="FIFA Trophy"
          className="profile-trophy"
        />

        <h2 className="profile-title">POINT SPORT</h2>
        <h3 className="profile-subtitle">YOUR GAME PREDICTION APP</h3>

        <p className="text-center profile-description">
          The 104 matches of the FIFA World Cup 2026 tournament will be organized in 16 football stadiums across
          the United States, Canada, and Mexico.
        </p>
      </div>

      {/* === Next Button === */}
      <button onClick={routeToNextScreen} className="profile-next-btn">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="white"
          className="profile-next-icon"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}
