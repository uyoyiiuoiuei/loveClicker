import React from 'react';
import { Clock } from 'lucide-react';
import { GiftItem } from '../game/types';
import { formatETA, formatNumber } from '../game/utils';

interface GiftProgressBarProps {
  score: number;
  gifts: GiftItem[];
  legendUnlocked: boolean;
  etaIncomePerSec: number;
  onQuickOpenGift: (gift: GiftItem) => void;
}

export const GiftProgressBar: React.FC<GiftProgressBarProps> = ({
  score,
  gifts,
  legendUnlocked,
  etaIncomePerSec,
  onQuickOpenGift,
}) => {
  const next = gifts.find((g) => !g.owned && (!g.legend || legendUnlocked));
  const hiddenLegendOnly = !next && gifts.some((g) => !g.owned && g.legend && !legendUnlocked);
  const allDone = !next && !hiddenLegendOnly;

  const isLegend = Boolean(next?.legend);
  const pct = next ? Math.min(100, (score / next.cost) * 100) : 100;
  const canAfford = Boolean(next && score >= next.cost);
  const missing = next ? Math.max(0, next.cost - score) : 0;
  const etaSec = next && !canAfford && etaIncomePerSec > 0 ? missing / etaIncomePerSec : null;

  const visibleGifts = gifts.filter((g) => !g.legend || legendUnlocked || g.owned);

  return (
    <div
      className={`fixed left-0 right-0 bottom-0 w-full z-[90] px-4 sm:px-6 pt-2.5 pb-3 border-t backdrop-blur-md transition-all ${
        isLegend
          ? 'bg-[#1a1020]/94 legend-bar-mode'
          : 'bg-[#140e1a]/92 border-[#ff8ab8]/25 shadow-[0_-4px_24px_rgba(0,0,0,0.45)]'
      }`}
    >
      <div className="max-w-[540px] mx-auto">
        <div className="flex items-center justify-between gap-2 text-[11px] font-bold mb-1.5 tabular">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`truncate ${
                isLegend || allDone ? 'text-[#ffd06a]' : 'text-[#ffb8d4]'
              }`}
            >
              {allDone
                ? 'Все подарки собраны 🎉'
                : hiddenLegendOnly
                ? '✨ Тайный подарок скоро откроется…'
                : isLegend
                ? '👑 До премиум подарка'
                : `До подарка ${next!.icon} ${next!.name}`}
            </span>

            {/* Milestone dots */}
            <div className="hidden sm:flex items-center gap-1 shrink-0">
              {visibleGifts.map((g) => (
                <span
                  key={g.id}
                  className={`w-1.5 h-1.5 rounded-full transition-all ${
                    g.owned
                      ? g.legend
                        ? 'bg-[#ffd06a] shadow-[0_0_6px_#ffd06a]'
                        : 'bg-[#78ffa0]'
                      : next?.id === g.id
                      ? g.legend
                        ? 'bg-[#ffd06a] scale-125'
                        : 'bg-[#ff8ab8] scale-125'
                      : 'bg-white/18'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {canAfford && next ? (
              <button
                type="button"
                onClick={() => onQuickOpenGift(next)}
                className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold cursor-pointer transition-transform active:scale-95 ${
                  isLegend
                    ? 'bg-gradient-to-r from-[#ffd06a] to-[#ffb84d] text-[#2d1b3d] shadow-[0_0_12px_rgba(255,208,106,0.7)]'
                    : 'bg-gradient-to-r from-[#ff5c9a] to-[#ff8ab8] text-white shadow-[0_0_12px_rgba(255,92,154,0.65)]'
                }`}
              >
                Открыть {next.icon}
              </button>
            ) : (
              next && (
                <>
                  {etaSec !== null && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-[#c8b8d8] font-semibold">
                      <Clock className="w-3 h-3 text-[#ff8ab8]" />
                      {formatETA(etaSec)}
                    </span>
                  )}
                  <span className={isLegend ? 'text-[#ffd06a]' : 'text-[#ff8ab8]'}>
                    {formatNumber(score, true)} / {formatNumber(next.cost)}
                  </span>
                </>
              )
            )}
          </div>
        </div>

        <div
          className={`h-2.5 bg-white/8 rounded-full overflow-hidden relative ${
            isLegend ? 'legend-spark' : ''
          }`}
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isLegend ? 'legend-fill' : ''
            }`}
            style={{
              width: `${pct}%`,
              ...(isLegend
                ? {}
                : allDone
                ? {
                    background: 'linear-gradient(90deg, #ffd06a, #ffb84d)',
                    boxShadow: '0 0 12px rgba(255, 208, 106, 0.7)',
                  }
                : canAfford
                ? {
                    background: 'linear-gradient(90deg, #47e888, #78ffa0)',
                    boxShadow: '0 0 12px rgba(120, 255, 160, 0.7)',
                  }
                : {
                    background: 'linear-gradient(90deg, #ff5c9a, #ff8ab8)',
                    boxShadow: '0 0 10px rgba(255, 138, 184, 0.6)',
                  }),
            }}
          />
        </div>
      </div>
    </div>
  );
};
