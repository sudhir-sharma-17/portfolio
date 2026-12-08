import React, { useId } from 'react';

interface HeroPortalPortraitProps {
  imageUrl: string;
  name: string;
  size?: number;
  offsetX?: number;
  offsetY?: number;
}

export const HeroPortalPortrait: React.FC<HeroPortalPortraitProps> = ({
  imageUrl,
  name,
  size = 280,
  offsetX = 0,
  offsetY = 0,
}) => {
  const uid = useId().replace(/:/g, '');
  const softId = `soft-${uid}`;
  const popId = `pop-${uid}`;
  const stageWidth = Math.max(220, Math.round(size * 1.15));

  return (
    <div
      className="pop-stage flex-shrink-0 pointer-events-none select-none"
      style={{
        width: `${stageWidth}px`,
        transform: `translate(${offsetX}px, ${offsetY}px)`,
      }}
    >
      <svg
        viewBox="0 0 300 360"
        role="img"
        aria-label={`Portrait of ${name} breaking out of the top of a transparent circle`}
      >
        <defs>
          <filter id={softId} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
          {/* only the head area (x 80-220) may rise above the circle; shoulders and body stay inside it */}
          <clipPath id={popId}>
            <rect x="80" y="0" width="140" height="215" />
            <circle cx="150" cy="215" r="105" />
          </clipPath>
        </defs>

        {/* soft light under the circle */}
        <ellipse
          cx="150"
          cy="330"
          rx="120"
          ry="16"
          fill="#ffffff"
          opacity=".12"
          filter={`url(#${softId})`}
        />

        {/* transparent circle: outline only */}
        <circle
          cx="150"
          cy="215"
          r="105"
          fill="none"
          stroke="#ffffff"
          strokeOpacity=".85"
          strokeWidth="2"
        />

        {/* rings */}
        <circle
          cx="150"
          cy="215"
          r="118"
          fill="none"
          stroke="#ffffff"
          strokeOpacity=".55"
          strokeWidth="1.2"
          strokeDasharray="6 8"
          className="pop-marchr"
        />
        <g className="pop-spin">
          <circle
            cx="150"
            cy="215"
            r="132"
            fill="none"
            stroke="#ffffff"
            strokeOpacity=".4"
            strokeWidth="1.3"
            strokeDasharray="2 9"
            strokeLinecap="round"
          />
        </g>

        {/* person: pops out of the top, cut off by the circle at the bottom (dynamic CMS image) */}
        <g clipPath={`url(#${popId})`}>
          <g className="pop-bob">
            <image
              href={imageUrl}
              x="28"
              y="48"
              width="244"
              height="275"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
        </g>

        {/* front rim glow */}
        <path
          d="M 45 215 A 105 105 0 0 0 255 215"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2"
          className="pop-glow"
        />
      </svg>
    </div>
  );
};
