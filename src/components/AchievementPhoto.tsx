import React, { useState } from 'react';
import { AchievementDef } from '../game/achievements';

interface AchievementPhotoProps {
  achievement: AchievementDef;
  large?: boolean;
}

/** Фото достижения; если файла нет — открытка-заглушка с эмодзи */
export const AchievementPhoto: React.FC<AchievementPhotoProps> = ({ achievement, large = false }) => {
  const [failed, setFailed] = useState(!achievement.photo);

  if (!failed && achievement.photo) {
    return (
      <img
        src={achievement.photo}
        alt={achievement.title}
        draggable={false}
        onError={() => setFailed(true)}
        className="w-full h-full object-cover select-none"
      />
    );
  }

  const [c0, c1] = achievement.colors;
  return (
    <div
      className="w-full h-full relative overflow-hidden flex items-center justify-center select-none"
      style={{ background: `linear-gradient(135deg, ${c0}, ${c1})` }}
    >
      <div className="absolute inset-0 ach-dots" />
      <div className="absolute w-2/3 h-2/3 rounded-full bg-white/20 blur-2xl" />
      <span className="absolute text-white/45" style={{ left: '12%', top: '12%', fontSize: large ? 22 : 12 }}>
        ♥
      </span>
      <span className="absolute text-white/40" style={{ right: '14%', bottom: '14%', fontSize: large ? 20 : 11 }}>
        ✦
      </span>
      <span
        className="relative leading-none"
        style={{ fontSize: large ? 110 : 52, filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.3))' }}
      >
        {achievement.icon}
      </span>
    </div>
  );
};
