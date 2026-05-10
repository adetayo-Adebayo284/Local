import React, { useEffect, useMemo, useRef, useState } from "react";
import jsPDF from "jspdf";

export default function GameAccumulator() {
  const [sport, setSport] = useState("Basketball");
  const [riskLevel, setRiskLevel] = useState("Low");
  const [targetOdd, setTargetOdd] = useState(10);

  const today = new Date().toISOString().split("T")[0];

  const [availableDates, setAvailableDates] = useState([today]);
  const [dates, setDates] = useState([today]);
  const [dateInput, setDateInput] = useState("");
  const [dateError, setDateError] = useState("");

  const [games, setGames] = useState([]);
  const [selected, setSelected] = useState([]);
  const [autoLocked, setAutoLocked] = useState([]);
  const [unlockAuto, setUnlockAuto] = useState(false);

  const [loading, setLoading] = useState(true);
  const [showPreview, setShowPreview] = useState(false);

  /* ---------------- HEADER STATE ---------------- */
  const [headerOpen, setHeaderOpen] = useState(true); // initially open
  const lastScrollY = useRef(0);

  const debounceRef = useRef(null);

  /* ---------------- AUTO COLLAPSE ON SCROLL (MOBILE) ---------------- */
  useEffect(() => {
    const onScroll = () => {
      if (window.innerWidth >= 768) return; // desktop always open

      const currentY = window.scrollY;

      if (currentY > lastScrollY.current + 10) {
        setHeaderOpen(false);
      } else if (currentY < lastScrollY.current - 10) {
        setHeaderOpen(true);
      }

      lastScrollY.current = currentY;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* ---------------- CONFIDENCE HEAT ---------------- */
  const confidenceHeat = (c) => {
    if (c >= 80) return "border-green-500 bg-green-900/30";
    if (c >= 65) return "border-lime-400 bg-lime-900/20";
    if (c >= 50) return "border-yellow-400 bg-yellow-900/20";
    if (c >= 35) return "border-orange-400 bg-orange-900/20";
    return "border-red-500 bg-red-900/20";
  };

  /* ---------------- SCORE ENGINE ---------------- */
  const gradeGame = (g) => {
    let score = g.confidence;
    if (g.valueBet) score += 10;
    if (g.pressureIndex === "High") score += 8;
    if (g.pressureIndex === "Medium") score += 4;
    if (g.riskLevel === "High") score -= 6;
    if (g.riskLevel === "Low") score += 4;
    return score;
  };

  /* ---------------- DATE NORMALIZER ---------------- */
  const normalizeDate = (d) => {
    const [dd, mm, yyyy] = d.split("-");
    return `${yyyy}-${mm}-${dd}`;
  };

  const formatDisplay = (d) => {
    const [yyyy, mm, dd] = d.split("-");
    return `${dd}-${mm}-${yyyy}`;
  };

  /* ---------------- FETCH MATCHES ---------------- */
  useEffect(() => {
    setLoading(true);
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      fetch("http://localhost/backend/server/matches.php")
        .then((res) => res.json())
        .then((data) => {
          const list = data[sport] || [];
          const allDates = [
            ...new Set(list.map((g) => g.date.split(" ")[0].trim())),
          ];
          setAvailableDates(allDates.sort());

          const prepared = list
            .filter((g) => dates.includes(g.date.split(" ")[0]))
            .filter((g) => g.riskLevel === riskLevel)
            .map((g) => ({
              ...g,
              odd: Number((1 + (g.confidence / 100) * 2).toFixed(2)),
              grade: gradeGame(g),
            }))
            .sort((a, b) => b.grade - a.grade);

          setGames(prepared);
          setLoading(false);
        })
        .catch(() => {
          setGames([]);
          setSelected([]);
          setAutoLocked([]);
          setLoading(false);
        });
    }, 1200);

    return () => clearTimeout(debounceRef.current);
  }, [sport, riskLevel, dates]);

  /* ---------------- AUTO PICK ---------------- */
  useEffect(() => {
    let total = 1;
    const picks = [];

    for (const g of games) {
      if (total >= targetOdd) break;
      total *= g.odd;
      picks.push(g.eventID);
    }

    setSelected(picks);
    setAutoLocked(picks);
  }, [games, targetOdd]);

  /* ---------------- TOGGLE PICK ---------------- */
  const toggleSelect = (id) => {
    if (autoLocked.includes(id) && !unlockAuto) return;
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  /* ---------------- TOTAL ODDS ---------------- */
  const totalOdds = useMemo(() => {
    return selected
      .map((id) => games.find((g) => g.eventID === id)?.odd || 1)
      .reduce((a, b) => a * b, 1)
      .toFixed(2);
  }, [selected, games]);

  /* ---------------- PDF ---------------- */
  const downloadPDF = () => {
    const doc = new jsPDF();
    let y = 20;

    doc.setFontSize(16);
    doc.text("Game Accumulator", 14, y);
    y += 10;

    doc.setFontSize(11);
    doc.text(`Sport: ${sport}`, 14, y); y += 6;
    doc.text(`Risk: ${riskLevel}`, 14, y); y += 6;
    doc.text(`Target Odd: ${targetOdd}`, 14, y); y += 6;
    doc.text(`Dates: ${dates.join(", ")}`, 14, y); y += 10;

    selected.forEach((id, i) => {
      const g = games.find((x) => x.eventID === id);
      if (!g) return;

      doc.text(`${i + 1}. ${g.home.team} vs ${g.away.team}`, 14, y);
      y += 5;
      doc.text(
        `Prediction: ${g.prediction} | Confidence: ${g.confidence}% | Odd: ${g.odd} | Date: ${g.date.split(" ")[0]}`,
        16,
        y
      );
      y += 8;
    });

    doc.text(`Total Odds: ${totalOdds}`, 14, y + 5);
    doc.save(`Accumulator_${sport}_${today}.pdf`);
  };

  return (
    <div className="min-h-screen bg-[#0e0e0e] text-white">
      {/* HEADER */}
      <div
        className={`sticky top-0 z-20 bg-[#121212] border-b border-[#222]
          transition-all duration-300
          ${!headerOpen ? "shadow-lg shadow-black/40" : ""}`}
      >
        {/* HEADER BAR */}
        <div
          className="flex items-center justify-between px-4 py-3 cursor-pointer md:cursor-default"
          onClick={() => setHeaderOpen((prev) => !prev)}
        >
          <h1 className="text-lg font-semibold">Game Accumulator</h1>
          <div
            className="text-xl transition-transform md:hidden"
            style={{ transform: headerOpen ? "rotate(180deg)" : "rotate(0deg)" }}
          >
            ⌄
          </div>
        </div>

        {/* COLLAPSIBLE CONTENT */}
        <div
          className={`overflow-hidden transition-all duration-300 ease-in-out
            ${headerOpen ? "max-h-[700px] opacity-100" : "max-h-0 opacity-0"}
            md:max-h-none md:opacity-100
            px-4 pb-3 space-y-3`}
        >
          {/* CONTROLS */}
          <div className="grid gap-2 md:grid-cols-4">
            <select
              value={sport}
              onChange={(e) => setSport(e.target.value)}
              className="bg-[#1a1a1a] p-2 rounded"
            >
              <option>Basketball</option>
              <option>Football</option>
            </select>

            <select
              value={riskLevel}
              onChange={(e) => setRiskLevel(e.target.value)}
              className="bg-[#1a1a1a] p-2 rounded"
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>

            <input
              type="number"
              min="1"
              value={targetOdd}
              onChange={(e) => setTargetOdd(+e.target.value)}
              className="bg-[#1a1a1a] p-2 rounded w-20"
            />
            <input
              type="range"
              min="1"
              max="1000"
              value={targetOdd}
              onChange={(e) => setTargetOdd(+e.target.value)}
            />
          </div>

          {/* DATE PICKER */}
          <div className="bg-[#151515] p-2 rounded border border-[#222] space-y-2">
            <div className="flex text-sm text-gray-400">Pick Match Dates

              <label className="flex items-center flex-shrink-0 gap-2 ml-4 text-sm">
                <input
                  type="checkbox"
                  checked={unlockAuto}
                  onChange={() => setUnlockAuto(!unlockAuto)}
                />
                Unlock auto-selected picks
              </label>
            </div>
              
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="DD-MM-YYYY"
                value={dateInput}
                onChange={(e) => {
                  setDateInput(e.target.value);
                  setDateError("");
                }}
                className="bg-[#1a1a1a] p-2 rounded w-40"
              />

              <button
                onClick={() => {
                  const inputDate = dateInput.trim();
                  const normalizedInput = normalizeDate(inputDate);
                  const normalizedAvailable = availableDates.map((d) => d.trim());

                  if (!normalizedAvailable.includes(normalizedInput)) {
                    setDateError("No matches available for this date.");
                    return;
                  }

                  setDates((prev) =>
                    prev.includes(normalizedInput) ? prev : [...prev, normalizedInput]
                  );
                  setDateInput("");
                }}
                className="px-4 font-semibold text-black bg-green-500 rounded"
              >
                Add
              </button>
            </div>

            {dateError && <div className="text-sm text-red-400">{dateError}</div>}

            {/* HORIZONTAL SCROLL DATES */}
            <div className="flex gap-2 py-1 overflow-x-auto">
              {dates.map((d) => (
                <span
                  key={d}
                  className="bg-[#222] px-3 py-1 rounded text-sm flex-shrink-0"
                >
                  {formatDisplay(d)}
                  <button
                    onClick={() =>
                      setDates((prev) => prev.filter((x) => x !== d))
                    }
                    className="ml-2 text-red-400"
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div className="p-4 space-y-3 pb-28">
        {loading && (
          <div className="py-20 text-center text-gray-400">
            Building smart accumulator…
          </div>
        )}

        {!loading &&
          games.map((g) => {
            const active = selected.includes(g.eventID);
            const locked = autoLocked.includes(g.eventID);

            return (
              <div
                key={g.eventID}
                onClick={() => toggleSelect(g.eventID)}
                className={`p-4 rounded border cursor-pointer transition
                  ${confidenceHeat(g.confidence)}
                  ${active ? "ring-2 ring-green-500" : ""}`}
              >
                <div className="flex justify-between">
                  <div>
                    <div className="font-semibold">
                      {g.home.team} vs {g.away.team}
                    </div>
                    <div className="text-xs text-gray-300">
                      {g.prediction} · {g.confidence}%
                    </div>
                    <div className="text-xs text-gray-300">
                      {g.date}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-green-400">{g.odd}</div>
                    {locked && <div className="text-xs text-yellow-400">AUTO</div>}
                  </div>
                </div>
              </div>
            );
          })}
      </div>

      {/* BOTTOM */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#121212] border-t border-[#222] p-4 flex justify-between">
        <div>
          Selected <b>{selected.length}</b> · Odds{" "}
          <b className="text-green-400">{totalOdds}</b>
        </div>
        <button
          onClick={() => setShowPreview(true)}
          className="px-6 py-2 font-semibold text-black bg-green-500 rounded"
        >
          Preview
        </button>
      </div>

      {/* PDF PREVIEW */}
      {showPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
          <div className="bg-[#121212] rounded w-[90%] max-w-lg flex flex-col max-h-[80vh]">
            {/* HEADER */}
            <div className="p-4 border-b border-[#222] flex justify-between items-center">
              <h2 className="text-lg font-semibold">PDF Preview</h2>
              <button
                onClick={() => setShowPreview(false)}
                className="px-3 py-1 text-sm bg-gray-600 rounded"
              >
                ✕
              </button>
            </div>

            {/* SCROLLABLE CONTENT */}
            <div className="flex-1 p-4 space-y-2 overflow-y-auto">
              {selected.map((id) => {
                const g = games.find((x) => x.eventID === id);
                return (
                  <div key={id} className="text-sm">
                    {g.home.team} vs {g.away.team} — {g.prediction} ({g.confidence}%) · {g.odd}
                  </div>
                );
              })}

              <div className="border-t border-[#222] pt-2 mt-2">
                Total Odds: <b className="text-green-400">{totalOdds}</b>
              </div>
            </div>

            {/* FIXED FOOTER BUTTONS */}
            <div className="p-4 border-t border-[#222] flex justify-end gap-3 bg-[#121212]">
              <button
                onClick={() => setShowPreview(false)}
                className="px-4 py-2 bg-gray-600 rounded"
              >
                Cancel
              </button>
              <button
                onClick={downloadPDF}
                className="px-4 py-2 font-semibold text-black bg-green-500 rounded"
              >
                Download PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
