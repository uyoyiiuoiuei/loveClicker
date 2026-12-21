import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles, Target, Gift, ListChecks } from 'lucide-react';
import { AmbientBackground } from './components/AmbientBackground';
import { GiftProgressBar } from './components/GiftProgressBar';
import { HeartStage } from './components/HeartStage';
import { LeftSidebar } from './components/LeftSidebar';
import { MysteryCountdown } from './components/MysteryCountdown';
import { Overlays } from './components/Overlays';
import { QuestsModal } from './components/QuestsModal';
import { RecommendedWidget } from './components/RecommendedWidget';
import { SettingsMenu } from './components/SettingsMenu';
import { ShopScreen } from './components/ShopScreen';
import { SurpriseReveal } from './components/SurpriseReveal';
import { AlbumScreen } from './components/AlbumScreen';
import { AchievementViewer } from './components/AchievementViewer';
import { AchievementToast } from './components/AchievementToast';
import { ACHIEVEMENTS, getAchievementProgress } from './game/achievements';
import { soundManager } from './game/audio';
import {
  BLESSINGS,
  DEBUFF_DURATION_MS,
  LOVE_NOTES,
  PREMIUM_SURPRISE_DELAY_MS,
  QUESTS,
  SAVE_KEY,
  SYNERGY_STEP,
  createInitialState,
} from './game/constants';
import {
  BlessingDef,
  ConfettiPiece,
  FloatingPop,
  GameState,
  GiftItem,
  GoldHeartItem,
  HeartSkin,
  ModalState,
  PassivePopItem,
  RainHeartItem,
  RecommendMode,
  RecommendedCandidate,
  RippleItem,
  SparkParticle,
  TabId,
} from './game/types';
import {
  countAffordable,
  formatNumber,
  getActiveModifiers,
  getComboTier,
  getFeaturedQuest,
  getReadyQuests,
  getRecommendedCandidates,
  getSynergyBonus,
  getSynergyMult,
  getUpgradeValue,
  loadSavedState,
  saveGameState,
} from './game/utils';

const COMBO_WINDOW_MS = 1900;
const CPS_WINDOW_MS = 2500;

export function App() {
  const [state, setState] = useState<GameState>(() => loadSavedState());
  const stateRef = useRef<GameState>(state);
  stateRef.current = state;

  const [activeTab, setActiveTab] = useState<TabId>('clicker');
  const [questsModalOpen, setQuestsModalOpen] = useState(false);
  const [now, setNow] = useState<number>(() => Date.now());
  const [shaking, setShaking] = useState(false);

  // Audio UI state
  const [musicOn, setMusicOn] = useState(false);
  const [sfxOn, setSfxOn] = useState(true);
  const firstInteractionDone = useRef(false);

  // Heart animation & combo state
  const heartBtnRef = useRef<HTMLButtonElement | null>(null);
  const [heartAnim, setHeartAnim] = useState<{ state: 'idle' | 'pop' | 'crit'; key: number }>({
    state: 'idle',
    key: 0,
  });
  const idleTimerRef = useRef<number | null>(null);
  const [comboStreak, setComboStreak] = useState(0);
  const comboStreakRef = useRef(0);
  const [comboDecayPct, setComboDecayPct] = useState(0);
  const lastClickAtRef = useRef<number>(0);
  const clickTimestampsRef = useRef<number[]>([]);
  const [recentCps, setRecentCps] = useState(0);

  // Rotating love note
  const [noteIdx, setNoteIdx] = useState(() => Math.floor(Math.random() * LOVE_NOTES.length));

  // Synergy pulse in shop
  const [synergyPulseKey, setSynergyPulseKey] = useState(0);

  // Visual transient effects
  const idSeqRef = useRef(1);
  const nextId = () => idSeqRef.current++;

  const [pops, setPops] = useState<FloatingPop[]>([]);
  const [sparks, setSparks] = useState<SparkParticle[]>([]);
  const [passivePops, setPassivePops] = useState<PassivePopItem[]>([]);
  const [ripples, setRipples] = useState<RippleItem[]>([]);
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);
  const [flashKey, setFlashKey] = useState(0);

  // Random events
  const [goldHeart, setGoldHeart] = useState<GoldHeartItem | null>(null);
  const goldRef = useRef<GoldHeartItem | null>(null);
  goldRef.current = goldHeart;

  const [rainHearts, setRainHearts] = useState<RainHeartItem[]>([]);
  const [rainActive, setRainActive] = useState(false);
  const rainActiveRef = useRef(false);
  const rainSpawnIntervalRef = useRef<number | null>(null);

  const [rocketActive, setRocketActive] = useState(false);
  const rocketActiveRef = useRef(false);

  const [blessingPreview, setBlessingPreview] = useState<{ def: BlessingDef; key: number } | null>(
    null
  );
  const blessingActiveRef = useRef(false);
  const blessingActivateTimerRef = useRef<number | null>(null);

  const [banner, setBanner] = useState<{ text: string; tone: 'rain' | 'rocket' | 'legend' } | null>(
    null
  );
  const bannerTimerRef = useRef<number | null>(null);

  // Modals & finale
  const [modal, setModal] = useState<ModalState>({
    open: false,
    icon: '🎁',
    title: '',
    text: '',
    btnText: 'Ура!',
  });
  const [legendFinaleOpen, setLegendFinaleOpen] = useState(false);
  const [surpriseOpen, setSurpriseOpen] = useState(false);
  const surpriseFiredRef = useRef(false);

  // 📸 Альбом достижений
  const [achievementViewerId, setAchievementViewerId] = useState<string | null>(null);
  const [achievementToasts, setAchievementToasts] = useState<string[]>([]);

  // ---------- Helpers for floating effects ----------
  const showBanner = useCallback(
    (text: string, tone: 'rain' | 'rocket' | 'legend', durationMs = 2600) => {
      if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
      setBanner({ text, tone });
      bannerTimerRef.current = window.setTimeout(() => {
        setBanner(null);
      }, durationMs);
    },
    []
  );

  const spawnPop = useCallback(
    (x: number, y: number, text: string, variant: FloatingPop['variant'] = 'normal') => {
      const id = nextId();
      setPops((prev) => [...prev.slice(-26), { id, x, y, text, variant }]);
      window.setTimeout(() => {
        setPops((prev) => prev.filter((p) => p.id !== id));
      }, 950);
    },
    []
  );

  const spawnSparks = useCallback((x: number, y: number, isCrit: boolean) => {
    const count = isCrit ? 12 : 6;
    const palette = isCrit
      ? ['#ffd06a', '#fff2b2', '#ffb84d', '#ff8ab8']
      : ['#ff5c9a', '#ff8ab8', '#ffc4dc', '#c4b5fd'];
    const batch: SparkParticle[] = Array.from({ length: count }, (_, i) => {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.55;
      const dist = (isCrit ? 52 : 34) + Math.random() * (isCrit ? 54 : 30);
      return {
        id: nextId(),
        x,
        y,
        tx: Math.cos(angle) * dist,
        ty: Math.sin(angle) * dist - 10,
        size: (isCrit ? 5 : 3.5) + Math.random() * 3.5,
        color: palette[Math.floor(Math.random() * palette.length)],
      };
    });
    const batchIds = new Set(batch.map((b) => b.id));
    setSparks((prev) => [...prev.slice(-36), ...batch]);
    window.setTimeout(() => {
      setSparks((prev) => prev.filter((s) => !batchIds.has(s.id)));
    }, 620);
  }, []);

  const spawnPassivePop = useCallback((amount: number) => {
    const id = nextId();
    const text = '+' + formatNumber(amount, true);
    setPassivePops((prev) => [...prev.slice(-5), { id, text }]);
    window.setTimeout(() => {
      setPassivePops((prev) => prev.filter((p) => p.id !== id));
    }, 1100);
  }, []);

  const spawnRipple = useCallback((isCrit: boolean) => {
    const id = nextId();
    setRipples((prev) => [...prev.slice(-5), { id, isCrit }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 580);
  }, []);

  const spawnConfetti = useCallback((count: number) => {
    const colors = ['#ff5c9a', '#ff8ab8', '#ffd06a', '#ffb84d', '#78ffa0', '#a78bfa'];
    const pieces: ConfettiPiece[] = Array.from({ length: count }, (_, i) => ({
      id: nextId(),
      leftVw: Math.random() * 100,
      color: colors[Math.floor(Math.random() * colors.length)],
      durationSec: 2 + Math.random() * 2,
      delayMs: i * 24,
      rotateDeg: Math.random() * 360,
    }));
    const pieceIds = new Set(pieces.map((p) => p.id));
    setConfetti((prev) => [...prev, ...pieces]);
    window.setTimeout(() => {
      setConfetti((prev) => prev.filter((c) => !pieceIds.has(c.id)));
    }, count * 24 + 4500);
  }, []);

  const ensureMusicStartedOnce = useCallback(() => {
    if (firstInteractionDone.current) return;
    firstInteractionDone.current = true;
    if (!soundManager.isMusicEnabled()) {
      soundManager.startMusic();
      setMusicOn(true);
    }
  }, []);

  // ---------- Audio toggles ----------
  const handleToggleMusic = useCallback(() => {
    firstInteractionDone.current = true;
    const playing = soundManager.toggleMusic();
    setMusicOn(playing);
  }, []);

  const handleToggleSfx = useCallback(() => {
    const next = !soundManager.isSfxEnabled();
    soundManager.setSfxEnabled(next);
    setSfxOn(next);
  }, []);

  const handleToggleCombo = useCallback(() => {
    setState((prev) => {
      const next = { ...prev, comboEnabled: !prev.comboEnabled };
      saveGameState(next);
      return next;
    });
  }, []);

  const handleChangeHeartSkin = useCallback((skin: HeartSkin) => {
    setState((prev) => {
      const next = { ...prev, heartSkin: skin };
      saveGameState(next);
      return next;
    });
  }, []);

  // ---------- Heart Click ----------
  const performHeartClick = useCallback(
    (clientX?: number, clientY?: number) => {
      ensureMusicStartedOnce();
      const t = Date.now();
      const s = stateRef.current;

      // Update rolling clicks/sec
      clickTimestampsRef.current.push(t);
      clickTimestampsRef.current = clickTimestampsRef.current.filter((ts) => t - ts <= CPS_WINDOW_MS);
      setRecentCps(clickTimestampsRef.current.length / (CPS_WINDOW_MS / 1000));

      // Update combo streak
      let nextStreak = 1;
      if (t - lastClickAtRef.current <= COMBO_WINDOW_MS) {
        nextStreak = comboStreakRef.current + 1;
      }
      comboStreakRef.current = nextStreak;
      lastClickAtRef.current = t;
      setComboStreak(nextStreak);
      setComboDecayPct(100);

      const tier = getComboTier(nextStreak);
      const comboMult = s.comboEnabled ? tier.mult : 1;

      const { debuff, clickBuff, critBuff } = getActiveModifiers(s, t);
      let gain = s.perClick * clickBuff * debuff * comboMult;
      const isCrit = Math.random() < Math.min(1, s.critChance * critBuff);

      if (isCrit) {
        gain = Math.max(1, Math.floor(gain * s.critMult));
        soundManager.play('crit', 0.6);
      } else {
        soundManager.play('click', 0.3);
      }

      setState((prev) => {
        const next: GameState = {
          ...prev,
          score: prev.score + gain,
          stats: {
            ...prev.stats,
            totalClicks: prev.stats.totalClicks + 1,
            totalEarned: prev.stats.totalEarned + gain,
            totalCrits: prev.stats.totalCrits + (isCrit ? 1 : 0),
            maxCombo: Math.max(prev.stats.maxCombo, nextStreak),
          },
        };
        return next;
      });

      // Animate heart
      setHeartAnim((prev) => ({ state: isCrit ? 'crit' : 'pop', key: prev.key + 1 }));
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = window.setTimeout(() => {
        setHeartAnim((prev) => ({ ...prev, state: 'idle' }));
      }, isCrit ? 340 : 180);

      spawnRipple(isCrit);

      const rect = heartBtnRef.current?.getBoundingClientRect();
      const baseX = clientX && clientX > 0 ? clientX : rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
      const baseY = clientY && clientY > 0 ? clientY : rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
      const jitterX = (Math.random() - 0.5) * 26;
      const jitterY = (Math.random() - 0.5) * 14;

      spawnPop(
        baseX + jitterX,
        baseY - 12 + jitterY,
        `${isCrit ? '💥 +' : '+'}${formatNumber(gain, true)}`,
        isCrit ? 'crit' : 'normal'
      );
      spawnSparks(baseX, baseY, isCrit);
    },
    [ensureMusicStartedOnce, spawnPop, spawnRipple, spawnSparks]
  );

  const handleHeartButtonClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      performHeartClick(e.clientX || undefined, e.clientY || undefined);
    },
    [performHeartClick]
  );

  // ---------- Buy Upgrade / Crit / Gift ----------
  const buyUpgrade = useCallback(
    (id: string, rect?: DOMRect) => {
      const s = stateRef.current;
      const target = s.upgrades.find((u) => u.id === id);
      if (!target || s.score < target.cost) return;

      ensureMusicStartedOnce();
      soundManager.play('buyUpg', 0.6);

      const gained = getUpgradeValue(target, s);
      const nextOwned = target.owned + 1;
      const nextCost = Math.ceil(target.baseCost * Math.pow(target.growth, nextOwned));

      const nextState: GameState = {
        ...s,
        score: s.score - target.cost,
        synergy: s.synergy + 1,
        perClick: target.type === 'click' ? s.perClick + gained : s.perClick,
        perSec: target.type === 'auto' ? s.perSec + gained : s.perSec,
        upgrades: s.upgrades.map((u) =>
          u.id === id ? { ...u, owned: nextOwned, cost: nextCost } : u
        ),
      };

      setState(nextState);
      saveGameState(nextState);
      setSynergyPulseKey((k) => k + 1);

      if (rect) {
        spawnPop(
          rect.left + rect.width / 2,
          rect.top + 4,
          `✨ Синергия +${Math.round(SYNERGY_STEP * 100)}%`,
          'synergy'
        );
      }
    },
    [ensureMusicStartedOnce, spawnPop]
  );

  const buyCrit = useCallback(
    (id: string, rect?: DOMRect) => {
      const s = stateRef.current;
      const target = s.crits.find((c) => c.id === id);
      if (!target || s.score < target.cost) return;
      if (target.type === 'chance' && s.critChance >= 1) return;

      ensureMusicStartedOnce();
      soundManager.play('buyUpg', 0.6);

      const nextOwned = target.owned + 1;
      const nextCost = Math.ceil(target.baseCost * Math.pow(target.growth, nextOwned));

      const nextState: GameState = {
        ...s,
        score: s.score - target.cost,
        critChance:
          target.type === 'chance' ? Math.min(1, s.critChance + target.value) : s.critChance,
        critMult: target.type === 'mult' ? s.critMult + target.value : s.critMult,
        crits: s.crits.map((c) =>
          c.id === id ? { ...c, owned: nextOwned, cost: nextCost } : c
        ),
      };

      setState(nextState);
      saveGameState(nextState);

      if (rect) {
        spawnPop(
          rect.left + rect.width / 2,
          rect.top + 4,
          target.type === 'chance' ? '💥 +2% крит!' : '💥 +0.5× урон!',
          'gold'
        );
      }
    },
    [ensureMusicStartedOnce, spawnPop]
  );

  // Взрывной момент внутри сюрприза: вспышка, тряска, конфетти
  const handleSurpriseBurst = useCallback(() => {
    setFlashKey((k) => k + 1);
    setShaking(true);
    window.setTimeout(() => setShaking(false), 620);
    spawnConfetti(120);
    soundManager.play('buyGift', 0.85);
  }, [spawnConfetti]);

  const handleClaimPremium = useCallback(() => {
    setSurpriseOpen(false);
    setState((prev) => {
      const next: GameState = { ...prev, legendUnlocked: true, legendUnlockAt: 0 };
      stateRef.current = next;
      saveGameState(next);
      return next;
    });
    spawnConfetti(70);
    showBanner('👑 Премиум подарок доступен в магазине!', 'legend', 4200);
    setActiveTab('shop');
  }, [showBanner, spawnConfetti]);

  const handleGiftAction = useCallback(
    (gift: GiftItem) => {
      ensureMusicStartedOnce();
      // Если подарок уже куплен — позволяем перечитать подсказку!
      if (gift.owned) {
        if (gift.legend) {
          setLegendFinaleOpen(true);
          return;
        }
        setModal({
          open: true,
          icon: gift.icon,
          title: gift.name,
          text: gift.hint,
          btnText: 'Понятно ❤️',
          isReread: true,
        });
        return;
      }

      const s = stateRef.current;
      if (s.score < gift.cost) return;

      soundManager.play('buyGift', 0.8);
      const isSixth = gift.id === 'g6';
      const nextState: GameState = {
        ...s,
        score: s.score - gift.cost,
        gifts: s.gifts.map((g) => (g.id === gift.id ? { ...g, owned: true } : g)),
        // Шестой подарок запускает тихий отсчёт до сюрприза с премиумом
        legendUnlockAt:
          isSixth && !s.legendUnlocked ? Date.now() + PREMIUM_SURPRISE_DELAY_MS : s.legendUnlockAt,
      };
      stateRef.current = nextState;
      setState(nextState);
      saveGameState(nextState);

      if (gift.legend) {
        spawnConfetti(140);
        window.setTimeout(() => setLegendFinaleOpen(true), 400);
        return;
      }

      spawnConfetti(isSixth ? 90 : gift.id === 'g5' ? 60 : 34);
      setModal({
        open: true,
        icon: gift.icon,
        title: `${gift.name} открыт!`,
        text: isSixth ? `${gift.hint}\n\nХотя… кажется, это ещё не конец истории.` : gift.hint,
        btnText: isSixth ? 'Так, стоп…' : 'Ура!',
        tone: isSixth ? 'gold' : 'pink',
      });
    },
    [ensureMusicStartedOnce, spawnConfetti]
  );

  const handleCloseModal = useCallback(() => {
    setModal((prev) => ({ ...prev, open: false, isReread: false }));
  }, []);

  const handleBuyCandidate = useCallback(
    (item: RecommendedCandidate, rect?: DOMRect) => {
      if (!item.canAfford) return;
      // Рекомендации предлагают только апгрейды и криты — подарки сюда не попадают.
      if (item.kind === 'upgrade') {
        buyUpgrade(item.id, rect);
      } else if (item.kind === 'crit') {
        buyCrit(item.id, rect);
      }
    },
    [buyCrit, buyUpgrade]
  );

  const handleRecommendModeChange = useCallback((mode: RecommendMode) => {
    setState((prev) => {
      const next = { ...prev, recommendMode: mode };
      saveGameState(next);
      return next;
    });
  }, []);

  // ---------- Mini-Quests: любая выполненная цель доступна без очереди ----------
  const claimQuests = useCallback(
    (ids: string[], rect?: DOMRect) => {
      const s = stateRef.current;
      const requested = new Set(ids);
      const claimed = new Set(s.claimedQuestIds);
      const ready = QUESTS.filter(
        (q) => requested.has(q.id) && !claimed.has(q.id) && q.getProgress(s) >= q.target
      );
      if (!ready.length) return;

      const reward = ready.reduce((total, q) => total + q.reward, 0);
      const claimedQuestIds = [...s.claimedQuestIds, ...ready.map((q) => q.id)];

      ensureMusicStartedOnce();
      soundManager.play('quest', 0.65);

      const nextState: GameState = {
        ...s,
        score: s.score + reward,
        claimedQuestIds,
        stats: {
          ...s.stats,
          totalEarned: s.stats.totalEarned + reward,
          questsDone: claimedQuestIds.length,
        },
      };
      stateRef.current = nextState;
      setState(nextState);
      saveGameState(nextState);

      if (rect) {
        spawnPop(rect.left + rect.width / 2, rect.top, `+${formatNumber(reward, true)} ❤️ 🎯`, 'gold');
        spawnSparks(rect.left + rect.width / 2, rect.top + rect.height / 2, true);
      }
    },
    [ensureMusicStartedOnce, spawnPop, spawnSparks]
  );

  const handleClaimQuest = useCallback(
    (id: string, rect?: DOMRect) => claimQuests([id], rect),
    [claimQuests]
  );

  const handleClaimAllQuests = useCallback(
    (rect?: DOMRect) =>
      claimQuests(getReadyQuests(stateRef.current).map((q) => q.id), rect),
    [claimQuests]
  );

  // ---------- 📸 Достижения: выдаются автоматически при выполнении условия ----------
  useEffect(() => {
    const s = stateRef.current;
    const newly = ACHIEVEMENTS.filter(
      (a) => !s.achievements[a.id] && getAchievementProgress(a, s).met
    );
    if (!newly.length) return;
    const t = Date.now();
    const achievements = { ...s.achievements };
    newly.forEach((a) => {
      achievements[a.id] = t;
    });
    const next: GameState = { ...s, achievements };
    stateRef.current = next;
    setState(next);
    saveGameState(next);
    setAchievementToasts((q) => [...q, ...newly.map((a) => a.id)]);
    soundManager.play('buyGift', 0.75);
    spawnConfetti(50);
  }, [
    state.upgrades,
    state.crits,
    state.perSec,
    state.gifts,
    state.stats.rocketsHit,
    state.stats.rainCaught,
    spawnConfetti,
  ]);

  // Уведомление висит 6 секунд, затем показывается следующее из очереди
  useEffect(() => {
    if (!achievementToasts.length) return;
    const t = window.setTimeout(() => setAchievementToasts((q) => q.slice(1)), 6000);
    return () => window.clearTimeout(t);
  }, [achievementToasts]);

  const markAchievementSeen = useCallback((id: string) => {
    setState((prev) => {
      if (prev.achievementsSeen.includes(id) || !prev.achievements[id]) return prev;
      const next: GameState = { ...prev, achievementsSeen: [...prev.achievementsSeen, id] };
      saveGameState(next);
      return next;
    });
  }, []);

  const openAchievementFromToast = useCallback(() => {
    const id = achievementToasts[0];
    setAchievementToasts((q) => q.slice(1));
    if (!id) return;
    setActiveTab('album');
    setAchievementViewerId(id);
  }, [achievementToasts]);

  // ---------- Random Events ----------
  const goldTimerRef = useRef<number | null>(null);
  const goldExpireRef = useRef<number | null>(null);

  const spawnGoldHeart = useCallback(() => {
    if (goldRef.current) return;
    const pad = 72;
    const x = pad + Math.random() * Math.max(40, window.innerWidth - pad * 2);
    const y = pad + Math.random() * Math.max(40, window.innerHeight - pad * 2 - 110);
    const item: GoldHeartItem = { id: nextId(), x, y };
    setGoldHeart(item);
    goldRef.current = item;

    if (goldExpireRef.current) window.clearTimeout(goldExpireRef.current);
    goldExpireRef.current = window.setTimeout(() => {
      if (goldRef.current?.id === item.id) {
        setGoldHeart(null);
        goldRef.current = null;
      }
    }, 6000);
  }, []);

  const handleCatchGold = useCallback(
    (item: GoldHeartItem) => {
      if (goldExpireRef.current) window.clearTimeout(goldExpireRef.current);
      setGoldHeart(null);
      goldRef.current = null;

      const s = stateRef.current;
      const bonus = Math.max(50, Math.floor(s.perSec * 30 + s.perClick * 20));
      soundManager.play('crit', 0.65);

      const nextState: GameState = {
        ...s,
        score: s.score + bonus,
        stats: {
          ...s.stats,
          totalEarned: s.stats.totalEarned + bonus,
          goldCaught: s.stats.goldCaught + 1,
        },
      };
      setState(nextState);
      saveGameState(nextState);

      spawnPop(item.x + 20, item.y, `+${formatNumber(bonus)} 💛`, 'gold');
      spawnSparks(item.x + 24, item.y + 24, true);
    },
    [spawnPop, spawnSparks]
  );

  const startRain = useCallback(() => {
    if (rainActiveRef.current) return;
    rainActiveRef.current = true;
    setRainActive(true);
    showBanner('💕 Сердечный дождь!', 'rain', 2600);
    soundManager.play('rain', 0.6);

    const s = stateRef.current;
    const perHeart = Math.max(10, Math.floor(s.perClick * 3 + s.perSec * 5));
    const endAt = Date.now() + 10000;
    const emojis = ['💖', '💕', '❤️', '💗'];

    const intervalId = window.setInterval(() => {
      if (Date.now() > endAt || !rainActiveRef.current) {
        window.clearInterval(intervalId);
        rainSpawnIntervalRef.current = null;
        return;
      }
      const id = nextId();
      const durationSec = 2.5 + Math.random() * 2;
      const rh: RainHeartItem = {
        id,
        emoji: emojis[Math.floor(Math.random() * emojis.length)],
        leftPx: 24 + Math.random() * Math.max(60, window.innerWidth - 76),
        durationSec,
        value: perHeart,
      };
      setRainHearts((prev) => [...prev, rh]);
      window.setTimeout(() => {
        setRainHearts((prev) => prev.filter((item) => item.id !== id));
      }, durationSec * 1000 + 180);
    }, 220);
    rainSpawnIntervalRef.current = intervalId;

    window.setTimeout(() => {
      rainActiveRef.current = false;
      setRainActive(false);
    }, 10500);
  }, [showBanner]);

  const handleCatchRain = useCallback(
    (item: RainHeartItem, rect: DOMRect) => {
      setRainHearts((prev) => prev.filter((x) => x.id !== item.id));
      soundManager.play('click', 0.45);
      setState((prev) => {
        const next: GameState = {
          ...prev,
          score: prev.score + item.value,
          stats: {
            ...prev.stats,
            totalEarned: prev.stats.totalEarned + item.value,
            rainCaught: prev.stats.rainCaught + 1,
          },
        };
        stateRef.current = next;
        saveGameState(next);
        return next;
      });
      spawnPop(rect.left + rect.width / 2, rect.top, `+${formatNumber(item.value)}`, 'gold');
    },
    [spawnPop]
  );

  const triggerBlessing = useCallback((force = false) => {
    const s = stateRef.current;
    if ((!force && s.buffUntil > Date.now()) || blessingActiveRef.current) return;
    const def = BLESSINGS[Math.floor(Math.random() * BLESSINGS.length)];
    blessingActiveRef.current = true;
    setBlessingPreview({ def, key: nextId() });
    soundManager.play('bless', 0.5);

    if (blessingActivateTimerRef.current) {
      window.clearTimeout(blessingActivateTimerRef.current);
    }
    blessingActivateTimerRef.current = window.setTimeout(() => {
      blessingActivateTimerRef.current = null;
      setState((prev) => {
        const next: GameState = {
          ...prev,
          buffType: def.id,
          buffMult: def.mult,
          buffUntil: Date.now() + def.dur,
          buffDuration: def.dur,
          stats: {
            ...prev.stats,
            blessingsGot: prev.stats.blessingsGot + 1,
          },
        };
        saveGameState(next);
        return next;
      });
      setBlessingPreview(null);
      blessingActiveRef.current = false;
    }, 5000);
  }, []);

  const startRocket = useCallback(() => {
    if (rocketActiveRef.current) return;
    rocketActiveRef.current = true;
    setRocketActive(true);
    showBanner('💨 ФУУУ ЗАВОНЯЛО', 'rocket', 2600);
    soundManager.play('fart', 0.6);
  }, [showBanner]);

  const handleHitRocket = useCallback(
    (rect: DOMRect) => {
      rocketActiveRef.current = false;
      setRocketActive(false);
      soundManager.play('fart', 0.7);
      setShaking(true);
      window.setTimeout(() => setShaking(false), 500);

      setState((prev) => {
        const next: GameState = {
          ...prev,
          debuffActive: true,
          debuffUntil: Date.now() + DEBUFF_DURATION_MS,
          debuffMult: 0.5,
          stats: {
            ...prev.stats,
            rocketsHit: prev.stats.rocketsHit + 1,
          },
        };
        saveGameState(next);
        return next;
      });

      spawnPop(rect.left + rect.width / 2, rect.top + 10, '💨 ВОНЬ ×0.5!', 'debuff');
    },
    [spawnPop]
  );

  const handleExpireRocket = useCallback(() => {
    rocketActiveRef.current = false;
    setRocketActive(false);
  }, []);

  // Schedule recurring random events
  useEffect(() => {
    let alive = true;
    let rainTimer = 0;
    let blessTimer = 0;
    let rocketTimer = 0;

    const scheduleGold = (isFirst = false) => {
      const delay = isFirst ? 22000 + Math.random() * 26000 : 30000 + Math.random() * 60000;
      goldTimerRef.current = window.setTimeout(() => {
        if (!alive) return;
        spawnGoldHeart();
        scheduleGold(false);
      }, delay);
    };

    const scheduleRain = () => {
      rainTimer = window.setTimeout(() => {
        if (!alive) return;
        startRain();
        scheduleRain();
      }, 90000 + Math.random() * 90000);
    };

    const scheduleBless = () => {
      blessTimer = window.setTimeout(() => {
        if (!alive) return;
        triggerBlessing(false);
        scheduleBless();
      }, 60000 + Math.random() * 90000);
    };

    const scheduleRocket = () => {
      rocketTimer = window.setTimeout(() => {
        if (!alive) return;
        startRocket();
        scheduleRocket();
      }, 90000 + Math.random() * 60000);
    };

    scheduleGold(true);
    scheduleRain();
    scheduleBless();
    scheduleRocket();

    return () => {
      alive = false;
      if (goldTimerRef.current) window.clearTimeout(goldTimerRef.current);
      if (goldExpireRef.current) window.clearTimeout(goldExpireRef.current);
      window.clearTimeout(rainTimer);
      window.clearTimeout(blessTimer);
      window.clearTimeout(rocketTimer);
    };
  }, [spawnGoldHeart, startRain, startRocket, triggerBlessing]);

  // ---------- 1s Passive Income Tick ----------
  useEffect(() => {
    const id = window.setInterval(() => {
      const t = Date.now();
      const s = stateRef.current;
      const { autoBuff, debuff } = getActiveModifiers(s, t);

      if (s.perSec > 0) {
        const gain = s.perSec * autoBuff * debuff;
        spawnPassivePop(gain);
        setState((prev) => ({
          ...prev,
          score: prev.score + gain,
          stats: {
            ...prev.stats,
            totalEarned: prev.stats.totalEarned + gain,
          },
        }));
      }

      // Clean expired buff/debuff flags
      if ((s.debuffActive && s.debuffUntil <= t) || (s.buffType && s.buffUntil <= t)) {
        setState((prev) => ({
          ...prev,
          debuffActive: prev.debuffUntil > t ? prev.debuffActive : false,
          buffType: prev.buffUntil > t ? prev.buffType : null,
          buffMult: prev.buffUntil > t ? prev.buffMult : 1,
        }));
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [spawnPassivePop]);

  // ---------- 100ms smooth UI tick (combo decay, CPS, buff bar) ----------
  useEffect(() => {
    const id = window.setInterval(() => {
      const t = Date.now();
      setNow(t);

      // Update CPS decay
      if (clickTimestampsRef.current.length > 0) {
        clickTimestampsRef.current = clickTimestampsRef.current.filter(
          (ts) => t - ts <= CPS_WINDOW_MS
        );
        setRecentCps(clickTimestampsRef.current.length / (CPS_WINDOW_MS / 1000));
      }

      // Сюрприз с премиум подарком через полминуты после шестого подарка
      const st = stateRef.current;
      if (
        !st.legendUnlocked &&
        st.legendUnlockAt > 0 &&
        t >= st.legendUnlockAt &&
        !surpriseFiredRef.current
      ) {
        surpriseFiredRef.current = true;
        setModal((m) => (m.open ? { ...m, open: false } : m));
        setLegendFinaleOpen(false);
        setSurpriseOpen(true);
        soundManager.play('bless', 0.55);
      }

      // Update combo ring decay
      if (lastClickAtRef.current > 0) {
        const elapsed = t - lastClickAtRef.current;
        if (elapsed >= COMBO_WINDOW_MS) {
          comboStreakRef.current = 0;
          setComboStreak(0);
          setComboDecayPct(0);
          lastClickAtRef.current = 0;
        } else {
          setComboDecayPct(Math.max(0, 100 - (elapsed / COMBO_WINDOW_MS) * 100));
        }
      }
    }, 100);
    return () => window.clearInterval(id);
  }, []);

  // ---------- Auto-rotate love notes every 24s ----------
  useEffect(() => {
    const id = window.setInterval(() => {
      setNoteIdx((i) => (i + 1) % LOVE_NOTES.length);
    }, 24000);
    return () => window.clearInterval(id);
  }, []);

  // ---------- Auto-save every 5s & on unload ----------
  useEffect(() => {
    const id = window.setInterval(() => saveGameState(stateRef.current), 5000);
    const onUnload = () => saveGameState(stateRef.current);
    window.addEventListener('beforeunload', onUnload);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('beforeunload', onUnload);
    };
  }, []);

  // ---------- Скрытый чит: hearts(n) в консоли или ?hearts=n в адресе ----------
  useEffect(() => {
    const w = window as unknown as { hearts?: (n?: number) => string };
    w.hearts = (n = 1000000) => {
      const amount = Number(n);
      if (!Number.isFinite(amount)) return 'Нужно число, например: hearts(1000000)';
      const s = stateRef.current;
      const next: GameState = { ...s, score: Math.max(0, s.score + amount) };
      stateRef.current = next;
      setState(next);
      saveGameState(next);
      return `❤️ Баланс: ${formatNumber(next.score)}`;
    };

    try {
      const params = new URLSearchParams(window.location.search);
      const raw = params.get('hearts');
      if (raw !== null) {
        w.hearts(Number(raw));
        // Убираем параметр из адреса, чтобы при обновлении страницы не начислялось повторно
        params.delete('hearts');
        const query = params.toString();
        window.history.replaceState(
          null,
          '',
          window.location.pathname + (query ? `?${query}` : '') + window.location.hash
        );
      }
    } catch {
      // ignore
    }

    return () => {
      delete w.hearts;
    };
  }, []);

  // ---------- Reset Save ----------
  const handleResetSave = useCallback(() => {
    const keptSkin = stateRef.current.heartSkin;
    const fresh: GameState = { ...createInitialState(), heartSkin: keptSkin };
    stateRef.current = fresh;
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      // ignore
    }
    if (goldExpireRef.current) window.clearTimeout(goldExpireRef.current);
    if (rainSpawnIntervalRef.current) {
      window.clearInterval(rainSpawnIntervalRef.current);
      rainSpawnIntervalRef.current = null;
    }
    if (blessingActivateTimerRef.current) {
      window.clearTimeout(blessingActivateTimerRef.current);
      blessingActivateTimerRef.current = null;
    }
    clickTimestampsRef.current = [];
    comboStreakRef.current = 0;
    lastClickAtRef.current = 0;
    goldRef.current = null;
    rocketActiveRef.current = false;
    blessingActiveRef.current = false;
    rainActiveRef.current = false;
    surpriseFiredRef.current = false;

    setSurpriseOpen(false);
    setState(fresh);
    setComboStreak(0);
    setComboDecayPct(0);
    setRecentCps(0);
    setGoldHeart(null);
    setRainHearts([]);
    setRainActive(false);
    setRocketActive(false);
    setBlessingPreview(null);
    setPops([]);
    setPassivePops([]);
    setQuestsModalOpen(false);
    setAchievementViewerId(null);
    setAchievementToasts([]);
    setLegendFinaleOpen(false);
    setModal((m) => ({ ...m, open: false, isLegendUnlock: false, isReread: false }));
    setActiveTab('clicker');
    showBanner('🔄 Прогресс полностью обнулён!', 'rain', 2600);
  }, [showBanner]);

  // ---------- Derived view values ----------
  const comboTier = useMemo(() => getComboTier(comboStreak), [comboStreak]);
  const { debuffActive, buffActive, autoBuff, clickBuff, critBuff, debuff } = getActiveModifiers(
    state,
    now
  );

  const recommendedList = useMemo(
    () => getRecommendedCandidates(state, recentCps, now, comboTier.mult),
    [state, recentCps, now, comboTier.mult]
  );

  const affordableCount = useMemo(() => countAffordable(state), [state]);

  // 📸 Бейдж вкладки «Альбом» — новые, ещё не просмотренные карточки
  const albumBadge = Object.keys(state.achievements).filter(
    (id) => !state.achievementsSeen.includes(id)
  ).length;
  const unlockedAchievements = ACHIEVEMENTS.filter((a) => state.achievements[a.id]);
  const toastAchievement = ACHIEVEMENTS.find((a) => a.id === achievementToasts[0]) ?? null;

  const effComboMult = state.comboEnabled ? comboTier.mult : 1;
  const expectedCritFactor = 1 + Math.min(1, state.critChance * critBuff) * (state.critMult - 1);
  const etaIncomePerSec =
    state.perSec * autoBuff * debuff +
    (recentCps > 0.25
      ? state.perClick * clickBuff * debuff * effComboMult * expectedCritFactor * recentCps
      : 0);

  const nextGift = state.gifts.find((g) => !g.owned && (!g.legend || state.legendUnlocked));
  const legendMode = Boolean(nextGift?.legend);
  const mysteryPending = state.legendUnlockAt > 0 && !state.legendUnlocked;
  const mysteryRemainingMs = Math.max(0, state.legendUnlockAt - now);
  const premiumGift = state.gifts.find((g) => g.legend);

  const liveEventLabel = rocketActive
    ? '💨 Летит ракета!'
    : rainActive
    ? '💕 Сердечный дождь!'
    : goldHeart
    ? '💛 Золотое сердце!'
    : blessingPreview
    ? `${blessingPreview.def.icon} Благословение…`
    : null;

  // Buff / Debuff pill formatting
  const buffInfo = useMemo(() => {
    if (debuffActive) {
      const remMs = Math.max(0, state.debuffUntil - now);
      return {
        text: `💨 ВОНЬ ×0.5 · ${Math.ceil(remMs / 1000)}с`,
        pct: Math.min(100, (remMs / DEBUFF_DURATION_MS) * 100),
        isDebuff: true,
      };
    }
    if (buffActive && state.buffType) {
      const remMs = Math.max(0, state.buffUntil - now);
      let label = '';
      if (state.buffType === 'click') label = `КЛИК ×${state.buffMult}`;
      else if (state.buffType === 'auto') label = `ДОХОД ×${state.buffMult}`;
      else if (state.buffType === 'crit')
        label = `КРИТ +${Math.round((state.buffMult - 1) * 100)}%`;
      return {
        text: `✨ ${label} · ${Math.ceil(remMs / 1000)}с`,
        pct: Math.min(100, (remMs / Math.max(1000, state.buffDuration || 20000)) * 100),
        isDebuff: false,
      };
    }
    return null;
  }, [buffActive, debuffActive, now, state.buffDuration, state.buffMult, state.buffType, state.buffUntil, state.debuffUntil]);

  // На главном экране сначала показываем готовую награду, затем любую незавершённую цель.
  const readyQuests = getReadyQuests(state);
  const activeQuest = getFeaturedQuest(state);
  const questProgress = activeQuest ? activeQuest.getProgress(state) : 0;
  const questReady = activeQuest ? questProgress >= activeQuest.target : false;
  const visibleGifts = state.gifts.filter((g) => !g.legend || state.legendUnlocked || g.owned);

  const synergyBonusPct = Math.round(getSynergyBonus(state) * 100);
  const synergyMult = getSynergyMult(state);
  const synergyMultStr = '×' + synergyMult.toFixed(2);

  return (
    <div className={`relative min-h-screen w-full pb-28 pt-14 sm:pt-5 px-3.5 sm:px-6 ${shaking ? 'app-shake' : ''}`}>
      <AmbientBackground
        debuffActive={debuffActive}
        buffActive={buffActive}
        feverActive={state.comboEnabled && comboTier.mult >= 1.5}
        legendMode={legendMode}
      />

      {/* Top-right Controls (Settings + Music toggle) */}
      <SettingsMenu
        musicOn={musicOn}
        sfxOn={sfxOn}
        comboEnabled={state.comboEnabled}
        heartSkin={state.heartSkin}
        onChangeHeartSkin={handleChangeHeartSkin}
        onToggleMusic={handleToggleMusic}
        onToggleSfx={handleToggleSfx}
        onToggleCombo={handleToggleCombo}
        onResetSave={handleResetSave}
      />

      {/* Main 3-column layout on Desktop (Left widgets · Center Heart/Shop · Right Recommended Upgrade) */}
      <main className="relative z-10 max-w-[1160px] mx-auto grid grid-cols-1 lg:grid-cols-[264px_minmax(0,1fr)_292px] gap-5 xl:gap-7 items-start">
        {/* LEFT SIDEBAR (Desktop) */}
        <div className="hidden lg:block sticky top-5 pt-12 2xl:pt-4">
          <LeftSidebar
            state={state}
            comboStreak={comboStreak}
            comboTier={comboTier}
            comboDecayPct={comboDecayPct}
            onClaimQuest={handleClaimQuest}
            onOpenQuestsModal={() => setQuestsModalOpen(true)}
            noteText={LOVE_NOTES[noteIdx]}
            onNextNote={() => setNoteIdx((i) => (i + 1) % LOVE_NOTES.length)}
          />
        </div>

        {/* CENTER STAGE */}
        <section className="flex flex-col items-center w-full max-w-[490px] mx-auto pt-1 sm:pt-2">
          <h1 className="font-display text-[22px] sm:text-[25px] font-black tracking-tight text-white leading-tight">
            Сердечный кликер
          </h1>
          <p className="text-xs text-[#b8a8c8] mt-0.5 mb-3.5">
            Тыкай в сердечко — фарми сердечки
          </p>

          {/* Main Score Counter */}
          <div className="relative inline-flex items-center justify-center gap-2.5 mb-2.5">
            <span
              className="text-[30px] sm:text-[34px] leading-none transition-transform duration-100"
              style={{
                transform: heartAnim.state !== 'idle' ? 'scale(1.14)' : 'scale(1)',
                filter: 'drop-shadow(0 0 12px rgba(255, 92, 154, 0.55))',
              }}
            >
              ❤️
            </span>
            <span className="font-display text-[38px] sm:text-[44px] font-black tracking-tight leading-none text-white tabular drop-shadow-[0_2px_16px_rgba(255,92,154,0.28)]">
              {formatNumber(state.score, true)}
            </span>

            {/* Floating passive income popups */}
            {passivePops.map((pp) => (
              <span key={pp.id} className="passive-pop tabular">
                {pp.text}
              </span>
            ))}
          </div>

          {/* Crisp Stat Chips */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 mb-2.5 tabular">
            <div className="px-2.5 py-1 rounded-full bg-white/[0.06] border border-[#ff8ab8]/22 text-[11.5px] text-[#d6c6e4] font-semibold">
              Клик:{' '}
              <b className="text-[#ff8ab8] font-extrabold">
                {formatNumber(state.perClick * clickBuff * debuff * effComboMult, true)}
              </b>
            </div>
            <div className="px-2.5 py-1 rounded-full bg-white/[0.06] border border-[#ff8ab8]/22 text-[11.5px] text-[#d6c6e4] font-semibold">
              В сек:{' '}
              <b className="text-[#ff8ab8] font-extrabold">
                {formatNumber(state.perSec * autoBuff * debuff, true)}
              </b>
            </div>
            <div className="px-2.5 py-1 rounded-full bg-[#ffd06a]/[0.07] border border-[#ffd06a]/28 text-[11.5px] text-[#ffe19c] font-semibold">
              Крит:{' '}
              <b className="text-[#ffd06a] font-extrabold">
                {Math.round(Math.min(1, state.critChance * critBuff) * 100)}%
              </b>{' '}
              · ×<b className="text-[#ffb84d] font-extrabold">{state.critMult.toFixed(1)}</b>
            </div>
            <div className="px-2.5 py-1 rounded-full bg-[#a78bfa]/[0.1] border border-[#a78bfa]/30 text-[11.5px] text-[#ddd6fe] font-semibold">
              <Sparkles className="w-3 h-3 inline -mt-0.5 mr-0.5 text-[#c4b5fd]" />
              <b className="text-[#c4b5fd] font-extrabold">+{synergyBonusPct}%</b>{' '}
              <span className="text-[#b8a8c8] text-[10.5px]">({synergyMultStr})</span>
            </div>
          </div>

          {/* Active Buff / Debuff Pill with countdown bar */}
          <div className="h-[30px] flex items-center justify-center mb-3 w-full">
            {buffInfo && (
              <div
                className={`relative overflow-hidden px-3.5 py-1 rounded-full text-xs font-extrabold tracking-wide border tabular ${
                  buffInfo.isDebuff
                    ? 'bg-[#ff5c5c]/16 border-[#ff5c5c]/55 text-[#ff8282] shadow-[0_0_16px_rgba(255,92,92,0.4)]'
                    : 'bg-[#ffd06a]/16 border-[#ffd06a]/55 text-[#ffd97d] shadow-[0_0_16px_rgba(255,200,60,0.4)]'
                }`}
              >
                <span className="relative z-10">{buffInfo.text}</span>
                <div
                  className="absolute left-0 bottom-0 h-[2.5px] transition-all duration-100"
                  style={{
                    width: `${buffInfo.pct}%`,
                    background: buffInfo.isDebuff ? '#ff5c5c' : '#ffd06a',
                  }}
                />
              </div>
            )}
          </div>

          {/* Tabs: Кликер | Магазин | Альбом */}
          <div className="grid grid-cols-3 gap-1.5 w-full max-w-[440px] mb-4">
            <button
              type="button"
              data-tab="clicker"
              onClick={() => setActiveTab('clicker')}
              className={`py-2.5 px-1.5 rounded-xl text-[13px] font-bold border transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'clicker'
                  ? 'bg-[#ff8ab8]/20 border-[#ff8ab8]/65 text-white shadow-[0_4px_18px_rgba(255,92,154,0.2)]'
                  : 'bg-white/[0.055] border-[#ff8ab8]/20 text-[#b8a8c8] hover:text-white hover:bg-white/[0.09]'
              }`}
            >
              ❤️ Кликер
            </button>
            <button
              type="button"
              data-tab="shop"
              onClick={() => setActiveTab('shop')}
              className={`relative py-2.5 px-1.5 rounded-xl text-[13px] font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                activeTab === 'shop'
                  ? 'bg-[#ff8ab8]/20 border-[#ff8ab8]/65 text-white shadow-[0_4px_18px_rgba(255,92,154,0.2)]'
                  : 'bg-white/[0.055] border-[#ff8ab8]/20 text-[#b8a8c8] hover:text-white hover:bg-white/[0.09]'
              }`}
            >
              <span>🛒 Магазин</span>
              {affordableCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10.5px] font-black bg-gradient-to-r from-[#ff4d8f] to-[#ff8ab8] text-white shadow-[0_0_10px_rgba(255,92,154,0.65)] tabular">
                  {affordableCount}
                </span>
              )}
            </button>
            <button
              type="button"
              data-tab="album"
              onClick={() => setActiveTab('album')}
              className={`relative py-2.5 px-1.5 rounded-xl text-[13px] font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                activeTab === 'album'
                  ? 'bg-[#ff8ab8]/20 border-[#ff8ab8]/65 text-white shadow-[0_4px_18px_rgba(255,92,154,0.2)]'
                  : 'bg-white/[0.055] border-[#ff8ab8]/20 text-[#b8a8c8] hover:text-white hover:bg-white/[0.09]'
              }`}
            >
              <span>📸 Альбом</span>
              {albumBadge > 0 && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10.5px] font-black bg-gradient-to-r from-[#ffd06a] to-[#ffb84d] text-[#2d1b3d] shadow-[0_0_10px_rgba(255,208,106,0.65)] tabular">
                  {albumBadge}
                </span>
              )}
            </button>
          </div>

          {/* Active Screen Content */}
          {activeTab === 'clicker' ? (
            <div className="w-full flex flex-col items-center">
              <HeartStage
                heartBtnRef={heartBtnRef}
                heartSkin={state.heartSkin}
                onChangeHeartSkin={handleChangeHeartSkin}
                animState={heartAnim.state}
                animKey={heartAnim.key}
                ripples={ripples}
                comboEnabled={state.comboEnabled}
                comboStreak={comboStreak}
                comboTier={comboTier}
                comboDecayPct={comboDecayPct}
                recentCps={recentCps}
                synergy={state.synergy}
                perSec={state.perSec}
                buffActive={buffActive}
                debuffActive={debuffActive}
                onHeartClick={handleHeartButtonClick}
              />

              {/* Mobile / Tablet compact widgets below the heart */}
              <div className="lg:hidden w-full max-w-[420px] mt-4 flex flex-col gap-3">
                {/* Рекомендованный апгрейд */}
                <RecommendedWidget
                  score={state.score}
                  synergyMult={synergyMult}
                  mode={state.recommendMode}
                  onModeChange={handleRecommendModeChange}
                  candidates={recommendedList}
                  onBuyCandidate={handleBuyCandidate}
                  onOpenShop={() => setActiveTab('shop')}
                  gifts={state.gifts}
                  legendUnlocked={state.legendUnlocked}
                  onGiftClick={handleGiftAction}
                  stats={state.stats}
                  liveEventLabel={liveEventLabel}
                  mysteryPending={mysteryPending}
                  compactMobile
                />

                {/* Компактная мини-цель: журнал доступен и при готовой награде */}
                {activeQuest ? (
                  <div
                    className={`rounded-2xl p-3 flex items-center justify-between gap-3 ${
                      questReady ? 'glass-panel-gold rec-ready-gold' : 'glass-panel'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xl shrink-0">{activeQuest.icon}</span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-extrabold text-[#c4b5fd]">
                          <Target className="w-3 h-3" /> Мини-цель · {activeQuest.category}
                        </div>
                        <div className="text-xs font-bold text-white truncate">
                          {activeQuest.description}
                        </div>
                        <div className="text-[10.5px] text-[#b8a8c8] tabular">
                          {formatNumber(Math.min(questProgress, activeQuest.target))} /{' '}
                          {formatNumber(activeQuest.target)} ·{' '}
                          <span className="text-[#ffd06a] font-bold">
                            +{formatNumber(activeQuest.reward, true)} ❤️
                          </span>
                        </div>
                        <button
                          type="button"
                          title="Открыть список всех мини-целей"
                          onClick={() => setQuestsModalOpen(true)}
                          className="inline-flex items-center gap-1 mt-1 text-[10px] font-bold text-[#ddd6fe] hover:text-white transition-colors cursor-pointer tabular"
                        >
                          <ListChecks className="w-3 h-3" />
                          Журнал {state.claimedQuestIds.length}/{QUESTS.length}
                          {readyQuests.length > 0 && (
                            <span className="text-[#ffd06a]">· {readyQuests.length} готово</span>
                          )}
                        </button>
                      </div>
                    </div>
                    {questReady && (
                      <button
                        type="button"
                        onClick={(e) =>
                          handleClaimQuest(activeQuest.id, e.currentTarget.getBoundingClientRect())
                        }
                        className="shrink-0 px-3 py-2 rounded-xl bg-gradient-to-r from-[#ffd06a] to-[#ffb84d] text-[#2d1b3d] text-xs font-black cursor-pointer active:scale-95"
                      >
                        Забрать
                      </button>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setQuestsModalOpen(true)}
                    className="glass-panel rounded-2xl p-3 text-xs font-bold text-[#ffd06a] cursor-pointer w-full text-left"
                  >
                    🏆 Все {QUESTS.length} мини-целей выполнены · открыть журнал
                  </button>
                )}

                {/* Компактная полка подарков на мобильном */}
                <div className="glass-panel rounded-2xl p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-wider text-[#ffd4e6]">
                      <Gift className="w-3.5 h-3.5 text-[#ff8ab8]" /> Подарки
                    </span>
                    <span className="text-[10.5px] text-[#b8a8c8] font-bold tabular">
                      {state.gifts.filter((g) => g.owned).length} / {visibleGifts.length}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {visibleGifts.map((g) => {
                      const canOpen = !g.owned && state.score >= g.cost;
                      return (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() =>
                            g.owned || canOpen ? handleGiftAction(g) : setActiveTab('shop')
                          }
                          className={`relative flex-1 min-w-[40px] h-10 rounded-xl flex items-center justify-center text-lg border cursor-pointer ${
                            g.owned
                              ? 'bg-[#78ffa0]/14 border-[#78ffa0]/50'
                              : canOpen
                              ? 'bg-[#ff5c9a]/24 border-[#ff8ab8]/80 animate-pulse'
                              : 'bg-white/[0.03] border-white/10 opacity-45'
                          }`}
                        >
                          {g.icon}
                          {g.owned && (
                            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#78ffa0] text-[#1a1020] text-[8px] font-black flex items-center justify-center">
                              ✓
                            </span>
                          )}
                        </button>
                      );
                    })}
                    {mysteryPending && (
                      <div className="flex-1 min-w-[40px] h-10 rounded-xl flex items-center justify-center text-lg border border-dashed border-[#c4b5fd]/60 bg-[#a78bfa]/14 animate-pulse">
                        ❓
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : activeTab === 'shop' ? (
            <ShopScreen
              state={state}
              synergyPulseKey={synergyPulseKey}
              topRecommended={recommendedList[0] ?? null}
              onBuyUpgrade={buyUpgrade}
              onBuyCrit={buyCrit}
              onGiftAction={handleGiftAction}
            />
          ) : (
            <AlbumScreen state={state} onOpen={setAchievementViewerId} />
          )}
        </section>

        {/* RIGHT SIDEBAR (Desktop) — Рекомендованный апгрейд + Подарки + Радар событий */}
        <div className="hidden lg:block sticky top-5 pt-12 2xl:pt-4">
          <RecommendedWidget
            score={state.score}
            synergyMult={synergyMult}
            mode={state.recommendMode}
            onModeChange={handleRecommendModeChange}
            candidates={recommendedList}
            onBuyCandidate={handleBuyCandidate}
            onOpenShop={() => setActiveTab('shop')}
            gifts={state.gifts}
            legendUnlocked={state.legendUnlocked}
            onGiftClick={handleGiftAction}
            stats={state.stats}
            liveEventLabel={liveEventLabel}
            mysteryPending={mysteryPending}
          />
        </div>
      </main>

      {/* Fixed Bottom Gift Progress Bar */}
      <GiftProgressBar
        score={state.score}
        gifts={state.gifts}
        legendUnlocked={state.legendUnlocked}
        etaIncomePerSec={etaIncomePerSec}
        onQuickOpenGift={handleGiftAction}
      />

      {/* Journal of all 50 mini-quests */}
      <QuestsModal
        open={questsModalOpen}
        state={state}
        onClose={() => setQuestsModalOpen(false)}
        onClaimQuest={handleClaimQuest}
        onClaimAll={handleClaimAllQuests}
      />

      {/* Полминуты интриги после шестого подарка */}
      {mysteryPending && !surpriseOpen && (
        <MysteryCountdown
          remainingMs={mysteryRemainingMs}
          totalMs={PREMIUM_SURPRISE_DELAY_MS}
        />
      )}

      {/* Сюрприз: открытие доступа к премиум подарку */}
      <SurpriseReveal
        open={surpriseOpen}
        priceLabel={formatNumber(premiumGift?.cost ?? 2500000)}
        onBurst={handleSurpriseBurst}
        onClaim={handleClaimPremium}
      />

      {/* 📸 Просмотр карточки достижения */}
      {achievementViewerId && unlockedAchievements.length > 0 && (
        <AchievementViewer
          items={unlockedAchievements}
          startId={achievementViewerId}
          onClose={() => setAchievementViewerId(null)}
          onSeen={markAchievementSeen}
        />
      )}

      {/* 🏆 Уведомление «Достижение получено» */}
      <AchievementToast
        achievement={toastAchievement}
        onOpen={openAchievementFromToast}
        onClose={() => setAchievementToasts((q) => q.slice(1))}
      />

      {/* Floating Effects, Random Events, Modals & Finale */}
      <Overlays
        pops={pops}
        sparks={sparks}
        goldHeart={goldHeart}
        onCatchGold={handleCatchGold}
        rainHearts={rainHearts}
        onCatchRain={handleCatchRain}
        rocketActive={rocketActive}
        onHitRocket={handleHitRocket}
        onExpireRocket={handleExpireRocket}
        blessingPreview={blessingPreview}
        banner={banner}
        modal={modal}
        onCloseModal={handleCloseModal}
        flashKey={flashKey}
        confetti={confetti}
        legendFinaleOpen={legendFinaleOpen}
        onCloseLegendFinale={() => setLegendFinaleOpen(false)}
      />
    </div>
  );
}

export default App;
