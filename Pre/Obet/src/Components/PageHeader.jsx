import React from "react";
import { useNavigate } from "react-router-dom";
import { FiGitlab, FiArrowLeft} from "react-icons/fi";

const IconButton = ({ onClick, children, ariaLabel }) => (
  <button
    onClick={onClick}
    aria-label={ariaLabel}
    className="flex items-center justify-center w-10 h-10 transition rounded-full hover:bg-white/10"
  >
    {children}
  </button>
);

export default function PageHeader({
  title = "",
  onBack,
  onForward,
  showBack = true,
  showForward = true,
}) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) return onBack();
    navigate(-1);
  };

  const handleForward = () => {
    if (onForward) return onForward();
    navigate(1);
  };

  return (
    <header className="!px-5 !py-[8px] chat-main-header">
      <div className="left">
        <span className="back-icon"
          onClick={() => {window.history.back()}}
        >
          <FiArrowLeft className="w-6 h-6 text-white" />
        </span>
        <div>
          <div className="header-sub"></div>
        </div>
      </div>
      {/* TITLE */}
      <div className="flex-1 text-center">
        {title && (
          <h2 className="text-base font-semibold tracking-wide text-white truncate">
            {title}
          </h2>
        )}
      </div>
      {/* RIGHT */}
      <div className="right">
        <button
          className="relative flex items-center justify-center w-10 h-10 cursor-pointer"
          key="aiBot"
          onClick={() => {navigate('/aiBot')}}
        >
          {/* ICON */}
          <FiGitlab className="w-5 h-5 text-white" />

          {/* BLINKING DOT */}
          <span className="absolute top-1 right-1 flex w-2.5 h-2.5">
            <span className="absolute inline-flex w-full h-full rounded-full opacity-75 bg-accent-green-glow animate-ping"></span>
            <span className="relative inline-flex w-2.5 h-2.5 rounded-full bg-accent-green-glow"></span>
          </span>
        </button>
      </div>
    </header>
  );
}
