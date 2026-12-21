export type UpgradeType = 'click' | 'auto';
export type CritType = 'chance' | 'mult';
export type BuffType = 'click' | 'auto' | 'crit' | null;
export type RecommendMode = 'auto' | 'click' | 'passive';
export type TabId = 'clicker' | 'shop' | 'album';
export type HeartSkin = 'crystal' | 'gem' | 'neon' | 'classic';
export type QuestCategory =
  | 'Старт'
  | 'История'
  | 'Ритм'
  | 'Клики'
  | 'Сила'
  | 'Пассив'
  | 'Синергия'
  | 'Крит'
  | 'События'
  | 'Мастерство'
  | 'Подарок';

export interface UpgradeItem {
  id: string;
  icon: string;
  name: string;
  desc: string;
  cost: number;
  type: UpgradeType;
  value: number;
  owned: number;
  baseCost: number;
  growth: number;
}

export interface CritItem {
  id: string;
  icon: string;
  name: string;
  desc: string;
  cost: number;
  type: CritType;
  value: number;
  owned: number;
  baseCost: number;
  growth: number;
}

export interface GiftItem {
  id: string;
  icon: string;
  name: string;
  cost: number;
  hint: string;
  owned: boolean;
  legend: boolean;
}

export interface GameStats {
  totalClicks: number;
  totalEarned: number;
  totalCrits: number;
  goldCaught: number;
  rainCaught: number;
  blessingsGot: number;
  rocketsHit: number;
  maxCombo: number;
  questsDone: number;
}

export interface GameState {
  score: number;
  perClick: number;
  perSec: number;
  critChance: number;
  critMult: number;
  synergy: number;
  buffType: BuffType;
  buffMult: number;
  buffUntil: number;
  buffDuration: number;
  legendUnlocked: boolean;
  /** Момент времени, когда сюрприз откроет премиум подарок (0 — не запланирован) */
  legendUnlockAt: number;
  debuffActive: boolean;
  debuffUntil: number;
  debuffMult: number;
  upgrades: UpgradeItem[];
  crits: CritItem[];
  gifts: GiftItem[];
  stats: GameStats;
  claimedQuestIds: string[];
  /** Альбом: полученные достижения (id → время получения) */
  achievements: Record<string, number>;
  /** Альбом: достижения, которые уже посмотрели (для бейджа «новое») */
  achievementsSeen: string[];
  recommendMode: RecommendMode;
  comboEnabled: boolean;
  heartSkin: HeartSkin;
}

export interface BlessingDef {
  id: 'click' | 'auto' | 'crit';
  icon: string;
  title: string;
  text: string;
  mult: number;
  dur: number;
}

export interface QuestDef {
  id: string;
  icon: string;
  category: QuestCategory;
  title: string;
  description: string;
  target: number;
  reward: number;
  getProgress: (state: GameState) => number;
}

export interface FloatingPop {
  id: number;
  x: number;
  y: number;
  text: string;
  variant: 'normal' | 'crit' | 'gold' | 'synergy' | 'debuff';
}

export interface SparkParticle {
  id: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
  size: number;
  color: string;
}

export interface PassivePopItem {
  id: number;
  text: string;
}

export interface RippleItem {
  id: number;
  isCrit: boolean;
}

export interface RainHeartItem {
  id: number;
  emoji: string;
  leftPx: number;
  durationSec: number;
  value: number;
}

export interface GoldHeartItem {
  id: number;
  x: number;
  y: number;
}

export interface ConfettiPiece {
  id: number;
  leftVw: number;
  color: string;
  durationSec: number;
  delayMs: number;
  rotateDeg: number;
}

export interface RecommendedCandidate {
  kind: 'upgrade' | 'crit';
  id: string;
  icon: string;
  name: string;
  owned?: number;
  cost: number;
  effectText: string;
  reasonTag: string;
  reasonTone: 'pink' | 'gold' | 'violet' | 'mint';
  paybackSec: number | null;
  canAfford: boolean;
  progressPct: number;
  etaSec: number | null;
  synergyBoosted?: boolean;
  scoreRank: number;
}

export interface ModalState {
  open: boolean;
  icon: string;
  title: string;
  text: string;
  btnText: string;
  tone?: 'pink' | 'gold';
  isReread?: boolean;
}

export interface ComboTier {
  label: string;
  mult: number;
  minStreak: number;
  color: string;
  glow: string;
}
