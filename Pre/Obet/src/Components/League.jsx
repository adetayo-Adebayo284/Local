import React, { useEffect, useState, useRef } from "react";
import BottomSheet from "../components/BottomSheet";
import { useNavigate } from "react-router-dom";

export default function League({ selectedSport, getSelectedMatch }) {
  const [data, setData] = useState({});
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [selectedFixture, setSelectedFixture] = useState(null);
  const [timeLeft, setTimeLeft] = useState("");

  const navigate = useNavigate();

  const [analysisDate, setAnalysisDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  function isMatchFinished(status = "") {
    return [
      "finished",
      "match finished",
      "ft",
      "full time",
    ].includes(status.toLowerCase().trim());
  }


  const [todayStats, setTodayStats] = useState({
    total: 0,
    trueCount: 0,
    falseCount: 0,
    rejectedCount: 0, // ✅ NEW
    pendingCount: 0,
    pushCount: 0,
    matches: [],
  });


  const [showAnalysis, setShowAnalysis] = useState(false);

  const analysisRef = useRef(null);

  // Map for scrolling to cards
  const cardRefs = useRef({});

  // function evaluatePrediction(match, sport = "football") {
  //   const home = Number(match.score?.home);
  //   const away = Number(match.score?.away);
  //   let p = match.prediction;

  //   // Safety checks
  //   if (!p || Number.isNaN(home) || Number.isNaN(away)) return "PENDING";

  //   // Normalize prediction
  //   p = p.toString().trim().toLowerCase().replace(/\s+/g, " ");
  //   const total = home + away;

  //   // ---------------- FOOTBALL ----------------
  //   if (sport === "football") {
  //     // Home / Away Win
  //     if (p === "home win") return home > away ? "TRUE" : "FALSE";
  //     if (p === "away win") return away > home ? "TRUE" : "FALSE";

  //     // Draw
  //     if (p === "draw") return home === away ? "TRUE" : "FALSE";

  //     // Total Goals Over/Under
  //     const ouMatch = p.match(/(over|under)\s*([0-9]+(\.[0-9]+)?)/i);
  //     if (ouMatch) {
  //       const type = ouMatch[1].toLowerCase();
  //       const line = parseFloat(ouMatch[2]);
  //       if (total === line) return "PUSH";
  //       return type === "over" ? total > line ? "TRUE" : "FALSE" : total < line ? "TRUE" : "FALSE";
  //     }

  //     // Home/Away Team Goals Over/Under
  //     const teamMatch = p.match(/(home|away).*?(over|under)\s*([0-9]+(\.[0-9]+)?)/i);
  //     if (teamMatch) {
  //       const side = teamMatch[1];
  //       const type = teamMatch[2];
  //       const line = parseFloat(teamMatch[3]);
  //       const score = side === "home" ? home : away;
  //       if (score === line) return "PUSH";
  //       return type === "over" ? score > line ? "TRUE" : "FALSE" : score < line ? "TRUE" : "FALSE";
  //     }

  //     // Even / Odd total goals
  //     if (p === "even") return total % 2 === 0 ? "TRUE" : "FALSE";
  //     if (p === "odd") return total % 2 === 1 ? "TRUE" : "FALSE";

  //     // Both teams to score
  //     if (p.includes("both teams")) return home > 0 && away > 0 ? "TRUE" : "FALSE";

  //     // Handicap
  //     const handicapMatch = p.match(/handicap\s*([+-]?[0-9]+(\.[0-9]+)?)/i);
  //     if (handicapMatch) {
  //       const handicap = parseFloat(handicapMatch[1]);
  //       const adjustedHome = home + handicap;
  //       if (adjustedHome === away) return "PUSH";
  //       return adjustedHome > away ? "TRUE" : "FALSE";
  //     }
  //   }

  //   // ---------------- BASKETBALL ----------------
  //   if (sport === "basketball") {
  //     if (p === "home win") return home > away ? "TRUE" : "FALSE";
  //     if (p === "away win") return away > home ? "TRUE" : "FALSE";

  //     // Over / Under total points
  //     const ouMatch = p.match(/(over|under)\s*([0-9]+(\.[0-9]+)?)/i);
  //     if (ouMatch) {
  //       const type = ouMatch[1].toLowerCase();
  //       const line = parseFloat(ouMatch[2]);
  //       if (total === line) return "PUSH";
  //       return type === "over" ? total > line ? "TRUE" : "FALSE" : total < line ? "TRUE" : "FALSE";
  //     }

  //     // Home/Away team points
  //     const teamMatch = p.match(/(home|away).*?(over|under)\s*([0-9]+(\.[0-9]+)?)/i);
  //     if (teamMatch) {
  //       const side = teamMatch[1];
  //       const type = teamMatch[2];
  //       const line = parseFloat(teamMatch[3]);
  //       const score = side === "home" ? home : away;
  //       if (score === line) return "PUSH";
  //       return type === "over" ? score > line ? "TRUE" : "FALSE" : score < line ? "TRUE" : "FALSE";
  //     }

  //     // Handicap
  //     const handicapMatch = p.match(/handicap\s*([+-]?[0-9]+(\.[0-9]+)?)/i);
  //     if (handicapMatch) {
  //       const handicap = parseFloat(handicapMatch[1]);
  //       const adjustedHome = home + handicap;
  //       if (adjustedHome === away) return "PUSH";
  //       return adjustedHome > away ? "TRUE" : "FALSE";
  //     }
  //   }

  //   // ---------------- TABLE TENNIS ----------------
  //   if (sport === "table tennis") {
  //     if (p === "home win") return home > away ? "TRUE" : "FALSE";
  //     if (p === "away win") return away > home ? "TRUE" : "FALSE";

  //     const handicapMatch = p.match(/handicap\s*([+-]?[0-9]+(\.[0-9]+)?)/i);
  //     if (handicapMatch) {
  //       const handicap = parseFloat(handicapMatch[1]);
  //       const adjustedHome = home + handicap;
  //       if (adjustedHome === away) return "PUSH";
  //       return adjustedHome > away ? "TRUE" : "FALSE";
  //     }
  //   }

  //   // ⚠️ Unknown finished → FALSE
  //   return "FALSE";
  // }






  // Close dropdown when clicking outside
  
  function evaluatePrediction(match, sport = "football") {
    const home = Number(match.score?.home);
    const away = Number(match.score?.away);
    let p = match.prediction;

    // Safety
    if (!p || Number.isNaN(home) || Number.isNaN(away)) return "PENDING";

    // Normalize prediction string
    p = p.toString().trim().toLowerCase().replace(/\s+/g, " ");
    const total = home + away;

    // ---------------- FOOTBALL ----------------
    if (sport === "football") {
      // Home / Away Win
      if (p === "home win") return home > away ? "TRUE" : "FALSE";
      if (p === "away win") return away > home ? "TRUE" : "FALSE";

      // Draw
      if (p === "draw") return home === away ? "TRUE" : "FALSE";

      // Total Goals Over/Under
      const ouMatch = p.match(/^(over|under)\s*([0-9]+(\.[0-9]+)?)/i);
      if (ouMatch) {
        const type = ouMatch[1].toLowerCase();
        const line = parseFloat(ouMatch[2]);
        if (total === line) return "PUSH";
        return type === "over" ? total > line ? "TRUE" : "FALSE" : total < line ? "TRUE" : "FALSE";
      }

      // Home / Away Team Goals Over/Under
      const teamMatch = p.match(/(home|away)\s*(team)?\s*(over|under)\s*([0-9]+(\.[0-9]+)?)/i);
      if (teamMatch) {
        const side = teamMatch[1];
        const type = teamMatch[3];
        const line = parseFloat(teamMatch[4]);
        const score = side === "home" ? home : away;
        if (score === line) return "PUSH";
        return type === "over" ? score > line ? "TRUE" : "FALSE" : score < line ? "TRUE" : "FALSE";
      }

      // Both teams to score
      if (p.includes("both teams")) return home > 0 && away > 0 ? "TRUE" : "FALSE";

      // Even / Odd total goals
      if (p === "even") return total % 2 === 0 ? "TRUE" : "FALSE";
      if (p === "odd") return total % 2 === 1 ? "TRUE" : "FALSE";

      // Handicap
      const handicapMatch = p.match(/handicap\s*([+-]?[0-9]+(\.[0-9]+)?)/i);
      if (handicapMatch) {
        const handicap = parseFloat(handicapMatch[1]);
        const adjustedHome = home + handicap;
        if (adjustedHome === away) return "PUSH";
        return adjustedHome > away ? "TRUE" : "FALSE";
      }
    }

    // ---------------- BASKETBALL ----------------
    if (sport === "basketball") {
      if (p === "home win") return home > away ? "TRUE" : "FALSE";
      if (p === "away win") return away > home ? "TRUE" : "FALSE";

      // Over / Under total points
      const ouMatch = p.match(/(over|under)\s*([0-9]+(\.[0-9]+)?)/i);
      if (ouMatch) {
        const type = ouMatch[1].toLowerCase();
        const line = parseFloat(ouMatch[2]);
        if (total === line) return "PUSH";
        return type === "over" ? total > line ? "TRUE" : "FALSE" : total < line ? "TRUE" : "FALSE";
      }

      // Home/Away team points Over/Under
      const teamMatch = p.match(/(home|away)\s*(team)?\s*(over|under)\s*([0-9]+(\.[0-9]+)?)/i);
      if (teamMatch) {
        const side = teamMatch[1];
        const type = teamMatch[3];
        const line = parseFloat(teamMatch[4]);
        const score = side === "home" ? home : away;
        if (score === line) return "PUSH";
        return type === "over" ? score > line ? "TRUE" : "FALSE" : score < line ? "TRUE" : "FALSE";
      }

      // Handicap
      const handicapMatch = p.match(/handicap\s*([+-]?[0-9]+(\.[0-9]+)?)/i);
      if (handicapMatch) {
        const handicap = parseFloat(handicapMatch[1]);
        const adjustedHome = home + handicap;
        if (adjustedHome === away) return "PUSH";
        return adjustedHome > away ? "TRUE" : "FALSE";
      }
    }

    // ---------------- TABLE TENNIS ----------------
    if (sport === "table tennis") {
      if (p === "home win") return home > away ? "TRUE" : "FALSE";
      if (p === "away win") return away > home ? "TRUE" : "FALSE";

      const handicapMatch = p.match(/handicap\s*([+-]?[0-9]+(\.[0-9]+)?)/i);
      if (handicapMatch) {
        const handicap = parseFloat(handicapMatch[1]);
        const adjustedHome = home + handicap;
        if (adjustedHome === away) return "PUSH";
        return adjustedHome > away ? "TRUE" : "FALSE";
      }
    }

    // Unknown → FALSE
    return "FALSE";
  }

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (analysisRef.current && !analysisRef.current.contains(event.target)) {
        setShowAnalysis(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ================================
  // SUPPORTED PREDICTIONS PER SPORT
  // ================================
  const SPORT_PREDICTIONS = {
    football: [
      "HOME_WIN",
      "AWAY_WIN",
      "OVER_UNDER",
      "DRAW",
      "BOTH_TEAM_SCORE",
      "HANDICAP",
    ],
    basketball: [
      "HOME_WIN",
      "AWAY_WIN",
      "OVER_UNDER",
      "HOME_TEAM_POINTS",
      "AWAY_TEAM_POINTS",
      "HANDICAP",
    ],
    "table tennis": [
      "HOME_WIN",
      "AWAY_WIN",
      "HANDICAP",
    ],
  };

  const LIVE_STATUSES = [
    "Not Started",
    "LIVE",
    "1st Half",
    "2nd Half",
    "Half Time",
    "1st Quarter",
    "2nd Quarter",
    "3rd Quarter",
    "4th Quarter",
    "Overtime",
    "Postponed",
    "Cancelled",
  ];


  const calculateTodayStats = (allData, date = analysisDate) => {
    const stats = {
      total: 0,
      trueCount: 0,
      falseCount: 0,
      pendingCount: 0,
      rejectedCount: 0,
      pushCount: 0,
      matches: [],
    };

    const sportKey = selectedSport?.toLowerCase();

    Object.entries(allData).forEach(([sport, list]) => {
      if (sport.toLowerCase() !== sportKey || !Array.isArray(list)) return;

      list.forEach((match) => {
        if (!match.date || !match.prediction) return;

        const matchDate = match.date.split(" ")[0];
        if (matchDate !== date) return;

        stats.total++;
        stats.matches.push(match);

        // reset flags
        match.isTrue = false;
        match.isFalse = false;
        match.isPush = false;
        match.isPending = false;
        match.isRejected = false;

        // ✅ ONLY No Bet can be rejected
        if (match.prediction === "No Bet") {
          match.isRejected = true;
          stats.rejectedCount++;
          return;
        }

        // ✅ Pending strictly from match status
        if (!isMatchFinished(match.status)) {
          match.isPending = true;
          stats.pendingCount++;
          return;
        }

        // ✅ Finished → evaluate
        const result = evaluatePrediction(match);

        if (result === "TRUE") {
          match.isTrue = true;
          stats.trueCount++;
        } else if (result === "FALSE") {
          match.isFalse = true;
          stats.falseCount++;
        } else if (result === "PUSH") {
          match.isPush = true;
          stats.pushCount++;
        } else {
          match.isPending = true;
          stats.pendingCount++;
        }
      });
    });

    setTodayStats(stats);
  };




  
  // Fetch matches
  useEffect(() => {
    const fetchMatches = () => {
      fetch("http://localhost/backend/server/matches.php")
        .then((res) => res.json())
        .then((response) => {
          setData(response);
          localStorage.setItem("matches", JSON.stringify(response));
          calculateTodayStats(response, analysisDate);
        })
        .catch((err) => console.error("Failed to fetch matches:", err));
    };

    const cached = localStorage.getItem("matches");
    if (cached) setData(JSON.parse(cached));

    fetchMatches();
    const interval = setInterval(fetchMatches, 5000);
    return () => clearInterval(interval);
  }, [analysisDate]);


  

  // Countdown for selected fixture
  useEffect(() => {
    if (!selectedFixture) return;
    const interval = setInterval(() => {
      const matchTime = new Date(selectedFixture.date).getTime();
      const now = new Date().getTime();
      const diff = matchTime - now;

      if (diff <= 0) {
        setTimeLeft("Finished");
        clearInterval(interval);
        return;
      }

      const hours = Math.floor(diff / 1000 / 60 / 60);
      const minutes = Math.floor((diff / 1000 / 60) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
    }, 1000);

    return () => clearInterval(interval);
  }, [selectedFixture]);

  const openSheet = (fixture) => {
    setSelectedFixture(fixture);
    setIsSheetOpen(true);
  };

  const getPressureColor = (level) => {
    if (!level) return "bg-[var(--color-dark-primary)]";
    return level === "High"
      ? "bg-[var(--color-accent-green)]"
      : level === "Medium"
      ? "bg-amber-400"
      : "bg-red-500";
  };
  const SPORT_COLORS = {
    football: "text-emerald-500",
    basketball: "text-orange-500",
    tennis: "text-sky-500",
    "table tennis": "text-purple-500",
  };


  // Scroll to a card
  const scrollToCard = (fixtureId) => {
    const card = cardRefs.current[fixtureId];
    if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
    setShowAnalysis(false);
  };

  

  return (
    <div className="league-container">
    
      {/* Top Right Analysis */}
      <div className="fixed z-50 top-20 right-4" ref={analysisRef}>
        <div
          className="
            bg-[var(--color-dark-primary)]
            border border-gray-700
            rounded-lg
            px-3 py-2
            cursor-pointer
            shadow-lg
            hover:shadow-2xl
            transition
            w-52
          "
          onClick={() => setShowAnalysis(!showAnalysis)}
        >
          <div className="flex flex-col gap-1">
            {/* Title */}
            <p className="text-[11px] font-medium tracking-wide uppercase flex items-center gap-1">
              <span
                className={`font-semibold ${
                  SPORT_COLORS[selectedSport?.toLowerCase()] || "text-indigo-500"
                }`}
              >
                {selectedSport}
              </span>
              <span className="text-gray-500">Analysis</span>
            </p>


            {/* Status Row */}
            <div className="flex flex-wrap items-center text-xs font-semibold gap-x-3 gap-y-1">
              
              {/* TRUE */}
              <div className="flex items-center gap-1 text-green-400">
                <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                <span>{todayStats.trueCount}</span>
              </div>

              {/* FALSE */}
              <div className="flex items-center gap-1 text-red-400">
                <span className="w-2 h-2 bg-red-400 rounded-full"></span>
                <span>{todayStats.falseCount}</span>
              </div>

              {/* PUSH */}
              <div className="flex items-center gap-1 text-yellow-400">
                <span className="w-2 h-2 bg-yellow-400 rounded-full"></span>
                <span>{todayStats.pushCount}</span>
              </div>

              {/* PENDING */}
              <div className="flex items-center gap-1 text-sky-400">
                <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse"></span>
                <span>{todayStats.pendingCount}</span>
              </div>

              {/* REJECTED */}
              <div className="flex items-center gap-1 text-gray-400">
                <span className="w-2 h-2 bg-gray-500 rounded-full"></span>
                <span>{todayStats.rejectedCount}</span>
              </div>
            </div>
          </div>
        </div>

        {showAnalysis && (
          <div className="mt-2 w-50 md:w-70 bg-[var(--color-dark-primary)] border border-gray-700 rounded-lg p-3 shadow-xl">
            <div className="mb-2">
              <input
                type="text"
                placeholder="YYYY-MM-DD"
                value={analysisDate}
                className="w-full bg-[var(--color-dark-primary)] border border-gray-700 rounded-lg px-2 py-1 text-xs text-gray-200 placeholder-gray-400"
                onChange={(e) => {
                  const val = e.target.value;
                  const regex = /^\d{0,4}-?\d{0,2}-?\d{0,2}$/;
                  if (regex.test(val)) setAnalysisDate(val);
                }}
              />
            </div>

            <p className="mb-2 text-xs font-medium text-gray-400">
              Analysis for {analysisDate}
            </p>

            {/* Summary */}
            <div className="pt-2 mt-2 space-y-1 text-sm border-t border-gray-700">
              <div className="flex justify-between">
                <span>Total Matches</span>
                <span>{todayStats.total}</span>
              </div>

              <div className="flex justify-between text-green-400">
                <span>True Predictions</span>
                <span>{todayStats.trueCount}</span>
              </div>

              <div className="flex justify-between text-red-400">
                <span>False Predictions</span>
                <span>{todayStats.falseCount}</span>
              </div>

              {/* 🟡 PUSH */}
              <div className="flex justify-between text-yellow-400">
                <span>Push (Void)</span>
                <span>{todayStats.pushCount}</span>
              </div>

              {/* ⏳ PENDING */}
              <div className="flex justify-between text-sky-400">
                <span>Pending Matches</span>
                <span>{todayStats.pendingCount}</span>
              </div>

              {/* 🚫 REJECTED */}
              <div className="flex justify-between text-gray-400">
                <span>Rejected (No Bet)</span>
                <span>{todayStats.rejectedCount}</span>
              </div>
            </div>

            {/* Match List */}
            <div className="pt-2 mt-2 mb-2 space-y-2 overflow-y-auto text-xs border-t border-gray-700 max-h-48 scrollbar-hide">
              {todayStats.matches.length === 0 ? (
                <p className="text-gray-500">No matches for this date</p>
              ) : (
                todayStats.matches.map((m, i) => (
                  <div
                    key={i}
                    className="relative pb-1 transition-all border-b border-gray-700 cursor-pointer last:border-b-0 hover:bg-accent-green-glow/15"
                    onClick={() => scrollToCard(m.id)}
                  >
                    <p className="font-semibold">
                      {m.home.team} vs {m.away.team}
                    </p>
                    <p className="text-gray-400">
                      {m.prediction} — {m.score.home}:{m.score.away} | Status:{" "}
                      {m.isRejected ? "Rejected" : m.status}
                    </p>
                    {/* ✅ TRUE */}
                    {m.isTrue && (
                      <span className="absolute flex w-3 h-3 top-1 right-1">
                        <span className="absolute inline-flex w-full h-full rounded-full opacity-75 bg-accent-green-glow animate-ping"></span>
                        <span className="relative inline-flex w-3 h-3 rounded-full bg-accent-green-glow"></span>
                      </span>
                    )}

                    {/* ❌ FALSE */}
                    {m.isTrue === false && !m.isPush && !m.isRejected && (
                      <span className="absolute flex w-3 h-3 top-1 right-1">
                        <span className="absolute inline-flex w-full h-full bg-red-500 rounded-full opacity-75 animate-ping"></span>
                        <span className="relative inline-flex w-3 h-3 bg-red-500 rounded-full"></span>
                      </span>
                    )}

                    {/* 🟡 PUSH (Void) */}
                    {m.isPush && (
                      <span className="absolute w-3 h-3 bg-yellow-400 rounded-full top-1 right-1"></span>
                    )}

                    {/* ⏳ PENDING (In Progress) */}
                    {m.isPending && !m.isRejected && (
                      <span className="absolute w-3 h-3 rounded-full bg-sky-400 top-1 right-1 animate-pulse"></span>
                    )}

                    {/* 🚫 REJECTED */}
                    {m.isRejected && (
                      <span className="absolute w-3 h-3 bg-gray-500 rounded-full top-1 right-1"></span>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="flex justify-center gap-2 mt-4 sm:mt-6">
              {/* Custom Prediction Button */}
              <button
                onClick={() => navigate("/GameAccumulator")}
                className="
                  px-2 py-1.5
                  text-[10px] sm:text-xs
                  font-medium tracking-wide
                  text-white
                  rounded-md
                  bg-accent-normal
                  border border-accent-normal
                  transition-all duration-200 ease-out
                  hover:bg-gradient-to-r
                  hover:from-accent-green-glow
                  hover:to-accent-normal
                  hover:shadow-[0_0_12px_rgba(34,197,94,0.6)]
                  hover:-translate-y-[1px]
                  active:scale-95
                  focus:outline-none
                  focus:ring-1 focus:ring-accent-green-glow
                  focus:ring-offset-1
                  focus:ring-offset-[var(--color-dark-primary)]
                "
              >
                Custom Prediction
              </button>

              {/* Dashboard Button */}
              <button
                onClick={() => navigate("/Dashboard")}
                className="
                  px-2 py-1.5
                  text-[10px] sm:text-xs
                  font-medium tracking-wide
                  text-white
                  rounded-md
                  bg-accent-normal
                  border border-accent-normal
                  transition-all duration-200 ease-out
                  hover:bg-gradient-to-r
                  hover:from-accent-green-glow
                  hover:to-accent-normal
                  hover:shadow-[0_0_12px_rgba(34,197,94,0.6)]
                  hover:-translate-y-[1px]
                  active:scale-95
                  focus:outline-none
                  focus:ring-1 focus:ring-accent-green-glow
                  focus:ring-offset-1
                  focus:ring-offset-[var(--color-dark-primary)]
                "
              >
                Dashboard
              </button>
            </div>
          </div>
        )}
      </div>

      {/* League Cards */}
      <div className="league-card-wrapper">
        {selectedSport && data[selectedSport] ? (
          data[selectedSport].map((fixture, index) => (
            <div
              className="relative league-slide-item"
              key={index}
              ref={(el) => (cardRefs.current[fixture.id] = el)}
            >
              <div className="league-card" onClick={() => openSheet(fixture)}>
                {/* True/False indicators */}
                {fixture.isTrue && (
                  <span className="absolute flex w-3 h-3 top-1 right-1">
                    <span className="absolute inline-flex w-full h-full rounded-full opacity-75 bg-accent-green-glow animate-ping"></span>
                    <span className="relative inline-flex w-3 h-3 rounded-full bg-accent-green-glow"></span>
                  </span>
                )}
                {fixture.isTrue === false && (
                  <span className="absolute flex w-3 h-3 top-1 right-1">
                    <span className="absolute inline-flex w-full h-full bg-red-500 rounded-full opacity-75 animate-ping"></span>
                    <span className="relative inline-flex w-3 h-3 bg-red-500 rounded-full animate-bounce"></span>
                  </span>
                )}
                {fixture.isPending === true && (
                  <span className="absolute flex w-3 h-3 top-1 right-1">
                    <span className="absolute inline-flex w-full h-full rounded-full opacity-75 bg-sky-400 animate-ping"></span>
                    <span className="relative inline-flex w-3 h-3 rounded-full bg-sky-400 animate-bounce"></span>
                  </span>
                )}
                {fixture.isPush === true && (
                  <span className="absolute flex w-3 h-3 top-1 right-1">
                    <span className="absolute inline-flex w-full h-full bg-yellow-400 rounded-full opacity-75 animate-ping"></span>
                    <span className="relative inline-flex w-3 h-3 bg-yellow-400 rounded-full animate-bounce"></span>
                  </span>
                )}
                {fixture.isRejected === true && (
                  <span className="absolute flex w-3 h-3 top-1 right-1">
                    <span className="absolute inline-flex w-full h-full bg-gray-500 rounded-full opacity-75 animate-ping"></span>
                    <span className="relative inline-flex w-3 h-3 bg-gray-500 rounded-full animate-bounce"></span>
                  </span>
                )}

                <div
                  className="league-card-header"
                  onClick={() => getSelectedMatch(fixture)}
                >
                  <div className="flex mr-2 league-card-name">
                    <img
                      className="league-card-logo"
                      src={fixture.leagueLogo}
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

                <div className="league-team-wraper">
                  <div className="league-team-home">
                    <div className="league-logo-wapper">
                      <img
                        className="league-team-logo"
                        src={fixture.home.logo}
                        alt=""
                      />
                    </div>
                    <h2 className="league-team-name">
                      {fixture.home.team.toUpperCase()}
                    </h2>
                  </div>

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

                  <div className="league-team-home">
                    <div className="league-logo-wapper">
                      <img
                        src={fixture.away.logo}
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
          <h1 className="text-2xl font-extrabold text-center text-gray-400">
            {selectedSport} fixtures are not available
          </h1>
        )}
      </div>


      {/* Bottom Sheet for Fixture Details */}
      <BottomSheet
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        title={selectedFixture?.league || ""}
      >
        {selectedFixture && (
          <div className="flex flex-col h-[60vh] py-3 px-4 space-y-3">
            {/* ================= TEAM & SCORE HEADER ================= */}
            <div className="flex justify-center">
              <div className="text-center">
                <h3 className="text-lg font-semibold">
                  {selectedFixture.home.team}
                  <span className="block text-sm">vs</span>
                  {selectedFixture.away.team}
                </h3>
              </div>
            </div>
            {/* SCORE */}
            <div className="flex justify-center gap-4 my-2 text-2xl font-bold">
              <span>{selectedFixture.score.home}</span>
              <span className="text-xl">:</span>
              <span>{selectedFixture.score.away}</span>
            </div>

            {/* STATUS & PREDICTION */}
            <div className="flex justify-between text-sm text-gray-300">
              <span>Status: {timeLeft !== "Finished" ? timeLeft : selectedFixture.status}</span>
              <span>Prediction: {selectedFixture.prediction}</span>
            </div>

            {/* ================= PRIORITY STATS GRID ================= */}
            <div className="grid grid-cols-2 gap-3">
              {/* Confidence */}
              <div className="bg-[var(--color-dark-primary)] p-3 rounded-lg flex flex-col items-center shadow-sm border border-gray-700 min-h-[80px]">
                <span className="text-xs tracking-wide text-gray-400 uppercase">Confidence</span>
                <span className="mt-1 text-lg font-bold text-white">{selectedFixture.confidence || "N/A"}%</span>
              </div>

              {/* Risk Level */}
              <div className="bg-[var(--color-dark-primary)] p-3 rounded-lg flex flex-col items-center shadow-sm border border-gray-700 min-h-[80px]">
                <span className="text-xs tracking-wide text-gray-400 uppercase">Risk Level</span>
                <span className="mt-1 font-semibold text-white">{selectedFixture.riskLevel}</span>
              </div>

              {/* Expected Goals */}
              {selectedFixture.expectedGoal && (
                <div className="bg-[var(--color-dark-primary)] p-3 rounded-lg flex flex-col items-center shadow-sm border border-gray-700 min-h-[80px]">
                  <span className="text-xs tracking-wide text-gray-400 uppercase">Expected Goals</span>
                  <div className="flex w-full gap-2 mt-1">
                    {/* Home */}
                    <div className="flex flex-col items-center flex-1">
                      <span className="text-xs text-gray-400">Home</span>
                      <div className="relative w-full h-3 bg-[var(--color-dark-secondary)] rounded-full mt-1 overflow-hidden">
                        <div
                          className="h-full bg-[var(--color-accent-green)] rounded-full transition-all duration-500"
                          style={{ width: `${Math.min((selectedFixture.expectedGoal.home / 150) * 100, 100)}%` }}
                        />
                      </div>
                      <span className="block mt-1 text-xs">{selectedFixture.expectedGoal.home}</span>
                    </div>

                    {/* Away */}
                    <div className="flex flex-col items-center flex-1">
                      <span className="text-xs text-gray-400">Away</span>
                      <div className="relative w-full h-3 bg-[var(--color-dark-secondary)] rounded-full mt-1 overflow-hidden">
                        <div
                          className="h-full transition-all duration-500 bg-red-500 rounded-full"
                          style={{ width: `${Math.min((selectedFixture.expectedGoal.away / 150) * 100, 100)}%` }}
                        />
                      </div>
                      <span className="block mt-1 text-xs">{selectedFixture.expectedGoal.away}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Pressure Index */}
              <div className="bg-[var(--color-dark-primary)] p-3 rounded-lg flex flex-col shadow-sm border border-gray-700 min-h-[80px]">
                <span className="text-xs tracking-wide text-gray-400 uppercase">Pressure Index</span>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  {/* Home */}
                  <div>
                    <span className="text-xs text-gray-400">Home</span>
                    <div className="relative w-full h-3 bg-[var(--color-dark-secondary)] rounded-full overflow-hidden mt-1">
                      <div
                        className={`h-full ${getPressureColor(selectedFixture.pressureIndex.home)} rounded-full transition-all duration-500`}
                        style={{ width: "100%" }}
                      />
                    </div>
                    <span className="block mt-1 text-xs text-right">{selectedFixture.pressureIndex.home}</span>
                  </div>

                  {/* Away */}
                  <div>
                    <span className="text-xs text-gray-400">Away</span>
                    <div className="relative w-full h-3 bg-[var(--color-dark-secondary)] rounded-full overflow-hidden mt-1">
                      <div
                        className={`h-full ${getPressureColor(selectedFixture.pressureIndex.away)} rounded-full transition-all duration-500`}
                        style={{ width: "100%" }}
                      />
                    </div>
                    <span className="block mt-1 text-xs text-right">{selectedFixture.pressureIndex.away}</span>
                  </div>
                </div>
              </div>

              {/* Value Bet */}
              <div className="bg-[var(--color-dark-primary)] p-3 rounded-lg flex flex-col justify-center items-center shadow-sm border border-gray-700 min-h-[80px]">
                <span className="text-xs tracking-wide text-gray-400 uppercase">Value Bet</span>
                <span className="mt-1 font-semibold text-center text-white">{selectedFixture.valueBet || "N/A"}</span>
              </div>

              {/* Stadium */}
              <div className="bg-[var(--color-dark-primary)] p-3 rounded-lg flex flex-col justify-center items-center shadow-sm border border-gray-700 min-h-[80px]">
                <span className="text-xs tracking-wide text-gray-400 uppercase">Stadium</span>
                <span className="mt-1 font-semibold text-white">{selectedFixture.stadium || "N/A"}</span>
              </div>
            </div>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
















// import React, { useEffect, useState, useRef } from "react";
// import BottomSheet from "../components/BottomSheet";
// import { useNavigate } from "react-router-dom";

// export default function League({ selectedSport, getSelectedMatch }) {
//   const [data, setData] = useState({});
//   const [isSheetOpen, setIsSheetOpen] = useState(false);
//   const [selectedFixture, setSelectedFixture] = useState(null);
//   const [timeLeft, setTimeLeft] = useState("");

//   const navigate = useNavigate();

//   const [analysisDate, setAnalysisDate] = useState(
//     new Date().toISOString().split("T")[0]
//   );

//   const [todayStats, setTodayStats] = useState({
//     total: 0,
//     trueCount: 0,
//     falseCount: 0,
//     rejectedCount: 0, // ✅ NEW
//     pendingCount: 0,
//     pushCount: 0,
//     matches: [],
//   });


//   const [showAnalysis, setShowAnalysis] = useState(false);

//   const analysisRef = useRef(null);

//   // Map for scrolling to cards
//   const cardRefs = useRef({});

//   // Close dropdown when clicking outside
//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (analysisRef.current && !analysisRef.current.contains(event.target)) {
//         setShowAnalysis(false);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   const calculateTodayStats = (allData, date = analysisDate) => {
//     let total = 0,
//       trueCount = 0,
//       falseCount = 0,
//       pendingCount = 0,
//       rejectedCount = 0,
//       pushCount = 0,
//       matches = [];

//     Object.values(allData).forEach((list) => {
//       if (!Array.isArray(list)) return;

//       list.forEach((match) => {
//         if (!match.date || !match.prediction) return;

//         const matchDate = match.date.split(" ")[0];
//         if (matchDate !== date) return;

//         total++;
//         matches.push(match);

//         // ---------------- LIVE / PENDING ----------------
//         const liveStatuses = [
//           "Not Started",
//           "LIVE",
//           "1st Quarter",
//           "2nd Quarter",
//           "3rd Quarter",
//           "4th Quarter",
//           "Half Time",
//           "Overtime",
//         ];

//         if (liveStatuses.includes(match.status)) {
//           pendingCount++;
//           match.isPending = true;
//           return;
//         }

//         // ---------------- REJECTED (NO BET) ----------------
//         if (match.prediction === "No Bet") {
//           rejectedCount++;
//           match.isRejected = true;
//           return;
//         }

//         const homeScore = Number(match.score?.home);
//         const awayScore = Number(match.score?.away);

//         // ❗ Finished but invalid score → REJECTED
//         if (
//           isNaN(homeScore) ||
//           isNaN(awayScore) ||
//           (match.status === "Finished" && homeScore === 0 && awayScore === 0)
//         ) {
//           rejectedCount++;
//           match.isRejected = true;
//           return;
//         }

//         const totalPoints = homeScore + awayScore;

//         let isTrue = false;
//         let isFalse = false;
//         let isPush = false;

//         // ---------------- WIN / LOSE ----------------
//         if (match.prediction === "Home Win") {
//           isTrue = homeScore > awayScore;
//           isFalse = homeScore <= awayScore;
//         }

//         if (match.prediction === "Away Win") {
//           isTrue = awayScore > homeScore;
//           isFalse = awayScore <= homeScore;
//         }

//         // ---------------- OVER / UNDER ----------------
//         const overMatch = match.prediction.match(/^Over\s(\d+(\.5)?)/);
//         const underMatch = match.prediction.match(/^Under\s(\d+(\.5)?)/);

//         if (overMatch) {
//           const line = parseFloat(overMatch[1]);
//           if (totalPoints > line) isTrue = true;
//           else if (totalPoints === line && Number.isInteger(line)) isPush = true;
//           else isFalse = true;
//         }

//         if (underMatch) {
//           const line = parseFloat(underMatch[1]);
//           if (totalPoints < line) isTrue = true;
//           else if (totalPoints === line && Number.isInteger(line)) isPush = true;
//           else isFalse = true;
//         }

//         // ---------------- COUNTING ----------------
//         if (isPush) {
//           pushCount++;
//           match.isPush = true;
//           return;
//         }

//         if (isTrue) {
//           trueCount++;
//           match.isTrue = true;
//         } else if (isFalse) {
//           falseCount++;
//           match.isTrue = false;
//         } else {
//           rejectedCount++;
//           match.isRejected = true;
//         }
//       });
//     });

//     setTodayStats({
//       total,
//       trueCount,
//       falseCount,
//       pendingCount,
//       rejectedCount,
//       pushCount,
//       matches,
//     });
//   };



//   // Fetch matches
//   useEffect(() => {
//     const fetchMatches = () => {
//       fetch("http://localhost/backend/server/matches.php")
//         .then((res) => res.json())
//         .then((response) => {
//           setData(response);
//           localStorage.setItem("matches", JSON.stringify(response));
//           calculateTodayStats(response, analysisDate);
//         })
//         .catch((err) => console.error("Failed to fetch matches:", err));
//     };

//     const cached = localStorage.getItem("matches");
//     if (cached) setData(JSON.parse(cached));

//     fetchMatches();
//     const interval = setInterval(fetchMatches, 5000);
//     return () => clearInterval(interval);
//   }, [analysisDate]);


  

//   // Countdown for selected fixture
//   useEffect(() => {
//     if (!selectedFixture) return;
//     const interval = setInterval(() => {
//       const matchTime = new Date(selectedFixture.date).getTime();
//       const now = new Date().getTime();
//       const diff = matchTime - now;

//       if (diff <= 0) {
//         setTimeLeft("Finished");
//         clearInterval(interval);
//         return;
//       }

//       const hours = Math.floor(diff / 1000 / 60 / 60);
//       const minutes = Math.floor((diff / 1000 / 60) % 60);
//       const seconds = Math.floor((diff / 1000) % 60);
//       setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
//     }, 1000);

//     return () => clearInterval(interval);
//   }, [selectedFixture]);

//   const openSheet = (fixture) => {
//     setSelectedFixture(fixture);
//     setIsSheetOpen(true);
//   };

//   const getPressureColor = (level) => {
//     if (!level) return "bg-[var(--color-dark-primary)]";
//     return level === "High"
//       ? "bg-[var(--color-accent-green)]"
//       : level === "Medium"
//       ? "bg-amber-400"
//       : "bg-red-500";
//   };

//   // Scroll to a card
//   const scrollToCard = (fixtureId) => {
//     const card = cardRefs.current[fixtureId];
//     if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
//     setShowAnalysis(false);
//   };

  

//   return (
//     <div className="league-container">
    
//       {/* Top Right Analysis */}
//       <div className="fixed z-50 top-20 right-4" ref={analysisRef}>
//         <div
//           className="
//             bg-[var(--color-dark-primary)]
//             border border-gray-700
//             rounded-lg
//             px-3 py-2
//             cursor-pointer
//             shadow-lg
//             hover:shadow-2xl
//             transition
//             w-52
//           "
//           onClick={() => setShowAnalysis(!showAnalysis)}
//         >
//           <div className="flex flex-col gap-1">
//             {/* Title */}
//             <p className="text-[11px] font-medium tracking-wide uppercase text-gray-400">
//               Daily Analysis
//             </p>

//             {/* Status Row */}
//             <div className="flex flex-wrap items-center text-xs font-semibold gap-x-3 gap-y-1">
              
//               {/* TRUE */}
//               <div className="flex items-center gap-1 text-green-400">
//                 <span className="w-2 h-2 bg-green-400 rounded-full"></span>
//                 <span>{todayStats.trueCount}</span>
//               </div>

//               {/* FALSE */}
//               <div className="flex items-center gap-1 text-red-400">
//                 <span className="w-2 h-2 bg-red-400 rounded-full"></span>
//                 <span>{todayStats.falseCount}</span>
//               </div>

//               {/* PUSH */}
//               <div className="flex items-center gap-1 text-yellow-400">
//                 <span className="w-2 h-2 bg-yellow-400 rounded-full"></span>
//                 <span>{todayStats.pushCount}</span>
//               </div>

//               {/* PENDING */}
//               <div className="flex items-center gap-1 text-sky-400">
//                 <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse"></span>
//                 <span>{todayStats.pendingCount}</span>
//               </div>

//               {/* REJECTED */}
//               <div className="flex items-center gap-1 text-gray-400">
//                 <span className="w-2 h-2 bg-gray-500 rounded-full"></span>
//                 <span>{todayStats.rejectedCount}</span>
//               </div>
//             </div>
//           </div>
//         </div>

//         {showAnalysis && (
//           <div className="mt-2 w-50 md:w-70 bg-[var(--color-dark-primary)] border border-gray-700 rounded-lg p-3 shadow-xl">
//             <div className="mb-2">
//               <input
//                 type="text"
//                 placeholder="YYYY-MM-DD"
//                 value={analysisDate}
//                 className="w-full bg-[var(--color-dark-primary)] border border-gray-700 rounded-lg px-2 py-1 text-xs text-gray-200 placeholder-gray-400"
//                 onChange={(e) => {
//                   const val = e.target.value;
//                   const regex = /^\d{0,4}-?\d{0,2}-?\d{0,2}$/;
//                   if (regex.test(val)) setAnalysisDate(val);
//                 }}
//               />
//             </div>

//             <p className="mb-2 text-xs font-medium text-gray-400">
//               Analysis for {analysisDate}
//             </p>

//             {/* Summary */}
//             <div className="pt-2 mt-2 space-y-1 text-sm border-t border-gray-700">
//               <div className="flex justify-between">
//                 <span>Total Matches</span>
//                 <span>{todayStats.total}</span>
//               </div>

//               <div className="flex justify-between text-green-400">
//                 <span>True Predictions</span>
//                 <span>{todayStats.trueCount}</span>
//               </div>

//               <div className="flex justify-between text-red-400">
//                 <span>False Predictions</span>
//                 <span>{todayStats.falseCount}</span>
//               </div>

//               {/* 🟡 PUSH */}
//               <div className="flex justify-between text-yellow-400">
//                 <span>Push (Void)</span>
//                 <span>{todayStats.pushCount}</span>
//               </div>

//               {/* ⏳ PENDING */}
//               <div className="flex justify-between text-sky-400">
//                 <span>Pending Matches</span>
//                 <span>{todayStats.pendingCount}</span>
//               </div>

//               {/* 🚫 REJECTED */}
//               <div className="flex justify-between text-gray-400">
//                 <span>Rejected (No Bet)</span>
//                 <span>{todayStats.rejectedCount}</span>
//               </div>
//             </div>

//             {/* Match List */}
//             <div className="pt-2 mt-2 mb-2 space-y-2 overflow-y-auto text-xs border-t border-gray-700 max-h-48 scrollbar-hide">
//               {todayStats.matches.length === 0 ? (
//                 <p className="text-gray-500">No matches for this date</p>
//               ) : (
//                 todayStats.matches.map((m, i) => (
//                   <div
//                     key={i}
//                     className="relative pb-1 transition-all border-b border-gray-700 cursor-pointer last:border-b-0 hover:bg-accent-green-glow/15"
//                     onClick={() => scrollToCard(m.id)}
//                   >
//                     <p className="font-semibold">
//                       {m.home.team} vs {m.away.team}
//                     </p>
//                     <p className="text-gray-400">
//                       {m.prediction} — {m.score.home}:{m.score.away} | Status:{" "}
//                       {m.isRejected ? "Rejected" : m.status}
//                     </p>
//                     {/* ✅ TRUE */}
//                     {m.isTrue && (
//                       <span className="absolute flex w-3 h-3 top-1 right-1">
//                         <span className="absolute inline-flex w-full h-full rounded-full opacity-75 bg-accent-green-glow animate-ping"></span>
//                         <span className="relative inline-flex w-3 h-3 rounded-full bg-accent-green-glow"></span>
//                       </span>
//                     )}

//                     {/* ❌ FALSE */}
//                     {m.isTrue === false && !m.isPush && !m.isRejected && (
//                       <span className="absolute flex w-3 h-3 top-1 right-1">
//                         <span className="absolute inline-flex w-full h-full bg-red-500 rounded-full opacity-75 animate-ping"></span>
//                         <span className="relative inline-flex w-3 h-3 bg-red-500 rounded-full"></span>
//                       </span>
//                     )}

//                     {/* 🟡 PUSH (Void) */}
//                     {m.isPush && (
//                       <span className="absolute w-3 h-3 bg-yellow-400 rounded-full top-1 right-1"></span>
//                     )}

//                     {/* ⏳ PENDING (In Progress) */}
//                     {m.isPending && !m.isRejected && (
//                       <span className="absolute w-3 h-3 rounded-full bg-sky-400 top-1 right-1 animate-pulse"></span>
//                     )}

//                     {/* 🚫 REJECTED */}
//                     {m.isRejected && (
//                       <span className="absolute w-3 h-3 bg-gray-500 rounded-full top-1 right-1"></span>
//                     )}
//                   </div>
//                 ))
//               )}
//             </div>

//             <div className="flex justify-center gap-2 mt-4 sm:mt-6">
//               {/* Custom Prediction Button */}
//               <button
//                 onClick={() => navigate("/GameAccumulator")}
//                 className="
//                   px-2 py-1.5
//                   text-[10px] sm:text-xs
//                   font-medium tracking-wide
//                   text-white
//                   rounded-md
//                   bg-accent-normal
//                   border border-accent-normal
//                   transition-all duration-200 ease-out
//                   hover:bg-gradient-to-r
//                   hover:from-accent-green-glow
//                   hover:to-accent-normal
//                   hover:shadow-[0_0_12px_rgba(34,197,94,0.6)]
//                   hover:-translate-y-[1px]
//                   active:scale-95
//                   focus:outline-none
//                   focus:ring-1 focus:ring-accent-green-glow
//                   focus:ring-offset-1
//                   focus:ring-offset-[var(--color-dark-primary)]
//                 "
//               >
//                 Custom Prediction
//               </button>

//               {/* Dashboard Button */}
//               <button
//                 onClick={() => navigate("/Dashboard")}
//                 className="
//                   px-2 py-1.5
//                   text-[10px] sm:text-xs
//                   font-medium tracking-wide
//                   text-white
//                   rounded-md
//                   bg-accent-normal
//                   border border-accent-normal
//                   transition-all duration-200 ease-out
//                   hover:bg-gradient-to-r
//                   hover:from-accent-green-glow
//                   hover:to-accent-normal
//                   hover:shadow-[0_0_12px_rgba(34,197,94,0.6)]
//                   hover:-translate-y-[1px]
//                   active:scale-95
//                   focus:outline-none
//                   focus:ring-1 focus:ring-accent-green-glow
//                   focus:ring-offset-1
//                   focus:ring-offset-[var(--color-dark-primary)]
//                 "
//               >
//                 Dashboard
//               </button>
//             </div>
//           </div>
//         )}
//       </div>

//       {/* League Cards */}
//       <div className="league-card-wrapper">
//         {selectedSport && data[selectedSport] ? (
//           data[selectedSport].map((fixture, index) => (
//             <div
//               className="relative league-slide-item"
//               key={index}
//               ref={(el) => (cardRefs.current[fixture.id] = el)}
//             >
//               <div className="league-card" onClick={() => openSheet(fixture)}>
//                 {/* True/False indicators */}
//                 {fixture.isTrue && (
//                   <span className="absolute flex w-3 h-3 top-1 right-1">
//                     <span className="absolute inline-flex w-full h-full rounded-full opacity-75 bg-accent-green-glow animate-ping"></span>
//                     <span className="relative inline-flex w-3 h-3 rounded-full bg-accent-green-glow"></span>
//                   </span>
//                 )}
//                 {fixture.isTrue === false && (
//                   <span className="absolute flex w-3 h-3 top-1 right-1">
//                     <span className="absolute inline-flex w-full h-full bg-red-500 rounded-full opacity-75 animate-ping"></span>
//                     <span className="relative inline-flex w-3 h-3 bg-red-500 rounded-full animate-bounce"></span>
//                   </span>
//                 )}

//                 <div
//                   className="league-card-header"
//                   onClick={() => getSelectedMatch(fixture)}
//                 >
//                   <div className="flex mr-2 league-card-name">
//                     <img
//                       className="league-card-logo"
//                       src={fixture.leagueLogo}
//                       alt="League Logo"
//                     />
//                     <div className="league-title">
//                       <h2 className="league-name">
//                         {fixture.league.toUpperCase()}
//                       </h2>
//                     </div>
//                   </div>
//                   <h2 className="league-status">{fixture.status}</h2>
//                 </div>

//                 <div className="league-team-wraper">
//                   <div className="league-team-home">
//                     <div className="league-logo-wapper">
//                       <img
//                         className="league-team-logo"
//                         src={fixture.home.logo}
//                         alt=""
//                       />
//                     </div>
//                     <h2 className="league-team-name">
//                       {fixture.home.team.toUpperCase()}
//                     </h2>
//                   </div>

//                   <div className="league-fixture-date-wapper">
//                     <div className="league-fixture-date scrollbar-hide">
//                       {fixture.date}
//                     </div>
//                     <div className="score-versus">
//                       <span className="home">{fixture.score.home}&nbsp;</span>
//                       <span className="divider">:</span>
//                       <span className="away">&nbsp;{fixture.score.away}</span>
//                     </div>
//                     <div className="league-fixture-prediction">
//                       {fixture.prediction}
//                     </div>
//                   </div>

//                   <div className="league-team-home">
//                     <div className="league-logo-wapper">
//                       <img
//                         src={fixture.away.logo}
//                         alt=""
//                         className="league-team-logo"
//                       />
//                     </div>
//                     <h2 className="league-team-name">
//                       {fixture.away.team.toUpperCase()}
//                     </h2>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           ))
//         ) : (
//           <h1 className="text-2xl font-extrabold text-center text-gray-400">
//             {selectedSport} fixtures are not available
//           </h1>
//         )}
//       </div>


//       {/* Bottom Sheet for Fixture Details */}
//       <BottomSheet
//         isOpen={isSheetOpen}
//         onClose={() => setIsSheetOpen(false)}
//         title={selectedFixture?.league || ""}
//       >
//         {selectedFixture && (
//           <div className="flex flex-col h-[60vh] py-3 px-4 space-y-3">
//             {/* ================= TEAM & SCORE HEADER ================= */}
//             <div className="flex justify-center">
//               <div className="text-center">
//                 <h3 className="text-lg font-semibold">
//                   {selectedFixture.home.team}
//                   <span className="block text-sm">vs</span>
//                   {selectedFixture.away.team}
//                 </h3>
//               </div>
//             </div>
//             {/* SCORE */}
//             <div className="flex justify-center gap-4 my-2 text-2xl font-bold">
//               <span>{selectedFixture.score.home}</span>
//               <span className="text-xl">:</span>
//               <span>{selectedFixture.score.away}</span>
//             </div>

//             {/* STATUS & PREDICTION */}
//             <div className="flex justify-between text-sm text-gray-300">
//               <span>Status: {timeLeft !== "Finished" ? timeLeft : selectedFixture.status}</span>
//               <span>Prediction: {selectedFixture.prediction}</span>
//             </div>

//             {/* ================= PRIORITY STATS GRID ================= */}
//             <div className="grid grid-cols-2 gap-3">
//               {/* Confidence */}
//               <div className="bg-[var(--color-dark-primary)] p-3 rounded-lg flex flex-col items-center shadow-sm border border-gray-700 min-h-[80px]">
//                 <span className="text-xs tracking-wide text-gray-400 uppercase">Confidence</span>
//                 <span className="mt-1 text-lg font-bold text-white">{selectedFixture.confidence || "N/A"}%</span>
//               </div>

//               {/* Risk Level */}
//               <div className="bg-[var(--color-dark-primary)] p-3 rounded-lg flex flex-col items-center shadow-sm border border-gray-700 min-h-[80px]">
//                 <span className="text-xs tracking-wide text-gray-400 uppercase">Risk Level</span>
//                 <span className="mt-1 font-semibold text-white">{selectedFixture.riskLevel}</span>
//               </div>

//               {/* Expected Goals */}
//               {selectedFixture.expectedGoal && (
//                 <div className="bg-[var(--color-dark-primary)] p-3 rounded-lg flex flex-col items-center shadow-sm border border-gray-700 min-h-[80px]">
//                   <span className="text-xs tracking-wide text-gray-400 uppercase">Expected Goals</span>
//                   <div className="flex w-full gap-2 mt-1">
//                     {/* Home */}
//                     <div className="flex flex-col items-center flex-1">
//                       <span className="text-xs text-gray-400">Home</span>
//                       <div className="relative w-full h-3 bg-[var(--color-dark-secondary)] rounded-full mt-1 overflow-hidden">
//                         <div
//                           className="h-full bg-[var(--color-accent-green)] rounded-full transition-all duration-500"
//                           style={{ width: `${Math.min((selectedFixture.expectedGoal.home / 150) * 100, 100)}%` }}
//                         />
//                       </div>
//                       <span className="block mt-1 text-xs">{selectedFixture.expectedGoal.home}</span>
//                     </div>

//                     {/* Away */}
//                     <div className="flex flex-col items-center flex-1">
//                       <span className="text-xs text-gray-400">Away</span>
//                       <div className="relative w-full h-3 bg-[var(--color-dark-secondary)] rounded-full mt-1 overflow-hidden">
//                         <div
//                           className="h-full transition-all duration-500 bg-red-500 rounded-full"
//                           style={{ width: `${Math.min((selectedFixture.expectedGoal.away / 150) * 100, 100)}%` }}
//                         />
//                       </div>
//                       <span className="block mt-1 text-xs">{selectedFixture.expectedGoal.away}</span>
//                     </div>
//                   </div>
//                 </div>
//               )}

//               {/* Pressure Index */}
//               <div className="bg-[var(--color-dark-primary)] p-3 rounded-lg flex flex-col shadow-sm border border-gray-700 min-h-[80px]">
//                 <span className="text-xs tracking-wide text-gray-400 uppercase">Pressure Index</span>
//                 <div className="grid grid-cols-2 gap-2 mt-1">
//                   {/* Home */}
//                   <div>
//                     <span className="text-xs text-gray-400">Home</span>
//                     <div className="relative w-full h-3 bg-[var(--color-dark-secondary)] rounded-full overflow-hidden mt-1">
//                       <div
//                         className={`h-full ${getPressureColor(selectedFixture.pressureIndex.home)} rounded-full transition-all duration-500`}
//                         style={{ width: "100%" }}
//                       />
//                     </div>
//                     <span className="block mt-1 text-xs text-right">{selectedFixture.pressureIndex.home}</span>
//                   </div>

//                   {/* Away */}
//                   <div>
//                     <span className="text-xs text-gray-400">Away</span>
//                     <div className="relative w-full h-3 bg-[var(--color-dark-secondary)] rounded-full overflow-hidden mt-1">
//                       <div
//                         className={`h-full ${getPressureColor(selectedFixture.pressureIndex.away)} rounded-full transition-all duration-500`}
//                         style={{ width: "100%" }}
//                       />
//                     </div>
//                     <span className="block mt-1 text-xs text-right">{selectedFixture.pressureIndex.away}</span>
//                   </div>
//                 </div>
//               </div>

//               {/* Value Bet */}
//               <div className="bg-[var(--color-dark-primary)] p-3 rounded-lg flex flex-col justify-center items-center shadow-sm border border-gray-700 min-h-[80px]">
//                 <span className="text-xs tracking-wide text-gray-400 uppercase">Value Bet</span>
//                 <span className="mt-1 font-semibold text-center text-white">{selectedFixture.valueBet || "N/A"}</span>
//               </div>

//               {/* Stadium */}
//               <div className="bg-[var(--color-dark-primary)] p-3 rounded-lg flex flex-col justify-center items-center shadow-sm border border-gray-700 min-h-[80px]">
//                 <span className="text-xs tracking-wide text-gray-400 uppercase">Stadium</span>
//                 <span className="mt-1 font-semibold text-white">{selectedFixture.stadium || "N/A"}</span>
//               </div>
//             </div>
//           </div>
//         )}
//       </BottomSheet>
//     </div>
//   );
// }
