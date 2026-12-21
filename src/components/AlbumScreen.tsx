import React from 'react';
import { Lock, Sparkles, Trophy } from 'lucide-react';
import {
  ACHIEVEMENTS,
  ACHIEVEMENT_SYNERGY_STEP,
  ALBUM_SIZE,
  AchievementDef,
  getAchievementProgress,
  getUnlockedAchievementCount,
} from '../game/achievements';
import { GameState } from '../game/types';
import { formatNumber } from '../game/utils';
import { AchievementPhoto } from './AchievementPhoto';

interface AlbumScreenProps {
  state: GameState;
  onOpen: (id: string) => void;
}

function UnlockedCard({
  achievement,
  isNew,
  onOpen,
}: {
  achievement: AchievementDef;
  isNew: boolean;
  onOpen: (id: string) => void;
}) {
  return (
    <button
      type="button"
      data-achievement-slot={achievement.id}
      data-state="unlocked"
      onClick={() => onOpen(achievement.id)}
      className="ach-card-unlocked relative rounded-2xl p-2 text-left cursor-pointer transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
    >
      <div className="relative aspect-square rounded-xl overflow-hidden bg-[#fdfaf3]">
        <AchievementPhoto achievement={achievement} />
        <div className="ach-shine" />
        <span className="absolute left-2 top-2 px-2 py-0.5 rounded-full bg-[#291632]/85 text-[#ffe08e] text-[10px] font-extrabold">
          +{Math.round(ACHIEVEMENT_SYNERGY_STEP * 100)}%
        </span>
        {isNew && (
          <span className="absolute right-2 top-2 px-2 py-0.5 rounded-full text-[10px] font-black bg-gradient-to-r from-[#ffd06a] to-[#ffb84d] text-[#2d1b3d] shadow">
            Новое!
          </span>
        )}
      </div>
      <div className="px-1 pt-2 pb-0.5">
        <div className="text-[13px] font-extrabold text-white leading-tight truncate">
          {achievement.title}
        </div>
      </div>
    </button>
  );
}

function LockedCard({ achievement, state }: { achievement: AchievementDef; state: GameState }) {
  const { current } = getAchievementProgress(achievement, state);
  const pct = Math.min(100, (current / achievement.target) * 100);
  return (
    <div
      data-achievement-slot={achievement.id}
      data-state="locked"
      className="relative rounded-2xl p-2 bg-white/[0.035] border border-white/10"
    >
      <div className="relative aspect-square rounded-xl overflow-hidden bg-[#1c1128] border border-white/[0.07] flex items-center justify-center">
        {/* Мягкий «непроявленный» свет вместо эмодзи — только замочек */}
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background: `radial-gradient(circle at 50% 40%, ${achievement.colors[0]}55, ${achievement.colors[1]}22 45%, transparent 75%)`,
          }}
        />
        <div className="absolute inset-0 ach-dots opacity-40" />
        <span className="relative w-12 h-12 rounded-2xl bg-[#2c1b3d]/90 border border-white/15 flex items-center justify-center shadow-[0_6px_18px_rgba(0,0,0,0.45)]">
          <Lock className="w-5 h-5 text-[#d8c8e8]" />
        </span>
        <span className="absolute bottom-2 left-2 text-[9px] font-bold uppercase tracking-wider text-[#c8b8d8]/60">
          Закрыто
        </span>
      </div>
      <div className="px-1 pt-2 pb-0.5">
        <div className="text-[13px] font-extrabold text-white/90 leading-tight truncate">
          {achievement.title}
        </div>
        <div className="text-[10.5px] text-[#b8a8c8] mt-0.5 leading-snug min-h-[28px]">
          {achievement.description}
        </div>
        <div className="mt-1.5 flex items-center gap-2 tabular">
          <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#a78bfa] to-[#ff8ab8] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-[10px] font-bold text-[#d8c8e8] whitespace-nowrap">
            {formatNumber(current)} / {formatNumber(achievement.target)}
          </span>
        </div>
      </div>
    </div>
  );
}

export const AlbumScreen: React.FC<AlbumScreenProps> = ({ state, onOpen }) => {
  const unlockedCount = getUnlockedAchievementCount(state);
  const emptySlots = Math.max(0, ALBUM_SIZE - ACHIEVEMENTS.length);
  const pct = Math.round((unlockedCount / ALBUM_SIZE) * 100);
  const bonusPct = Math.round(unlockedCount * ACHIEVEMENT_SYNERGY_STEP * 100);

  return (
    <div className="w-full max-w-[460px] mx-auto flex flex-col gap-3 pb-4">
      {/* Шапка альбома с разделителем и прогрессом */}
      <div className="album-cover rounded-3xl p-4">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-xl bg-[#ffd06a]/18 border border-[#ffd06a]/45 flex items-center justify-center">
            <Trophy className="w-5 h-5 text-[#ffd06a]" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="font-display text-lg font-black text-white leading-tight">Альбом достижений</div>
            <div className="text-[11.5px] text-[#e6d6f2] tabular">
              Открыто <b className="text-white">{unlockedCount}</b> из {ALBUM_SIZE} фотографий
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#ffd06a]/18 border border-[#ffd06a]/45 text-[#ffe69f] text-[11px] font-extrabold tabular">
            +{bonusPct}%
          </span>
        </div>
        <div className="mt-3 h-2 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${pct}%`,
              background: 'linear-gradient(90deg, #ffb84d, #fff0b8, #ffd06a)',
              boxShadow: '0 0 10px rgba(255, 208, 106, 0.7)',
            }}
          />
        </div>
        <p className="text-[10.5px] text-[#d8c8e8]/80 mt-2">
          Каждое фото даёт +{Math.round(ACHIEVEMENT_SYNERGY_STEP * 100)}% к синергии. Бонус альбома: +{bonusPct}%.
        </p>
      </div>

      {/* Разделение на открытые и закрытые */}
      {unlockedCount > 0 && (
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#ffe08e]">
            ✨ Открытые фото · {unlockedCount}
          </span>
          <span className="text-[10px] font-bold text-[#b8a8c8] tabular">
            {ALBUM_SIZE - unlockedCount} впереди
          </span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        {ACHIEVEMENTS.map((a) =>
          state.achievements[a.id] ? (
            <UnlockedCard
              key={a.id}
              achievement={a}
              isNew={!state.achievementsSeen.includes(a.id)}
              onOpen={onOpen}
            />
          ) : (
            <LockedCard key={a.id} achievement={a} state={state} />
          )
        )}
        {Array.from({ length: emptySlots }, (_, i) => (
          <div
            key={`empty-${i}`}
            data-achievement-slot={`empty-${i}`}
            data-state="empty"
            className="rounded-2xl p-2 border-2 border-dashed border-white/12 bg-white/[0.02]"
          >
            <div className="aspect-square rounded-xl flex flex-col items-center justify-center text-center">
              <Sparkles className="w-6 h-6 text-[#c4b5fd]/60" />
              <div className="text-[12px] font-bold text-[#c8b8d8]/80 mt-2">Скоро…</div>
            </div>
            <div className="px-1 pt-2 pb-0.5 text-[10.5px] text-[#b8a8c8]/60 leading-snug min-h-[46px]">
              Новое достижение появится позже
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
