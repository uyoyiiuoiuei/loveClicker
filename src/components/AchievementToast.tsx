import React from 'react';
import { ACHIEVEMENT_SYNERGY_STEP, AchievementDef } from '../game/achievements';
import { AchievementPhoto } from './AchievementPhoto';

interface AchievementToastProps {
  achievement: AchievementDef | null;
  onOpen: () => void;
  onClose: () => void;
}

/** Всплывающее уведомление «Достижение получено» */
export const AchievementToast: React.FC<AchievementToastProps> = ({ achievement, onOpen, onClose }) => {
  if (!achievement) return null;
  return (
    <div
      key={achievement.id}
      data-testid="achievement-toast"
      className="ach-toast fixed right-3 sm:right-5 bottom-[84px] z-[230] flex items-start gap-1"
    >
      <button
        type="button"
        onClick={onOpen}
        className="ach-card-unlocked flex items-center gap-3 rounded-2xl pl-2 pr-4 py-2 text-left cursor-pointer max-w-[290px] backdrop-blur-md bg-[#2a1838]/95"
      >
        <span className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0">
          <AchievementPhoto achievement={achievement} />
          <span className="ach-shine" />
        </span>
        <span className="min-w-0">
          <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[#ffd06a]">
            🏆 Достижение получено
          </span>
          <span className="block text-sm font-extrabold text-white truncate">{achievement.title}</span>
          <span className="block text-[10.5px] text-[#d8c8e8]">
            Новое фото · +{Math.round(ACHIEVEMENT_SYNERGY_STEP * 100)}% к синергии →
          </span>
        </span>
      </button>
      <button
        type="button"
        onClick={onClose}
        aria-label="Скрыть уведомление"
        className="w-6 h-6 rounded-full bg-black/45 text-white/75 hover:text-white text-xs flex items-center justify-center cursor-pointer"
      >
        ✕
      </button>
    </div>
  );
};
