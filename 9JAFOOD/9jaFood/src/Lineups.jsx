import React, { useState } from "react";
import "./lineup.css";
import pitch from "./assets/images.jpg";

/* Players from SportMonks (11) */
const lineupFromSportMonks = [
  { name: "Hugo Lloris", img: "https://picsum.photos/id/1011/100/100" },
  { name: "Lucas Hernandez", img: "https://picsum.photos/id/1050/100/100" },
  { name: "Samuel Umtiti", img: "https://picsum.photos/id/1013/100/100" },
  { name: "Raphael Varane", img: "https://picsum.photos/id/1012/100/100" },
  { name: "Benjamin Pavard", img: "https://picsum.photos/id/1051/100/100" },
  { name: "N'Golo Kante", img: "https://picsum.photos/id/1015/100/100" },
  { name: "Paul Pogba", img: "https://picsum.photos/id/1014/100/100" },
  { name: "Blaise Matuidi", img: "https://picsum.photos/id/1052/100/100" },
  { name: "Kylian Mbappe", img: "https://picsum.photos/id/1017/100/100" },
  { name: "Antoine Griezmann", img: "https://picsum.photos/id/1016/100/100" },
  { name: "Olivier Giroud", img: "https://picsum.photos/id/1053/100/100" }
];

/* Assign players based on formation but GK stays first */
function assignFormation(players, formationString) {
  const formation = formationString.split("-").map(Number);

  const rows = {
    1: [], // GK
    2: [], // DEF
    3: [], // MID
    4: []  // ATT
  };

  let pointer = 0;

  // GK ALWAYS FIRST
  rows[1].push(players[pointer]);
  pointer++;

  // Assign DEF, MID, ATT
  for (let i = 0; i < formation.length; i++) {
    const rowIndex = i + 2;
    const count = formation[i];

    rows[rowIndex] = players.slice(pointer, pointer + count);
    pointer += count;
  }

  return rows;
}

function Lineups() {
  const [teamType, setTeamType] = useState("home");

  // HOME = 4-5-1 | AWAY = 4-3-3
  const formation = teamType === "home" ? "4-4-2" : "4-5-1";

  // Auto generate rows
  const rows = assignFormation(lineupFromSportMonks, formation);
  const rowNumbers = Object.keys(rows).map(Number);

  // Default Y positions
  const zoneY = {
    1: 15,  // GK
    2: 35,  // DEF
    3: 55,  // MID
    4: 75   // ATT
  };

  return (
    <div className="app-wrap">
      <div className="tabs">
        <button className="tab active">Line-ups</button>
        <button className="tab">Stats</button>
        <button className="tab">Summary</button>
        <button className="tab">H2H</button>
      </div>

      <div className="pitch" style={{ backgroundImage: `url(${pitch})` }}>

        {/* Select HOME / AWAY */}
        <div className="mirror-toggle">
          <select value={teamType} onChange={(e) => setTeamType(e.target.value)}>
            <option value="home">Home (4-4-2)</option>
            <option value="away">Away (4-3-3)</option>
          </select>
        </div>

        {/* Render each row */}
        {rowNumbers.map((row) => {
          const players = rows[row];
          const count = players.length;

          return players.map((player, i) => {
            const x = ((i + 1) * 100) / (count + 1);

            // Flip vertically for AWAY: y = 100 - y
            const normalY = zoneY[row];
            const y = teamType === "away" ? 100 - normalY : normalY;

            return (
              <div
                key={player.name}
                className="player"
                style={{
                  top: `${y}%`,
                  left: `${x}%`
                }}
              >
                <div className="avatar-wrap">
                  <img src={player.img} alt={player.name} />
                </div>
                <span className="player-name">{player.name}</span>
              </div>
            );
          });
        })}
      </div>
    </div>
  );
}

export default Lineups;
