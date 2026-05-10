// H2H.jsx
import React from "react";
import "../h2h.css";

const H2H = ({ matches }) => {
  // matches is an array of past encounters
  // Each match: { date, homeTeam, awayTeam, homeScore, awayScore, competition }
  return (
    <div className="h2h-container">
      <h2>Head-to-Head</h2>

      {matches.length === 0 ? (
        <p className="no-matches">No past encounters found.</p>
      ) : (
        <div className="h2h-list">
          {matches.map((match, index) => (
            <div className="h2h-row" key={index}>
              <span className="date">{new Date(match.date).toLocaleDateString()}</span>
              <span className="teams">
                <span className="team home">{match.homeTeam}</span>
                <span className="score">{match.homeScore} - {match.awayScore}</span>
                <span className="team away">{match.awayTeam}</span>
              </span>
              <span className="competition">{match.competition}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default H2H;
