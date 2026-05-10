import React from "react";
import data from "../server/matches.json";
import leagueLogo from "../assets/icons/football.png";
import psg from "../assets/icons/psg.png";
import madrid from "../assets/icons/madrid.png";

export default function League({ selectedSport, getSelectedMatch }) {
  return (
    <div className="league-container">
      <div className="league-card-wrapper">
        {selectedSport && data[selectedSport] ? (
          data[selectedSport].map((fixture, index) => (
            <div className="league-slide-item" key={index}>
              <div
                className="league-card"
                onClick={() => getSelectedMatch(fixture)} // ✅ pass full fixture on click
              >
                {/* HEADER */}
                <div className="league-card-header">
                  <div className="flex mr-2 league-card-name">
                    <img
                      className="league-card-logo"
                      src={leagueLogo}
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
                      <img className="league-team-logo" src={psg} alt="" />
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
                        src={madrid}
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

