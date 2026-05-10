// server/getMatchVideoId.js
import fs from "fs";
import path from "path";
import fetch from "node-fetch";

const API_KEY = "AIzaSyBvrnLy9wqwUPrqELdK5IZRGIKzCdg8RO4";
const CHANNEL_ID = "UCdVhBX0byy2NxGV7bBScHKw"; 
const FILE_PATH = path.resolve("../src/server/matches.json");

// Dynamically read the JSON file
function loadMatches() {
  const raw = fs.readFileSync(FILE_PATH, "utf-8");
  return JSON.parse(raw);
}

// Fetch live video ID from YouTube
async function fetchLiveVideoId() {
  const res = await fetch(
    `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${CHANNEL_ID}&type=video&eventType=live&key=${API_KEY}`
  );
  if (!res.ok) throw new Error("Failed to fetch YouTube data");
  const data = await res.json();
  return data.items?.[0]?.id?.videoId || null;
}

// Get or update videoId for a given match
export async function getMatchVideoId(matchId) {
  const matches = loadMatches();
  const match = matches.Football.find((m) => m.id === matchId);
  if (!match) throw new Error("Match not found");

  // Return existing videoId if present
  if (match.videoId) return match.videoId;

  // Otherwise, fetch live videoId
  const liveVideoId = await fetchLiveVideoId();
  if (!liveVideoId) return null;

  match.videoId = liveVideoId;

  // Save back to JSON
  fs.writeFileSync(FILE_PATH, JSON.stringify(matches, null, 2));
  console.log(`✅ Added videoId ${liveVideoId} to match ${matchId}`);

  return liveVideoId;
}





// // Obet/scripts/getMatchVID.js

// import fs from "fs";
// import path from "path";
// import fetch from "node-fetch";
// import matches from "../src/server/matches.json" assert { type: "json" };

// const API_KEY = "YOUR_API_KEY";
// const CHANNEL_ID = "YOUR_CHANNEL_ID";
// const FILE_PATH = path.resolve("../src/server/matches.json");

// async function fetchLiveVideoId() {
//   const response = await fetch(
//     `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${CHANNEL_ID}&type=video&eventType=live&key=${API_KEY}`
//   );

//   if (!response.ok) throw new Error("Failed to fetch YouTube data");

//   const data = await response.json();
//   if (data.items?.length > 0) {
//     return data.items[0].id.videoId;
//   } else {
//     console.log("No live video found right now.");
//     return null;
//   }
// }

// async function updateMatches() {
//   const liveVideoId = await fetchLiveVideoId();

//   if (!liveVideoId) return console.log("⚠️ No live video available.");

//   const updatedData = { ...matches };
//   updatedData.Football = updatedData.Football.map((match) => {
//     if (!match.videoId) match.videoId = liveVideoId;
//     return match;
//   });

//   fs.writeFileSync(FILE_PATH, JSON.stringify(updatedData, null, 2));
//   console.log("✅ matches.json updated successfully!");
// }

// updateMatches();
