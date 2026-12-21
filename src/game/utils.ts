import { COMBO_TIERS, PREMIUM_SURPRISE_DELAY_MS, QUESTS, SAVE_KEY, SYNERGY_STEP, createInitialState } from './constants';
import { ComboTier, GameState, QuestDef, RecommendedCandidate, UpgradeItem } from './types';
import { ACHIEVEMENTS, ACHIEVEMENT_SYNERGY_STEP, getUnlockedAchievementCount } from './achievements';

export function getSynergyBonus(state: Pick<GameState, 'synergy' | 'achievements'>): number {
  return state.synergy * SYNERGY_STEP + getUnlockedAchievementCount(state) * ACHIEVEMENT_SYNERGY_STEP;
}

export function getSynergyMult(state: Pick<GameState, 'synergy' | 'achievements'>): number {
  return 1 + getSynergyBonus(state);
}

export function getUpgradeValue(u: UpgradeItem, state: Pick<GameState, 'synergy' | 'achievements'>): number {
  return u.value * getSynergyMult(state);
}

export function formatNumber(n: number, showDecimals = false): string {
  if (!Number.isFinite(n)) return '0';
  if (n >= 1e9) return (n / 1e9).toFixed(2).replace(/\.?0+$/, '') + 'B';
  if (n >= 1e6) return (n / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(2).replace(/\.?0+$/, '') + 'K';
  if (showDecimals) return parseFloat(n.toFixed(2)).toString();
  return Math.floor(n).toString();
}

export function formatETA(seconds: number | null): string {
  if (seconds === null || !Number.isFinite(seconds) || seconds < 0) return '';
  if (seconds <= 0.5) return 'сейчас';
  const s = Math.ceil(seconds);
  if (s < 60) return `~${s}с`;
  const m = Math.floor(s / 60);
  const remS = s % 60;
  if (m < 60) return remS > 0 ? `~${m}м ${remS}с` : `~${m}м`;
  const h = Math.floor(m / 60);
  const remM = m % 60;
  if (h < 24) return remM > 0 ? `~${h}ч ${remM}м` : `~${h}ч`;
  return '>1д';
}

export function getComboTier(streak: number): ComboTier {
  let current = COMBO_TIERS[0];
  for (const tier of COMBO_TIERS) {
    if (streak >= tier.minStreak) current = tier;
  }
  return current;
}

export function getNextComboTier(streak: number): ComboTier | null {
  for (const tier of COMBO_TIERS) {
    if (streak < tier.minStreak) return tier;
  }
  return null;
}

export function getActiveModifiers(state: GameState, now: number) {
  const debuffActive = state.debuffActive && state.debuffUntil > now;
  const debuff = debuffActive ? state.debuffMult : 1;
  const buffActive = Boolean(state.buffType && state.buffUntil > now);
  const clickBuff = buffActive && state.buffType === 'click' ? state.buffMult : 1;
  const autoBuff = buffActive && state.buffType === 'auto' ? state.buffMult : 1;
  const critBuff = buffActive && state.buffType === 'crit' ? state.buffMult : 1;
  return { debuffActive, debuff, buffActive, clickBuff, autoBuff, critBuff };
}

export function getReadyQuests(state: GameState): QuestDef[] {
  const claimed = new Set(state.claimedQuestIds);
  return QUESTS.filter((quest) => !claimed.has(quest.id) && quest.getProgress(state) >= quest.target);
}

export function getFeaturedQuest(state: GameState): QuestDef | null {
  return (
    getReadyQuests(state)[0] ??
    QUESTS.find((quest) => !state.claimedQuestIds.includes(quest.id)) ??
    null
  );
}

export function countAffordable(state: GameState): number {
  let count = 0;
  for (const u of state.upgrades) {
    if (state.score >= u.cost) count++;
  }
  for (const c of state.crits) {
    if (c.type === 'chance' && state.critChance >= 1) continue;
    if (state.score >= c.cost) count++;
  }
  for (const g of state.gifts) {
    if (g.owned) continue;
    if (g.legend && !state.legendUnlocked) continue;
    if (state.score >= g.cost) count++;
  }
  return count;
}

/**
 * Умный подбор рекомендованного апгрейда (эвристика времени ожидания + окупаемости).
 * Учитывает текущую синергию, реальную скорость кликов, криты и приближающиеся подарки.
 */
export function getRecommendedCandidates(
  state: GameState,
  recentCps: number,
  now: number,
  comboMult: number
): RecommendedCandidate[] {
  const { debuff, clickBuff, autoBuff, critBuff } = getActiveModifiers(state, now);
  const effCombo = state.comboEnabled ? comboMult : 1;

  // Оценочная скорость кликов игрока: если кликает активно — берём реальную, иначе комфортную базу
  const assumedCps = state.recommendMode === 'click'
    ? Math.max(3.5, recentCps)
    : Math.max(2.2, Math.min(9, recentCps > 0.4 ? recentCps : 2.6));

  const effCritChance = Math.min(1, state.critChance * critBuff);
  const expectedCritFactor = 1 + effCritChance * (state.critMult - 1);

  const clickIncomeEst = state.perClick * clickBuff * debuff * effCombo * expectedCritFactor * assumedCps;
  const passiveIncome = state.perSec * autoBuff * debuff;
  const totalIncomeEst = Math.max(1, passiveIncome + (recentCps > 0.3 ? clickIncomeEst : passiveIncome > 0 ? passiveIncome : clickIncomeEst));
  const etaIncome = passiveIncome > 0
    ? passiveIncome + (recentCps > 0.25 ? state.perClick * clickBuff * debuff * effCombo * expectedCritFactor * recentCps : 0)
    : (recentCps > 0.25 ? state.perClick * clickBuff * debuff * effCombo * expectedCritFactor * recentCps : 0);

  const list: RecommendedCandidate[] = [];

  // 1. Обычные апгрейды
  for (const u of state.upgrades) {
    if (state.recommendMode === 'click' && u.type !== 'click') continue;
    if (state.recommendMode === 'passive' && u.type !== 'auto') continue;

    const gained = getUpgradeValue(u, state);
    const deltaDps =
      u.type === 'click'
        ? gained * clickBuff * debuff * effCombo * expectedCritFactor * assumedCps
        : gained * autoBuff * debuff;

    const missing = Math.max(0, u.cost - state.score);
    const waitSec = missing / totalIncomeEst;
    const paybackSec = deltaDps > 0 ? u.cost / deltaDps : 999999;

    // Небольшой бонус за синергию +2% к будущим покупкам (дешевые быстрее разгоняют синергию)
    const synergyFactor = 0.96;
    const scoreRank = (waitSec * 1.15 + paybackSec) * synergyFactor;
    const canAfford = state.score >= u.cost;
    const progressPct = Math.min(100, (state.score / u.cost) * 100);
    const etaSec = canAfford ? 0 : etaIncome > 0 ? missing / etaIncome : null;

    let reasonTag = 'Топ выгода';
    let reasonTone: RecommendedCandidate['reasonTone'] = 'pink';
    if (canAfford) {
      reasonTag = 'Можно купить!';
      reasonTone = 'mint';
    } else if (u.type === 'auto' && state.perSec === 0 && u.cost <= 80) {
      reasonTag = 'Автодоход';
      reasonTone = 'violet';
    } else if (paybackSec < 30) {
      reasonTag = `Окуп. ${formatETA(paybackSec)}`;
      reasonTone = 'pink';
    } else if (state.synergy > 0) {
      reasonTag = `Синергия +2%`;
      reasonTone = 'violet';
    }

    list.push({
      kind: 'upgrade',
      id: u.id,
      icon: u.icon,
      name: u.name,
      owned: u.owned,
      cost: u.cost,
      effectText:
        u.type === 'click'
          ? `+${formatNumber(gained, true)} за клик`
          : `+${formatNumber(gained, true)} / сек`,
      reasonTag,
      reasonTone,
      paybackSec,
      canAfford,
      progressPct,
      etaSec,
      synergyBoosted: getSynergyBonus(state) > 0,
      scoreRank,
    });
  }

  // 2. Криты (в режимах auto и click)
  if (state.recommendMode !== 'passive') {
    for (const c of state.crits) {
      if (c.type === 'chance' && state.critChance >= 1) continue;
      // Не советуем множитель крита, пока шанс крита 0%
      if (c.type === 'mult' && state.critChance <= 0) continue;

      const baseClickDps = state.perClick * clickBuff * debuff * effCombo * assumedCps;
      const deltaDps =
        c.type === 'chance'
          ? baseClickDps * Math.min(c.value, 1 - state.critChance) * critBuff * (state.critMult - 1)
          : baseClickDps * effCritChance * c.value;

      if (deltaDps <= 0) continue;

      const missing = Math.max(0, c.cost - state.score);
      const waitSec = missing / totalIncomeEst;
      const paybackSec = c.cost / deltaDps;
      const scoreRank = waitSec * 1.15 + paybackSec;
      const canAfford = state.score >= c.cost;
      const progressPct = Math.min(100, (state.score / c.cost) * 100);
      const etaSec = canAfford ? 0 : etaIncome > 0 ? missing / etaIncome : null;

      list.push({
        kind: 'crit',
        id: c.id,
        icon: c.icon,
        name: c.name,
        owned: c.owned,
        cost: c.cost,
        effectText: c.type === 'chance' ? '+2% шанс крита' : '+0.5× урон крита',
        reasonTag: canAfford ? 'Крит готов!' : 'Мощный крит',
        reasonTone: 'gold',
        paybackSec,
        canAfford,
        progressPct,
        etaSec,
        scoreRank,
      });
    }
  }

  list.sort((a, b) => {
    // Если предмет уже можно купить и он не сильно хуже по ROI, слегка поднимаем его
    const aAdj = a.canAfford ? a.scoreRank * 0.78 : a.scoreRank;
    const bAdj = b.canAfford ? b.scoreRank * 0.78 : b.scoreRank;
    return aAdj - bAdj;
  });

  // Подарки в рекомендациях не участвуют: их можно открыть только в магазине,
  // на полке подарков или через нижнюю полосу прогресса.
  return list;
}

export function loadSavedState(): GameState {
  const base = createInitialState();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return base;
    const data = JSON.parse(raw);

    const scalarKeys = [
      'score',
      'perClick',
      'perSec',
      'critChance',
      'critMult',
      'synergy',
      'buffType',
      'buffMult',
      'buffUntil',
      'buffDuration',
      'legendUnlocked',
      'legendUnlockAt',
      'debuffActive',
      'debuffUntil',
      'recommendMode',
      'comboEnabled',
      'heartSkin',
    ] as const;

    for (const k of scalarKeys) {
      if (data[k] !== undefined && data[k] !== null) {
        (base as unknown as Record<string, unknown>)[k] = data[k];
      }
    }

    if (Array.isArray(data.upgrades)) {
      for (const s of data.upgrades) {
        const u = base.upgrades.find((x) => x.id === s.id);
        if (u) {
          if (typeof s.cost === 'number') u.cost = s.cost;
          if (typeof s.owned === 'number') u.owned = s.owned;
        }
      }
    }

    if (Array.isArray(data.crits)) {
      for (const s of data.crits) {
        const c = base.crits.find((x) => x.id === s.id);
        if (c) {
          if (typeof s.cost === 'number') c.cost = s.cost;
          if (typeof s.owned === 'number') c.owned = s.owned;
        }
      }
    }

    if (Array.isArray(data.gifts)) {
      for (const s of data.gifts) {
        const g = base.gifts.find((x) => x.id === s.id);
        if (g && typeof s.owned === 'boolean') g.owned = s.owned;
      }
    }

    if (data.stats && typeof data.stats === 'object') {
      base.stats = { ...base.stats, ...data.stats };
    }

    if (!['crystal', 'gem', 'neon', 'classic'].includes(base.heartSkin)) {
      base.heartSkin = 'crystal';
    }

    if (Array.isArray(data.claimedQuestIds)) {
      const validIds = new Set(QUESTS.map((quest) => quest.id));
      base.claimedQuestIds = Array.from(
        new Set(
          data.claimedQuestIds.filter(
            (id: unknown): id is string => typeof id === 'string' && validIds.has(id)
          )
        )
      );
    } else if (typeof data.questIndex === 'number' && Number.isFinite(data.questIndex)) {
      // Старые сохранения выдавали награды q1..qN по порядку: отмечаем уже полученные, не меняя баланс.
      const validIds = new Set(QUESTS.map((quest) => quest.id));
      const previousCount = Math.max(0, Math.min(50, Math.floor(data.questIndex)));
      base.claimedQuestIds = Array.from({ length: previousCount }, (_, i) => `q${i + 1}`).filter(
        (id) => validIds.has(id)
      );
    }
    base.stats.questsDone = base.claimedQuestIds.length;

    // Альбом достижений: берём только известные id с корректным временем
    const validAchievements = new Set(ACHIEVEMENTS.map((a) => a.id));
    base.achievements = {};
    if (data.achievements && typeof data.achievements === 'object' && !Array.isArray(data.achievements)) {
      for (const [id, at] of Object.entries(data.achievements as Record<string, unknown>)) {
        if (validAchievements.has(id) && typeof at === 'number' && Number.isFinite(at)) {
          base.achievements[id] = at;
        }
      }
    }
    base.achievementsSeen = Array.isArray(data.achievementsSeen)
      ? Array.from(
          new Set(
            (data.achievementsSeen as unknown[]).filter(
              (id): id is string => typeof id === 'string' && id in base.achievements
            )
          )
        )
      : [];

    // Миграция: шестой подарок уже куплен, а сюрприз ещё не сработал — запускаем отсчёт заново
    const sixthOwned = base.gifts.find((g) => g.id === 'g6')?.owned;
    if (sixthOwned && !base.legendUnlocked && !(base.legendUnlockAt > 0)) {
      base.legendUnlockAt = Date.now() + PREMIUM_SURPRISE_DELAY_MS;
    }
    if (base.legendUnlocked) {
      base.legendUnlockAt = 0;
    }
  } catch {
    // Игнорируем повреждённое сохранение
  }
  return base;
}

export function saveGameState(state: GameState): void {
  try {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        score: state.score,
        perClick: state.perClick,
        perSec: state.perSec,
        critChance: state.critChance,
        critMult: state.critMult,
        synergy: state.synergy,
        buffType: state.buffType,
        buffMult: state.buffMult,
        buffUntil: state.buffUntil,
        buffDuration: state.buffDuration,
        legendUnlocked: state.legendUnlocked,
        legendUnlockAt: state.legendUnlockAt,
        debuffActive: state.debuffActive,
        debuffUntil: state.debuffUntil,
        upgrades: state.upgrades.map((u) => ({ id: u.id, cost: u.cost, owned: u.owned })),
        crits: state.crits.map((c) => ({ id: c.id, cost: c.cost, owned: c.owned })),
        gifts: state.gifts.map((g) => ({ id: g.id, owned: g.owned })),
        stats: state.stats,
        claimedQuestIds: state.claimedQuestIds,
        achievements: state.achievements,
        achievementsSeen: state.achievementsSeen,
        recommendMode: state.recommendMode,
        comboEnabled: state.comboEnabled,
        heartSkin: state.heartSkin,
      })
    );
  } catch {
    // quota exceeded or private mode
  }
}
