import React, { useState } from 'react';
import { Check, Sparkles, Trophy, X } from 'lucide-react';
import { QUESTS } from '../game/constants';
import { GameState, QuestCategory } from '../game/types';
import { formatNumber, getReadyQuests } from '../game/utils';

const FILTER_CATEGORIES: ('Все' | QuestCategory)[] = [
  'Все',
  'История',
  'Мастерство',
  'Синергия',
  'Крит',
  'Клики',
  'Пассив',
  'Сила',
  'Ритм',
  'События',
  'Подарок',
];

interface QuestsModalProps {
  open: boolean;
  state: GameState;
  onClose: () => void;
  onClaimQuest: (id: string, rect?: DOMRect) => void;
  onClaimAll: (rect?: DOMRect) => void;
}

export function getCategoryStyle(category: QuestCategory): string {
  switch (category) {
    case 'История':
      return 'bg-[#ff8ab8]/18 text-[#ffc4dd] border-[#ff8ab8]/35';
    case 'Подарок':
      return 'bg-[#ffd06a]/20 text-[#ffe8a3] border-[#ffd06a]/45';
    case 'Крит':
      return 'bg-[#ffb84d]/20 text-[#ffdb99] border-[#ffb84d]/40';
    case 'Ритм':
      return 'bg-[#ff5c9a]/22 text-[#ffb8d2] border-[#ff5c9a]/40';
    case 'Синергия':
      return 'bg-[#a78bfa]/22 text-[#ddd6fe] border-[#a78bfa]/40';
    case 'События':
      return 'bg-[#78ffa0]/18 text-[#a6ffc0] border-[#78ffa0]/35';
    case 'Мастерство':
      return 'bg-[#c4b5fd]/22 text-[#efe8ff] border-[#c4b5fd]/45';
    default:
      return 'bg-white/10 text-[#e0d2ee] border-white/15';
  }
}

export const QuestsModal: React.FC<QuestsModalProps> = ({
  open,
  state,
  onClose,
  onClaimQuest,
  onClaimAll,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'Все' | QuestCategory>('Все');

  if (!open) return null;

  const claimed = new Set(state.claimedQuestIds);
  const ready = getReadyQuests(state);
  const readyIds = new Set(ready.map((q) => q.id));
  const doneCount = state.claimedQuestIds.length;
  const totalPct = Math.round((doneCount / QUESTS.length) * 100);
  const entries = QUESTS.map((q, idx) => ({ q, idx, progress: q.getProgress(state) })).filter(
    ({ q }) => categoryFilter === 'Все' || q.category === categoryFilter
  );
  const sections = [
    { label: 'Готовы к награде', items: entries.filter(({ q }) => readyIds.has(q.id)) },
    {
      label: 'В процессе',
      items: entries.filter(({ q }) => !claimed.has(q.id) && !readyIds.has(q.id)),
    },
    { label: 'Получено', items: entries.filter(({ q }) => claimed.has(q.id)) },
  ];

  return (
    <div
      className="fixed inset-0 bg-black/72 backdrop-blur-sm flex items-center justify-center p-3.5 sm:p-5 z-[250]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-in w-full max-w-[460px] max-h-[84vh] flex flex-col rounded-3xl bg-gradient-to-b from-[#2b183d] to-[#1b0f27] border border-[#c4b5fd]/35 shadow-[0_22px_68px_rgba(0,0,0,0.72)] overflow-hidden">
        {/* Header */}
        <div className="px-5 pt-4 pb-3.5 border-b border-white/10 bg-white/[0.02] shrink-0">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-[#a78bfa]/20 border border-[#c4b5fd]/35 flex items-center justify-center text-[#ffd06a]">
                <Trophy className="w-4 h-4" />
              </span>
              <div>
                <h2 className="font-display text-base font-black text-white leading-tight">
                  Журнал мини-целей
                </h2>
                <p className="text-[11px] text-[#b8a8c8] tabular">
                  Получено <b className="text-white">{doneCount}</b> из {QUESTS.length} ({totalPct}%)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть"
              className="w-8 h-8 rounded-full bg-white/8 hover:bg-white/15 flex items-center justify-center text-[#d8c8e8] hover:text-white cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="h-1.5 rounded-full bg-white/8 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${totalPct}%`,
                background: 'linear-gradient(90deg, #a78bfa, #ff8ab8, #ffd06a)',
              }}
            />
          </div>
          <div className="flex items-center justify-between gap-2 mt-2.5">
            <span className="text-[11px] font-semibold text-[#c8b8d8]">
              Все задания доступны сразу
            </span>
            {ready.length > 0 && (
              <button
                type="button"
                onClick={(e) => onClaimAll(e.currentTarget.getBoundingClientRect())}
                className="shrink-0 px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-[#ffd06a] to-[#ffb84d] text-[#2d1b3d] text-[11px] font-extrabold cursor-pointer active:scale-95 tabular"
              >
                Забрать все ({ready.length})
              </button>
            )}
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 mt-2.5 -mx-1 px-1">
            {FILTER_CATEGORIES.map((cat) => {
              const active = categoryFilter === cat;
              const catReady =
                cat === 'Все'
                  ? ready.length
                  : ready.filter((q) => q.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`shrink-0 px-2.5 py-1 rounded-full text-[10.5px] font-bold border transition-all cursor-pointer tabular ${
                    active
                      ? 'bg-[#ff8ab8]/24 border-[#ff8ab8]/65 text-white'
                      : 'bg-white/[0.04] border-white/10 text-[#c8b8d8] hover:text-white hover:bg-white/[0.08]'
                  }`}
                >
                  {cat}
                  {cat !== 'Все' && catReady > 0 && (
                    <span className="ml-1 text-[#ffd06a]">·{catReady}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Готовые награды всегда видны вверху, остальные цели не заблокированы. */}
        <div className="overflow-y-auto p-3.5 sm:p-4 flex flex-col gap-4">
          {sections.filter(({ items }) => items.length > 0).map(({ label, items }) => (
            <section key={label} className="flex flex-col gap-2" aria-label={label}>
              <div className="flex items-center justify-between px-1 text-[10px] font-extrabold uppercase tracking-wider text-[#c4b5fd]">
                <span>{label}</span>
                <span className="tabular">{items.length}</span>
              </div>
              {items.map(({ q, idx, progress }) => {
                const isClaimed = claimed.has(q.id);
                const canClaim = readyIds.has(q.id);
                const pct = Math.min(100, (progress / q.target) * 100);

                return (
                  <div
                    key={q.id}
                    data-quest-id={q.id}
                    className={`rounded-2xl p-3 border transition-all ${
                      canClaim
                        ? 'bg-[#ffd06a]/[0.14] border-[#ffd06a]/65 shadow-[0_0_20px_rgba(255,208,106,0.18)]'
                        : isClaimed
                        ? 'bg-[#78ffa0]/[0.06] border-[#78ffa0]/30 opacity-75'
                        : 'bg-white/[0.035] border-[#c4b5fd]/20'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0 border ${
                          isClaimed
                            ? 'bg-[#78ffa0]/18 border-[#78ffa0]/45 text-[#78ffa0]'
                            : canClaim
                            ? 'bg-[#ffd06a]/15 border-[#ffd06a]/40'
                            : 'bg-white/[0.04] border-white/10'
                        }`}
                      >
                        {isClaimed ? <Check className="w-4 h-4 stroke-[3]" /> : q.icon}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                          <span className="text-[10px] font-extrabold text-[#b8a8c8] tabular">
                            #{idx + 1}
                          </span>
                          <span
                            className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded-md border leading-none ${getCategoryStyle(q.category)}`}
                          >
                            {q.category}
                          </span>
                          {canClaim && (
                            <span className="inline-flex items-center gap-0.5 text-[9.5px] font-extrabold text-[#ffd06a]">
                              <Sparkles className="w-2.5 h-2.5" /> Готово
                            </span>
                          )}
                        </div>

                        <div className="text-[13px] font-bold text-white leading-tight">
                          {q.title}
                        </div>
                        <div className="text-[11px] text-[#c8b8d8] mt-0.5 leading-snug">
                          {q.description}
                        </div>

                        {!isClaimed && (
                          <div className="mt-2 flex items-center gap-2 tabular">
                            <div className="flex-1 h-1.5 rounded-full bg-white/8 overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all duration-300"
                                style={{
                                  width: `${pct}%`,
                                  background: canClaim
                                    ? 'linear-gradient(90deg, #ffb84d, #ffd06a)'
                                    : 'linear-gradient(90deg, #a78bfa, #ff8ab8)',
                                }}
                              />
                            </div>
                            <span className="text-[10px] font-bold text-[#d8c8e8] whitespace-nowrap">
                              {formatNumber(Math.min(progress, q.target))} / {formatNumber(q.target)}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="shrink-0 flex flex-col items-end gap-1.5 tabular">
                        <span
                          className={`text-[11px] font-extrabold whitespace-nowrap ${
                            isClaimed ? 'text-[#78ffa0]' : 'text-[#ffd06a]'
                          }`}
                        >
                          {isClaimed ? 'Получено' : `+${formatNumber(q.reward, true)} ❤️`}
                        </span>

                        {canClaim && (
                          <button
                            type="button"
                            data-action="claim-quest"
                            aria-label={`Забрать награду за ${q.title}`}
                            onClick={(e) => onClaimQuest(q.id, e.currentTarget.getBoundingClientRect())}
                            className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#ffd06a] to-[#ffb84d] text-[#2d1b3d] text-[10.5px] font-black cursor-pointer active:scale-95 shadow"
                          >
                            Забрать
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};
