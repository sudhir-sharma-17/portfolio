import React from 'react';

/**
 * AmbientBackground
 * Multi-layer background system delivering visual depth and subtle technical atmosphere.
 * Layer 1: Base near-black (#08090C)
 * Layer 2: Technical grid with visible contrast and radial falloff
 * Layer 3: Fine analog grain texture
 * Layer 4: Visibly atmospheric, slow-drifting ambient radial lighting
 */
export const AmbientBackground: React.FC = () => {
  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      aria-hidden="true"
    >
      {/* Layer 2: Technical Grid Layer with Global Falloff */}
      <div className="absolute inset-0 bg-tech-grid opacity-75" />

      {/* Layer 3: Fine Analog Noise Texture */}
      <div className="absolute inset-0 bg-grain opacity-95" />

      {/* Layer 4: Slow Ambient Radial Lighting (GPU Accelerated Transforms) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Primary Ambient Light (Upper Center / Hero Depth - Blue & Violet Blend) */}
        <div
          className="absolute -top-[12%] left-1/2 -translate-x-1/2 w-[800px] sm:w-[1050px] h-[600px] rounded-full blur-[130px] animate-ambient-1"
          style={{
            background:
              'radial-gradient(circle, rgba(94, 106, 210, 0.24) 0%, rgba(129, 140, 248, 0.12) 35%, rgba(94, 106, 210, 0.04) 65%, transparent 80%)',
          }}
        />

        {/* Secondary Deep Cyan Ambient Light (Mid-Right / Project Showcase Area) */}
        <div
          className="absolute top-[32%] -right-[6%] w-[650px] sm:w-[850px] h-[550px] rounded-full blur-[140px] animate-ambient-2"
          style={{
            background:
              'radial-gradient(circle, rgba(14, 165, 233, 0.16) 0%, rgba(56, 189, 248, 0.07) 40%, rgba(14, 165, 233, 0.02) 70%, transparent 85%)',
          }}
        />

        {/* Tertiary Subtle Indigo Accent (Lower Left / Skills & Experience Area) */}
        <div
          className="absolute top-[62%] -left-[6%] w-[700px] sm:w-[900px] h-[600px] rounded-full blur-[150px] animate-ambient-3"
          style={{
            background:
              'radial-gradient(circle, rgba(139, 92, 246, 0.16) 0%, rgba(167, 139, 250, 0.08) 40%, rgba(139, 92, 246, 0.02) 70%, transparent 85%)',
          }}
        />

        {/* Quaternary Contact Section Ambient Base (Bottom Center) */}
        <div
          className="absolute -bottom-[8%] left-1/2 -translate-x-1/2 w-[750px] sm:w-[950px] h-[450px] rounded-full blur-[140px] animate-ambient-1"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(94, 106, 210, 0.18) 0%, rgba(52, 211, 153, 0.07) 45%, transparent 75%)',
          }}
        />
      </div>
    </div>
  );
};


