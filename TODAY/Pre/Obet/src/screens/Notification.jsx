// import React, { useEffect, useState } from "react";
// import { useNavigate } from 'react-router-dom'
// import { Preindex } from "./Preindex";

// export default function Notification() {
//   const nav = useNavigate();
//   const [allNoti, setAllNoti] = useState([]);

//   // NAVIGATION 
//   const handleBackNav = () => {
//     try {
//       nav('/Preindex');
//     } catch (e) {
//       console.log(e);
//     }
//   }
  
//   // NOTIFICATION MESSAGES 
//   useEffect(()=> {
//     const getNotifications = JSON.parse(localStorage.getItem('notifications')) || [];
    
//     const sortedNoti = getNotifications.sort((a, b) => 
//       new Date(b.date) - new Date(a.date)
//     );
    
//     setAllNoti(sortedNoti)
    
//     const markAllRead = sortedNoti.map((e) => ({
//       ...e,
//       read: false
//     }))
    
//     localStorage.setItem('notifications', JSON.stringify(markAllRead));
//   }, [])

//   return (
//     <div className="noti-container">
//       <div className="noti-header">
//         <div className="noti-back-icon"
//           onClick={ handleBackNav }
//         >
//           <svg
//             xmlns="http://www.w3.org/2000/svg"
//             fill="none"
//             viewBox="0 0 24 24"
//             strokeWidth={2}
//             stroke="white"
//             className="w-6 h-6"
//           >
//             <path
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               d="M15 19l-7-7 7-7"
//             />
//           </svg>
//           <span className="noti-back-text">Back</span>
//         </div>

//         <div className="">
//           <span className="text-sm font-extrabold tracking-wider uppercase text-light-text pr-[35px]">
//             All Notifications
//           </span>
//         </div>
//       </div>
      
//       {(allNoti.length > 0) ? (
//         <div className="noti-msg-body-container">
//           {allNoti.map((noti) => (
//             <div className="noti-msg-body-wrapper" key={noti.id}>
//               <h2 className="text-light-text font-semibold mb-1 text-[15px] leading-tight">
//                 {noti.title}
//               </h2>

//               <p className="text-white/60 text-[13px] leading-snug">
//                 {noti.body}
//               </p>

//               <small className="block mt-2 text-[12px] text-white/40">
//                 {new Date(noti.date).toUTCString()}
//               </small>
//             </div>
//           ))}
//         </div>
//       ) : (
//         <div className="noti-body-empty">
//           <h2 className="font-bold text-center uppercase text-light-text">
//             No notification available
//           </h2>
//         </div>
//       )}
//     </div>
//   );
// }


import React, { useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft } from "react-icons/fi";

export default function Notification() {
  const nav = useNavigate();
  const [allNoti, setAllNoti] = useState([]);

  const handleBackNav = () => {
    nav('/Preindex');
  }

  useEffect(() => {
    const getNotifications = JSON.parse(localStorage.getItem('notifications')) || [];
    const sortedNoti = getNotifications.sort((a, b) => new Date(b.date) - new Date(a.date));
    setAllNoti(sortedNoti);

    const markAllRead = sortedNoti.map((e) => ({ ...e, read: false }));
    localStorage.setItem('notifications', JSON.stringify(markAllRead));
  }, []);

  return (
    <div className="noti-container">
      {/* HEADER */}
      <div className="noti-back-icon" onClick={handleBackNav}>
        <FiArrowLeft className="w-6 h-6 text-white" />
        {/* <span className="noti-back-text">Back</span> */}
        <span className="font-extrabold text-light-text">
          Notifications
        </span>
      </div>

      {/* BODY */}
      {allNoti.length > 0 ? (
        <div className="noti-msg-body-container">
          {allNoti.map((noti) => (
            <div className="noti-msg-body-wrapper" key={noti.id}>
              <h2 className="text-light-text font-semibold mb-1 text-[15px] leading-tight">
                {noti.title}
              </h2>
              <p className="text-white/60 text-[13px] leading-snug">{noti.body}</p>
              <small className="block mt-2 text-[12px] text-white/40">
                {new Date(noti.date).toUTCString()}
              </small>
            </div>
          ))}
        </div>
      ) : (
        <div className="noti-body-empty">
          <h2 className="font-bold text-center uppercase text-light-text">
            No notification available
          </h2>
        </div>
      )}
    </div>
  );
}
