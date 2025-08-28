"use client";

export default function AiButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="
        relative inline-flex items-center justify-center
        px-6 py-1.5 rounded-full
        bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500
        text-white font-semibold
        shadow-lg
        transition-all duration-300
        hover:scale-105 hover:shadow-xl
        active:scale-95
        focus:outline-none focus:ring-4 focus:ring-purple-300
      "
    >
      AI <span className="ml-2 animate-pulse">✨</span>
    </button>
  );
}
