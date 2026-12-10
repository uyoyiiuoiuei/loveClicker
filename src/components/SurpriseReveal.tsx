import React, { useEffect, useRef, useState } from 'react';

interface SurpriseRevealProps {
  open: boolean;
  priceLabel: string;
  onBurst: () => void;
  onClaim: () => void;
}

/** Кинематографичный сюрприз: дрожащая коробка → вспышка → корона премиум подарка */
export const SurpriseReveal: React.FC<SurpriseRevealProps> = ({
  open,
  priceLabel,
  onBurst,
  onClaim,
}) => {
  const [phase, setPhase] = useState<'box' | 'crown'>('box');
  const burstFiredRef = useRef(false);
  const claimBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) {
      setPhase('box');
      burstFiredRef.current = false;
      return;
    }
    setPhase('box');
    burstFiredRef.current = false;
    const timer = window.setTimeout(() => {
      if (!burstFiredRef.current) {
        burstFiredRef.current = true;
        onBurst();
      }
      setPhase('crown');
    }, 2100);
    return () => window.clearTimeout(timer);
  }, [open, onBurst]);

  useEffect(() => {
    if (open && phase === 'crown') {
      const t = window.setTimeout(() => claimBtnRef.current?.focus(), 620);
      return () => window.clearTimeout(t);
    }
  }, [open, phase]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Сюрприз: премиум подарок"
      className="fixed inset-0 z-[420] flex items-center justify-center px-5 py-8 overflow-hidden"
      style={{
        background:
          'radial-gradient(circle at 50% 45%, rgba(58, 30, 82, 0.96) 0%, rgba(12, 6, 20, 0.985) 62%, rgba(6, 3, 12, 0.995) 100%)',
        backdropFilter: 'blur(6px)',
      }}
    >
      {/* Медленно вращающиеся золотые лучи после раскрытия */}
      {phase === 'crown' && (
        <div
          className="surprise-rays pointer-events-none absolute left-1/2 top-1/2 w-[820px] h-[820px] -translate-x-1/2 -translate-y-1/2 opacity-45"
          style={{
            background:
              'conic-gradient(from 0deg, rgba(255,208,106,0) 0deg, rgba(255,208,106,0.5) 12deg, rgba(255,208,106,0) 26deg, rgba(255,208,106,0) 45deg, rgba(255,138,184,0.4) 58deg, rgba(255,208,106,0) 74deg, rgba(255,208,106,0) 92deg, rgba(255,240,190,0.45) 104deg, rgba(255,208,106,0) 122deg, rgba(255,208,106,0) 150deg, rgba(196,181,253,0.38) 164deg, rgba(255,208,106,0) 182deg, rgba(255,208,106,0) 214deg, rgba(255,208,106,0.45) 228deg, rgba(255,208,106,0) 246deg, rgba(255,208,106,0) 286deg, rgba(255,138,184,0.4) 300deg, rgba(255,208,106,0) 318deg, rgba(255,208,106,0) 360deg)',
            maskImage: 'radial-gradient(circle, #000 12%, rgba(0,0,0,0.55) 42%, transparent 70%)',
            WebkitMaskImage:
              'radial-gradient(circle, #000 12%, rgba(0,0,0,0.55) 42%, transparent 70%)',
          }}
        />
      )}

      {/* Поднимающиеся искры */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {Array.from({ length: 14 }).map((_, i) => (
          <span
            key={i}
            className="surprise-spark absolute rounded-full"
            style={{
              left: `${5 + ((i * 7.3) % 90)}%`,
              bottom: '-16px',
              width: `${3 + (i % 3) * 2}px`,
              height: `${3 + (i % 3) * 2}px`,
              background: i % 3 === 0 ? '#ffd06a' : i % 3 === 1 ? '#ff8ab8' : '#c4b5fd',
              boxShadow: '0 0 10px currentColor',
              animationDuration: `${3.4 + (i % 5) * 0.8}s`,
              animationDelay: `${(i % 7) * 0.42}s`,
            }}
          />
        ))}
      </div>

      {phase === 'box' ? (
        <div className="relative text-center max-w-[420px]">
          <div className="relative inline-flex items-center justify-center w-[190px] h-[190px]">
            <div
              className="absolute inset-0 rounded-full blur-2xl surprise-box-aura"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,138,184,0.55) 0%, rgba(167,139,250,0.35) 48%, transparent 72%)',
              }}
            />
            <span className="surprise-tremble relative text-[104px] leading-none select-none">
              🎁
            </span>
          </div>

          <div
            className="surprise-fade-up text-[10px] font-extrabold uppercase tracking-[3px] text-[#ffb8d4] mt-1"
            style={{ animationDelay: '0.15s' }}
          >
            Подожди…
          </div>
          <h2
            className="surprise-fade-up font-display text-[24px] sm:text-[28px] font-black text-white mt-2 leading-tight"
            style={{ animationDelay: '0.5s' }}
          >
            Кажется, это ещё не всё…
          </h2>
          <p
            className="surprise-fade-up text-[13px] text-[#d8c8e8] mt-2 leading-relaxed"
            style={{ animationDelay: '0.95s' }}
          >
            Что-то шевелится внутри последнего подарка
          </p>
        </div>
      ) : (
        <div className="relative text-center max-w-[430px]">
          <div
            className="surprise-crown-in text-[92px] sm:text-[104px] leading-none crown-float select-none"
            style={{ filter: 'drop-shadow(0 0 34px rgba(255, 208, 106, 0.95))' }}
          >
            👑
          </div>

          <div
            className="surprise-fade-up text-[10px] font-extrabold uppercase tracking-[3px] text-[#ffd06a] mt-2"
            style={{ animationDelay: '0.1s' }}
          >
            Сюрприз
          </div>

          <h2
            className="surprise-fade-up font-display text-[27px] sm:text-[33px] font-black mt-2 leading-tight bg-gradient-to-br from-[#ffd06a] via-[#fff3c4] to-[#ffb84d] bg-clip-text text-transparent"
            style={{
              animationDelay: '0.24s',
              filter: 'drop-shadow(0 0 20px rgba(255, 208, 106, 0.45))',
            }}
          >
            ПРЕМИУМ ПОДАРОК
          </h2>

          <p
            className="surprise-fade-up text-[13.5px] text-[#e6d9f4] mt-2.5 leading-relaxed"
            style={{ animationDelay: '0.4s' }}
          >
            Он был спрятан всё это время и ждал именно тебя.
            <br />
            Теперь его можно купить в магазине.
          </p>

          <div
            className="surprise-fade-up inline-flex items-center gap-2 mt-3.5 px-3.5 py-1.5 rounded-full bg-[#ffd06a]/14 border border-[#ffd06a]/50 text-[13px] font-extrabold text-[#ffe6a3] tabular"
            style={{ animationDelay: '0.52s' }}
          >
            <span>Цена</span>
            <span className="text-white">❤️ {priceLabel}</span>
          </div>

          <div className="surprise-fade-up mt-5" style={{ animationDelay: '0.62s' }}>
            <button
              ref={claimBtnRef}
              type="button"
              onClick={onClaim}
              className="bg-gradient-to-r from-[#ffd06a] to-[#ffb84d] border-0 rounded-2xl text-[#2d1b3d] text-[15px] font-black px-8 py-3.5 cursor-pointer shadow-[0_10px_34px_rgba(255,208,106,0.5)] hover:brightness-105 active:scale-95 transition-transform focus:outline-none focus-visible:ring-4 focus-visible:ring-[#fff3c4]/60"
            >
              Чтоо?? Забрать доступ 👑
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
