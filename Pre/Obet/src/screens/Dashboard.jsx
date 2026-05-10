import { useState } from "react";
import {
  FiCalendar,
  FiBarChart2,
  FiTrash2,
  FiChevronDown
} from "react-icons/fi";
import CustomAlertModal from "../Components/CustomAlertModal";

// -----------------------------
// SPORTS LIST
// -----------------------------
const SPORTS = [
  "Basketball",
  "Football",
  "Table Tennis",
  "Cricket",
  "Rugby"
];

export default function MatchToolbar() {
  const [loadingAction, setLoadingAction] = useState(null);
  const [showDelete, setShowDelete] = useState(null);
  const [alert, setAlert] = useState({
    open: false,
    type: "success",
    message: ""
  });

  // -----------------------------
  // RUN BACKEND FETCH FUNCTION
  // -----------------------------
  const runBackend = async (sport, type, url, label) => {
    try {
      setLoadingAction({ sport, type });

      const res = await fetch(`${url}?sport=${encodeURIComponent(sport)}`, {
        method: "GET"
      });

      if (!res.ok) throw new Error(`HTTP error ${res.status}`);

      const raw = await res.text();
      console.log("Backend raw response:", raw);

      let message = "";
      let isSuccess = false;

      try {
        const json = JSON.parse(raw);

        if (json.message) {
          isSuccess = true;

          // ✅ DELETE → show only backend message
          if (type === "deletePrediction" || type === "deleteWeek") {
            message = json.message;
          } 
          // ✅ PREDICTION RESPONSE
          else {
            let predictionsBlock = "";

            if (Array.isArray(json.ai_predictions)) {
              predictionsBlock = json.ai_predictions
                .map((p, i) => {
                  return `
#${i + 1} ${p.league}
${p.home?.team} vs ${p.away?.team}
Date: ${p.date}
Status: ${p.status}
Prediction: ${p.prediction}
---------------------------------
                  `.trim();
                })
                .join("\n\n");
            }

            message = `
${json.message}

Total Matches: ${json.total_matches ?? "N/A"}
Processed So Far: ${json.processed_so_far ?? "N/A"}

${predictionsBlock}
            `.trim();
          }
        } else {
          isSuccess = true;
          message = label
            ? `${label} completed successfully for ${sport}`
            : "Success";
        }
      } catch {
        // 🔹 Plain text response
        const normalized = raw.toLowerCase();
        if (normalized.includes("successful")) {
          isSuccess = true;
          message = raw;
        } else if (normalized.includes("failed")) {
          message = raw;
        } else {
          message = raw || "Unexpected server response";
        }
      }

      setAlert({
        open: true,
        type: isSuccess ? "success" : "error",
        message
      });

    } catch (err) {
      console.error("Fetch error:", err);
      setAlert({
        open: true,
        type: "error",
        message: "Backend unreachable or CORS blocked"
      });
    } finally {
      setLoadingAction(null);
      setShowDelete(null);
    }
  };

  // -----------------------------
  // DELETE HANDLERS (Per Sport)
  // -----------------------------
  const deletePrediction = (sport) => {
    const urls = {
      Basketball: "http://localhost/backend/server/delete_prediction.php",
      Football: "http://localhost/backend/server/football_delete_prediction.php",
      "Table Tennis": "http://localhost/backend/server/tabletennis_delete_prediction.php",
      Cricket: "http://localhost/backend/server/cricket_delete_prediction.php",
      Rugby: "http://localhost/backend/server/rugby_delete_prediction.php"
    };
    runBackend(sport, "deletePrediction", urls[sport], null);
  };

  const deleteWeekMatches = (sport) => {
    const urls = {
      Basketball: "http://localhost/backend/server/delete_weekmatch.php",
      Football: "http://localhost/backend/server/football_delete_weekmatch.php",
      "Table Tennis": "http://localhost/backend/server/tabletennis_delete_weekmatch.php",
      Cricket: "http://localhost/backend/server/cricket_delete_weekmatch.php",
      Rugby: "http://localhost/backend/server/rugby_delete_weekmatch.php"
    };
    runBackend(sport, "deleteWeek", urls[sport], null);
  };

  // -----------------------------
  // BUTTON URLS (Per Sport + Action)
  // -----------------------------
  const getWeekUrl = (sport) => {
    const urls = {
      Basketball: "http://localhost/backend/server/weekmatch.php",
      Football: "http://localhost/backend/server/weekmatch_football.php",
      "Table Tennis": "http://localhost/backend/server/tabletennis_weekmatch.php",
      Cricket: "http://localhost/backend/server/cricket_weekmatch.php",
      Rugby: "http://localhost/backend/server/rugby_weekmatch.php"
    };
    return urls[sport];
  };

  const getPredictionUrl = (sport) => {
    const urls = {
      Basketball: "http://localhost/backend/server/last5.php",
      Football: "http://localhost/backend/server//last5_football.php",
      "Table Tennis": "http://localhost/backend/server/tabletennis_last5.php",
      Cricket: "http://localhost/backend/server/cricket_last5.php",
      Rugby: "http://localhost/backend/server/rugby_last5.php"
    };
    return urls[sport];
  };

  // -----------------------------
  // RENDER
  // -----------------------------
  return (
    <>
      <div className="w-full space-y-3">
        {SPORTS.map((sport) => (
          <div
            key={sport}
            className="bg-[var(--color-dark-secondary)] border border-white/10 rounded-lg p-3"
          >
            {/* ----------------------------- */}
            {/* SPORT HEADER */}
            {/* ----------------------------- */}
            <div className="mb-2 text-sm font-semibold text-white/90">{sport}</div>

            <div className="flex flex-wrap items-center gap-2">
              {/* ----------------------------- */}
              {/* WEEK MATCHES BUTTON */}
              {/* ----------------------------- */}
              <button
                disabled={loadingAction?.sport === sport && loadingAction?.type === "week"}
                onClick={() => runBackend(sport, "week", getWeekUrl(sport), "Week Matches")}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-white rounded-md bg-accent-normal disabled:opacity-50"
              >
                <FiCalendar size={13} />
                {loadingAction?.sport === sport && loadingAction?.type === "week" ? "Loading..." : "Week Matches"}
              </button>

              {/* ----------------------------- */}
              {/* PREDICTION BUTTON */}
              {/* ----------------------------- */}
              <button
                disabled={loadingAction?.sport === sport && loadingAction?.type === "prediction"}
                onClick={() => runBackend(sport, "prediction", getPredictionUrl(sport), "Prediction")}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-white rounded-md bg-accent-normal disabled:opacity-50"
              >
                <FiBarChart2 size={13} />
                {loadingAction?.sport === sport && loadingAction?.type === "prediction" ? "Loading..." : "Prediction"}
              </button>

              {/* ----------------------------- */}
              {/* DELETE BUTTON */}
              {/* ----------------------------- */}
              <div className="relative">
                <button
                  onClick={() => setShowDelete(showDelete === sport ? null : sport)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-red-400 rounded-md border border-red-400/40 hover:bg-red-500/10"
                >
                  <FiTrash2 size={13} /> Delete <FiChevronDown size={12} />
                </button>

                {showDelete === sport && (
                  <div className="absolute right-0 mt-2 w-44 bg-[var(--color-dark-primary)] border border-white/10 rounded-md shadow-lg z-50">
                    <button
                      onClick={() => deletePrediction(sport)}
                      className="w-full px-3 py-2 text-xs text-left text-red-300 hover:bg-red-500/10"
                    >
                      🗑 Delete Prediction
                    </button>
                    <button
                      onClick={() => deleteWeekMatches(sport)}
                      className="w-full px-3 py-2 text-xs text-left text-red-300 hover:bg-red-500/10"
                    >
                      🗑 Delete Week Matches
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ----------------------------- */}
      {/* ALERT MODAL */}
      {/* ----------------------------- */}
      <CustomAlertModal
        open={alert.open}
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ ...alert, open: false })}
      />
    </>
  );
}




// import { useState } from "react";
// import {
//   FiCalendar,
//   FiBarChart2,
//   FiTrash2,
//   FiChevronDown
// } from "react-icons/fi";
// import CustomAlertModal from "../Components/CustomAlertModal";

// const SPORTS = [
//   "Basketball",
//   "Football",
//   "Table Tennis",
//   "Cricket",
//   "Rugby"
// ];

// export default function MatchToolbar() {
//   const [loadingAction, setLoadingAction] = useState(null);
//   const [showDelete, setShowDelete] = useState(null);

//   const [alert, setAlert] = useState({
//     open: false,
//     type: "success",
//     message: ""
//   });

//   const runBackend = async (sport, type, url, label) => {
//     try {
//       setLoadingAction({ sport, type });

//       const res = await fetch(
//         `${url}?sport=${encodeURIComponent(sport)}`,
//         { method: "GET" }
//       );

//       if (!res.ok) {
//         throw new Error(`HTTP error ${res.status}`);
//       }

//       const raw = await res.text();
//       console.log("Backend raw response:", raw);

//       let message = "";
//       let isSuccess = false;

//       try {
//         const json = JSON.parse(raw);

//         if (json.message) {
//           isSuccess = true;

//           // ✅ DELETE → show only backend message
//           if (type === "deletePrediction" || type === "deleteWeek") {
//             message = json.message;
//           } 
//           // ✅ PREDICTION RESPONSE
//           else {
//             let predictionsBlock = "";

//             if (Array.isArray(json.ai_predictions)) {
//               predictionsBlock = json.ai_predictions
//                 .map((p, i) => {
//                   return `
// #${i + 1} ${p.league}
// ${p.home?.team} vs ${p.away?.team}
// Date: ${p.date}
// Status: ${p.status}
// Prediction: ${p.prediction}
// ---------------------------------
//                   `.trim();
//                 })
//                 .join("\n\n");
//             }

//             message = `
// ${json.message}

// Total Matches: ${json.total_matches ?? "N/A"}
// Processed So Far: ${json.processed_so_far ?? "N/A"}

// ${predictionsBlock}
//             `.trim();
//           }
//         } else {
//           isSuccess = true;
//           message = label
//             ? `${label} completed successfully for ${sport}`
//             : "Success";
//         }

//       } catch {
//         // 🔹 Plain text response (Week Matches)
//         const normalized = raw.toLowerCase();

//         if (normalized.includes("successful")) {
//           isSuccess = true;
//           message = raw;
//         } else if (normalized.includes("failed")) {
//           message = raw;
//         } else {
//           message = raw || "Unexpected server response";
//         }
//       }

//       setAlert({
//         open: true,
//         type: isSuccess ? "success" : "error",
//         message
//       });

//     } catch (err) {
//       console.error("Fetch error:", err);

//       setAlert({
//         open: true,
//         type: "error",
//         message: "Backend unreachable or CORS blocked"
//       });

//     } finally {
//       setLoadingAction(null);
//       setShowDelete(null);
//     }
//   };

//   // ✅ DELETE HANDLERS (Basketball only)
//   const deletePrediction = (sport) => {
//     runBackend(
//       sport,
//       "deletePrediction",
//       "http://localhost/backend/server/delete_prediction.php",
//       null
//     );
//   };

//   const deleteWeekMatches = (sport) => {
//     runBackend(
//       sport,
//       "deleteWeek",
//       "http://localhost/backend/server/delete_weekmatch.php",
//       null
//     );
//   };

//   return (
//     <>
//       <div className="w-full space-y-3">
//         {SPORTS.map((sport) => (
//           <div
//             key={sport}
//             className="bg-[var(--color-dark-secondary)] border border-white/10 rounded-lg p-3"
//           >
//             <div className="mb-2 text-sm font-semibold text-white/90">
//               {sport}
//             </div>

//             <div className="flex flex-wrap items-center gap-2">
//               {/* Week Matches */}
//               <button
//                 disabled={
//                   loadingAction?.sport === sport &&
//                   loadingAction?.type === "week"
//                 }
//                 onClick={() =>
//                   runBackend(
//                     sport,
//                     "week",
//                     "http://localhost/backend/server/weekmatch.php",
//                     "Week Matches"
//                   )
//                 }
//                 className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-white rounded-md bg-accent-normal disabled:opacity-50"
//               >
//                 <FiCalendar size={13} />
//                 {loadingAction?.sport === sport &&
//                 loadingAction?.type === "week"
//                   ? "Loading..."
//                   : "Week Matches"}
//               </button>

//               {/* Prediction */}
//               <button
//                 disabled={
//                   loadingAction?.sport === sport &&
//                   loadingAction?.type === "prediction"
//                 }
//                 onClick={() =>
//                   runBackend(
//                     sport,
//                     "prediction",
//                     "http://localhost/backend/server/last5.php",
//                     "Prediction"
//                   )
//                 }
//                 className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-white rounded-md bg-accent-normal disabled:opacity-50"
//               >
//                 <FiBarChart2 size={13} />
//                 {loadingAction?.sport === sport &&
//                 loadingAction?.type === "prediction"
//                   ? "Loading..."
//                   : "Prediction"}
//               </button>

//               {/* Delete */}
//               <div className="relative">
//                 <button
//                   onClick={() =>
//                     setShowDelete(showDelete === sport ? null : sport)
//                   }
//                   className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-red-400 rounded-md border border-red-400/40 hover:bg-red-500/10"
//                 >
//                   <FiTrash2 size={13} />
//                   Delete
//                   <FiChevronDown size={12} />
//                 </button>

//                 {showDelete === sport && sport === "Basketball" && (
//                   <div className="absolute right-0 mt-2 w-44 bg-[var(--color-dark-primary)] border border-white/10 rounded-md shadow-lg z-50">
//                     <button
//                       onClick={() => deletePrediction(sport)}
//                       className="w-full px-3 py-2 text-xs text-left text-red-300 hover:bg-red-500/10"
//                     >
//                       🗑 Delete Prediction
//                     </button>
//                     <button
//                       onClick={() => deleteWeekMatches(sport)}
//                       className="w-full px-3 py-2 text-xs text-left text-red-300 hover:bg-red-500/10"
//                     >
//                       🗑 Delete Week Matches
//                     </button>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         ))}
//       </div>

//       <CustomAlertModal
//         open={alert.open}
//         type={alert.type}
//         message={alert.message}
//         onClose={() => setAlert({ ...alert, open: false })}
//       />
//     </>
//   );
// }
