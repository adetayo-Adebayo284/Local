import Data from '../server/matches.json'
import React, { useState, useRef, useEffect } from "react";
import { FiSearch, FiFilter } from "react-icons/fi";

export default function SearchBar(props) {
  const [showDropdown, setShowDropdown] = useState(false);  
  const dropdownRef = useRef(null);

  
  const handleFilterClick = () => setShowDropdown((prev) => !prev);

  // Close dropdown when clicking outside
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

  useEffect (() => {
    document.addEventListener('input', handleUserInput);
  }, []);

  const handleUserInput = (e) => {    
    const search =  e.target.value;    
    if (props.getSearch) {
      if(Data.Football.filter(item => item.league.toLowerCase().includes(search?.toLowerCase())).length > 0) {
        const results = Data.Football.filter(item => item.league.toLowerCase().includes(search?.toLowerCase()));
        props.getSearch && props.getSearch(results, search);
      } else {
        props.getSearch && props.getSearch([]);
      }
    }
  };
  const handleInput = (e) => {    
    const search =  e;    
    if (props.getSearch) {
      if(Data.Football.filter(item => item.league.toLowerCase().includes(search?.toLowerCase())).length > 0) {
        const results = Data.Football.filter(item => item.league.toLowerCase().includes(search?.toLowerCase()));
        props.getSearch && props.getSearch(results, search);
      } else {
        props.getSearch && props.getSearch([]);
      }
    }
  };
  
  
  return (
    <div className="relative flex items-center justify-center w-auto mx-5 mb-5 rounded-full">
      {/* Search Input */}
      <div className="relative flex items-center w-full px-5 py-1 rounded-full bg-dark-secondary ">
        <FiSearch className="absolute text-lg text-center text-light-text left-5" />
        <input
          type="text"
          placeholder="Search league..."
          className="w-full py-2 pl-8 pr-2 text-sm text-gray-200 placeholder-gray-400 rounded-full outline-none bg-dark-secondary md:text-base"
          onInput={handleUserInput}
        />
      </div>

      {/* Filter Button */}
      <button
        onClick={handleFilterClick}
        className="p-3 ml-3 transition-all duration-200 rounded-full cursor-pointer bg-dark-secondary text-light-text hover:bg-dark-primary"
      >
        <FiFilter size={18} />
      </button>

      {/* Dropdown Menu */}
      {showDropdown && (
        <div
          ref={dropdownRef}
          className="absolute right-0 w-40 mt-2 border border-gray-700 shadow-lg z-1 bg-dark-secondary top-full rounded-xl filter"
        >
          {["Champions", "Premier", "Super", "UEFA", "Women's"].map((option) => (
            <div
              key={option}
              onClick={() => handleOptionSelect(option)}
              className="px-4 py-2 text-sm cursor-pointer text-light-text hover:bg-dark-primary hover:text-white rounded-2xl"
            >
              {option}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
