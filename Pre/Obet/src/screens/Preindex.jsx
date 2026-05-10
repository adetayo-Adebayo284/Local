import React, { useEffect, useState, useRef } from "react";
import Profile from "../Components/Profile";
import SportSwiper from "../Components/SportSwiper";
import League from "../Components/League";
import { useNavigate } from "react-router-dom";
import Loading from "../Components/Loading";
import LiveMatch from "../screens/LiveMatch";
import { FiGitlab } from 'react-icons/fi'

export const Preindex = () => {
  const navigate = useNavigate();
  const [noti, setNoti] = useState(false);
  const [loading, setLoading] = useState(false); // 🟢 for skeleton
  const [selectedSport, setSelectedSport] = useState("Basketball"); // 🟢 to track selection
  const [selectedMatchState, setSelectedMatchState] = useState(null); // 🟢 clicked match
  // const [cAi, setCAi] = useState(true); // 🟢 clicked matchvv

  // check notifications
  useEffect(() => {
    const geNotifications = JSON.parse(localStorage.getItem("notifications"));
    const hasUnreadNoti = geNotifications?.some((item) => item.read);    
    setNoti(hasUnreadNoti);
  }, []);

  const handleBellClick = () => {
    navigate("/notifications");
  };

  // 🟢 Trigger loading when user selects a sport
  const handleSportSelect = (sport) => {
    setSelectedSport(sport);
    setLoading(true);

    // simulate data fetch
    setTimeout(() => {
      setLoading(false);
    }, 1500);
  };

  // this is called whenever user clicks on any match card in the League component
  const selectedMatch = (fixture) => {    
    setSelectedMatchState(fixture); // store the clicked fixture
  };

  // default bottom-right
  const [position, setPosition] = useState({ top: window.innerHeight - 80, left: window.innerWidth - 80 });
  const buttonRef = useRef(null);
  const dragging = useRef(false);
  const offset = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!dragging.current) return;
      setPosition({
        top: e.clientY - offset.current.y,
        left: e.clientX - offset.current.x,
      });
    };

    const handleMouseUp = () => {
      dragging.current = false;
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  const handleMouseDown = (e) => {
    dragging.current = true;
    const rect = buttonRef.current.getBoundingClientRect();
    offset.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
    e.preventDefault();
  };

  localStorage.setItem("selectedSport", selectedSport); // store selection
  
  return (
    <div className="preindex-container">
      <Profile
        elements={[
          <div className="header-wraper" key='notification-bell'>
            <button
              className="relative notification-bell-icon"
              key="bell"
              onClick={handleBellClick}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="white"
                className="w-6 h-6 profile-elements"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M14 10V6a4 4 0 10-8 0v4a4 4 0 01-4 4h16a4 4 0 01-4-4zM12 22a2 2 0 002-2H10a2 2 0 002 2z"
                />
              </svg>

              {noti && (
                <span className="absolute flex w-3 h-3 top-1 right-1">
                  <span className="absolute inline-flex w-full h-full bg-red-500 rounded-full opacity-75 animate-ping"></span>
                  <span className="relative inline-flex w-3 h-3 bg-red-500 rounded-full"></span>
                </span>
              )}
            </button>
          </div>,
        ]}
      />

      <div className="preindex-container-wrapper">
        <button
          ref={buttonRef}
          className="ai-bot-btn"
          style={{ top: position.top, left: position.left }}
          onMouseDown={handleMouseDown}
          onClick={() => navigate("/aiBot")}
        >
          <FiGitlab className="ai-icon" />
        </button>

        
        <h1 className="title-highlight">
          <span className="title-1">Choose your</span>
          <span className="title-2">Favorite game</span>
        </h1>

        {/* 🟢 Pass click handler to Swiper */}
        <div className="preindex-swiper">
          <SportSwiper onSelectSport={handleSportSelect} />
        </div>

        <div className="mb-2 more-details">
          <div className="top-events">Top Events</div>
          <div className="view-all" onClick={() => navigate("/Main")}>
            View All
          </div>
        </div>

        {/* 🟢 League Section */}
        <div className="league">
          {loading ? (
            <Loading state={loading} />
          ) : selectedMatchState ? (
            // render LiveMatch when a match is clicked
            <LiveMatch match={selectedMatchState} />
          ) : (
            <League
              selectedSport={selectedSport}
              getSelectedMatch={selectedMatch}
            />
          )}
        </div>
      </div>
    </div>
  );
};









// import React, { useEffect, useState, useRef } from "react";
// import Profile from "../Components/Profile";
// import SportSwiper from "../Components/SportSwiper";
// import League from "../Components/League";
// import { useNavigate } from "react-router-dom";
// import Loading from "../Components/Loading";
// import LiveMatch from "../screens/LiveMatch";
// import { FiGitlab } from 'react-icons/fi'

// export const Preindex = () => {
//   const navigate = useNavigate();
//   const [noti, setNoti] = useState(false);
//   const [loading, setLoading] = useState(false); // 🟢 for skeleton
//   const [selectedSport, setSelectedSport] = useState("Basketball"); // 🟢 to track selection
//   const [selectedMatchState, setSelectedMatchState] = useState(null); // 🟢 clicked match
//   // const [cAi, setCAi] = useState(true); // 🟢 clicked matchvv

//   // check notifications
//   useEffect(() => {
//     const geNotifications = JSON.parse(localStorage.getItem("notifications"));
//     const hasUnreadNoti = geNotifications?.some((item) => item.read);    
//     setNoti(hasUnreadNoti);
//   }, []);

//   const handleBellClick = () => {
//     navigate("/notifications");
//   };

//   // 🟢 Trigger loading when user selects a sport
//   const handleSportSelect = (sport) => {
//     setSelectedSport(sport);
//     setLoading(true);

//     // simulate data fetch
//     setTimeout(() => {
//       setLoading(false);
//     }, 1500);
//   };

//   // this is called whenever user clicks on any match card in the League component
//   const selectedMatch = (fixture) => {    
//     setSelectedMatchState(fixture); // store the clicked fixture
//   };

//   // default bottom-right
//   const [position, setPosition] = useState({ top: window.innerHeight - 80, left: window.innerWidth - 80 });
//   const buttonRef = useRef(null);
//   const dragging = useRef(false);
//   const offset = useRef({ x: 0, y: 0 });

//   useEffect(() => {
//     const handleMouseMove = (e) => {
//       if (!dragging.current) return;
//       setPosition({
//         top: e.clientY - offset.current.y,
//         left: e.clientX - offset.current.x,
//       });
//     };

//     const handleMouseUp = () => {
//       dragging.current = false;
//     };

//     window.addEventListener("mousemove", handleMouseMove);
//     window.addEventListener("mouseup", handleMouseUp);

//     return () => {
//       window.removeEventListener("mousemove", handleMouseMove);
//       window.removeEventListener("mouseup", handleMouseUp);
//     };
//   }, []);

//   const handleMouseDown = (e) => {
//     dragging.current = true;
//     const rect = buttonRef.current.getBoundingClientRect();
//     offset.current = {
//       x: e.clientX - rect.left,
//       y: e.clientY - rect.top,
//     };
//     e.preventDefault();
//   };

//   localStorage.setItem("selectedSport", selectedSport); // store selection
  
//   return (
//     <div className="preindex-container">
//       <Profile
//         elements={[
//           <div className="header-wraper" key='notification-bell'>
//             <button
//               className="relative notification-bell-icon"
//               key="bell"
//               onClick={handleBellClick}
//             >
//               <svg
//                 xmlns="http://www.w3.org/2000/svg"
//                 fill="none"
//                 viewBox="0 0 24 24"
//                 strokeWidth={2}
//                 stroke="white"
//                 className="w-6 h-6 profile-elements"
//               >
//                 <path
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   d="M14 10V6a4 4 0 10-8 0v4a4 4 0 01-4 4h16a4 4 0 01-4-4zM12 22a2 2 0 002-2H10a2 2 0 002 2z"
//                 />
//               </svg>

//               {noti && (
//                 <span className="absolute flex w-3 h-3 top-1 right-1">
//                   <span className="absolute inline-flex w-full h-full bg-red-500 rounded-full opacity-75 animate-ping"></span>
//                   <span className="relative inline-flex w-3 h-3 bg-red-500 rounded-full"></span>
//                 </span>
//               )}
//             </button>
//           </div>,
//         ]}
//       />

//       <div className="preindex-container-wrapper">
//         <button
//           ref={buttonRef}
//           className="ai-bot-btn"
//           style={{ top: position.top, left: position.left }}
//           onMouseDown={handleMouseDown}
//           onClick={() => navigate("/aiBot")}
//         >
//           <FiGitlab className="ai-icon" />
//         </button>

        
//         <h1 className="title-highlight">
//           <span className="title-1">Choose your</span>
//           <span className="title-2">Favorite game</span>
//         </h1>

//         {/* 🟢 Pass click handler to Swiper */}
//         <div className="preindex-swiper">
//           <SportSwiper onSelectSport={handleSportSelect} />
//         </div>

//         <div className="mb-2 more-details">
//           <div className="top-events">Top Events</div>
//           <div className="view-all" onClick={() => navigate("/Main")}>
//             View All
//           </div>
//         </div>

//         {/* 🟢 League Section */}
//         <div className="league">
//           {loading ? (
//             <Loading state={loading} />
//           ) : selectedMatchState ? (
//             // render LiveMatch when a match is clicked
//             <LiveMatch match={selectedMatchState} />
//           ) : (
//             <League
//               selectedSport={selectedSport}
//               getSelectedMatch={selectedMatch}
//             />
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };
