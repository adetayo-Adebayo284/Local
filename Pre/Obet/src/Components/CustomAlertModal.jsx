import React, { useState } from "react";

export default function CustomAlertModal({ open, type, message, onClose }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div
        className="
          bg-[var(--color-dark-primary)]
          border border-white/10
          rounded-lg
          p-4
          w-[90%] max-w-sm
          text-center
        "
      >
        <div
          className={`text-sm font-semibold mb-2 ${
            type === "success" ? "text-green-400" : "text-red-400"
          }`}
        >
          {type === "success" ? "Success" : "Error"}
        </div>

        <p className="mb-4 text-xs text-white/80">
          {message}
        </p>

        <button
          onClick={onClose}
          className="
            px-4 py-1.5
            text-xs text-white
            rounded-md
            bg-accent-normal
            hover:bg-accent-green-glow
            transition
          "
        >
          OK
        </button>
      </div>
    </div>
  );
}