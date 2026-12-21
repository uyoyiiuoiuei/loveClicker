import React from 'react';
import { Sparkles, Star } from 'lucide-react';
import { SYNERGY_STEP } from '../game/constants';
import { ACHIEVEMENT_SYNERGY_STEP, getUnlockedAchievementCount } from '../game/achievements';
import { GameState, GiftItem, RecommendedCandidate } from '../game/types';
import { formatNumber, getSynergyBonus, getSynergyMult, getUpgradeValue } from '../game/utils';

interface ShopScreenProps {
  state: GameState;
  synergyPulseKey: number;
  topRecommended: RecommendedCandidate | null;
  onBuyUpgrade: (id: string, rect?: DOMRect) => void;
  onBuyCrit: (id: string, rect?: DOMRect) => void;
  onGiftAction: (gift: GiftItem) => void;
}

export const ShopScreen: React.FC<ShopScreenProps> = ({
  state,
  synergyPulseKey,
  topRecommended,
  onBuyUpgrade,
  onBuyCrit,
  onGiftAction,
}) => {
  const synergyBonusPct = Math.round(getSynergyBonus(state) * 100);
  const synergyMult = getSynergyMult(state);
  const synergyStepPct = Math.round(SYNERGY_STEP * 100);
  const albumBonusPct = Math.round(getUnlockedAchievementCount(state) * ACHIEVEMENT_SYNERGY_STEP * 100);

  return (
    <div className="w-full max-w-[460px] mx-auto flex flex-col">
      {/* Синергия */}
      <div className="text-[13px] font-extrabold text-[#ff8ab8] uppercase tracking-wider mb-2.5 px-0.5">
        Апгрейды
      </div>

      <div
        key={synergyPulseKey > 0 ? `syn-${synergyPulseKey}` : 'syn-static'}
        className={`glass-panel-violet rounded-2xl p-3.5 mb-3 flex items-center gap-3 ${
          synergyPulseKey > 0 ? 'synergy-pulse' : ''
        }`}
      >
        <div className="text-2xl bless-pulse shrink-0">✨</div>
        <div className="min-w-0">
          <div className="text-sm font-bold text-[#ddd6fe] mb-0.5 tabular">
            Синергия <b className="text-white">+{synergyBonusPct}%</b>
          </div>
          <div className="text-[11px] text-[#c8b8d8] leading-relaxed tabular">
            Каждая покупка апгрейда усиливает все следующие на{' '}
            <b className="text-[#c4b5fd]">+{synergyStepPct}%</b>.<br />
            Фото в альбоме: <b className="text-[#ffd06a]">+{albumBonusPct}%</b> к синергии<br />
            Куплено: <b className="text-[#c4b5fd]">{state.synergy}</b> &nbsp;·&nbsp; следующий даст{' '}
            <b className="text-[#c4b5fd]">×{synergyMult.toFixed(2)}</b>
          </div>
        </div>
      </div>

      {/* Список апгрейдов */}
      <div className="flex flex-col gap-2.5">
        {state.upgrades.map((u) => {
          const canAfford = state.score >= u.cost;
          const isTop = topRecommended?.kind === 'upgrade' && topRecommended.id === u.id;
          const val = formatNumber(getUpgradeValue(u, state), true);
          const desc = u.type === 'click' ? `+${val} за клик` : `+${val} сердечек/сек`;
          const pct = Math.min(100, (state.score / u.cost) * 100);

          return (
            <button
              key={u.id}
              type="button"
              disabled={!canAfford}
              onClick={(e) => onBuyUpgrade(u.id, e.currentTarget.getBoundingClientRect())}
              className={`relative overflow-hidden rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 text-left border transition-all duration-150 ${
                canAfford
                  ? isTop
                    ? 'bg-[#ff8ab8]/14 border-[#ff8ab8]/70 hover:bg-[#ff8ab8]/20 cursor-pointer active:scale-[0.985] shadow-md shadow-[#ff5c9a]/15'
                    : 'bg-white/[0.065] border-[#ff8ab8]/30 hover:bg-[#ff8ab8]/13 hover:border-[#ff8ab8]/55 cursor-pointer active:scale-[0.985]'
                  : 'bg-white/[0.04] border-[#ff8ab8]/15 opacity-50 cursor-not-allowed'
              }`}
            >
              {/* Subtle fill indicator at very bottom when saving up */}
              {!canAfford && pct > 0 && (
                <div
                  className="absolute left-0 bottom-0 h-[2px] bg-[#ff8ab8]/55 transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              )}

              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-xl shrink-0">
                  {u.icon}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white flex items-center gap-1.5 flex-wrap leading-snug">
                    <span>{u.name}</span>
                    {u.owned > 0 && (
                      <span className="text-xs font-extrabold text-[#ff9ec5] tabular">
                        ×{u.owned}
                      </span>
                    )}
                    {isTop && (
                      <span className="inline-flex items-center gap-0.5 text-[9.5px] font-extrabold px-1.5 py-0.5 rounded-md bg-[#ff5c9a]/30 text-[#ffe0ed] border border-[#ff8ab8]/45">
                        <Star className="w-2.5 h-2.5 fill-current" /> Лучший
                      </span>
                    )}
                    {synergyBonusPct > 0 && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#a78bfa]/25 text-[#ddd6fe] tabular">
                        <Sparkles className="w-2.5 h-2.5" /> ×{synergyMult.toFixed(2)}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[#c8b8d8] mt-0.5 tabular">{desc}</div>
                </div>
              </div>

              <div className="font-display text-sm font-extrabold text-[#ff8ab8] whitespace-nowrap tabular">
                ❤️ {formatNumber(u.cost)}
              </div>
            </button>
          );
        })}
      </div>

      {/* Криты */}
      <div className="text-[13px] font-extrabold text-[#ffd06a] uppercase tracking-wider mt-6 mb-2.5 px-0.5">
        Криты 💥
      </div>
      <div className="flex flex-col gap-2.5">
        {state.crits.map((c) => {
          const isMaxed = c.type === 'chance' && state.critChance >= 1;
          const canAfford = !isMaxed && state.score >= c.cost;
          const isTop = topRecommended?.kind === 'crit' && topRecommended.id === c.id;

          return (
            <button
              key={c.id}
              type="button"
              disabled={!canAfford}
              onClick={(e) => onBuyCrit(c.id, e.currentTarget.getBoundingClientRect())}
              className={`rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 text-left border transition-all duration-150 ${
                isMaxed
                  ? 'bg-[#78ffa0]/10 border-[#78ffa0]/45 cursor-default'
                  : canAfford
                  ? 'bg-white/[0.065] border-[#ffd06a]/40 hover:bg-[#ffd06a]/14 hover:border-[#ffd06a]/70 cursor-pointer active:scale-[0.985]'
                  : 'bg-white/[0.04] border-[#ffd06a]/20 opacity-50 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-10 h-10 rounded-xl bg-[#ffd06a]/12 border border-[#ffd06a]/25 flex items-center justify-center text-xl shrink-0">
                  {c.icon}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white flex items-center gap-1.5 flex-wrap">
                    <span>{c.name}</span>
                    {c.owned > 0 && (
                      <span className="text-xs font-extrabold text-[#ffd06a] tabular">
                        ×{c.owned}
                      </span>
                    )}
                    {isTop && (
                      <span className="inline-flex items-center gap-0.5 text-[9.5px] font-extrabold px-1.5 py-0.5 rounded-md bg-[#ffd06a]/25 text-[#fff0bf] border border-[#ffd06a]/50">
                        <Star className="w-2.5 h-2.5 fill-current" /> Лучший
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[#c8b8d8] mt-0.5">{c.desc}</div>
                </div>
              </div>
              <div
                className={`font-display text-sm font-extrabold whitespace-nowrap tabular ${
                  isMaxed ? 'text-[#78ffa0]' : 'text-[#ffd06a]'
                }`}
              >
                {isMaxed ? 'МАКС ✔' : `❤️ ${formatNumber(c.cost)}`}
              </div>
            </button>
          );
        })}
      </div>

      {/* Подарки */}
      <div className="text-[13px] font-extrabold text-[#ff8ab8] uppercase tracking-wider mt-6 mb-2.5 px-0.5">
        Подарки 🎁
      </div>
      <div className="flex flex-col gap-2.5 pb-4">
        {state.gifts.map((g) => {
          if (g.legend && !state.legendUnlocked && !g.owned) return null;
          const canAfford = !g.owned && state.score >= g.cost;
          const clickable = g.owned || canAfford;

          return (
            <button
              key={g.id}
              type="button"
              disabled={!clickable}
              onClick={() => onGiftAction(g)}
              className={`rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 text-left border transition-all duration-150 ${
                g.owned
                  ? g.legend
                    ? 'bg-[#ffd06a]/14 border-[#ffd06a]/65 hover:bg-[#ffd06a]/20 cursor-pointer'
                    : 'bg-[#78ffa0]/10 border-[#78ffa0]/50 hover:bg-[#78ffa0]/16 cursor-pointer'
                  : g.legend
                  ? canAfford
                    ? 'bg-[#ffd06a]/16 border-[#ffd06a]/80 hover:bg-[#ffd06a]/24 shadow-[0_0_24px_rgba(255,200,60,0.3)] cursor-pointer active:scale-[0.985]'
                    : 'bg-[#ffd06a]/8 border-[#ffd06a]/45 opacity-55 cursor-not-allowed shadow-[0_0_20px_rgba(255,200,60,0.18)]'
                  : canAfford
                  ? 'bg-[#ff5c9a]/16 border-[#ff8ab8]/65 hover:bg-[#ff5c9a]/24 cursor-pointer active:scale-[0.985]'
                  : 'bg-white/[0.04] border-[#ff8ab8]/18 opacity-50 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="text-2xl shrink-0">{g.icon}</div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white flex items-center gap-1.5 flex-wrap">
                    <span>{g.name}</span>
                    {g.legend ? (
                      <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-[#ffd06a]/30 text-[#ffe9a8] tracking-wide">
                        ПРЕМИУМ
                      </span>
                    ) : (
                      <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-[#ff8ab8]/25 text-[#ffb8d4]">
                        ПОДАРОК
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[#c8b8d8] mt-0.5">
                    {g.owned
                      ? 'Получен ✔ · нажми, чтобы перечитать'
                      : canAfford
                      ? 'Хватает! Нажми, чтобы открыть ✨'
                      : 'Нажми, чтобы открыть'}
                  </div>
                </div>
              </div>
              <div
                className={`font-display text-sm font-extrabold whitespace-nowrap tabular ${
                  g.owned
                    ? 'text-[#78ffa0]'
                    : g.legend
                    ? 'text-[#ffd06a]'
                    : 'text-[#ff8ab8]'
                }`}
              >
                {g.owned ? '✔' : `❤️ ${formatNumber(g.cost)}`}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
