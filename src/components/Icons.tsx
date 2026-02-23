import React from 'react';

export const CowIcon = ({ direction }: { direction: 'left' | 'right' | 'up' | 'down' }) => {
  // Simple pixel-ish cow SVG based on the user's image
  return (
    <svg viewBox="0 0 16 16" className="w-full h-full pixel-art">
      {/* Body */}
      <rect x="4" y="6" width="8" height="6" fill="#FFFFFF" />
      <rect x="3" y="7" width="1" height="4" fill="#FFFFFF" />
      <rect x="12" y="7" width="1" height="4" fill="#FFFFFF" />
      
      {/* Head */}
      <rect x="4" y="3" width="6" height="5" fill="#FFFFFF" />
      <rect x="4" y="2" width="1" height="2" fill="#000000" /> {/* Ear L */}
      <rect x="9" y="2" width="1" height="2" fill="#000000" /> {/* Ear R */}
      
      {/* Face details */}
      <rect x="5" y="4" width="1" height="1" fill="#000000" /> {/* Eye L */}
      <rect x="8" y="4" width="1" height="1" fill="#000000" /> {/* Eye R */}
      <rect x="5" y="6" width="4" height="2" fill="#FFC0CB" /> {/* Snout */}
      <rect x="6" y="6" width="1" height="1" fill="#000000" opacity="0.3" />
      <rect x="8" y="6" width="1" height="1" fill="#000000" opacity="0.3" />

      {/* Spots */}
      <rect x="6" y="8" width="2" height="2" fill="#000000" />
      <rect x="10" y="7" width="2" height="2" fill="#000000" />
      
      {/* Legs */}
      <rect x="4" y="12" width="2" height="2" fill="#000000" />
      <rect x="10" y="12" width="2" height="2" fill="#000000" />
      
      {/* Outline */}
      <path d="M4 2h1v1h4V2h1v1h1v4h1v4h-1v1h-1v2h-2v-2H6v2H4v-2H3v-1H2V7h1V3h1V2z" fill="none" stroke="#000000" strokeWidth="0.5" />
    </svg>
  );
};

export const BallIcon = ({ onTarget }: { onTarget: boolean }) => (
  <div className={`w-full h-full rounded-full flex items-center justify-center ${onTarget ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.3)]'} transition-colors duration-300`}>
    <div className="w-2/3 h-2/3 rounded-full bg-white/20 border border-white/30" />
  </div>
);

export const TargetIcon = () => (
  <div className="w-full h-full flex items-center justify-center">
    <div className="w-4 h-4 rounded-full border-2 border-dashed border-zinc-600 animate-pulse" />
  </div>
);
