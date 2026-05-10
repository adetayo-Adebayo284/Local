import React from "react";
import LiveVideo from "../Components/LiveVideo";

export default function LiveMatch(props) {
  const { match } = props;

  if (match.videoId && match.videoId.trim() !== "") {
    return (
        <LiveVideo match={match} />
    );
  } else {
    return (
      <div className="fixed inset-0 z-[5] flex flex-col items-center justify-center w-full h-full bg-gradient-to-b from-[#1a1a1a] to-[#0f0f0f] text-light animate-fadeIn">
        {/* ⚠️ Alert Icon + Text */}
        <div className="flex flex-col items-center justify-center !gap-3 !mb-6 text-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-12 h-12 text-red-500 animate-pulse"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v3m0 4h.01M4.93 4.93l14.14 14.14M4.93 19.07L19.07 4.93"
            />
          </svg>

          <span className="text-xl font-semibold text-light">
            Video is not yet created
          </span>
        </div>

        {/* 🔙 Go Back Button */}
        <button
          onClick={() => window.history.back()}
          className="!px-6 !py-2 text-sm font-semibold text-white transition-all duration-300 rounded-full shadow-md bg-gradient-to-r from-gray-700 to-gray-900 hover:from-gray-800 hover:to-black focus:ring-2 focus:ring-gray-500"
        >
          ← Go Back
        </button>
      </div>
    );
  }
}
