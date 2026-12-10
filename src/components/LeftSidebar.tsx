import React from 'react';
import { BarChart3, Flame, ListChecks, MessageCircleHeart, RefreshCw, Target, Trophy } from 'lucide-react';
import { QUESTS } from '../game/constants';
import { ComboTier, GameState } from '../game/types';
import { formatNumber, getFeaturedQuest, getNextComboTier, getReadyQuests } from '../game/utils';
import { getCategoryStyle } from './QuestsModal';

interface LeftSidebarProps {
  state: GameState;
  comboStreak: number;
  comboTier: ComboTier;
  comboDecayPct: number;
  onClaimQuest: (id: string, rect?: DOMRect) => void;
  onOpenQuestsModal: () => void;
  noteText: string;
  onNextNote: () => void;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  state,
  comboStreak,
  comboTier,
  comboDecayPct,
  onClaimQuest,
  onOpenQuestsModal,
  noteText,
  onNextNote,
}) => {
  const nextTier = getNextComboTier(comboStreak);
  const tierBase = comboTier.minStreak;
  const tierProgressPct = nextTier
    ? Math.min(100, ((comboStreak - tierBase) / Math.max(1, nextTier.minStreak - tierBase)) * 100)
    : 100;

  const readyQuests = getReadyQuests(state);
  const activeQuest = getFeaturedQuest(state);
  const questProgress = activeQuest ? activeQuest.getProgress(state) : 0;
  const questReady = activeQuest ? questProgress >= activeQuest.target : false;
  const questPct = activeQuest ? Math.min(100, (questProgress / activeQuest.target) * 100) : 100;

  return (
    <aside className="flex flex-col gap-3 w-full">
      {/* 🔥 Ритм сердца (Комбо) */}
      <div className="glass-panel rounded-2xl p-3.5">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <Flame
              className="w-3.5 h-3.5 transition-colors"
              style={{ color: state.comboEnabled && comboStreak > 0 ? comboTier.color : '#b8a8c8' }}
            />
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#ffd4e6]">
              Ритм сердца
            </span>
          </div>
          <span
            className="px-2 py-0.5 rounded-md text-[11px] font-extrabold tabular border transition-all"
            style={{
              background: state.comboEnabled && comboTier.mult > 1 ? `${comboTier.color}26` : 'rgba(255,255,255,0.06)',
              borderColor: state.comboEnabled && comboTier.mult > 1 ? `${comboTier.color}70` : 'rgba(255,255,255,0.1)',
              color: state.comboEnabled && comboTier.mult > 1 ? comboTier.color : '#b8a8c8',
            }}
          >
            {state.comboEnabled ? `×${comboTier.mult.toFixed(2).replace(/\.00$/, '')}` : 'ВЫКЛ'}
          </span>
        </div>

        {state.comboEnabled ? (
          <>
            <div className="flex items-baseline justify-between mb-1.5 tabular">
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-2xl font-black text-white leading-none">
                  {comboStreak}
                </span>
                <span
                  className="text-[11px] font-bold"
                  style={{ color: comboStreak > 0 ? comboTier.color : '#b8a8c8' }}
                >
                  {comboStreak > 0 ? comboTier.label : 'Начни кликать'}
                </span>
              </div>
              <span className="text-[10px] text-[#b8a8c8] font-semibold">
                Рекорд: <b className="text-white">{state.stats.maxCombo}</b>
              </span>
            </div>

            {/* Прогресс до следующего уровня комбо */}
            <div className="h-1.5 rounded-full bg-white/8 overflow-hidden mb-1.5">
              <div
                className="h-full rounded-full transition-all duration-150"
                style={{
                  width: `${comboStreak === 0 ? 0 : tierProgressPct}%`,
                  background: `linear-gradient(90deg, #ff5c9a, ${comboTier.color})`,
                  boxShadow: comboStreak > 0 ? `0 0 8px ${comboTier.glow}` : 'none',
                }}
              />
            </div>

            <div className="flex items-center justify-between text-[10px] text-[#b8a8c8] tabular">
              <span>
                {nextTier
                  ? `До ×${nextTier.mult.toFixed(2).replace(/\.00$/, '')}: ещё ${Math.max(
                      0,
                      nextTier.minStreak - comboStreak
                    )}`
                  : 'Максимальный жар! 🔥'}
              </span>
              {comboStreak > 0 && (
                <span className="inline-flex items-center gap-1">
                  <span className="w-10 h-1 rounded-full bg-white/10 overflow-hidden inline-block">
                    <span
                      className="block h-full rounded-full"
                      style={{
                        width: `${comboDecayPct}%`,
                        background: comboTier.color,
                      }}
                    />
                  </span>
                </span>
              )}
            </div>
          </>
        ) : (
          <p className="text-[11px] text-[#b8a8c8]/80 leading-snug">
            Бонус комбо отключён в настройках (⚙️) — классический режим кликера.
          </p>
        )}
      </div>

      {/* 🎯 Мини-цель (Задание) */}
      <div
        className={`rounded-2xl p-3.5 transition-all ${
          questReady ? 'glass-panel-gold rec-ready-gold' : 'glass-panel'
        }`}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            {activeQuest ? (
              <Target className={`w-3.5 h-3.5 ${questReady ? 'text-[#ffd06a]' : 'text-[#c4b5fd]'}`} />
            ) : (
              <Trophy className="w-3.5 h-3.5 text-[#ffd06a]" />
            )}
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#ddd6fe]">
              Мини-цель
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenQuestsModal}
            title="Открыть список всех мини-целей"
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/[0.06] hover:bg-[#a78bfa]/22 border border-white/10 text-[10px] font-bold text-[#d8c8e8] hover:text-white transition-colors cursor-pointer tabular"
          >
            <ListChecks className="w-3 h-3 text-[#c4b5fd]" />
            <span>
              {state.claimedQuestIds.length} / {QUESTS.length}
              {readyQuests.length > 0 && (
                <span className="text-[#ffd06a]"> · {readyQuests.length} готово</span>
              )}
            </span>
          </button>
        </div>

        {activeQuest ? (
          <>
            <div className="flex items-start gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/7 border border-white/12 flex items-center justify-center text-lg shrink-0">
                {activeQuest.icon}
              </div>
              <div className="min-w-0 flex-1">
                <span
                  className={`inline-block text-[9px] font-bold px-1.5 py-0.5 rounded border leading-none mb-1 ${getCategoryStyle(
                    activeQuest.category
                  )}`}
                >
                  {activeQuest.category}
                </span>
                <div className="text-[13px] font-bold text-white leading-tight">
                  {activeQuest.title}
                </div>
                <div className="text-[11px] text-[#c8b8d8] mt-0.5 leading-snug">
                  {activeQuest.description}
                </div>
              </div>
            </div>

            <div className="mt-2.5">
              <div className="flex items-center justify-between text-[10px] font-bold mb-1 tabular">
                <span className={questReady ? 'text-[#ffe69f]' : 'text-[#b8a8c8]'}>
                  {formatNumber(Math.min(questProgress, activeQuest.target))} /{' '}
                  {formatNumber(activeQuest.target)}
                </span>
                <span className="text-[#ffd06a]">+{formatNumber(activeQuest.reward, true)} ❤️</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/8 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${questPct}%`,
                    background: questReady
                      ? 'linear-gradient(90deg, #ffb84d, #fff0b8, #ffd06a)'
                      : 'linear-gradient(90deg, #a78bfa, #ff8ab8)',
                  }}
                />
              </div>
            </div>

            {questReady ? (
              <button
                type="button"
                onClick={(e) => onClaimQuest(activeQuest.id, e.currentTarget.getBoundingClientRect())}
                className="mt-2.5 w-full py-2 px-3 rounded-xl bg-gradient-to-r from-[#ffd06a] to-[#ffb84d] text-[#2d1b3d] font-extrabold text-xs cursor-pointer hover:brightness-105 active:scale-[0.97] transition-all shadow-md shadow-[#ffb84d]/25"
              >
                Забрать +{formatNumber(activeQuest.reward, true)} ❤️
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenQuestsModal}
                className="mt-2.5 w-full flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] text-[10px] text-[#b8a8c8] hover:text-white transition-colors cursor-pointer"
              >
                <span>Все задания доступны сразу</span>
                <ListChecks className="w-3 h-3 shrink-0" />
              </button>
            )}
            {questReady && readyQuests.length > 1 && (
              <button
                type="button"
                onClick={onOpenQuestsModal}
                className="mt-2 w-full text-center text-[10px] font-bold text-[#c4b5fd] hover:text-white cursor-pointer"
              >
                Ещё {readyQuests.length - 1} наград в журнале
              </button>
            )}
          </>
        ) : (
          <div className="text-center py-2">
            <div className="text-2xl mb-1">🏆</div>
            <div className="text-xs font-bold text-[#ffd06a]">Все мини-цели выполнены!</div>
            <div className="text-[10px] text-[#b8a8c8] mt-0.5">Настоящая чемпионка сердечек</div>
          </div>
        )}
      </div>

      {/* 💌 Записка / Совет */}
      <div className="glass-panel-violet rounded-2xl p-3.5">
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-1.5">
            <MessageCircleHeart className="w-3.5 h-3.5 text-[#ff9ec5]" />
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#e2d9ff]">
              Записка
            </span>
          </div>
          <button
            type="button"
            onClick={onNextNote}
            title="Следующая записка"
            className="p-1 rounded-md text-[#c4b5fd] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
          </button>
        </div>
        <p className="text-[11.5px] text-[#e7ddf3] leading-relaxed">{noteText}</p>
      </div>

      {/* 📊 Компактная статистика */}
      <div className="glass-panel rounded-2xl px-3.5 py-2.5">
        <div className="flex items-center gap-1.5 mb-2">
          <BarChart3 className="w-3.5 h-3.5 text-[#ff8ab8]" />
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#c8b8d8]">
            Статистика
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 tabular">
          <div className="rounded-lg bg-white/[0.035] border border-white/7 px-2 py-1.5">
            <div className="text-[9.5px] text-[#b8a8c8]">Кликов</div>
            <div className="text-xs font-extrabold text-white">
              {formatNumber(state.stats.totalClicks)}
            </div>
          </div>
          <div className="rounded-lg bg-white/[0.035] border border-white/7 px-2 py-1.5">
            <div className="text-[9.5px] text-[#b8a8c8]">Всего ❤️</div>
            <div className="text-xs font-extrabold text-[#ff9ec5]">
              {formatNumber(state.stats.totalEarned, true)}
            </div>
          </div>
          <div className="rounded-lg bg-white/[0.035] border border-white/7 px-2 py-1.5">
            <div className="text-[9.5px] text-[#b8a8c8]">Критов</div>
            <div className="text-xs font-extrabold text-[#ffd06a]">
              {formatNumber(state.stats.totalCrits)}
            </div>
          </div>
          <div className="rounded-lg bg-white/[0.035] border border-white/7 px-2 py-1.5">
            <div className="text-[9.5px] text-[#b8a8c8]">Апгрейдов</div>
            <div className="text-xs font-extrabold text-[#c4b5fd]">{state.synergy}</div>
          </div>
        </div>
      </div>
    </aside>
  );
};
