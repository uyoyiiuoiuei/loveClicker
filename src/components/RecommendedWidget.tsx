import React, { useRef, useState } from 'react';
import { ArrowRight, Clock, Gift, Radio, Sparkles, TrendingUp } from 'lucide-react';
import { GameStats, GiftItem, RecommendMode, RecommendedCandidate } from '../game/types';
import { formatETA, formatNumber, getSynergyMult } from '../game/utils';

interface RecommendedWidgetProps {
  score: number;
  synergy: number;
  mode: RecommendMode;
  onModeChange: (mode: RecommendMode) => void;
  candidates: RecommendedCandidate[];
  onBuyCandidate: (candidate: RecommendedCandidate, rect?: DOMRect) => void;
  onOpenShop: () => void;
  gifts: GiftItem[];
  legendUnlocked: boolean;
  onGiftClick: (gift: GiftItem) => void;
  stats: GameStats;
  liveEventLabel: string | null;
  mysteryPending?: boolean;
  compactMobile?: boolean;
}

const MODE_OPTIONS: { id: RecommendMode; label: string }[] = [
  { id: 'auto', label: 'Авто' },
  { id: 'click', label: 'Клик' },
  { id: 'passive', label: 'Пассив' },
];

function getTagClasses(tone: RecommendedCandidate['reasonTone']) {
  switch (tone) {
    case 'mint':
      return 'bg-[#78ffa0]/18 text-[#9affb8] border-[#78ffa0]/40';
    case 'gold':
      return 'bg-[#ffd06a]/20 text-[#ffe69f] border-[#ffd06a]/45';
    case 'violet':
      return 'bg-[#a78bfa]/22 text-[#ddd6fe] border-[#a78bfa]/45';
    default:
      return 'bg-[#ff8ab8]/18 text-[#ffc0da] border-[#ff8ab8]/40';
  }
}

export const RecommendedWidget: React.FC<RecommendedWidgetProps> = ({
  score,
  synergy,
  mode,
  onModeChange,
  candidates,
  onBuyCandidate,
  onOpenShop,
  gifts,
  legendUnlocked,
  onGiftClick,
  stats,
  liveEventLabel,
  mysteryPending = false,
  compactMobile = false,
}) => {
  const topCardRef = useRef<HTMLDivElement | null>(null);
  const flashTimerRef = useRef<number | null>(null);
  const [isFlashing, setIsFlashing] = useState(false);

  const top = candidates[0] ?? null;
  const runnerUp = candidates[1] ?? null;
  const synergyMult = getSynergyMult(synergy);

  const handleBuy = (item: RecommendedCandidate, el?: HTMLElement | null) => {
    if (!item.canAfford) return;
    const rect = el ? el.getBoundingClientRect() : topCardRef.current?.getBoundingClientRect();
    setIsFlashing(false);
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    requestAnimationFrame(() => {
      setIsFlashing(true);
      flashTimerRef.current = window.setTimeout(() => setIsFlashing(false), 340);
    });
    onBuyCandidate(item, rect);
  };

  const isGoldCard = top?.kind === 'crit';
  const readyClass = top?.canAfford ? (isGoldCard ? 'rec-ready-gold' : 'rec-ready') : '';

  const unlockedGiftCount = gifts.filter((g) => g.owned).length;
  const visibleGifts = gifts.filter((g) => !g.legend || legendUnlocked || g.owned);

  return (
    <aside className="flex flex-col gap-3 w-full">
      {/* ⭐ Главный виджет: Рекомендованный апгрейд */}
      <div
        ref={topCardRef}
        className={`rounded-2xl p-3.5 sm:p-4 transition-all duration-200 ${
          isGoldCard ? 'glass-panel-gold' : 'glass-panel'
        } ${readyClass} ${isFlashing ? 'buy-flash' : ''}`}
      >
        {/* Header + Filter Modes */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="flex items-center justify-center w-6 h-6 rounded-lg bg-[#ff5c9a]/20 border border-[#ff8ab8]/35 text-[#ff9ec5] shrink-0">
              <TrendingUp className="w-3.5 h-3.5" />
            </span>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#ffd4e6] truncate">
              Рекомендуем
            </span>
          </div>

          <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-black/25 border border-white/10 shrink-0">
            {MODE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onModeChange(opt.id)}
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                  mode === opt.id
                    ? 'bg-[#ff5c9a]/35 text-white shadow-sm'
                    : 'text-[#b8a8c8] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {top ? (
          <>
            {/* Top Recommended Item Body */}
            <div className="flex items-start gap-3">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 border ${
                  isGoldCard
                    ? 'bg-[#ffd06a]/16 border-[#ffd06a]/45'
                    : 'bg-[#ff5c9a]/14 border-[#ff8ab8]/30'
                }`}
              >
                {top.icon}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap mb-1">
                  <span
                    className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-bold border ${getTagClasses(
                      top.reasonTone
                    )}`}
                  >
                    {top.reasonTag}
                  </span>
                  {top.synergyBoosted && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-[#a78bfa]/22 text-[#ddd6fe]">
                      <Sparkles className="w-2.5 h-2.5" /> ×{synergyMult.toFixed(2)}
                    </span>
                  )}
                </div>

                <div className="font-display text-[15px] font-extrabold text-white leading-tight flex items-baseline gap-1.5 flex-wrap">
                  <span>{top.name}</span>
                  {typeof top.owned === 'number' && top.owned > 0 && (
                    <span className="text-[11px] font-bold text-[#ff9ec5] tabular">
                      ×{top.owned}
                    </span>
                  )}
                </div>

                <div
                  className={`text-xs font-semibold mt-0.5 ${
                    isGoldCard ? 'text-[#ffe08e]' : 'text-[#ff9ec5]'
                  }`}
                >
                  {top.effectText}
                </div>
              </div>
            </div>

            {/* Affordability progress bar */}
            <div className="mt-3">
              <div className="flex items-center justify-between text-[11px] mb-1 tabular">
                <span className="text-[#c8b8d8] font-semibold">
                  {top.canAfford
                    ? 'Хватает сердечек!'
                    : `${formatNumber(score, true)} / ${formatNumber(top.cost)} ❤️`}
                </span>
                <span className="flex items-center gap-1 text-[#b8a8c8] font-bold">
                  {!top.canAfford && top.etaSec !== null && (
                    <>
                      <Clock className="w-3 h-3 text-[#ff8ab8]" />
                      <span className="text-[#ffb8d4]">{formatETA(top.etaSec)}</span>
                      <span className="opacity-50">·</span>
                    </>
                  )}
                  <span className={top.canAfford ? 'text-[#78ffa0]' : 'text-white/80'}>
                    {Math.floor(top.progressPct)}%
                  </span>
                </span>
              </div>

              <div className="h-2 rounded-full bg-white/8 overflow-hidden relative">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${top.progressPct}%`,
                    background: top.canAfford
                      ? isGoldCard
                        ? 'linear-gradient(90deg, #ffb84d, #fff0b8, #ffd06a)'
                        : 'linear-gradient(90deg, #47e888, #78ffa0)'
                      : isGoldCard
                      ? 'linear-gradient(90deg, #ffb84d, #ffd06a)'
                      : 'linear-gradient(90deg, #ff5c9a, #ff8ab8)',
                    boxShadow: top.canAfford
                      ? isGoldCard
                        ? '0 0 12px rgba(255, 208, 106, 0.8)'
                        : '0 0 10px rgba(120, 255, 160, 0.65)'
                      : '0 0 8px rgba(255, 92, 154, 0.45)',
                  }}
                />
              </div>
            </div>

            {/* Instant Buy Button */}
            <button
              type="button"
              disabled={!top.canAfford}
              onClick={() => handleBuy(top, topCardRef.current)}
              className={`mt-3 w-full py-2.5 px-3.5 rounded-xl text-[13px] font-extrabold flex items-center justify-between transition-all duration-150 tabular ${
                top.canAfford
                  ? isGoldCard
                    ? 'bg-gradient-to-r from-[#ffd06a] to-[#ffb84d] text-[#2d1b3d] cursor-pointer hover:brightness-105 active:scale-[0.97] shadow-lg shadow-[#ffb84d]/25'
                    : 'bg-gradient-to-r from-[#ff4d8f] to-[#ff85b5] text-white cursor-pointer hover:brightness-108 active:scale-[0.97] shadow-lg shadow-[#ff5c9a]/30'
                  : 'bg-white/7 text-[#b8a8c8]/70 border border-white/10 cursor-not-allowed'
              }`}
            >
              <span>
                {top.canAfford
                  ? 'Купить сейчас'
                  : `Ещё ${formatNumber(Math.max(0, top.cost - score))} ❤️`}
              </span>
              <span className="font-display text-[13.5px]">
                ❤️ {formatNumber(top.cost)}
              </span>
            </button>

            {/* Runner-up compact row */}
            {runnerUp && (
              <button
                type="button"
                disabled={!runnerUp.canAfford}
                onClick={(e) => handleBuy(runnerUp, e.currentTarget)}
                className={`mt-2.5 w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border text-left transition-all ${
                  runnerUp.canAfford
                    ? 'bg-white/8 border-[#ff8ab8]/40 hover:bg-[#ff8ab8]/14 cursor-pointer active:scale-[0.98]'
                    : 'bg-white/[0.03] border-white/8 opacity-75 cursor-default'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-base shrink-0">{runnerUp.icon}</span>
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase tracking-wider text-[#b8a8c8]/80 font-bold leading-none mb-0.5">
                      Следом
                    </div>
                    <div className="text-xs font-bold text-white truncate">
                      {runnerUp.name}
                    </div>
                    <div className="text-[10px] text-[#c4b5fd] truncate">
                      {runnerUp.effectText}
                    </div>
                  </div>
                </div>
                <div
                  className={`text-[11px] font-extrabold whitespace-nowrap px-2 py-1 rounded-lg tabular ${
                    runnerUp.canAfford
                      ? 'bg-[#ff5c9a]/28 text-[#ffd4e6]'
                      : 'bg-black/20 text-[#b8a8c8]'
                  }`}
                >
                  ❤️ {formatNumber(runnerUp.cost)}
                </div>
              </button>
            )}

            {/* Open full shop shortcut */}
            <button
              type="button"
              onClick={onOpenShop}
              className="mt-2.5 w-full flex items-center justify-center gap-1 text-[11px] font-bold text-[#c8b8d8] hover:text-[#ff9ec5] transition-colors cursor-pointer py-0.5"
            >
              <span>Весь магазин</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </>
        ) : (
          <div className="text-xs text-[#b8a8c8] text-center py-4">
            Всё уже куплено по максимуму ✨
          </div>
        )}
      </div>

      {/* 🎁 Полка подарков — можно перечитать подсказку любого открытого подарка */}
      {!compactMobile && (
        <div className="glass-panel rounded-2xl p-3.5">
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-1.5">
              <Gift className="w-3.5 h-3.5 text-[#ff8ab8]" />
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#ffd4e6]">
                Подарки
              </span>
            </div>
            <span className="text-[11px] font-bold text-[#b8a8c8] tabular">
              {unlockedGiftCount} / {visibleGifts.length}
            </span>
          </div>

          <div className="grid grid-cols-6 gap-1.5">
            {visibleGifts.map((g) => {
              const canOpenNow = !g.owned && score >= g.cost;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => (g.owned || canOpenNow ? onGiftClick(g) : onOpenShop())}
                  title={
                    g.owned
                      ? `${g.name} — нажми, чтобы перечитать подсказку`
                      : canOpenNow
                      ? `${g.name} — можно открыть!`
                      : `${g.name} — ❤️ ${formatNumber(g.cost)}`
                  }
                  className={`relative aspect-square rounded-xl flex items-center justify-center text-lg border transition-all cursor-pointer ${
                    g.owned
                      ? g.legend
                        ? 'bg-[#ffd06a]/22 border-[#ffd06a]/70 shadow-md shadow-[#ffd06a]/20 hover:scale-105'
                        : 'bg-[#78ffa0]/14 border-[#78ffa0]/50 hover:scale-105'
                      : canOpenNow
                      ? 'bg-[#ff5c9a]/24 border-[#ff8ab8]/80 animate-pulse hover:scale-105'
                      : 'bg-white/[0.03] border-white/10 opacity-45 hover:opacity-75'
                  } ${g.legend ? 'col-span-6 aspect-auto py-1.5 gap-2 text-xs font-extrabold text-[#ffe7a3]' : ''}`}
                >
                  <span className={g.legend ? 'text-base' : ''}>{g.icon}</span>
                  {g.legend && <span>{g.name}</span>}
                  {g.owned && (
                    <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#78ffa0] text-[#1a1020] text-[8px] font-black flex items-center justify-center shadow">
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
            {mysteryPending && (
              <div className="col-span-6 rounded-xl border border-dashed border-[#c4b5fd]/60 bg-[#a78bfa]/14 py-1.5 flex items-center justify-center gap-2 text-[11px] font-extrabold text-[#ddd6fe] animate-pulse">
                <span className="text-sm">❓</span>
                <span>Что-то готовится…</span>
              </div>
            )}
          </div>
          <p className="mt-2 text-[10px] text-[#b8a8c8]/80 leading-snug">
            {unlockedGiftCount > 0
              ? 'Нажми на открытый подарок, чтобы снова прочитать подсказку'
              : 'Собранные подарки появятся здесь — подсказки не потеряются'}
          </p>
        </div>
      )}

      {/* 📡 Компактный радар событий */}
      {!compactMobile && (
        <div className="glass-panel rounded-2xl px-3.5 py-2.5">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <Radio
                className={`w-3.5 h-3.5 ${
                  liveEventLabel ? 'text-[#ffd06a] animate-pulse' : 'text-[#c4b5fd]'
                }`}
              />
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#ddd6fe]">
                События
              </span>
            </div>
            <span className="text-[10px] font-bold text-[#b8a8c8] truncate max-w-[130px]">
              {liveEventLabel ? (
                <span className="text-[#ffd06a]">{liveEventLabel}</span>
              ) : (
                'Ждём удачу…'
              )}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1.5 text-center tabular">
            <div
              className="rounded-lg bg-white/[0.04] border border-white/8 py-1 px-1"
              title="Поймано золотых сердечек"
            >
              <div className="text-sm leading-none">💛</div>
              <div className="text-[10px] font-bold text-[#ffd06a] mt-1">{stats.goldCaught}</div>
            </div>
            <div
              className="rounded-lg bg-white/[0.04] border border-white/8 py-1 px-1"
              title="Поймано сердечек из дождя"
            >
              <div className="text-sm leading-none">💕</div>
              <div className="text-[10px] font-bold text-[#ff8ab8] mt-1">{stats.rainCaught}</div>
            </div>
            <div
              className="rounded-lg bg-white/[0.04] border border-white/8 py-1 px-1"
              title="Получено благословений"
            >
              <div className="text-sm leading-none">✨</div>
              <div className="text-[10px] font-bold text-[#c4b5fd] mt-1">{stats.blessingsGot}</div>
            </div>
            <div
              className="rounded-lg bg-white/[0.04] border border-white/8 py-1 px-1"
              title="Раз попалась на ракету-вонючку"
            >
              <div className="text-sm leading-none">💨</div>
              <div className="text-[10px] font-bold text-[#ff8888] mt-1">{stats.rocketsHit}</div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
