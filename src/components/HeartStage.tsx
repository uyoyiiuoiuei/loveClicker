import React from 'react';
import { HEART_SKINS } from '../game/constants';
import { ComboTier, HeartSkin, RippleItem } from '../game/types';
import { HeartGraphic } from './HeartGraphic';

interface HeartStageProps {
  heartBtnRef: React.RefObject<HTMLButtonElement | null>;
  heartSkin: HeartSkin;
  onChangeHeartSkin: (skin: HeartSkin) => void;
  animState: 'idle' | 'pop' | 'crit';
  animKey: number;
  ripples: RippleItem[];
  comboEnabled: boolean;
  comboStreak: number;
  comboTier: ComboTier;
  comboDecayPct: number;
  recentCps: number;
  synergy: number;
  perSec: number;
  buffActive: boolean;
  debuffActive: boolean;
  onHeartClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

export const HeartStage: React.FC<HeartStageProps> = ({
  heartBtnRef,
  heartSkin,
  onChangeHeartSkin,
  animState,
  animKey,
  ripples,
  comboEnabled,
  comboStreak,
  comboTier,
  comboDecayPct,
  recentCps,
  synergy,
  perSec,
  buffActive,
  debuffActive,
  onHeartClick,
}) => {
  // SVG circular combo ring geometry
  const ringSize = 248;
  const strokeWidth = 4;
  const radius = (ringSize - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress =
    comboEnabled && comboStreak > 0 ? Math.max(0.03, Math.min(1, comboDecayPct / 100)) : 0;
  const dashOffset = circumference * (1 - progress);

  const feverActive = comboEnabled && comboTier.mult >= 1.5;

  // Orbiting mini sparks scale subtly with synergy & passive income (0..8)
  const orbitCount = Math.min(8, Math.floor(synergy / 2) + (perSec > 0 ? 1 : 0));
  const heartGlow = debuffActive
    ? 'rgba(155, 190, 75, 0.42)'
    : buffActive
    ? 'rgba(255, 208, 106, 0.62)'
    : feverActive
    ? comboTier.glow
    : 'rgba(230, 45, 120, 0.45)';

  return (
    <div className="flex flex-col items-center justify-center w-full py-1 sm:py-3 select-none">
      {/* Main Heart Interactive Assembly */}
      <div className="relative flex items-center justify-center w-[244px] h-[244px] sm:w-[266px] sm:h-[266px]">
        {/* Soft dual-tone velvet aura that grounds the heart into the purple canvas */}
        <div
          className="absolute inset-6 rounded-full blur-3xl transition-all duration-500 pointer-events-none"
          style={{
            background: `radial-gradient(circle at 42% 38%, ${heartGlow} 0%, rgba(167, 139, 250, 0.22) 52%, transparent 76%)`,
            transform:
              comboEnabled && comboStreak > 0
                ? `scale(${1 + Math.min(0.26, comboStreak * 0.005)})`
                : 'scale(1)',
          }}
        />

        {/* Delicate decorative dashed halo */}
        <div
          className="orbit-ring-reverse absolute inset-2.5 rounded-full border border-dashed pointer-events-none transition-colors duration-500"
          style={{
            borderColor: buffActive
              ? 'rgba(255, 208, 106, 0.24)'
              : synergy > 0
              ? 'rgba(196, 181, 253, 0.2)'
              : 'rgba(255, 138, 184, 0.13)',
          }}
        />

        {/* Subtle frosted inner halo ring */}
        <div
          className="absolute inset-8 rounded-full pointer-events-none transition-colors duration-500"
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.03) 0%, rgba(255,138,184,0.015) 60%, transparent 100%)',
          }}
        />

        {/* Orbiting sparks from purchased upgrades / passive income */}
        {orbitCount > 0 && (
          <div className="orbit-ring absolute inset-0 pointer-events-none">
            {Array.from({ length: orbitCount }).map((_, idx) => {
              const angle = (idx / orbitCount) * Math.PI * 2;
              const r = 47.5;
              const left = 50 + Math.cos(angle) * r;
              const top = 50 + Math.sin(angle) * r;
              const isLavender = idx % 2 === 1;
              return (
                <span
                  key={idx}
                  className="absolute w-2 h-2 -translate-x-1/2 -translate-y-1/2 rounded-full"
                  style={{
                    left: `${left}%`,
                    top: `${top}%`,
                    background: buffActive ? '#ffd06a' : isLavender ? '#c4b5fd' : '#ff8ab8',
                    boxShadow: buffActive
                      ? '0 0 10px #ffd06a'
                      : isLavender
                      ? '0 0 10px #a78bfa'
                      : '0 0 10px #ff5c9a',
                  }}
                />
              );
            })}
          </div>
        )}

        {/* Combo decay radial progress ring */}
        <svg
          className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
          viewBox={`0 0 ${ringSize} ${ringSize}`}
        >
          <circle
            cx={ringSize / 2}
            cy={ringSize / 2}
            r={radius}
            fill="none"
            stroke="rgba(255, 255, 255, 0.055)"
            strokeWidth={strokeWidth}
          />
          {comboEnabled && comboStreak > 0 && (
            <circle
              cx={ringSize / 2}
              cy={ringSize / 2}
              r={radius}
              fill="none"
              stroke={comboTier.color}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{
                transition: 'stroke-dashoffset 90ms linear, stroke 300ms ease',
                filter: `drop-shadow(0 0 8px ${comboTier.glow})`,
              }}
            />
          )}
        </svg>

        {/* Click ripple shockwaves */}
        {ripples.map((r) => (
          <div
            key={r.id}
            className="heart-ripple"
            style={{
              border: r.isCrit
                ? '2.5px solid rgba(255, 208, 106, 0.85)'
                : '2px solid rgba(255, 138, 184, 0.5)',
              boxShadow: r.isCrit ? '0 0 22px rgba(255, 208, 106, 0.6)' : 'none',
            }}
          />
        ))}

        {/* The Clickable Heart */}
        <button
          ref={heartBtnRef}
          type="button"
          onClick={onHeartClick}
          onKeyDown={(e) => {
            if (e.code === 'Space' || e.key === ' ') e.preventDefault();
          }}
          onKeyUp={(e) => {
            if (e.code === 'Space' || e.key === ' ') e.preventDefault();
          }}
          aria-label="Кликнуть по сердечку"
          className="relative z-10 w-[182px] h-[182px] sm:w-[196px] sm:h-[196px] flex items-center justify-center bg-transparent border-0 cursor-pointer focus:outline-none active:scale-92 transition-transform duration-75 group"
        >
          <div
            key={animState === 'idle' ? 'idle' : animKey}
            className={
              animState === 'crit'
                ? 'heart-crit w-full h-full flex items-center justify-center'
                : animState === 'pop'
                ? 'heart-pop w-full h-full flex items-center justify-center'
                : 'heart-idle w-full h-full flex items-center justify-center'
            }
            style={{
              filter:
                heartSkin === 'classic'
                  ? undefined
                  : `drop-shadow(0 16px 26px rgba(10, 3, 20, 0.55)) drop-shadow(0 0 24px ${heartGlow})`,
            }}
          >
            <HeartGraphic
              skin={heartSkin}
              buffActive={buffActive}
              debuffActive={debuffActive}
              feverActive={feverActive}
            />
          </div>
        </button>
      </div>

      {/* Live status pill directly beneath the heart */}
      <div className="mt-2 min-h-[30px] flex items-center justify-center gap-2">
        {comboEnabled && comboStreak > 0 ? (
          <div
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold border transition-all duration-200 tabular"
            style={{
              background: 'rgba(255,255,255,0.06)',
              borderColor: `${comboTier.color}70`,
              color: comboTier.color,
              boxShadow: `0 0 18px ${comboTier.glow}`,
            }}
          >
            <span>{comboTier.mult >= 1.5 ? '🔥' : '💓'}</span>
            <span>Комбо {comboStreak}</span>
            {comboTier.mult > 1 && (
              <span className="px-1.5 py-0.5 rounded-md bg-white/12 text-white text-[11px]">
                ×{comboTier.mult.toFixed(2).replace(/\.00$/, '')}
              </span>
            )}
            {recentCps >= 1 && (
              <span className="text-[11px] text-[#d8c8e8] font-semibold">
                · {recentCps.toFixed(1)}/с
              </span>
            )}
          </div>
        ) : (
          <span className="text-[11px] text-[#b8a8c8]/80 font-medium tracking-wide">
            Тапай по сердечку, чтобы разогнать комбо
          </span>
        )}
      </div>

      {/* Аккуратный 1-клик переключатель текстуры сердца */}
      <div className="mt-3 inline-flex items-center gap-1 p-1 rounded-full bg-white/[0.04] border border-white/[0.09] backdrop-blur-md">
        {HEART_SKINS.map((s) => {
          const active = heartSkin === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onChangeHeartSkin(s.id)}
              className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                active
                  ? 'bg-[#ff8ab8]/22 text-white border border-[#ff8ab8]/50 shadow-[0_0_12px_rgba(255,92,154,0.22)]'
                  : 'text-[#b8a8c8] border border-transparent hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              <span className="text-[11px] leading-none">{s.badge}</span>
              <span>{s.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
