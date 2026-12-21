import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ACHIEVEMENT_SYNERGY_STEP, AchievementDef } from '../game/achievements';
import { AchievementPhoto } from './AchievementPhoto';

interface AchievementViewerProps {
  items: AchievementDef[];
  startId: string;
  onClose: () => void;
  onSeen: (id: string) => void;
}

/** Большой просмотр открытой карточки-фотографии */
export const AchievementViewer: React.FC<AchievementViewerProps> = ({ items, startId, onClose, onSeen }) => {
  const [idx, setIdx] = useState(() => Math.max(0, items.findIndex((i) => i.id === startId)));
  const count = items.length;
  const current = items[idx];

  useEffect(() => {
    if (current) onSeen(current.id);
  }, [current, onSeen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && count > 1) setIdx((i) => (i - 1 + count) % count);
      if (e.key === 'ArrowRight' && count > 1) setIdx((i) => (i + 1) % count);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [count, onClose]);

  if (!current) return null;
  const achievement = current;

  return (
    <div
      data-testid="achievement-viewer"
      role="dialog"
      aria-modal="true"
      aria-label={achievement.title}
      className="fixed inset-0 z-[260] bg-[#0b0612]/85 backdrop-blur-md flex flex-col items-center justify-center px-4 py-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-[min(86vw,360px)] flex items-center justify-between mb-3">
        <span className="text-[11px] font-bold text-[#c8b8d8] tabular">
          {idx + 1} / {count}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть"
          className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div key={achievement.id} className="modal-in ach-card-unlocked w-[min(86vw,360px)] rounded-3xl p-3">
        <div className="relative aspect-square rounded-2xl overflow-hidden">
          <AchievementPhoto achievement={achievement} large />
          <div className="ach-shine" />
        </div>
        <div className="px-1.5 pt-3 pb-1 text-center">
          <div className="text-[10px] font-extrabold uppercase tracking-[2px] text-[#ffd06a]">🏆 Достижение</div>
          <div className="font-display text-[22px] font-black text-white leading-tight mt-1">{achievement.title}</div>
          <div className="text-[12.5px] text-[#e0d2ee] mt-1">{achievement.description}</div>
          <div className="text-[12px] text-[#ffe08e] mt-2 font-bold">
            ✨ +{Math.round(ACHIEVEMENT_SYNERGY_STEP * 100)}% к синергии
          </div>
        </div>
      </div>

      {count > 1 && (
        <div className="flex items-center gap-3 mt-4">
          <button
            type="button"
            onClick={() => setIdx((i) => (i - 1 + count) % count)}
            aria-label="Предыдущая карточка"
            className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setIdx((i) => (i + 1) % count)}
            aria-label="Следующая карточка"
            className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};
