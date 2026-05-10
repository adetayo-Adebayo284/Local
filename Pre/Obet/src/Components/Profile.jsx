import React, { useState, useEffect } from 'react';
import userImg from "../assets/unnamed.jpg";

export default function Profile(props) {
  props.getRoute && props.getRoute(props.elements[0]['key']);

  const [userName, setUserName] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [inputName, setInputName] = useState('');

  useEffect(() => {
    const storedName = localStorage.getItem('userName');
    if (storedName) {
      setUserName(storedName);
    } else {
      setShowModal(true); // Show modal if no name stored
    }
  }, []);

  const handleSaveName = () => {
    if (inputName.trim() !== '') {
      localStorage.setItem('userName', inputName.trim());
      setUserName(inputName.trim());
      setShowModal(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning,";
    else if (hour < 17) return "Good Afternoon,";
    else return "Good Evening,";
  };

  return (
    <div className="header-wrapper">
      <div className="user-info-wrapper">
        <img className='user-profile-img' src={userImg} alt="" />
        <div className="user-profile-wrapper">
          <div className="user-greeting-wrapper">
            <h2 className='user-greeting'>{getGreeting()}</h2>
            <h1 className='user-name'>{userName || ""}</h1>
          </div>
        </div>
      </div>
      <div className="relative inline-block">
        {props.elements}
      </div>

      {/* -------------------------- */}
      {/* NAME INPUT MODAL */}
      {/* -------------------------- */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-[var(--color-dark-primary)] p-6 rounded-xl w-80 shadow-xl border border-gray-700">
            <h2 className="mb-4 text-lg font-semibold text-white">Welcome!</h2>
            <p className="mb-4 text-gray-300">Please enter your name:</p>
            <input
              type="text"
              value={inputName}
              onChange={(e) => setInputName(e.target.value)}
              placeholder="Your name"
              className="w-full px-3 py-2 rounded-md border border-gray-600 bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-[var(--color-dark-primary)] mb-4"
            />
            <button
              onClick={handleSaveName}
              className="
                w-full
                bg-[var(--color-primary)]
                text-white
                font-semibold
                py-3
                rounded-lg
                shadow-md
                hover:bg-accent-green
                hover:text-dark-primary
                hover:rounded-full
                hover:scale-105
                hover:shadow-lg
                transition
                duration-300
                ease-in-out
                focus:outline-none
                focus:ring-2
                focus:ring-[var(--color-primary)]
                focus:ring-opacity-50
              "
            >
              Save Name
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
