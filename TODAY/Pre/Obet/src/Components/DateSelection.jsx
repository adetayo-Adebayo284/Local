// Obet/src/Components/DateSelection.jsx

import React, { useState, useEffect, useRef } from "react";

export default function DateSelection(props) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [weekDates, setWeekDates] = useState([]);
  const [showPicker, setShowPicker] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  const pickerRef = useRef(null);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);
  const holdTimer = useRef(null);

  useEffect(() => {
    generateWeek(currentDate);
  }, [currentDate]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setShowPicker(false);
      }
    };
    if (showPicker) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showPicker]);

  const generateWeek = (date) => {
    const startOfWeek = new Date(date);
    startOfWeek.setDate(date.getDate() - date.getDay());
    const days = [];
    for (let i = 0; i < 7; i++) {
      const temp = new Date(startOfWeek);
      temp.setDate(startOfWeek.getDate() + i);
      days.push(temp);
    }
    setWeekDates(days);
  };

  const flashTooltip = () => {
    setShowTooltip(true);
    setTimeout(() => setShowTooltip(false), 1000);
  };

  const nextWeek = () => {
    const next = new Date(currentDate);
    next.setDate(currentDate.getDate() + 7);
    setCurrentDate(next);
    flashTooltip();
  };

  const prevWeek = () => {
    const prev = new Date(currentDate);
    prev.setDate(currentDate.getDate() - 7);
    setCurrentDate(prev);
    flashTooltip();
  };

  const handleTouchStart = (e) => (touchStartX.current = e.touches[0].clientX);
  const handleTouchMove = (e) => (touchEndX.current = e.touches[0].clientX);
  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 50) diff > 0 ? nextWeek() : prevWeek();
  };

  const handleMouseDown = () => {
    holdTimer.current = setTimeout(() => setShowPicker(true), 600);
  };
  const handleMouseUp = () => clearTimeout(holdTimer.current);
  const handleMouseLeave = () => clearTimeout(holdTimer.current);

  const handleDateChange = (e) => {
    const newDate = new Date(e.target.value);
    if (!isNaN(newDate)) {
      setCurrentDate(newDate);
      setShowPicker(false);
      flashTooltip();
    }
  };

  // select by clicking on a day
  const handleDayClick = (day) => {
    setCurrentDate(day);
    flashTooltip();
  };

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  
  // At the bottom of DateSelection.jsx, replace this:
  // props.getDateRange && props.getDateRange(weekDates) ? props.getDateRange(weekDates) : null;

  useEffect(() => {
  if (props.getDateRange && weekDates.length) {
      // Only call if weekDates changed to prevent multiple updates
      props.getDateRange(weekDates, currentDate);
    }
  }, [weekDates], currentDate); // removed props from deps to avoid infinite calls


  
  return (    
    <div
      className="relative flex flex-col items-center overflow-x-scroll select-none scrollbar-hide text-light-text"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Tooltip */}
      {showTooltip && (
        <div className="absolute top-[-2.5rem] px-3 py-1 text-sm font-semibold text-dark bg-light-text rounded-full shadow-lg animate-fade-in-out">
          {currentDate.toLocaleString("default", { month: "long" })}{" "}
          {currentDate.getFullYear()}
        </div>
      )}

      {/* Date Picker */}
      {showPicker && (
        <div
          ref={pickerRef}
          className="absolute z-10 flex flex-col items-center gap-2 p-3 rounded-lg shadow-lg bg-dark-secondary"
        >
          <input
            type="date"
            onFocus={(e) => e.target.showPicker && e.target.showPicker()}
            value={currentDate.toISOString().split("T")[0]}
            onChange={handleDateChange}
            className="p-2 text-sm rounded-md outline-none cursor-pointer bg-dark text-light-text focus:ring-2 focus:ring-accent-green"
            style={{ minWidth: "180px" }}
          />
          <button
            onClick={() => setShowPicker(false)}
            className="px-3 py-1 text-xs font-semibold rounded-md bg-accent-green text-dark hover:bg-accent-green-glow"
          >
            Close
          </button>
        </div>
      )}

      {/* Week Dates */}
      <div className="flex gap-3 date-selection-wrapper">
        {weekDates.map((day, index) => {
          const isActive =
            day.toDateString() === currentDate.toDateString();

          return (
            <div
              key={index}
              className={`text-center cursor-pointer day-wrapper transition-all duration-200 ${
                isActive
                  ? "active-day" : ""
              }`}
              onClick={() => handleDayClick(day)}
              onMouseDown={handleMouseDown}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseLeave}
              onTouchStart={handleMouseDown}
              onTouchEnd={handleMouseUp}
            >
              <h2 className="week-name">{days[day.getDay()]}</h2>
              <div className="week-date">{day.getDate()}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
