import React from 'react';

interface MysteryCountdownProps {
  remainingMs: number;
  totalMs: number;
}

/** Тихая интрига после шестого подарка: полминуты до сюрприза */
export const MysteryCountdown: React.FC<MysteryCountdownProps> = ({ remainingMs, totalMs }) => {
  const pct = Math.max(0, Math.min(100, 100 - (remainingMs / Math.max(1, totalMs)) * 100));
  const sec = Math.max(0, Math.ceil(remainingMs / 1000));

  return (
    <div
      className="mystery-card fixed z-[95] left-3 right-3 bottom-[80px] sm:left-5 sm:right-auto sm:bottom-[86px] sm:w-[272px] rounded-2xl px-3.5 py-3 backdrop-blur-md"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-2.5">
        <span className="mystery-box text-2xl leading-none shrink-0">🎁</span>
        <div className="min-w-0 flex-1">
          <div className="text-[9.5px] font-extrabold uppercase tracking-[1.6px] text-[#c4b5fd]">
            Что-то происходит…
          </div>
          <div className="text-[12px] font-bold text-white leading-snug mt-0.5">
            Шестой подарок был не последним?
          </div>
        </div>
        <span className="font-display text-lg font-black text-[#ddd6fe] tabular shrink-0">
          {sec}
          <span className="text-[11px] font-bold text-[#b8a8c8]">с</span>
        </span>
      </div>

      <div className="mt-2.5 h-1.5 rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full rounded-full transition-[width] duration-100 ease-linear"
          style={{
            width: `${pct}%`,
            background: 'linear-gradient(90deg, #a78bfa, #ff8ab8, #ffd06a)',
            boxShadow: '0 0 12px rgba(196, 181, 253, 0.7)',
          }}
        />
      </div>
    </div>
  );
};
