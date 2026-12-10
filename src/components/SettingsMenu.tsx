import React, { useEffect, useRef, useState } from 'react';
import { Flame, Heart, Music4, RotateCcw, Settings, Volume2, VolumeX } from 'lucide-react';
import { HEART_SKINS } from '../game/constants';
import { HeartSkin } from '../game/types';

interface SettingsMenuProps {
  musicOn: boolean;
  sfxOn: boolean;
  comboEnabled: boolean;
  heartSkin: HeartSkin;
  onChangeHeartSkin: (skin: HeartSkin) => void;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onToggleCombo: () => void;
  onResetSave: () => void;
}

export const SettingsMenu: React.FC<SettingsMenuProps> = ({
  musicOn,
  sfxOn,
  comboEnabled,
  heartSkin,
  onChangeHeartSkin,
  onToggleMusic,
  onToggleSfx,
  onToggleCombo,
  onResetSave,
}) => {
  const [open, setOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) {
      setConfirmReset(false);
      return;
    }
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', handler);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', handler);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const rowClass =
    'w-full flex items-center justify-between px-2.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] text-xs font-semibold text-white cursor-pointer transition-colors';

  return (
    <div
      ref={ref}
      className="fixed top-3.5 right-3.5 sm:top-4 sm:right-4 z-[350] flex items-center gap-2"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title="Настройки"
        aria-label="Настройки"
        aria-expanded={open}
        className={`w-10 h-10 rounded-full border flex items-center justify-center cursor-pointer transition-all backdrop-blur-md ${
          open
            ? 'bg-[#ff8ab8]/25 border-[#ff8ab8]/70 text-white'
            : 'bg-white/10 border-[#ff8ab8]/30 text-[#e8d8f4] hover:bg-[#ff8ab8]/20'
        }`}
      >
        <Settings className={`w-4 h-4 transition-transform duration-300 ${open ? 'rotate-90' : ''}`} />
      </button>

      <button
        type="button"
        onClick={onToggleMusic}
        title={musicOn ? 'Выключить музыку' : 'Включить музыку'}
        aria-label={musicOn ? 'Выключить музыку' : 'Включить музыку'}
        className={`w-10 h-10 rounded-full border text-lg flex items-center justify-center cursor-pointer transition-all backdrop-blur-md ${
          musicOn
            ? 'bg-[#ff8ab8]/24 border-[#ff8ab8]/65 text-white shadow-[0_0_14px_rgba(255,138,184,0.35)]'
            : 'bg-white/10 border-[#ff8ab8]/30 text-white hover:bg-[#ff8ab8]/20'
        }`}
      >
        {musicOn ? '🔊' : '🔇'}
      </button>

      {open && (
        <div className="modal-in absolute top-12 right-0 w-[252px] rounded-2xl bg-[#241433]/96 border border-[#ff8ab8]/35 backdrop-blur-xl shadow-[0_18px_50px_rgba(0,0,0,0.65)] p-3.5 text-left">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#ffd4e6] mb-2.5">
            Настройки
          </div>

          <div className="flex flex-col gap-1.5">
            <button type="button" onClick={onToggleMusic} className={rowClass}>
              <span className="flex items-center gap-2">
                <Music4
                  className={`w-3.5 h-3.5 ${musicOn ? 'text-[#ff8ab8]' : 'text-[#b8a8c8]'}`}
                />
                Lo-fi музыка
              </span>
              <span
                className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md ${
                  musicOn ? 'bg-[#78ffa0]/20 text-[#78ffa0]' : 'bg-white/10 text-[#b8a8c8]'
                }`}
              >
                {musicOn ? 'ВКЛ' : 'ВЫКЛ'}
              </span>
            </button>

            <button type="button" onClick={onToggleSfx} className={rowClass}>
              <span className="flex items-center gap-2">
                {sfxOn ? (
                  <Volume2 className="w-3.5 h-3.5 text-[#ff8ab8]" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-[#b8a8c8]" />
                )}
                Звуки кликов
              </span>
              <span
                className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md ${
                  sfxOn ? 'bg-[#78ffa0]/20 text-[#78ffa0]' : 'bg-white/10 text-[#b8a8c8]'
                }`}
              >
                {sfxOn ? 'ВКЛ' : 'ВЫКЛ'}
              </span>
            </button>

            <button type="button" onClick={onToggleCombo} className={rowClass}>
              <span className="flex items-center gap-2">
                <Flame
                  className={`w-3.5 h-3.5 ${comboEnabled ? 'text-[#ffd06a]' : 'text-[#b8a8c8]'}`}
                />
                Бонус комбо
              </span>
              <span
                className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md ${
                  comboEnabled ? 'bg-[#ffd06a]/20 text-[#ffd06a]' : 'bg-white/10 text-[#b8a8c8]'
                }`}
              >
                {comboEnabled ? 'ВКЛ' : 'ВЫКЛ'}
              </span>
            </button>
          </div>

          <div className="h-px bg-white/10 my-3" />

          <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#ffb8d4] mb-2">
            <Heart className="w-3 h-3" />
            Текстура сердца
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {HEART_SKINS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onChangeHeartSkin(s.id)}
                className={`px-2 py-1.5 rounded-lg border text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-all ${
                  heartSkin === s.id
                    ? 'bg-[#ff8ab8]/24 border-[#ff8ab8]/65 text-white shadow-[0_0_10px_rgba(255,92,154,0.28)]'
                    : 'bg-white/[0.04] hover:bg-white/[0.09] border-white/10 text-[#d6c6e4]'
                }`}
              >
                <span>{s.badge}</span>
                <span>{s.label}</span>
              </button>
            ))}
          </div>

          <div className="h-px bg-white/10 my-3" />

          <p className="text-[10.5px] leading-relaxed text-[#b8a8c8] mb-2.5">
            Золотые сердечки 💛, дождь 💕, благословения ✨ и ракета 💨 появляются сами — случайным
            образом во время игры.
          </p>

          <button
            type="button"
            onClick={() => {
              if (!confirmReset) {
                setConfirmReset(true);
              } else {
                onResetSave();
                setConfirmReset(false);
                setOpen(false);
              }
            }}
            className={`w-full flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-[11px] font-extrabold cursor-pointer transition-colors border ${
              confirmReset
                ? 'bg-[#ff5c5c]/25 border-[#ff5c5c]/70 text-[#ffd6d6]'
                : 'bg-white/[0.04] hover:bg-[#ff5c5c]/15 border-white/10 text-[#ff9b9b]'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {confirmReset ? 'Точно сбросить всё?' : 'Сбросить прогресс'}
          </button>
        </div>
      )}
    </div>
  );
};
