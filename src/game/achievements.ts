/**
 * 📸 АЛЬБОМ ДОСТИЖЕНИЙ
 *
 * Каждое достижение — карточка-фотография, которая открывается при выполнении условия.
 *
 * Фото: положи файлы a1.jpg … a10.jpg в папку public/resources/achievements/
 * (после сборки они окажутся в dist/resources/achievements/).
 * Если фото нет — на карточке будет красивая заглушка с эмодзи.
 *
 * Чтобы добавить ещё достижения позже, допиши их в ACHIEVEMENTS и при необходимости увеличь ALBUM_SIZE.
 */
import type { GameState } from './types';

/** Сколько всего мест в альбоме */
export const ALBUM_SIZE = 10;

/** Каждая открытая фотография прибавляет 10 процентных пунктов к синергии. */
export const ACHIEVEMENT_SYNERGY_STEP = 0.1;

export interface AchievementDef {
  id: string;
  icon: string;
  title: string;
  description: string;
  photo?: string;
  /** Цвета заглушки, если фото нет */
  colors: [string, string];
  target: number;
  getProgress: (s: GameState) => number;
}

const upgradeOwned = (s: GameState, id: string) =>
  s.upgrades.find((u) => u.id === id)?.owned ?? 0;

const critOwned = (s: GameState, id: string) =>
  s.crits.find((c) => c.id === id)?.owned ?? 0;

const giftOwned = (s: GameState, id: string) =>
  s.gifts.find((g) => g.id === id)?.owned ? 1 : 0;

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'a1',
    icon: '🥪',
    title: 'Хочу кушать..',
    description: 'Купи улучшение «Бутерброд из Умки» 2 раза',
    photo: 'resources/achievements/a1.jpg',
    colors: ['#ffd06a', '#ff8a5c'],
    target: 2,
    getProgress: (s) => upgradeOwned(s, 'cat'),
  },
  {
    id: 'a2',
    icon: '📿',
    title: 'Браслетики',
    description: 'Купи улучшение «Парные браслеты» 7 раз',
    photo: 'resources/achievements/a2.jpg',
    colors: ['#78d6ff', '#c4b5fd'],
    target: 7,
    getProgress: (s) => upgradeOwned(s, 'tablet'),
  },
  {
    id: 'a3',
    icon: '💥',
    title: 'Блин, мы такие крутые',
    description: 'Купи улучшение «Удар по яйцам» 10 раз',
    photo: 'resources/achievements/a3.jpg',
    colors: ['#ff5c5c', '#ffb84d'],
    target: 10,
    getProgress: (s) => critOwned(s, 'c2'),
  },
  {
    id: 'a4',
    icon: '🌊',
    title: 'Любовь',
    description: 'Достигни пассивного дохода 100 сердечек/сек',
    photo: 'resources/achievements/a4.jpg',
    colors: ['#5c4ad6', '#78d6ff'],
    target: 100,
    getProgress: (s) => Math.floor(s.perSec),
  },
  {
    id: 'a5',
    icon: '👑',
    title: 'Ура, пожрали говна',
    description: 'Купи улучшение «Бутерброд из Умки» 20 раз',
    photo: 'resources/achievements/a5.jpg',
    colors: ['#ffb84d', '#ff5c9a'],
    target: 20,
    getProgress: (s) => upgradeOwned(s, 'cat'),
  },
  {
    id: 'a6',
    icon: '🌃',
    title: 'Ночька',
    description: 'Купи улучшение «Ночька» 15 раз',
    photo: 'resources/achievements/a6.jpg',
    colors: ['#3a1f6e', '#a78bfa'],
    target: 15,
    getProgress: (s) => upgradeOwned(s, 'night'),
  },
  {
    id: 'a7',
    icon: '💨',
    title: 'Реальная вонь',
    description: 'Нажми на Дмитрия Аммераханова 1 раз',
    photo: 'resources/achievements/a7.jpg',
    colors: ['#6b8e3d', '#ff5c5c'],
    target: 1,
    getProgress: (s) => s.stats.rocketsHit,
  },
  {
    id: 'a8',
    icon: '🥚',
    title: 'Яйки мы любим',
    description: 'Купи улучшение «Удар по яйцам» 15 раз',
    photo: 'resources/achievements/a8.jpg',
    colors: ['#ff4d6d', '#ffd06a'],
    target: 15,
    getProgress: (s) => critOwned(s, 'c2'),
  },
  {
    id: 'a9',
    icon: '👎',
    title: 'Дизлайк',
    description: 'Открой Подарок №4',
    photo: 'resources/achievements/a9.jpg',
    colors: ['#ff5c9a', '#8b5cf6'],
    target: 1,
    getProgress: (s) => giftOwned(s, 'g4'),
  },
  {
    id: 'a10',
    icon: '💕',
    title: 'Ыыы',
    description: 'Поймай 10 падающих сердечек',
    photo: 'resources/achievements/a10.jpg',
    colors: ['#ff5c9a', '#ffb8d4'],
    target: 10,
    getProgress: (s) => s.stats.rainCaught,
  },
];

export function getUnlockedAchievementCount(state: Pick<GameState, 'achievements'>): number {
  return ACHIEVEMENTS.filter((a) => Boolean(state.achievements[a.id])).length;
}

export function getAchievementProgress(a: AchievementDef, s: GameState) {
  const raw = Math.max(0, a.getProgress(s));
  return { current: Math.min(raw, a.target), met: raw >= a.target };
}
