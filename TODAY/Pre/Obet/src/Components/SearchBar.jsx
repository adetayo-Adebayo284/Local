// import Data from '../server/matches.json'
import React, { useState, useRef, useEffect } from "react";
import { FiSearch, FiFilter } from "react-icons/fi";

export default function SearchBar(props) {
  const [showDropdown, setShowDropdown] = useState(false);  
  const dropdownRef = useRef(null);

  // BACKEND CALL
  const [Data, setData] = useState(null); // ✅ safer initial state

  useEffect(() => {
    // ✅ Function to fetch data
    const fetchMatches = () => {
      fetch("http://localhost/backend/server/matches.php")
        .then((res) => res.json())
        .then((response) => {
          if (response) {
            setData(response);
            localStorage.setItem("matches", JSON.stringify(response));
          }
        })
        .catch((err) => console.error("Failed to fetch matches:", err));
    };

    // ✅ 1. Load cached data first
    const cached = localStorage.getItem("matches");
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        setData(parsed);
      } catch (e) {
        console.error("Invalid cached data", e);
      }
    }

    // ✅ 2. Initial fetch
    fetchMatches();

    // ✅ 3. Set interval to refresh every 5 seconds
    const interval = setInterval(fetchMatches, 5000);

    // ✅ 4. Cleanup interval on unmount
    return () => clearInterval(interval);
  }, []);
  // BACKEND ENDS HERE 

  // HANDLER
  const handleFilterClick = () => setShowDropdown((prev) => !prev);

  // ✅ Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleOptionSelect = (option) => {
    setShowDropdown(false);
    console.log(option);
    handleInput(option);
  };

  // ✅ Register input listener safely
  useEffect(() => {
    document.addEventListener("input", handleUserInput);
    return () => document.removeEventListener("input", handleUserInput);
  }, []);

  // ✅ Handle user typing search
  const handleUserInput = (e) => {    
    const search = e.target.value?.trim() || "";
    if (!Data || !Data.Football) return; // ⛔ Avoid undefined.filter

    if (props.getSearch) {
      const results = Data.Football.filter(item =>
        item.league.toLowerCase().includes(search.toLowerCase())
      );
      props.getSearch(results.length > 0 ? results : [], search);
    }
  };

  // ✅ Handle dropdown option click
  const handleInput = (value) => {    
    const search = value?.trim() || "";
    if (!Data || !Data.Football) return; // ⛔ Avoid undefined.filter

    if (props.getSearch) {
      const results = Data.Football.filter(item =>
        item.league.toLowerCase().includes(search.toLowerCase())
      );
      props.getSearch(results.length > 0 ? results : [], search);
    }
  };

  return (
    <div className="!relative !flex !items-center !justify-center !w-auto !mx-5 !mb-5 !rounded-full">
      {/* Search Input */}
      <div className="!relative !flex !items-center !w-full !px-5 !py-1 !rounded-full !bg-dark-secondary ">
        <FiSearch className="!absolute !text-lg !text-center !text-light-text !left-5" />
        <input
          type="text"
          placeholder="Search league..."
          className="!w-full !pl-8 !pr-2 !text-sm !text-gray-200 !placeholder-gray-400 !rounded-full !outline-none !py-2 !bg-dark-secondary !md:text-base"
          onInput={handleUserInput}
        />
      </div>

      {/* Filter Button */}
      <button
        onClick={handleFilterClick}
        className="!p-3 !ml-3 !transition-all !duration-200 !rounded-full !cursor-pointer !bg-dark-secondary !text-light-text !hover:bg-dark-primary"
      >
        <FiFilter size={18} />
      </button>

      {/* Dropdown Menu */}
      {showDropdown && (
        <div
          ref={dropdownRef}
          className="!absolute !right-0 !w-40 !mt-2 !border !border-gray-700 !shadow-lg z-1 !bg-dark-secondary !top-full !rounded-xl !filter"
        >
          {[].map((option) => (
            <div
              key={option}
              onClick={() => handleOptionSelect(option)}
              className="!px-4 !py-2 !text-sm !cursor-pointer !text-light-text !hover:bg-dark-primary !hover:text-white !rounded-2xl"
            >
              {option}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
