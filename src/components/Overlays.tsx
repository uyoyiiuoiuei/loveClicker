import React, { useEffect, useRef, useState } from 'react';
import {
  BlessingDef,
  ConfettiPiece,
  FloatingPop,
  GoldHeartItem,
  ModalState,
  RainHeartItem,
  SparkParticle,
} from '../game/types';

interface BouncingRocketProps {
  active: boolean;
  onHit: (rect: DOMRect) => void;
  onExpire: () => void;
}

const BouncingRocket: React.FC<BouncingRocketProps> = ({ active, onHit, onExpire }) => {
  const elRef = useRef<HTMLButtonElement | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (!active) return;
    const size = 120;
    const padding = 20;
    let x = Math.max(padding, window.innerWidth / 2 - size / 2);
    let y = Math.max(padding, window.innerHeight / 2 - size / 2);
    let vx = (Math.random() > 0.5 ? 1 : -1) * (2.1 + Math.random() * 1.3);
    let vy = (Math.random() > 0.5 ? 1 : -1) * (2.1 + Math.random() * 1.3);
    let angle = 0;
    const startTime = Date.now();
    const duration = 15000;
    let rafId = 0;

    const animate = () => {
      const node = elRef.current;
      if (!node) return;
      x += vx;
      y += vy;
      angle += 1.6;

      if (x <= padding || x + size >= window.innerWidth - padding) {
        vx *= -1;
        x = Math.max(padding, Math.min(x, window.innerWidth - size - padding));
      }
      if (y <= padding || y + size >= window.innerHeight - padding) {
        vy *= -1;
        y = Math.max(padding, Math.min(y, window.innerHeight - size - padding));
      }

      node.style.left = `${x}px`;
      node.style.top = `${y}px`;
      node.style.transform = `rotate(${angle}deg)`;

      if (Date.now() - startTime > duration) {
        onExpire();
      } else {
        rafId = requestAnimationFrame(animate);
      }
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [active, onExpire]);

  if (!active) return null;

  return (
    <button
      ref={elRef}
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onHit(e.currentTarget.getBoundingClientRect());
      }}
      title="Осторожно! Вонючка — не нажимай!"
      className="fixed w-[120px] h-[120px] rounded-full border-[3px] border-[#ff5c9a] shadow-[0_0_24px_rgba(255,92,154,0.85)] cursor-pointer z-[165] p-0 overflow-hidden bg-gradient-to-br from-[#3b204d] via-[#5d2444] to-[#2e3b1f] flex flex-col items-center justify-center focus:outline-none"
      style={{ left: '50%', top: '50%' }}
    >
      {!imgFailed ? (
        <img
          src="resources/img/rocket.jpg"
          alt="Ракета"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover pointer-events-none"
        />
      ) : (
        <div className="flex flex-col items-center justify-center pointer-events-none select-none">
          <span className="text-4xl leading-none">💨🚀</span>
          <span className="mt-1 text-[10px] font-black uppercase tracking-wider text-[#ffd6d6] bg-black/40 px-2 py-0.5 rounded-full">
            НЕ ЖМИ!
          </span>
        </div>
      )}
    </button>
  );
};

interface OverlaysProps {
  pops: FloatingPop[];
  sparks: SparkParticle[];
  goldHeart: GoldHeartItem | null;
  onCatchGold: (item: GoldHeartItem) => void;
  rainHearts: RainHeartItem[];
  onCatchRain: (item: RainHeartItem, rect: DOMRect) => void;
  rocketActive: boolean;
  onHitRocket: (rect: DOMRect) => void;
  onExpireRocket: () => void;
  blessingPreview: { def: BlessingDef; key: number } | null;
  banner: { text: string; tone: 'rain' | 'rocket' | 'legend' } | null;
  modal: ModalState;
  onCloseModal: () => void;
  flashKey: number;
  confetti: ConfettiPiece[];
  legendFinaleOpen: boolean;
  onCloseLegendFinale: () => void;
}

export const Overlays: React.FC<OverlaysProps> = ({
  pops,
  sparks,
  goldHeart,
  onCatchGold,
  rainHearts,
  onCatchRain,
  rocketActive,
  onHitRocket,
  onExpireRocket,
  blessingPreview,
  banner,
  modal,
  onCloseModal,
  flashKey,
  confetti,
  legendFinaleOpen,
  onCloseLegendFinale,
}) => {
  return (
    <>
      {/* Spark burst particles */}
      {sparks.map((s) => (
        <span
          key={s.id}
          className="spark-dot"
          style={
            {
              left: `${s.x}px`,
              top: `${s.y}px`,
              width: `${s.size}px`,
              height: `${s.size}px`,
              background: s.color,
              boxShadow: `0 0 8px ${s.color}`,
              '--tx': `${s.tx}px`,
              '--ty': `${s.ty}px`,
            } as React.CSSProperties
          }
        />
      ))}

      {/* Floating popups */}
      {pops.map((p) => (
        <div
          key={p.id}
          className={`click-pop ${
            p.variant === 'crit'
              ? 'crit-pop'
              : p.variant === 'gold'
              ? 'gold-pop'
              : p.variant === 'synergy'
              ? 'synergy-pop'
              : p.variant === 'debuff'
              ? 'debuff-pop'
              : ''
          }`}
          style={{ left: `${p.x}px`, top: `${p.y}px` }}
        >
          {p.text}
        </div>
      ))}

      {/* Gold Heart */}
      {goldHeart && (
        <button
          key={goldHeart.id}
          type="button"
          className="gold-heart"
          style={{ left: `${goldHeart.x}px`, top: `${goldHeart.y}px` }}
          onClick={(e) => {
            e.stopPropagation();
            onCatchGold(goldHeart);
          }}
          aria-label="Поймать золотое сердечко"
        >
          💛
        </button>
      )}

      {/* Rain Hearts */}
      {rainHearts.map((rh) => (
        <button
          key={rh.id}
          type="button"
          className="rain-heart"
          style={{
            left: `${rh.leftPx}px`,
            animationDuration: `${rh.durationSec}s`,
          }}
          onClick={(e) => {
            e.stopPropagation();
            onCatchRain(rh, e.currentTarget.getBoundingClientRect());
          }}
          aria-label="Поймать сердечко из дождя"
        >
          {rh.emoji}
        </button>
      ))}

      {/* Bouncing Rocket-Photo */}
      <BouncingRocket
        active={rocketActive}
        onHit={onHitRocket}
        onExpire={onExpireRocket}
      />

      {/* Top Event Banner */}
      <div
        className={`fixed top-4 left-1/2 z-[220] px-5 py-2 rounded-full text-[13px] font-extrabold shadow-xl transition-transform duration-300 pointer-events-none whitespace-nowrap ${
          banner
            ? '-translate-x-1/2 translate-y-0'
            : '-translate-x-1/2 -translate-y-24'
        }`}
        style={{
          background:
            banner?.tone === 'rocket'
              ? 'linear-gradient(135deg, #ff5c5c, #ff8ab8)'
              : banner?.tone === 'legend'
              ? 'linear-gradient(135deg, #ffd06a, #ffb84d)'
              : 'linear-gradient(135deg, #ff5c9a, #ff8ab8)',
          color: banner?.tone === 'legend' ? '#2d1b3d' : '#fff',
          boxShadow:
            banner?.tone === 'rocket'
              ? '0 4px 22px rgba(255, 92, 92, 0.55)'
              : banner?.tone === 'legend'
              ? '0 4px 24px rgba(255, 208, 106, 0.6)'
              : '0 4px 22px rgba(255, 90, 150, 0.55)',
        }}
      >
        {banner?.text ?? ''}
      </div>

      {/* Sliding Blessing Card (left edge) */}
      <div className={`blessing-card ${blessingPreview ? 'show' : ''}`}>
        {blessingPreview && (
          <>
            <div className="flex items-center gap-2 mb-2">
              <div className="text-2xl bless-pulse">{blessingPreview.def.icon}</div>
              <div className="text-[9.5px] uppercase tracking-[1.5px] text-[#ffd06a] font-extrabold">
                Благословение
              </div>
            </div>
            <div className="text-[15px] font-extrabold text-white mb-1">
              {blessingPreview.def.title}
            </div>
            <div className="text-xs text-[#e2d4f0] leading-relaxed">
              {blessingPreview.def.text}
            </div>
            <div className="text-[10px] text-[#ffd06a]/85 mt-1.5 font-semibold">
              Активируется через 5 сек…
            </div>
            <div key={blessingPreview.key} className="blessing-progress" />
          </>
        )}
      </div>

      {/* White Epic Flash Overlay */}
      {flashKey > 0 && (
        <div
          key={flashKey}
          className="fixed inset-0 bg-white z-[300] pointer-events-none flash-show"
        />
      )}

      {/* Confetti */}
      {confetti.map((c) => (
        <div
          key={c.id}
          className="confetti-piece"
          style={{
            left: `${c.leftVw}vw`,
            background: c.color,
            animationDuration: `${c.durationSec}s`,
            animationDelay: `${c.delayMs}ms`,
            transform: `rotate(${c.rotateDeg}deg)`,
          }}
        />
      ))}

      {/* Gift Modal */}
      {modal.open && (
        <div
          className="fixed inset-0 bg-black/72 backdrop-blur-sm flex items-center justify-center p-5 z-[240]"
          onClick={(e) => {
            if (e.target === e.currentTarget) onCloseModal();
          }}
        >
          <div className="modal-in bg-gradient-to-br from-[#2e1b3f] to-[#422559] border border-[#ff8ab8]/45 rounded-3xl px-6 py-7 max-w-[350px] w-full text-center shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
            <div className="text-6xl mb-3">{modal.icon}</div>
            {modal.isReread && (
              <div className="inline-block text-[10px] uppercase tracking-widest font-extrabold text-[#78ffa0] bg-[#78ffa0]/12 border border-[#78ffa0]/35 px-2.5 py-0.5 rounded-full mb-2">
                Открытый подарок
              </div>
            )}
            <div className="font-display text-xl font-black text-white mb-2.5">
              {modal.title}
            </div>
            <div className="text-sm text-[#e0d2ee] leading-relaxed mb-6 break-words whitespace-pre-line">
              {modal.text}
            </div>
            <button
              type="button"
              onClick={onCloseModal}
              className={`border-0 rounded-xl text-[15px] font-extrabold px-7 py-3 cursor-pointer active:scale-95 transition-transform shadow-lg ${
                modal.tone === 'gold'
                  ? 'bg-gradient-to-r from-[#ffd06a] to-[#ffb84d] text-[#2d1b3d] shadow-[#ffb84d]/35'
                  : 'bg-gradient-to-r from-[#ff5c9a] to-[#ff8ab8] text-white shadow-[#ff5c9a]/35'
              }`}
            >
              {modal.btnText}
            </button>
          </div>
        </div>
      )}

      {/* Legendary Finale Overlay */}
      {legendFinaleOpen && (
        <div
          className="fixed inset-0 flex items-center justify-center p-5 z-[400]"
          style={{
            background: 'radial-gradient(circle at center, #331e46 0%, #0a0610 100%)',
          }}
        >
          <div className="legend-in text-center max-w-[390px]">
            <div
              className="text-[84px] mb-4 crown-float leading-none"
              style={{ filter: 'drop-shadow(0 0 30px rgba(255, 208, 106, 0.9))' }}
            >
              👑
            </div>
            <div
              className="font-display text-[28px] sm:text-[32px] font-black mb-3 bg-gradient-to-br from-[#ffd06a] via-[#fff3c4] to-[#ffb84d] bg-clip-text text-transparent"
              style={{ filter: 'drop-shadow(0 0 20px rgba(255, 208, 106, 0.5))' }}
            >
              ПРЕМИУМ ПОДАРОК
            </div>
            <div className="text-sm text-[#e0d2ee] leading-relaxed mb-7">
              Ты дошла до конца. Настоящий гвоздь — твой.
              <br />
              <b className="text-[#ffd06a]">Загляни в [место]</b> — там тебя ждёт он.
            </div>
            <button
              type="button"
              onClick={onCloseLegendFinale}
              className="bg-gradient-to-r from-[#ffd06a] to-[#ffb84d] border-0 rounded-2xl text-[#2d1b3d] text-base font-black px-9 py-3.5 cursor-pointer shadow-[0_8px_32px_rgba(255,208,106,0.5)] active:scale-95 transition-transform"
            >
              Забрать 🎁
            </button>
          </div>
        </div>
      )}
    </>
  );
};
