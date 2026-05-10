import React from "react";
import { createPortal } from "react-dom";
import { XMarkIcon } from "@heroicons/react/24/solid";

export default function BottomSheet({ isOpen, onClose, children, title }) {
  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50"
      onClick={onClose} // click on overlay closes sheet
    >
      <div
        className={`
          bg-[var(--color-dark-secondary)] text-white
          w-full max-h-[60vh] rounded-t-3xl shadow-xl flex flex-col
          md:w-1/3 md:rounded-3xl md:mt-20
        `}
        onClick={(e) => e.stopPropagation()} // prevent clicks inside sheet from closing
      >
        {/* HEADER */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <h2 className="text-lg font-bold">{title}</h2>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-[var(--color-dark-olive)] transition"
          >
            <XMarkIcon className="w-6 h-6 text-[var(--color-accent-green)]" />
          </button>
        </div>

        {/* BODY (scrollable but scrollbar hidden) */}
        <div className="flex-1 w-full p-4 space-y-4 overflow-y-auto scrollbar-hide">
          {children}
        </div>
      </div>

      {/* Tailwind scrollbar-hide utility */}
      <style>
        {`
          .scrollbar-hide::-webkit-scrollbar {
            display: none;
          }
          .scrollbar-hide {
            -ms-overflow-style: none;  /* IE and Edge */
            scrollbar-width: none;     /* Firefox */
          }
        `}
      </style>
    </div>,
    document.body
  );
}
