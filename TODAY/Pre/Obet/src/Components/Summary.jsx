// Summary.jsx
import React from "react";
import "../summary.css";

const summaryLabels = {
  possession: "Possession",
  shots: "Total Shots",
  shots_on_target: "Shots on Target",
  passes: "Passes",
  fouls: "Fouls",
  corners: "Corners",
};

const Summary = ({ home, away }) => {
  return (
    <div className="summary-container">
      <h2>Match Summary</h2>

      {Object.keys(summaryLabels).map((statKey) => {
        const homeStat = home.find((s) => s.type === statKey)?.value ?? "-";
        const awayStat = away.find((s) => s.type === statKey)?.value ?? "-";

        return (
          <div className="summary-row" key={statKey}>
            <span className="team home">{homeStat}{statKey === "possession" ? "%" : ""}</span>
            <span className="label">{summaryLabels[statKey]}</span>
            <span className="team away">{awayStat}{statKey === "possession" ? "%" : ""}</span>
          </div>
        );
      })}
    </div>
  );
};

export default Summary;
