
// App.jsx
import React, { useState } from "react";
import "../stats.css";

// SportMonks-style stats data for Home and Away
const homeStats = [
  {
    player: { id: 1, fullname: "Hugo Lloris", position: "GK" },
    team_id: 101,
    statistics: { saves: 5, goals_conceded: 1, tackles: null, passes: null, pass_accuracy: 85, shots: null, goals: null }
  },
  { player: { id: 2, fullname: "Benjamin Pavard", position: "RB" }, team_id: 101, statistics: { tackles: 4, passes: 50, pass_accuracy: 90 } },
  { player: { id: 3, fullname: "Raphael Varane", position: "CB" }, team_id: 101, statistics: { tackles: 3, passes: 45, pass_accuracy: 88 } },
  { player: { id: 4, fullname: "Samuel Umtiti", position: "CB" }, team_id: 101, statistics: { tackles: 2, passes: 40, pass_accuracy: 87 } }
];

const awayStats = [
  { player: { id: 11, fullname: "Kylian Mbappe", position: "ST" }, team_id: 102, statistics: { shots: 6, goals: 3, pass_accuracy: 83 } },
  { player: { id: 12, fullname: "Olivier Giroud", position: "ST" }, team_id: 102, statistics: { shots: 4, goals: 1, pass_accuracy: 80 } },
  { player: { id: 13, fullname: "Paul Pogba", position: "CM" }, team_id: 102, statistics: { tackles: 3, passes: 70, pass_accuracy: 92 } },
  { player: { id: 14, fullname: "N'Golo Kante", position: "CM" }, team_id: 102, statistics: { tackles: 7, passes: 65, pass_accuracy: 90 } }
];

export default function App() {
  const [selectedTeam, setSelectedTeam] = useState("home");

  const statsData = selectedTeam === "home" ? homeStats : awayStats;

  return (
    <div className="stats-container">
      <h2>{selectedTeam === "home" ? "Home Team Stats" : "Away Team Stats"}</h2>
      
      <table className="stats-table">
        <thead>
          <tr>
            <th>Player</th>
            <th>Position</th>
            <th>Saves</th>
            <th>Goals Conceded</th>
            <th>Tackles</th>
            <th>Passes</th>
            <th>Pass Accuracy</th>
            <th>Shots</th>
            <th>Goals</th>
          </tr>
        </thead>
        <tbody>
          {statsData.map((player, index) => (
            <tr key={index}>
              <td data-label="Player">{player.player.fullname}</td>
              <td data-label="Position">{player.player.position}</td>
              <td data-label="Saves">{player.statistics.saves ?? "-"}</td>
              <td data-label="Goals Conceded">{player.statistics.goals_conceded ?? "-"}</td>
              <td data-label="Tackles">{player.statistics.tackles ?? "-"}</td>
              <td data-label="Passes">{player.statistics.passes ?? "-"}</td>
              <td data-label="Pass Accuracy">
                {player.statistics.pass_accuracy != null ? player.statistics.pass_accuracy + "%" : "-"}
              </td>
              <td data-label="Shots">{player.statistics.shots ?? "-"}</td>
              <td data-label="Goals">{player.statistics.goals ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Team Toggle Dropdown */}
      <div className="team-toggle">
        <select value={selectedTeam} onChange={(e) => setSelectedTeam(e.target.value)}>
          <option value="home">Home Team</option>
          <option value="away">Away Team</option>
        </select>
      </div>
    </div>
  );
}
