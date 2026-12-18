import React from 'react';

interface AppLogoMarkProps {
  size?: number;
  className?: string;
}

/**
 * Custom Oink Games-inspired emblem: Hot Magenta square, Electric Yellow rulebook band,
 * minimalist Cyan Fake Artist silhouette, and tilted Secret "X" card.
 */
export const AppLogoMark: React.FC<AppLogoMarkProps> = ({size = 36, className = ''}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 120"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <rect
      x="3"
      y="3"
      width="114"
      height="114"
      rx="26"
      fill="#E6007E"
      stroke="#141418"
      strokeWidth="5"
    />
    <rect x="5.5" y="51" width="109" height="18" fill="#FFE600" />
    <path
      d="M27 109C27 85 41 73 60 73C79 73 93 85 93 109"
      fill="#00AEEF"
      stroke="#141418"
      strokeWidth="5"
      strokeLinecap="round"
    />
    <ellipse
      cx="60"
      cy="48"
      rx="20"
      ry="23"
      fill="#00AEEF"
      stroke="#141418"
      strokeWidth="5"
    />
    <circle cx="52.5" cy="45" r="2.5" fill="#141418" />
    <circle cx="67.5" cy="45" r="2.5" fill="#141418" />
    <path
      d="M60 41.5V51H56.5"
      stroke="#141418"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M55 57.5C58 60 62.5 60 65.5 57"
      stroke="#141418"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <g transform="rotate(-12 88 84)">
      <rect
        x="73"
        y="67"
        width="30"
        height="36"
        rx="6"
        fill="#FFFFFF"
        stroke="#141418"
        strokeWidth="4.5"
      />
      <path
        d="M81.5 78.5L94.5 91.5M94.5 78.5L81.5 91.5"
        stroke="#E6007E"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
    </g>
  </svg>
);

interface CharacterAvatarProps {
  role: 'qm' | 'fake' | 'artist';
  size?: number;
  mood?: 'neutral' | 'smirk' | 'surprised';
  accentColor?: string;
  className?: string;
}

/**
 * Minimalist geometric character portraits directly matching pages 3–6 of the game rules.
 */
export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  role,
  size = 56,
  mood = 'neutral',
  accentColor,
  className = '',
}) => {
  const fill =
    accentColor ??
    (role === 'qm' ? '#E6007E' : role === 'fake' ? '#00AEEF' : '#FFFFFF');

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Shoulders */}
      <path
        d="M14 75C14 57 25 48 40 48C55 48 66 57 66 75"
        fill={fill}
        stroke="#141418"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* Head */}
      <ellipse
        cx="40"
        cy="31"
        rx="16"
        ry="19"
        fill={fill}
        stroke="#141418"
        strokeWidth="3.5"
      />
      {/* Eyes */}
      <circle cx="33.5" cy="28" r="2" fill="#141418" />
      <circle cx="46.5" cy="28" r="2" fill="#141418" />
      {/* L-shaped Oink nose */}
      <path
        d="M40 24.5V33.5H37"
        stroke="#141418"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Mouth */}
      {mood === 'surprised' ? (
        <ellipse cx="40" cy="40" rx="3.2" ry="3.8" fill="#141418" />
      ) : mood === 'smirk' ? (
        <path
          d="M36 39C39 41.2 43 40.8 45.5 38"
          stroke="#141418"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M36.5 39.2C38.5 40.6 41.5 40.6 43.5 39.2"
          stroke="#141418"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
};

interface ScoreChipProps {
  value: 1 | 2;
  size?: number;
  className?: string;
}

/**
 * Iconic Oink Games score tokens from Page 2 & Page 8: Cyan "1" and Magenta "2".
 */
export const ScoreChip: React.FC<ScoreChipProps> = ({value, size = 32, className = ''}) => {
  const bg = value === 2 ? '#E6007E' : '#00AEEF';
  return (
    <span
      style={{width: size, height: size, backgroundColor: bg}}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border-2 border-[#141418] font-display text-sm font-bold text-white shadow-[0_2px_0_#141418] tabular-nums ${className}`}
    >
      +{value}
    </span>
  );
};

interface MarkerIconProps {
  colorHex: string;
  size?: number;
  className?: string;
}

/**
 * Crisp vector marker pen tinted in a player's assigned marker color (Page 2).
 */
export const MarkerIcon: React.FC<MarkerIconProps> = ({
  colorHex,
  size = 24,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <g transform="rotate(-40 16 16)">
      {/* Cap / tip */}
      <path d="M13 6L16 2L19 6H13Z" fill={colorHex} stroke="#141418" strokeWidth="1.8" strokeLinejoin="round" />
      {/* Collar */}
      <rect x="12" y="6" width="8" height="4" rx="1" fill="#FFFFFF" stroke="#141418" strokeWidth="1.8" />
      {/* Barrel */}
      <rect x="11.5" y="10" width="9" height="17" rx="2.5" fill={colorHex} stroke="#141418" strokeWidth="1.8" />
      {/* Highlight */}
      <path d="M14.5 13V24" stroke="rgba(255,255,255,0.45)" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  </svg>
);
