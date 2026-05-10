import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Loading from "../Components/Loading";
import Profile from "../Components/Profile";
import DateSelection from "../Components/DateSelection";
import LiveMatchSwiper from "../Components/LiveMatchSwiper";
import LeagueName from "../Components/LeagueNames";
import FootballFixture from "../Components/FootballFixture";
import LiveMatch from "../screens/LiveMatch";

export default function Main() {
  const [loading, setLoading] = useState(false);
  const [selectDate, setSelectDate] = useState(new Date());
  const [selectedDateRange, setSelectedDateRange] = useState([]);
  const [selectedSport, setSelectedSport] = useState(
    localStorage.getItem("selectedSport")
  );
  const [selectedMatchState, setSelectedMatchState] = useState(null); // 🟢 clicked match
  const [costomNavRoute, setCostomNavRoute] = useState(null);

  const navigate = useNavigate();

  // 📅 Handle date selection
  const getDateRange = (range, select) => {
    if (!Array.isArray(range)) return;

    const formattedDates = range.map((date) => {
      const d = new Date(date);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      const hours = String(d.getHours()).padStart(2, "0");
      const minutes = String(d.getMinutes()).padStart(2, "0");
      const seconds = String(d.getSeconds()).padStart(2, "0");
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    });

    const dayNumber = new Date(select).getDate();
    setSelectDate(dayNumber);

    if (
      formattedDates.length !== selectedDateRange.length ||
      formattedDates.some((d, i) => d !== selectedDateRange[i])
    ) {
      setSelectedDateRange(formattedDates);
    }
  };

  // 🏆 Handle league selection
  const onSelectSport = (sport) => {
    if (sport !== selectedSport) setSelectedSport(sport);
  };

  // 🕒 Simulated loading effect
  useEffect(() => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1500);
  }, []);

  // ⚽ When user clicks a match in FootballFixture
  const getMatch = (matchTem) => {
    if (matchTem) {
      console.log("Selected Match:", matchTem);
      setSelectedMatchState(matchTem); // ✅ store match
    } else {
      console.log("No match data received");
    }
  };
  

  // ✅ If a match is selected, overlay LiveMatch fullscreen
  if (selectedMatchState) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
        <LiveMatch match={selectedMatchState} />
        <button
          onClick={() => setSelectedMatchState(null)} // close video overlay
          className="absolute px-4 py-2 text-sm text-white bg-red-600 rounded-full top-4 right-4 hover:bg-red-700"
        >
          ✕ Close
        </button>
      </div>
    );
  }
    
  // navigation hook

  const fetchRoute = (rec) => {
    setCostomNavRoute(rec);    
  }
  // const handleRoute = () => {
  //   if (costomNavRoute === 'search') {      
  //       navigate('/AiBot');
  //   }
  // }
  
    
  return (
    <div className="main-container">
      <Profile
        elements={[
          <button className="relative notification-bell-icon" key="search">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-6 h-6 profile-elements"
              onClick={() => navigate("/AllLiveMatches")}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z"
              />
            </svg>
          </button>,
        ]}
        getRoute={fetchRoute}
      />

      <DateSelection getDateRange={getDateRange} />
      {loading ? (
        <Loading state={loading} />
      ) : (
        <div className="mx-5 main-body-wraper">
          <div className="mb-3 more-details">
            <div className="top-events">Live Match</div>
            <div
              className="cursor-pointer view-all"
              onClick={() => navigate("/AllLiveMatches")}
            >
              View All
            </div>
          </div>
          <LiveMatchSwiper
            selectedDate={selectedDateRange}
            selectedLeague={selectedSport}
          />
          <div className="more-details">
            <div className="top-events">Today Match</div>
          </div>
          <LeagueName onSelectSport={onSelectSport} />
          <FootballFixture
            selectDateChoice={selectDate}
            selectedDate={selectedDateRange}
            selectedLeague={selectedSport}
            searchItem=""
            searchQuery=""
            getMatch={getMatch}
          />
        </div>
      )}
    </div>
  );
}






// import React, { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import Loading from "../Components/Loading";
// import Profile from "../Components/Profile";
// import DateSelection from "../Components/DateSelection";
// import LiveMatchSwiper from "../Components/LiveMatchSwiper";
// import LeagueName from "../Components/LeagueNames";
// import FootballFixture from "../Components/FootballFixture";
// import LiveMatch from "../screens/LiveMatch";

// export default function Main() {
//   const [loading, setLoading] = useState(false);
//   const [selectDate, setSelectDate] = useState(new Date());
//   const [selectedDateRange, setSelectedDateRange] = useState([]);
//   const [selectedSport, setSelectedSport] = useState(
//     localStorage.getItem("selectedSport")
//   );
//   const [selectedMatchState, setSelectedMatchState] = useState(null); // 🟢 clicked match
//   const [costomNavRoute, setCostomNavRoute] = useState(null);

//   const navigate = useNavigate();

//   // 📅 Handle date selection
//   const getDateRange = (range, select) => {
//     if (!Array.isArray(range)) return;

//     const formattedDates = range.map((date) => {
//       const d = new Date(date);
//       const year = d.getFullYear();
//       const month = String(d.getMonth() + 1).padStart(2, "0");
//       const day = String(d.getDate()).padStart(2, "0");
//       const hours = String(d.getHours()).padStart(2, "0");
//       const minutes = String(d.getMinutes()).padStart(2, "0");
//       const seconds = String(d.getSeconds()).padStart(2, "0");
//       return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
//     });

//     const dayNumber = new Date(select).getDate();
//     setSelectDate(dayNumber);

//     if (
//       formattedDates.length !== selectedDateRange.length ||
//       formattedDates.some((d, i) => d !== selectedDateRange[i])
//     ) {
//       setSelectedDateRange(formattedDates);
//     }
//   };

//   // 🏆 Handle league selection
//   const onSelectSport = (sport) => {
//     if (sport !== selectedSport) setSelectedSport(sport);
//   };

//   // 🕒 Simulated loading effect
//   useEffect(() => {
//     setLoading(true);
//     setTimeout(() => setLoading(false), 1500);
//   }, []);

//   // ⚽ When user clicks a match in FootballFixture
//   const getMatch = (matchTem) => {
//     if (matchTem) {
//       console.log("Selected Match:", matchTem);
//       setSelectedMatchState(matchTem); // ✅ store match
//     } else {
//       console.log("No match data received");
//     }
//   };
  

//   // ✅ If a match is selected, overlay LiveMatch fullscreen
//   if (selectedMatchState) {
//     return (
//       <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
//         <LiveMatch match={selectedMatchState} />
//         <button
//           onClick={() => setSelectedMatchState(null)} // close video overlay
//           className="absolute px-4 py-2 text-sm text-white bg-red-600 rounded-full top-4 right-4 hover:bg-red-700"
//         >
//           ✕ Close
//         </button>
//       </div>
//     );
//   }
    
//   // navigation hook

//   const fetchRoute = (rec) => {
//     setCostomNavRoute(rec);    
//   }
//   // const handleRoute = () => {
//   //   if (costomNavRoute === 'search') {      
//   //       navigate('/AiBot');
//   //   }
//   // }
  
  
  
//   return (
//     <div className="main-container">
//       <Profile
//         elements={[
//           <button className="relative notification-bell-icon" key="search">
//             <svg
//               xmlns="http://www.w3.org/2000/svg"
//               fill="none"
//               viewBox="0 0 24 24"
//               strokeWidth={2}
//               stroke="currentColor"
//               className="w-6 h-6 profile-elements"
//               onClick={() => navigate("/AllLiveMatches")}
//             >
//               <path
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z"
//               />
//             </svg>
//           </button>,
//         ]}
//         getRoute={fetchRoute}
//       />

//       <DateSelection getDateRange={getDateRange} />
//       {loading ? (
//         <Loading state={loading} />
//       ) : (
//         <div className="mx-5 main-body-wraper">
//           <div className="mb-3 more-details">
//             <div className="top-events">Live Match</div>
//             <div
//               className="cursor-pointer view-all"
//               onClick={() => navigate("/AllLiveMatches")}
//             >
//               View All
//             </div>
//           </div>
//           <LiveMatchSwiper
//             selectedDate={selectedDateRange}
//             selectedLeague={selectedSport}
//           />
//           <div className="more-details">
//             <div className="top-events">Today Match</div>
//           </div>
//           <LeagueName onSelectSport={onSelectSport} />
//           <FootballFixture
//             selectDateChoice={selectDate}
//             selectedDate={selectedDateRange}
//             selectedLeague={selectedSport}
//             searchItem=""
//             searchQuery=""
//             getMatch={getMatch}
//           />
//         </div>
//       )}
//     </div>
//   );
// }
