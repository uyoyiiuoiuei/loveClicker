import React, { useId } from 'react';
import { HeartSkin } from '../game/types';

// Плавный классический ювелирный силуэт сердца с выраженной выемкой и мягким остриём
const HEART_PATH =
  'M 100 174 C 94 170, 14 118, 14 64 C 14 33, 37 14, 62 14 C 79 14, 93 24, 100 40 C 107 24, 121 14, 138 14 C 163 14, 186 33, 186 64 C 186 118, 106 170, 100 174 Z';

interface HeartGraphicProps {
  skin: HeartSkin;
  buffActive: boolean;
  debuffActive: boolean;
  feverActive: boolean;
}

export const HeartGraphic: React.FC<HeartGraphicProps> = ({
  skin,
  buffActive,
  debuffActive,
  feverActive,
}) => {
  const uid = useId().replace(/:/g, '');

  if (skin === 'classic') {
    return (
      <span
        className="select-none leading-none transition-transform duration-150 group-hover:scale-[1.04]"
        style={{
          fontSize: '126px',
          filter: debuffActive
            ? 'saturate(0.45) hue-rotate(48deg) drop-shadow(0 12px 24px rgba(155, 185, 70, 0.45))'
            : buffActive
            ? 'brightness(1.12) drop-shadow(0 0 28px rgba(255, 208, 106, 0.9))'
            : feverActive
            ? 'brightness(1.08) drop-shadow(0 0 26px rgba(255, 110, 145, 0.88))'
            : 'drop-shadow(0 12px 26px rgba(255, 65, 135, 0.55))',
        }}
      >
        {buffActive ? '💖' : '❤️'}
      </span>
    );
  }

  // Палитры под состояние игры (обычное, золотое благословение, жар комбо, дебафф вони)
  const mode = debuffActive ? 'debuff' : buffActive ? 'buff' : feverActive ? 'fever' : 'normal';

  if (skin === 'neon') {
    const strokeStart =
      mode === 'buff' ? '#fff3b8' : mode === 'debuff' ? '#b8d97c' : mode === 'fever' ? '#ffd06a' : '#ff8ec0';
    const strokeMid =
      mode === 'buff' ? '#ffd06a' : mode === 'debuff' ? '#7aa85c' : mode === 'fever' ? '#ff4e88' : '#ff4d94';
    const strokeEnd =
      mode === 'buff' ? '#ffb045' : mode === 'debuff' ? '#ff6f7d' : mode === 'fever' ? '#c4b5fd' : '#b79cff';
    const auraA =
      mode === 'buff' ? '#ffd06a' : mode === 'debuff' ? '#95bf63' : '#ff4f95';
    const auraB =
      mode === 'buff' ? '#ff9f43' : mode === 'debuff' ? '#ff6473' : '#a78bfa';

    return (
      <svg
        viewBox="0 0 200 188"
        className="w-[156px] h-[146px] sm:w-[172px] sm:h-[162px] overflow-visible transition-transform duration-200 group-hover:scale-[1.035]"
      >
        <defs>
          <clipPath id={`clip-${uid}`}>
            <path d={HEART_PATH} />
          </clipPath>
          <linearGradient id={`neonGlass-${uid}`} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#35194c" stopOpacity="0.82" />
            <stop offset="55%" stopColor="#210e32" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#170a24" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id={`neonTube-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={strokeStart} />
            <stop offset="50%" stopColor={strokeMid} />
            <stop offset="100%" stopColor={strokeEnd} />
          </linearGradient>
          <radialGradient id={`neonGlowA-${uid}`} cx="32%" cy="32%" r="55%">
            <stop offset="0%" stopColor={auraA} stopOpacity="0.62" />
            <stop offset="100%" stopColor={auraA} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`neonGlowB-${uid}`} cx="74%" cy="74%" r="58%">
            <stop offset="0%" stopColor={auraB} stopOpacity="0.58" />
            <stop offset="100%" stopColor={auraB} stopOpacity="0" />
          </radialGradient>
          <filter id={`blurSm-${uid}`} x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation="5.5" />
          </filter>
          <filter id={`blurLg-${uid}`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="12" />
          </filter>
        </defs>

        {/* Мягкий неоновый ореол снаружи */}
        <path
          d={HEART_PATH}
          fill="none"
          stroke={`url(#neonTube-${uid})`}
          strokeWidth="12"
          strokeOpacity="0.34"
          filter={`url(#blurLg-${uid})`}
        />

        {/* Дымчатое стекло внутри (в тон карточкам интерфейса) */}
        <g clipPath={`url(#clip-${uid})`}>
          <path d={HEART_PATH} fill={`url(#neonGlass-${uid})`} />
          <ellipse cx="64" cy="58" rx="68" ry="54" fill={`url(#neonGlowA-${uid})`} />
          <ellipse cx="140" cy="126" rx="70" ry="58" fill={`url(#neonGlowB-${uid})`} />

          {/* Волна внутреннего северного сияния */}
          <path
            d="M 10 92 C 58 64, 128 118, 192 74 L 192 184 L 10 184 Z"
            fill={auraA}
            fillOpacity="0.16"
            filter={`url(#blurLg-${uid})`}
          />

          {/* Эхо-контуры сердца внутри */}
          <g className="heart-core-pulse">
            <path
              d={HEART_PATH}
              transform="translate(100 94) scale(0.76) translate(-100 -94)"
              fill="none"
              stroke={`url(#neonTube-${uid})`}
              strokeWidth="1.4"
              strokeOpacity="0.36"
            />
            <path
              d={HEART_PATH}
              transform="translate(100 94) scale(0.52) translate(-100 -94)"
              fill={auraA}
              fillOpacity="0.14"
              stroke={`url(#neonTube-${uid})`}
              strokeWidth="1.5"
              strokeOpacity="0.52"
            />
            <path
              d={HEART_PATH}
              transform="translate(100 94) scale(0.28) translate(-100 -94)"
              fill={strokeStart}
              fillOpacity="0.55"
              filter={`url(#blurSm-${uid})`}
            />
          </g>

          {/* Тонкий стеклянный блик */}
          <path
            d="M 28 58 C 30 35, 48 24, 67 24"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.45"
            strokeWidth="3"
            strokeLinecap="round"
            filter={`url(#blurSm-${uid})`}
          />
          <circle cx="58" cy="48" r="2.2" fill="#fff" className="heart-twinkle-a" />
          <circle cx="140" cy="64" r="1.7" fill="#fff" className="heart-twinkle-b" />
          <circle cx="96" cy="122" r="1.5" fill={strokeStart} className="heart-twinkle-c" />
        </g>

        {/* Двойная светящаяся неоновая трубка */}
        <path
          d={HEART_PATH}
          fill="none"
          stroke={`url(#neonTube-${uid})`}
          strokeWidth="6.5"
          strokeOpacity="0.6"
          filter={`url(#blurSm-${uid})`}
        />
        <path
          d={HEART_PATH}
          fill="none"
          stroke={`url(#neonTube-${uid})`}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <path
          d={HEART_PATH}
          fill="none"
          stroke="#fff8fc"
          strokeOpacity="0.72"
          strokeWidth="1"
        />
      </svg>
    );
  }

  if (skin === 'gem') {
    // Палитры граней: [ярчайший блик, светлый, средне-светлый, центр, средне-тёмный, глубокий, сливово-лавандовый рефлекс, тень выемки]
    const p =
      mode === 'buff'
        ? ['#fff6cc', '#ffe38c', '#ffc957', '#ffba3b', '#e38c1e', '#a8530b', '#d9984a', '#7d3a07']
        : mode === 'debuff'
        ? ['#d7ebb0', '#b1cc7e', '#8aa860', '#a65768', '#7d3a4b', '#4d2332', '#647d54', '#381924']
        : mode === 'fever'
        ? ['#ffe2b8', '#ffad85', '#ff6e85', '#ff3b73', '#d41759', '#8a0a3d', '#9e3e94', '#5c062a']
        : ['#ffd4e8', '#ffa1cb', '#ff6aa9', '#f0347e', '#c91b64', '#7d0e47', '#7b3896', '#4d082f'];

    // Надёжная бесшовная триангуляция граней внутри clipPath
    const facets: { pts: string; fill: string }[] = [
      // Верхний левый светлый край короны
      { pts: '100,34 70,6 70,44', fill: p[1] },
      { pts: '100,34 70,44 100,64', fill: p[7] },
      { pts: '70,6 30,12 70,44', fill: p[0] },
      { pts: '30,12 46,58 70,44', fill: p[0] },
      { pts: '30,12 6,56 46,58', fill: p[1] },
      // Левый борт павильона
      { pts: '6,56 20,114 46,58', fill: p[2] },
      { pts: '20,114 52,92 46,58', fill: p[3] },
      { pts: '20,114 58,152 52,92', fill: p[4] },
      { pts: '58,152 74,122 52,92', fill: p[4] },
      { pts: '58,152 100,182 74,122', fill: p[5] },
      { pts: '100,182 100,142 74,122', fill: p[5] },
      // Верхний правый край короны
      { pts: '100,34 100,64 130,44', fill: p[5] },
      { pts: '100,34 130,44 130,6', fill: p[2] },
      { pts: '130,6 130,44 170,12', fill: p[1] },
      { pts: '170,12 130,44 154,58', fill: p[2] },
      { pts: '170,12 154,58 194,56', fill: p[3] },
      // Правый борт (ловит лавандовый рефлекс фона!)
      { pts: '194,56 154,58 180,114', fill: p[4] },
      { pts: '180,114 154,58 148,92', fill: p[5] },
      { pts: '180,114 148,92 142,152', fill: p[6] },
      { pts: '142,152 148,92 126,122', fill: p[6] },
      { pts: '142,152 126,122 100,182', fill: p[5] },
      { pts: '100,182 126,122 100,142', fill: p[6] },
      // Внутренняя огранённая площадка (столик)
      { pts: '100,64 70,44 100,96', fill: p[2] },
      { pts: '70,44 46,58 100,96', fill: p[1] },
      { pts: '46,58 52,92 100,96', fill: p[2] },
      { pts: '52,92 74,122 100,96', fill: p[3] },
      { pts: '74,122 100,142 100,96', fill: p[4] },
      { pts: '100,64 100,96 130,44', fill: p[3] },
      { pts: '130,44 100,96 154,58', fill: p[2] },
      { pts: '154,58 100,96 148,92', fill: p[3] },
      { pts: '148,92 100,96 126,122', fill: p[4] },
      { pts: '126,122 100,96 100,142', fill: p[5] },
    ];

    return (
      <svg
        viewBox="0 0 200 188"
        className="w-[154px] h-[144px] sm:w-[170px] sm:h-[160px] overflow-visible transition-transform duration-200 group-hover:scale-[1.035]"
      >
        <defs>
          <clipPath id={`gemClip-${uid}`}>
            <path d={HEART_PATH} />
          </clipPath>
          <linearGradient id={`gemSheen-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.34" />
            <stop offset="45%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="100%" stopColor="#c4b5fd" stopOpacity="0.22" />
          </linearGradient>
          <linearGradient id={`gemRim-${uid}`} x1="12%" y1="5%" x2="88%" y2="95%">
            <stop offset="0%" stopColor="#fff4fa" stopOpacity="0.8" />
            <stop offset="48%" stopColor={p[2]} stopOpacity="0.18" />
            <stop offset="100%" stopColor="#c4b5fd" stopOpacity="0.6" />
          </linearGradient>
        </defs>

        <g clipPath={`url(#gemClip-${uid})`}>
          {facets.map((f, idx) => (
            <polygon
              key={idx}
              points={f.pts}
              fill={f.fill}
              stroke="rgba(255, 240, 248, 0.24)"
              strokeWidth="0.7"
              strokeLinejoin="round"
            />
          ))}
          {/* Диагональный хрустальный перелив */}
          <path d={HEART_PATH} fill={`url(#gemSheen-${uid})`} />

          {/* Чёткий контур центрального столика кристалла */}
          <polygon
            points="100,64 70,44 46,58 52,92 74,122 100,142 126,122 148,92 154,58 130,44"
            fill="none"
            stroke="rgba(255, 255, 255, 0.36)"
            strokeWidth="0.95"
          />
        </g>

        {/* Тончайшая световая кромка без грубой обводки */}
        <path d={HEART_PATH} fill="none" stroke={`url(#gemRim-${uid})`} strokeWidth="1.4" />

        {/* Искры на вершинах огранки */}
        <g transform="translate(48 42)" className="heart-twinkle-a">
          <path d="M0 -11 L1.8 -1.8 L11 0 L1.8 1.8 L0 11 L-1.8 1.8 L-11 0 L-1.8 -1.8 Z" fill="#fff" />
        </g>
        <g transform="translate(132 44)" className="heart-twinkle-b">
          <path d="M0 -7 L1.2 -1.2 L7 0 L1.2 1.2 L0 7 L-1.2 1.2 L-7 0 L-1.2 -1.2 Z" fill="#fff6e0" />
        </g>
        <g transform="translate(100 141)" className="heart-twinkle-c">
          <path d="M0 -5.5 L1 -1 L5.5 0 L1 1 L0 5.5 L-1 1 L-5.5 0 L-1 -1 Z" fill="#e9ddff" />
        </g>
      </svg>
    );
  }

  // DEFAULT: 'crystal' — Мягкий 3D розовый кварц / жидкое бархатное стекло
  const base0 =
    mode === 'buff' ? '#ffebaa' : mode === 'debuff' ? '#b8c48b' : mode === 'fever' ? '#ffc4a3' : '#ff9bc8';
  const base1 =
    mode === 'buff' ? '#f7b73b' : mode === 'debuff' ? '#9c4e60' : mode === 'fever' ? '#ff407a' : '#e62d78';
  const base2 =
    mode === 'buff' ? '#b85b14' : mode === 'debuff' ? '#582538' : mode === 'fever' ? '#9e104b' : '#85104d';
  const base3 =
    mode === 'buff' ? '#592408' : mode === 'debuff' ? '#2c1220' : mode === 'fever' ? '#47092b' : '#3a0a2e';

  const lobeLightL =
    mode === 'buff' ? '#fff7d4' : mode === 'debuff' ? '#d2de9f' : mode === 'fever' ? '#ffd9b8' : '#ffd0e6';
  const lobeLightR =
    mode === 'buff' ? '#ffe08a' : mode === 'debuff' ? '#c28b97' : mode === 'fever' ? '#ff8fb0' : '#ff9cc8';
  const bounceLight =
    mode === 'buff' ? '#ffe599' : mode === 'debuff' ? '#9dc270' : '#c4b5fd';
  const coreLight =
    mode === 'buff' ? '#fff0b3' : mode === 'debuff' ? '#cf8c99' : mode === 'fever' ? '#ffb078' : '#ff7ab8';

  return (
    <svg
      viewBox="0 0 200 188"
      className="w-[156px] h-[146px] sm:w-[172px] sm:h-[162px] overflow-visible transition-transform duration-200 group-hover:scale-[1.035]"
    >
      <defs>
        <clipPath id={`crClip-${uid}`}>
          <path d={HEART_PATH} />
        </clipPath>

        {/* Глубокий бархатно-кварцевый объёмный градиент */}
        <radialGradient id={`crBase-${uid}`} cx="38%" cy="30%" r="78%" fx="34%" fy="24%">
          <stop offset="0%" stopColor={base0} />
          <stop offset="30%" stopColor={base1} />
          <stop offset="72%" stopColor={base2} />
          <stop offset="100%" stopColor={base3} />
        </radialGradient>

        {/* Подповерхностное свечение внутри стекла */}
        <radialGradient id={`crSub-${uid}`} cx="50%" cy="55%" r="50%">
          <stop offset="0%" stopColor={coreLight} stopOpacity="0.9" />
          <stop offset="60%" stopColor={base1} stopOpacity="0.25" />
          <stop offset="100%" stopColor={base3} stopOpacity="0" />
        </radialGradient>

        {/* Лёгкий тонкий световой кант (вписывается в glass-panel) */}
        <linearGradient id={`crRim-${uid}`} x1="10%" y1="4%" x2="90%" y2="96%">
          <stop offset="0%" stopColor="#fff2f8" stopOpacity="0.68" />
          <stop offset="36%" stopColor={base0} stopOpacity="0.14" />
          <stop offset="70%" stopColor={bounceLight} stopOpacity="0.24" />
          <stop offset="100%" stopColor={bounceLight} stopOpacity="0.62" />
        </linearGradient>

        {/* Блик шёлковой ленты вдоль левого изгиба */}
        <linearGradient id={`crSilkL-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.88" />
          <stop offset="60%" stopColor="#ffe8f3" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        <linearGradient id={`crSilkR-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        {/* Внутренний туман/блюр для настоящего 3D без жёстких границ */}
        <filter id={`crBlurSoft-${uid}`} x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="11" />
        </filter>
        <filter id={`crBlurMed-${uid}`} x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="5.5" />
        </filter>
        <filter id={`crBlurTiny-${uid}`} x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
      </defs>

      {/* Мягкая внутренняя тень/основа — без резкой обводки */}
      <g clipPath={`url(#crClip-${uid})`}>
        {/* Базовое тело кварца */}
        <path d={HEART_PATH} fill={`url(#crBase-${uid})`} />

        {/* Верхняя левая выпуклая доля (мягкий 3D свет) */}
        <ellipse
          cx="58"
          cy="48"
          rx="44"
          ry="34"
          transform="rotate(-18 58 48)"
          fill={lobeLightL}
          fillOpacity="0.52"
          filter={`url(#crBlurSoft-${uid})`}
        />

        {/* Верхняя правая выпуклая доля */}
        <ellipse
          cx="138"
          cy="50"
          rx="36"
          ry="28"
          transform="rotate(16 138 50)"
          fill={lobeLightR}
          fillOpacity="0.38"
          filter={`url(#crBlurSoft-${uid})`}
        />

        {/* Бархатная тень в ложбинке между долями — даёт ощущение объёма */}
        <ellipse
          cx="100"
          cy="44"
          rx="12"
          ry="24"
          fill={base3}
          fillOpacity="0.62"
          filter={`url(#crBlurMed-${uid})`}
        />

        {/* Сливовая виньетка по внешнему контуру (внутреннее затенение для глубины) */}
        <path
          d={HEART_PATH}
          fill="none"
          stroke={base3}
          strokeWidth="22"
          strokeOpacity="0.48"
          filter={`url(#crBlurSoft-${uid})`}
        />

        {/* Живое светящееся ядро-сердечко внутри кварца */}
        <g className="heart-core-pulse">
          <path
            d={HEART_PATH}
            transform="translate(100 100) scale(0.56) translate(-100 -94)"
            fill={`url(#crSub-${uid})`}
            filter={`url(#crBlurSoft-${uid})`}
          />
        </g>

        {/* Едва заметная шёлковая вуаль-прожилка как у натурального розового кварца */}
        <path
          d="M 22 92 C 62 72, 118 112, 178 72"
          fill="none"
          stroke="#ffe4f2"
          strokeOpacity="0.14"
          strokeWidth="12"
          strokeLinecap="round"
          filter={`url(#crBlurSoft-${uid})`}
        />
        <path
          d="M 34 114 C 78 96, 122 134, 168 102"
          fill="none"
          stroke={bounceLight}
          strokeOpacity="0.13"
          strokeWidth="9"
          strokeLinecap="round"
          filter={`url(#crBlurSoft-${uid})`}
        />

        {/* Лавандовый рефлекс от фиолетового фона вдоль правого нижнего края */}
        <path
          d="M 176 74 C 170 116, 130 148, 102 167"
          fill="none"
          stroke={bounceLight}
          strokeOpacity="0.58"
          strokeWidth="12"
          strokeLinecap="round"
          filter={`url(#crBlurSoft-${uid})`}
        />
        <path
          d="M 170 84 C 162 117, 130 144, 106 161"
          fill="none"
          stroke="#e9ddff"
          strokeOpacity="0.34"
          strokeWidth="2.5"
          strokeLinecap="round"
          filter={`url(#crBlurTiny-${uid})`}
        />

        {/* Тёплая каустика просвечивания у нижнего кончика */}
        <ellipse
          cx="96"
          cy="152"
          rx="26"
          ry="14"
          fill={base0}
          fillOpacity="0.3"
          filter={`url(#crBlurSoft-${uid})`}
        />

        {/* Органичный изогнутый стеклянный блик на левой доле (повторяет форму!) */}
        <path
          d="M 27 65 C 26 39, 44 24, 67 24 C 74 24, 80 26, 84 29"
          fill="none"
          stroke={`url(#crSilkL-${uid})`}
          strokeWidth="8.5"
          strokeLinecap="round"
          filter={`url(#crBlurMed-${uid})`}
        />
        <path
          d="M 29 58 C 30 38, 45 25, 65 24"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.72"
          strokeWidth="2.6"
          strokeLinecap="round"
          filter={`url(#crBlurTiny-${uid})`}
        />
        <circle cx="31" cy="70" r="2.6" fill="#ffffff" fillOpacity="0.48" filter={`url(#crBlurTiny-${uid})`} />

        {/* Деликатный второй блик на правой доле */}
        <path
          d="M 122 26 C 134 21, 152 24, 163 36"
          fill="none"
          stroke={`url(#crSilkR-${uid})`}
          strokeWidth="5.5"
          strokeLinecap="round"
          filter={`url(#crBlurMed-${uid})`}
        />

        {/* Нежная звёздная пыль внутри полупрозрачного кварца */}
        <circle cx="62" cy="56" r="2" fill="#ffffff" className="heart-twinkle-a" />
        <circle cx="132" cy="68" r="1.6" fill="#fff4fa" className="heart-twinkle-b" />
        <circle cx="88" cy="112" r="1.5" fill="#ffd9ec" className="heart-twinkle-c" />
        <circle cx="116" cy="94" r="1.2" fill="#ffffff" className="heart-twinkle-a" />
        <circle cx="74" cy="86" r="1.1" fill="#e9ddff" className="heart-twinkle-b" />
      </g>

      {/* Едва уловимый ювелирный стеклянный край */}
      <path d={HEART_PATH} fill="none" stroke={`url(#crRim-${uid})`} strokeWidth="1.35" />

      {/* Мягкий звёздный блик при баффе или жарком комбо */}
      {(mode === 'buff' || mode === 'fever') && (
        <g transform="translate(150 34)" className="heart-twinkle-a">
          <path
            d="M0 -11 L2.1 -2.1 L11 0 L2.1 2.1 L0 11 L-2.1 2.1 L-11 0 L-2.1 -2.1 Z"
            fill="#fff8d6"
          />
        </g>
      )}
    </svg>
  );
};
