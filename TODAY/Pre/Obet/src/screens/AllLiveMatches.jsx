import React, { useEffect, useState } from 'react'
import { useNavigate } from "react-router-dom";
import { FiGitlab } from 'react-icons/fi'
import Loading from '../Components/Loading'
import Profile from '../Components/Profile'
import DateSelection from '../Components/DateSelection'
import LiveMatchSwiper from '../Components/LiveMatchSwiper'
import LeagueName from '../Components/LeagueNames'
import FootballFixture from '../Components/FootballFixture'
import SearchBar from '../Components/SearchBar';
import LiveMatch from "../screens/LiveMatch";

export default function AllLiveMatches() {
  const [loading, setLoading] = useState(false);
  const [selectDate, setSelectDate] = useState(new Date());
  const [selectedDateRange, setSelectedDateRange] = useState([]);
  const [selectedSport, setSelectedSport] = useState(
    localStorage.getItem("selectedSport")
  ); 
  // default
  const [searchResults, setSearchResults] = useState([]);
  const [searchQuery, setSearchQuery] = useState([]);
  const [selectedMatchState, setSelectedMatchState] = useState(null); // 🟢 clicked match
  const [costomNavRoute, setCostomNavRoute] = useState(null);

  // navigation hook
  const navigate = useNavigate();
  
  const fetchRoute = (rec) => {
    setCostomNavRoute(rec);    
  }
  const handleRoute = () => {
    if (costomNavRoute === 'aiBot') {      
        navigate('/AiBot');
    }
  }
  
  // Called by DateSelection
  const getDateRange = (range, select) => {
    if (!Array.isArray(range)) return;

    // Format the week range as YYYY-MM-DD HH:mm:ss if needed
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

    // Extract only the day number (1–31) from the selected date
    const dayNumber = new Date(select).getDate();

    setSelectDate(dayNumber);

    // Only update state if different to prevent re-render loops
    if (
      formattedDates.length !== selectedDateRange.length ||
      formattedDates.some((d, i) => d !== selectedDateRange[i])
    ) {
      setSelectedDateRange(formattedDates);
    }
  };

  // Called by LeagueNames
  const onSelectSport = (sport) => {
    if (sport !== selectedSport) setSelectedSport(sport);
  };

  useEffect(() => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1500);
  }, []);
  
  // Called by searchBar
  const getSearch = (e, s) => {    
    e.length > 0 ? setSearchResults(e) : setSearchResults([]);
    setSearchQuery(s)  
  };  

  const selectedMatch = (matchDetails) => {
    if (matchDetails) {
      setSelectedMatchState(matchDetails); // ✅ store match
    } else {
      console.log("No match data received");
    }
  }

  // ✅ If a match is selected, overlay LiveMatch fullscreen
  if (selectedMatchState) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black z-5">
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

  return (
    <div className="main-container">
      <Profile
        elements={[
          <button className="relative cursor-pointer notification-bell-icon" key="aiBot"
            onClick={handleRoute}
          >
            <FiGitlab />
            <span className="absolute flex w-3 h-3 top-1 right-1">
              <span className="absolute inline-flex w-full h-full rounded-full opacity-75 bg-accent-green-glow animate-ping"></span>
              <span className="relative inline-flex w-3 h-3 rounded-full bg-accent-green-glow"></span>
            </span>
          </button>
        ]}
        getRoute={fetchRoute}
      />
      <SearchBar getSearch={getSearch}/>
      <DateSelection getDateRange={getDateRange} />
      {loading ? (
        <Loading state={loading} />
      ) : (
        <div className="main-body-wraper">
          <LeagueName onSelectSport={onSelectSport} />
          <div className="!mx-5 main-fixture-card">
            <FootballFixture 
              selectDateChoice={selectDate} 
              selectedDate={selectedDateRange} 
              selectedLeague={selectedSport} 
              searchItem={searchResults} 
              searchQuery={searchQuery}
              getMatch={selectedMatch}
            />
          </div>
          
        </div>
      )}
    </div>
  );
}