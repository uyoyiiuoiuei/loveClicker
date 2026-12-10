import React, { useMemo } from 'react';

interface AmbientBackgroundProps {
  debuffActive: boolean;
  buffActive: boolean;
  feverActive: boolean;
  legendMode: boolean;
}

export const AmbientBackground: React.FC<AmbientBackgroundProps> = ({
  debuffActive,
  buffActive,
  feverActive,
  legendMode,
}) => {
  const hearts = useMemo(
    () =>
      Array.from({ length: 11 }, (_, i) => ({
        id: i,
        left: `${6 + ((i * 9.1) % 88)}%`,
        size: 11 + (i % 4) * 5,
        duration: 14 + (i % 5) * 4.5,
        delay: -(i * 2.9),
        symbol: i % 3 === 0 ? '✦' : '♥',
      })),
    []
  );

  const primaryOrb = debuffActive
    ? 'rgba(130, 175, 70, 0.16)'
    : legendMode || buffActive
    ? 'rgba(255, 208, 106, 0.2)'
    : feverActive
    ? 'rgba(255, 92, 130, 0.28)'
    : 'rgba(255, 92, 154, 0.16)';

  const secondaryOrb = debuffActive
    ? 'rgba(255, 92, 92, 0.14)'
    : 'rgba(167, 139, 250, 0.16)';

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      {/* Top-center warm radial bloom */}
      <div
        className="orb-a absolute -top-24 left-1/2 -translate-x-1/2 w-[560px] h-[560px] rounded-full blur-[110px] transition-colors duration-700"
        style={{ background: primaryOrb }}
      />
      {/* Left lavender glow */}
      <div
        className="orb-b absolute top-1/3 -left-32 w-[380px] h-[380px] rounded-full blur-[100px] transition-colors duration-700"
        style={{ background: secondaryOrb }}
      />
      {/* Right rose-gold glow */}
      <div
        className="orb-a absolute bottom-12 -right-28 w-[400px] h-[400px] rounded-full blur-[110px] transition-colors duration-700"
        style={{
          background: legendMode
            ? 'rgba(255, 184, 77, 0.18)'
            : 'rgba(255, 110, 170, 0.13)',
        }}
      />

      {/* Delicate slow-rising ambient symbols */}
      {hearts.map((h) => (
        <span
          key={h.id}
          className="bg-heart select-none"
          style={{
            left: h.left,
            fontSize: `${h.size}px`,
            animationDuration: `${h.duration}s`,
            animationDelay: `${h.delay}s`,
            color:
              debuffActive
                ? '#b7d47c'
                : buffActive || legendMode
                ? '#ffd06a'
                : h.id % 2 === 0
                ? '#ff8ab8'
                : '#c4b5fd',
          }}
        >
          {h.symbol}
        </span>
      ))}
    </div>
  );
};
