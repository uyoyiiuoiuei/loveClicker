import { BlessingDef, ComboTier, GameState, HeartSkin, QuestDef } from './types';

// Каждая покупка апгрейда увеличивает силу всех СЛЕДУЮЩИХ апгрейдов на 2%.
export const SYNERGY_STEP = 0.02;

export const SAVE_KEY = 'heartClickerSave_v17';

export const DEBUFF_DURATION_MS = 20000;

/** Через сколько после покупки шестого подарка появится сюрприз с премиум подарком */
export const PREMIUM_SURPRISE_DELAY_MS = 30000;

export const LOFI_PLAYLIST = [
  'resources/sounds/lofi1.mp3',
  'resources/sounds/lofi2.mp3',
  'resources/sounds/lofi3.mp3',
];

export const HEART_SKINS: { id: HeartSkin; label: string; badge: string }[] = [
  { id: 'crystal', label: 'Кварц', badge: '🌸' },
  { id: 'gem', label: 'Огранка', badge: '💎' },
  { id: 'neon', label: 'Неон', badge: '✨' },
  { id: 'classic', label: 'Эмодзи', badge: '❤️' },
];

export const BLESSINGS: BlessingDef[] = [
  { id: 'click', icon: '⚡', title: 'Сила клика', text: 'Клик ×2 · 20 сек', mult: 2, dur: 20000 },
  { id: 'auto', icon: '🌊', title: 'Поток дохода', text: 'Доход ×2 · 25 сек', mult: 2, dur: 25000 },
  { id: 'crit', icon: '🍀', title: 'Удача', text: 'Крит ×2 · 15 сек', mult: 2, dur: 15000 },
  { id: 'click', icon: '🔥', title: 'Разогрев', text: 'Клик ×3 · 12 сек', mult: 3, dur: 12000 },
  { id: 'auto', icon: '💫', title: 'Изобилие', text: 'Доход ×3 · 15 сек', mult: 3, dur: 15000 },
  { id: 'crit', icon: '⭐', title: 'Фортуна', text: 'Крит ×2.5 · 12 сек', mult: 2.5, dur: 12000 },
];

export const COMBO_TIERS: ComboTier[] = [
  { label: 'Спокойно', mult: 1.0, minStreak: 0, color: '#ff8ab8', glow: 'rgba(255, 92, 154, 0.45)' },
  { label: 'Тепло', mult: 1.15, minStreak: 8, color: '#ff6ba6', glow: 'rgba(255, 92, 154, 0.65)' },
  { label: 'В ритме', mult: 1.3, minStreak: 18, color: '#c4b5fd', glow: 'rgba(167, 139, 250, 0.72)' },
  { label: 'Жарко!', mult: 1.5, minStreak: 32, color: '#ffd06a', glow: 'rgba(255, 208, 106, 0.78)' },
  { label: 'ОГОНЬ 🔥', mult: 2.0, minStreak: 50, color: '#ffb84d', glow: 'rgba(255, 184, 77, 0.95)' },
];

export const LOVE_NOTES: string[] = [
  'Каждая покупка апгрейда навсегда усиливает все следующие на +2% ✨',
  'Не жми на летающую ракету-фото… иначе завоняет на 20 секунд 💨',
  'Золотое сердечко 💛 исчезает через 6 секунд — успей поймать!',
  'Открытые подарки можно перечитать на полке справа в любой момент 🎁',
  'Держи ритм кликов, чтобы разогнать комбо до ×2.0 🔥',
  'Бутерброд из Умки сам себя не заработает 🥪',
  'Посиделки на качелях — классика, с которой всё начинается 🌙',
  'Помни про первый поцелуй на остановке 💋',
  'Парные браслеты приносят сердечки даже когда отдыхаешь 📿',
  'Криты умножаются на комбо и благословения — лови комбо! 💥',
  'Во время сердечного дождя 💕 лови падающие сердечки — они жирные!',
  'Совет: смотри в правую карточку — она считает самый выгодный апгрейд 💡',
  'В журнале целых 100 мини-целей — открой его по кнопке со счётчиком 📋',
  'Все задания доступны сразу: забери любую готовую награду в журнале, даже если другие не выполнены 🎯',
  'Текстуру сердца можно менять прямо под сердечком или в настройках ⚙️',
  'Говорят, после шестого подарка что-то происходит… надо подождать полминуты 👀',
];

const getUpgOwned = (s: GameState, id: string) =>
  s.upgrades.find((u) => u.id === id)?.owned ?? 0;

const getCritOwned = (s: GameState, id: string) =>
  s.crits.find((c) => c.id === id)?.owned ?? 0;

const getTotalByType = (s: GameState, type: 'click' | 'auto') =>
  s.upgrades.filter((u) => u.type === type).reduce((sum, u) => sum + u.owned, 0);

/** Считаем только обычные подарки — премиум никогда не требуется для мини-целей */
const getGiftsOwned = (s: GameState) =>
  s.gifts.filter((g) => g.owned && !g.legend).length;

const getLuckyEvents = (s: GameState) =>
  s.stats.goldCaught + s.stats.blessingsGot + s.stats.rainCaught;

// 100 мини-целей, широко разбросанных от самых первых кликов до глубокого эндгейма.
// Существующие ID q1..q50 сохранены с теми же условиями и выплатами для совместимости с сейвами.
export const QUESTS: QuestDef[] = [
  // ---------- Ранний старт ----------
  {
    id: 'q1', icon: '👆', category: 'Старт', title: 'Первый стук сердца',
    description: 'Нажми на сердечко 15 раз', target: 15, reward: 2.5,
    getProgress: (s) => s.stats.totalClicks,
  },
  {
    id: 'q2', icon: '🌙', category: 'История', title: 'Вечер на качелях',
    description: 'Купи «Посиделки на качелях» 1 раз', target: 1, reward: 4,
    getProgress: (s) => getUpgOwned(s, 'brush'),
  },
  {
    id: 'q3', icon: '📿', category: 'История', title: 'Два браслета',
    description: 'Купи «Парные браслеты» 1 раз', target: 1, reward: 6.5,
    getProgress: (s) => getUpgOwned(s, 'tablet'),
  },
  {
    id: 'q4', icon: '✨', category: 'Синергия', title: 'Искра синергии',
    description: 'Купи 3 любых апгрейда (+6%)', target: 3, reward: 9,
    getProgress: (s) => s.synergy,
  },
  {
    id: 'q5', icon: '💓', category: 'Ритм', title: 'Тёплые ладони',
    description: 'Разгони комбо до 12 кликов подряд', target: 12, reward: 12,
    getProgress: (s) => s.stats.maxCombo,
  },
  {
    id: 'q6', icon: '💋', category: 'История', title: 'Та самая остановка',
    description: 'Купи «Первый поцелуй на остановке»', target: 1, reward: 18,
    getProgress: (s) => getUpgOwned(s, 'pen'),
  },
  {
    id: 'q7', icon: '👆', category: 'Клики', title: 'Разминка пальчиков',
    description: 'Сделай 75 кликов по сердечку', target: 75, reward: 24,
    getProgress: (s) => s.stats.totalClicks,
  },
  {
    id: 'q8', icon: '🌊', category: 'Пассив', title: 'Мой пульс',
    description: 'Достигни дохода 5 сердечек/сек', target: 5, reward: 30,
    getProgress: (s) => Math.floor(s.perSec),
  },
  {
    id: 'q51', icon: '🌙', category: 'История', title: 'Пять вечеров на качелях',
    description: 'Собери 5 «Посиделок на качелях»', target: 5, reward: 35,
    getProgress: (s) => getUpgOwned(s, 'brush'),
  },
  {
    id: 'q9', icon: '💛', category: 'События', title: 'Золотая находка',
    description: 'Поймай золотое сердечко 💛', target: 1, reward: 38,
    getProgress: (s) => s.stats.goldCaught,
  },
  {
    id: 'q10', icon: '🥪', category: 'История', title: 'Перекусон из Умки',
    description: 'Купи «Бутерброд из Умки» 1 раз', target: 1, reward: 46,
    getProgress: (s) => getUpgOwned(s, 'cat'),
  },
  {
    id: 'q11', icon: '🎁', category: 'Подарок', title: 'Первый сюрприз',
    description: 'Открой Подарок №1 (2K ❤️)', target: 1, reward: 70,
    getProgress: (s) => getGiftsOwned(s),
  },
  {
    id: 'q12', icon: '🔥', category: 'Ритм', title: 'В одном ритме',
    description: 'Разгони комбо до 24 кликов подряд', target: 24, reward: 90,
    getProgress: (s) => s.stats.maxCombo,
  },
  {
    id: 'q13', icon: '🎯', category: 'Крит', title: 'Первый крит',
    description: 'Выбей первый критический клик', target: 1, reward: 110,
    getProgress: (s) => s.stats.totalCrits,
  },
  {
    id: 'q14', icon: '🍀', category: 'События', title: 'Прикосновение чуда',
    description: 'Поймай 2 любых события (💛, 💕 или ✨)', target: 2, reward: 130,
    getProgress: (s) => getLuckyEvents(s),
  },
  {
    id: 'q15', icon: '🌃', category: 'История', title: 'Первая ночька',
    description: 'Купи апгрейд «Ночька» 1 раз', target: 1, reward: 160,
    getProgress: (s) => getUpgOwned(s, 'night'),
  },
  {
    id: 'q16', icon: '💪', category: 'Сила', title: 'Крепкое объятие',
    description: 'Подними силу клика до 25 ❤️', target: 25, reward: 190,
    getProgress: (s) => Math.floor(s.perClick),
  },
  {
    id: 'q17', icon: '💜', category: 'Синергия', title: 'Химия-Химия, вся залу...',
    description: 'Собери 10 апгрейдов (+20%)', target: 10, reward: 230,
    getProgress: (s) => s.synergy,
  },
  {
    id: 'q18', icon: '📿', category: 'История', title: 'Те самые сырники',
    description: 'Собери 5 «Парных браслетов»', target: 5, reward: 280,
    getProgress: (s) => getUpgOwned(s, 'tablet'),
  },
  {
    id: 'q61', icon: '💋', category: 'История', title: 'Пять поцелуев у остановки',
    description: 'Собери 5 «Первых поцелуев на остановке»', target: 5, reward: 310,
    getProgress: (s) => getUpgOwned(s, 'pen'),
  },

  // ---------- Разгон (к 2-му и 3-му подаркам) ----------
  {
    id: 'q19', icon: '🎀', category: 'Подарок', title: 'Двойная радость',
    description: 'Открой Подарок №2 (10K ❤️)', target: 2, reward: 340,
    getProgress: (s) => getGiftsOwned(s),
  },
  {
    id: 'q20', icon: '💥', category: 'Крит', title: 'Больновато!',
    description: 'Купи «Удар по яйцам» хотя бы 1 раз', target: 1, reward: 400,
    getProgress: (s) => getCritOwned(s, 'c2'),
  },
  {
    id: 'q93', icon: '👆', category: 'Клики', title: 'Нежный марафон',
    description: 'Сделай 250 кликов по сердечку', target: 250, reward: 420,
    getProgress: (s) => s.stats.totalClicks,
  },
  {
    id: 'q21', icon: '⚡', category: 'Ритм', title: 'Сердце в огне',
    description: 'Набей комбо 50 (режим ОГОНЬ 🔥)', target: 50, reward: 500,
    getProgress: (s) => s.stats.maxCombo,
  },
  {
    id: 'q56', icon: '📿', category: 'История', title: 'Десять парных браслетов',
    description: 'Собери 10 «Парных браслетов»', target: 10, reward: 520,
    getProgress: (s) => getUpgOwned(s, 'tablet'),
  },
  {
    id: 'q22', icon: '💕', category: 'События', title: 'Первые капли',
    description: 'Поймай 5 сердечек из дождя', target: 5, reward: 600,
    getProgress: (s) => s.stats.rainCaught,
  },
  {
    id: 'q23', icon: '💞', category: 'История', title: 'Настоящее чувство',
    description: 'Купи «Сила любви» 1 раз', target: 1, reward: 700,
    getProgress: (s) => getUpgOwned(s, 'ai'),
  },
  {
    id: 'q24', icon: '🌊', category: 'Пассив', title: 'Ручеёк сердечек',
    description: 'Разгони доход до 40 сердечек/сек', target: 40, reward: 850,
    getProgress: (s) => Math.floor(s.perSec),
  },
  {
    id: 'q25', icon: '🎯', category: 'Крит', title: 'Меткая штучка',
    description: 'Подними шанс крита до 10%', target: 10, reward: 1000,
    getProgress: (s) => Math.round(s.critChance * 100),
  },
  {
    id: 'q62', icon: '💋', category: 'История', title: '8 раз то точно было!',
    description: 'Собери 8 «Первых поцелуев на остановке»', target: 8, reward: 1150,
    getProgress: (s) => getUpgOwned(s, 'pen'),
  },
  {
    id: 'q26', icon: '🥪', category: 'История', title: 'Всё равно мало!',
    description: 'Собери 5 «Бутербродов из Умки»', target: 5, reward: 1200,
    getProgress: (s) => getUpgOwned(s, 'cat'),
  },
  {
    id: 'q27', icon: '👆', category: 'Клики', title: 'Пальцы-игральцы',
    description: 'Сделай 500 кликов по сердечку', target: 500, reward: 1400,
    getProgress: (s) => s.stats.totalClicks,
  },
  {
    id: 'q70', icon: '🌃', category: 'История', title: 'Вот это пятая ночька!',
    description: 'Собери 5 апгрейдов «Ночька»', target: 5, reward: 1450,
    getProgress: (s) => getUpgOwned(s, 'night'),
  },
  {
    id: 'q28', icon: '🧭', category: 'Мастерство', title: 'Идеальная гармония',
    description: 'Купи по 3 шт. каждого из 6 апгрейдов', target: 6, reward: 1650,
    getProgress: (s) => s.upgrades.filter((u) => u.owned >= 3).length,
  },
  {
    id: 'q29', icon: '💜', category: 'Синергия', title: 'Магия синергии',
    description: 'Собери 22 апгрейда (+44%)', target: 22, reward: 1900,
    getProgress: (s) => s.synergy,
  },
  {
    id: 'q30', icon: '💝', category: 'Подарок', title: 'Козырь в рукаве',
    description: 'Открой Подарок №3 (50K ❤️)', target: 3, reward: 2300,
    getProgress: (s) => getGiftsOwned(s),
  },
  {
    id: 'q52', icon: '🌙', category: 'История', title: 'Пятнадцать посиделок',
    description: 'Собери 15 «Посиделок на качелях»', target: 15, reward: 2400,
    getProgress: (s) => getUpgOwned(s, 'brush'),
  },
  {
    id: 'q31', icon: '💥', category: 'Крит', title: 'Тяжёлая артиллерия',
    description: 'Доведи множитель крита до ×4', target: 4, reward: 2700,
    getProgress: (s) => s.critMult,
  },
  {
    id: 'q32', icon: '💛', category: 'События', title: 'Охотница за золотом',
    description: 'Поймай 3 золотых сердечка', target: 3, reward: 3100,
    getProgress: (s) => s.stats.goldCaught,
  },
  {
    id: 'q57', icon: '📿', category: 'История', title: 'Пора уже покупать коробочку..',
    description: 'Собери 15 «Парных браслетов»', target: 15, reward: 3200,
    getProgress: (s) => getUpgOwned(s, 'tablet'),
  },

  // ---------- Середина игры (к 4-му подарку) ----------
  {
    id: 'q33', icon: '🌙', category: 'История', title: 'Качели до утра',
    description: 'Собери 10 «Посиделок на качелях»', target: 10, reward: 3600,
    getProgress: (s) => getUpgOwned(s, 'brush'),
  },
  {
    id: 'q34', icon: '💪', category: 'Сила', title: 'Медвежьи объятия',
    description: 'Подними силу клика до 120 ❤️', target: 120, reward: 4200,
    getProgress: (s) => Math.floor(s.perClick),
  },
  {
    id: 'q82', icon: '👆', category: 'Мастерство', title: 'Арсенал кликера',
    description: 'Собери 25 апгрейдов клика суммарно', target: 25, reward: 4600,
    getProgress: (s) => getTotalByType(s, 'click'),
  },
  {
    id: 'q35', icon: '🎯', category: 'Крит', title: 'Снайпер любви',
    description: 'Выбей 25 критических кликов', target: 25, reward: 4800,
    getProgress: (s) => s.stats.totalCrits,
  },
  {
    id: 'q66', icon: '🥪', category: 'История', title: 'До сих пор мало!',
    description: 'Собери 10 «Бутербродов из Умки»', target: 10, reward: 4900,
    getProgress: (s) => getUpgOwned(s, 'cat'),
  },
  {
    id: 'q83', icon: '🌊', category: 'Мастерство', title: 'Фабрика нежности',
    description: 'Собери 25 пассивных апгрейдов суммарно', target: 25, reward: 5200,
    getProgress: (s) => getTotalByType(s, 'auto'),
  },
  {
    id: 'q36', icon: '💕', category: 'События', title: 'Танцы под дождём',
    description: 'Поймай 20 сердечек из дождя', target: 20, reward: 5500,
    getProgress: (s) => s.stats.rainCaught,
  },
  {
    id: 'q74', icon: '💞', category: 'История', title: 'Пять сил любви',
    description: 'Собери 5 апгрейдов «Сила любви»', target: 5, reward: 5800,
    getProgress: (s) => getUpgOwned(s, 'ai'),
  },
  {
    id: 'q86', icon: '🎯', category: 'Крит', title: 'Десять ударов по яйцам',
    description: 'Купи «Кританул» 10 раз (20% шанс)', target: 10, reward: 6200,
    getProgress: (s) => getCritOwned(s, 'c1'),
  },
  {
    id: 'q37', icon: '🌊', category: 'Пассив', title: 'Водопад сердечек',
    description: 'Разгони доход до 150 сердечек/сек', target: 150, reward: 6400,
    getProgress: (s) => Math.floor(s.perSec),
  },
  {
    id: 'q78', icon: '🧭', category: 'Мастерство', title: 'Пятёрочка по всем предметам',
    description: 'Купи по 5 шт. каждого из 6 апгрейдов', target: 6, reward: 6800,
    getProgress: (s) => s.upgrades.filter((u) => u.owned >= 5).length,
  },
  {
    id: 'q38', icon: '💖', category: 'Подарок', title: 'Я джокер',
    description: 'Открой Подарок №4 (150K ❤️)', target: 4, reward: 7500,
    getProgress: (s) => getGiftsOwned(s),
  },
  {
    id: 'q53', icon: '🌙', category: 'История', title: 'Жопа болит',
    description: 'Собери 20 «Посиделок на качелях»', target: 20, reward: 7800,
    getProgress: (s) => getUpgOwned(s, 'brush'),
  },
  {
    id: 'q39', icon: '✨', category: 'События', title: 'Любимица судьбы',
    description: 'Собери 3 благословения', target: 3, reward: 8600,
    getProgress: (s) => s.stats.blessingsGot,
  },
  {
    id: 'q71', icon: '🌃', category: 'История', title: 'Десять ночек - десять циститов',
    description: 'Собери 10 апгрейдов «Ночька»', target: 10, reward: 9200,
    getProgress: (s) => getUpgOwned(s, 'night'),
  },
  {
    id: 'q40', icon: '👆', category: 'Клики', title: 'Тысяча прикосновений',
    description: 'Сделай 1000 кликов по сердечку', target: 1000, reward: 9800,
    getProgress: (s) => s.stats.totalClicks,
  },
  {
    id: 'q41', icon: '⚡', category: 'Ритм', title: 'Я уже красный',
    description: 'Набей комбо 75 подряд', target: 75, reward: 11200,
    getProgress: (s) => s.stats.maxCombo,
  },
  {
    id: 'q42', icon: '✨', category: 'Синергия', title: 'Абсолютная химия',
    description: 'Собери 36 апгрейдов (+72%)', target: 36, reward: 12800,
    getProgress: (s) => s.synergy,
  },
  {
    id: 'q58', icon: '📿', category: 'История', title: 'Куда все это?',
    description: 'Собери 20 «Парных браслетов»', target: 20, reward: 13500,
    getProgress: (s) => getUpgOwned(s, 'tablet'),
  },
  {
    id: 'q43', icon: '💋', category: 'История', title: 'Сто поцелуев',
    description: 'Собери 12 «Первых поцелуев на остановке»', target: 12, reward: 14500,
    getProgress: (s) => getUpgOwned(s, 'pen'),
  },

  // ---------- Продвинутый этап (к 5-му и 6-му подаркам) ----------
  {
    id: 'q88', icon: '💥', category: 'Крит', title: 'Восемь ударов прям в яйца',
    description: 'Купи «Удар по яйцам» 8 раз (×6 крит)', target: 8, reward: 15500,
    getProgress: (s) => getCritOwned(s, 'c2'),
  },
  {
    id: 'q44', icon: '💋', category: 'Подарок', title: 'Теперь есть чем кликать',
    description: 'Открой Подарок №5 (400K ❤️)', target: 5, reward: 17500,
    getProgress: (s) => getGiftsOwned(s),
  },
  {
    id: 'q63', icon: '💋', category: 'История', title: 'Засосы на шее',
    description: 'Собери 15 «Первых поцелуев на остановке»', target: 15, reward: 19500,
    getProgress: (s) => getUpgOwned(s, 'pen'),
  },
  {
    id: 'q45', icon: '💥', category: 'Крит', title: 'Критическая масса',
    description: 'Выбей 75 критических кликов', target: 75, reward: 20000,
    getProgress: (s) => s.stats.totalCrits,
  },
  {
    id: 'q46', icon: '💛', category: 'События', title: 'Золотая коллекция',
    description: 'Поймай 8 золотых сердечек', target: 8, reward: 23000,
    getProgress: (s) => s.stats.goldCaught,
  },
  {
    id: 'q67', icon: '🥪', category: 'История', title: 'Достаточно, чтобы наесться',
    description: 'Собери 15 «Бутербродов из Умки»', target: 15, reward: 24500,
    getProgress: (s) => getUpgOwned(s, 'cat'),
  },
  {
    id: 'q47', icon: '🌊', category: 'Пассив', title: 'Сердечная электростанция',
    description: 'Разгони доход до 300 сердечек/сек', target: 300, reward: 26500,
    getProgress: (s) => Math.floor(s.perSec),
  },
  {
    id: 'q54', icon: '🌙', category: 'История', title: 'Хочу себе 25 качелей, но зачем?',
    description: 'Собери 25 «Посиделок на качелях»', target: 25, reward: 28000,
    getProgress: (s) => getUpgOwned(s, 'brush'),
  },
  {
    id: 'q94', icon: '👆', category: 'Клики', title: 'Мой палец  отсох',
    description: 'Сделай 2500 кликов по сердечку', target: 2500, reward: 29000,
    getProgress: (s) => s.stats.totalClicks,
  },
  {
    id: 'q48', icon: '💜', category: 'Синергия', title: 'Резонанс двоих',
    description: 'Собери 50 апгрейдов (+100%)', target: 50, reward: 31000,
    getProgress: (s) => s.synergy,
  },
  {
    id: 'q98', icon: '🔥', category: 'Ритм', title: 'Бесконечный ритм',
    description: 'Набей комбо 120 подряд', target: 120, reward: 33000,
    getProgress: (s) => s.stats.maxCombo,
  },
  {
    id: 'q75', icon: '💞', category: 'История', title: 'Много не бывает',
    description: 'Собери 10 апгрейдов «Сила любви»', target: 10, reward: 34000,
    getProgress: (s) => getUpgOwned(s, 'ai'),
  },
  {
    id: 'q87', icon: '🎯', category: 'Крит', title: 'Мастер критов',
    description: 'Купи «Кританул» 15 раз (30% шанс)', target: 15, reward: 36000,
    getProgress: (s) => getCritOwned(s, 'c1'),
  },
  {
    id: 'q96', icon: '💪', category: 'Сила', title: 'Стальное сердце',
    description: 'Подними силу клика до 500 ❤️', target: 500, reward: 38000,
    getProgress: (s) => Math.floor(s.perClick),
  },
  {
    id: 'q72', icon: '🌃', category: 'История', title: 'Стальные яйца',
    description: 'Собери 15 апгрейдов «Ночька»', target: 15, reward: 39000,
    getProgress: (s) => getUpgOwned(s, 'night'),
  },
  {
    id: 'q49', icon: '🎁', category: 'Подарок', title: 'Из моих ушей идет сперма',
    description: 'Открой Подарок #6 (1M ❤️)', target: 6, reward: 42000,
    getProgress: (s) => getGiftsOwned(s),
  },
  {
    id: 'q84', icon: '👆', category: 'Мастерство', title: 'Полсотни кликовых',
    description: 'Собери 50 апгрейдов клика суммарно', target: 50, reward: 44000,
    getProgress: (s) => getTotalByType(s, 'click'),
  },
  {
    id: 'q79', icon: '🧭', category: 'Мастерство', title: 'Почти десятка йоу',
    description: 'Купи по 10 шт. каждого из 6 апгрейдов', target: 6, reward: 45000,
    getProgress: (s) => s.upgrades.filter((u) => u.owned >= 10).length,
  },
  {
    id: 'q59', icon: '📿', category: 'История', title: 'Двадцать пять браслетов',
    description: 'Собери 25 «Парных браслетов»', target: 25, reward: 48000,
    getProgress: (s) => getUpgOwned(s, 'tablet'),
  },
  {
    id: 'q85', icon: '🌊', category: 'Мастерство', title: 'Поток сердец',
    description: 'Собери 50 пассивных апгрейдов суммарно', target: 50, reward: 52000,
    getProgress: (s) => getTotalByType(s, 'auto'),
  },

  // ---------- Эндгейм и долгие цели ----------
  {
    id: 'q64', icon: '💋', category: 'История', title: '20 поцелуев в залупу?',
    description: 'Собери 20 «Первых поцелуев на остановке»', target: 20, reward: 58000,
    getProgress: (s) => getUpgOwned(s, 'pen'),
  },
  {
    id: 'q50', icon: '👑', category: 'Мастерство', title: 'Почти легенда',
    description: 'Заработай 3M ❤️ за всё время', target: 3000000, reward: 60000,
    getProgress: (s) => Math.floor(s.stats.totalEarned),
  },
  {
    id: 'q99', icon: '💛', category: 'События', title: 'Золотой запас',
    description: 'Поймай 15 золотых сердечек 💛', target: 15, reward: 64000,
    getProgress: (s) => s.stats.goldCaught,
  },
  {
    id: 'q89', icon: '💥', category: 'Крит', title: 'Двенадцать танго',
    description: 'Купи «Удар по яйцам» 12 раз (×8 крит)', target: 12, reward: 68000,
    getProgress: (s) => getCritOwned(s, 'c2'),
  },
  {
    id: 'q90', icon: '✨', category: 'Синергия', title: 'Повелительница синергии',
    description: 'Собери 75 апгрейдов (+150%)', target: 75, reward: 72000,
    getProgress: (s) => s.synergy,
  },
  {
    id: 'q68', icon: '🥪', category: 'История', title: 'Пивное пузико как у Умки',
    description: 'Собери 20 «Бутербродов из Умки»', target: 20, reward: 78000,
    getProgress: (s) => getUpgOwned(s, 'cat'),
  },
  {
    id: 'q55', icon: '🌙', category: 'История', title: 'Это уже перебор',
    description: 'Собери 30 «Посиделок на качелях»', target: 30, reward: 85000,
    getProgress: (s) => getUpgOwned(s, 'brush'),
  },
  {
    id: 'q95', icon: '👆', category: 'Клики', title: 'Пять тысяч ударов сердца',
    description: 'Сделай 5000 кликов по сердечку', target: 5000, reward: 92000,
    getProgress: (s) => s.stats.totalClicks,
  },
  {
    id: 'q97', icon: '🌊', category: 'Пассив', title: 'Тысяча в секунду',
    description: 'Разгони доход до 1K сердечек/сек', target: 1000, reward: 96000,
    getProgress: (s) => Math.floor(s.perSec),
  },
  {
    id: 'q76', icon: '💞', category: 'История', title: 'На поражение..',
    description: 'Собери 15 апгрейдов «Сила любви»', target: 15, reward: 110000,
    getProgress: (s) => getUpgOwned(s, 'ai'),
  },
  {
    id: 'q73', icon: '🌃', category: 'История', title: 'Двадцать почек',
    description: 'Собери 20 апгрейдов «Ночька»', target: 20, reward: 120000,
    getProgress: (s) => getUpgOwned(s, 'night'),
  },
  {
    id: 'q60', icon: '📿', category: 'История', title: 'По пятнадцать на руку',
    description: 'Собери 30 «Парных браслетов»', target: 30, reward: 130000,
    getProgress: (s) => getUpgOwned(s, 'tablet'),
  },
  {
    id: 'q80', icon: '🧭', category: 'Мастерство', title: 'Пятнашка по каждому',
    description: 'Купи по 15 шт. каждого из 6 апгрейдов', target: 6, reward: 145000,
    getProgress: (s) => s.upgrades.filter((u) => u.owned >= 15).length,
  },
  {
    id: 'q91', icon: '💜', category: 'Синергия', title: 'Сотенчик!',
    description: 'Собери 100 апгрейдов (+200%)', target: 100, reward: 160000,
    getProgress: (s) => s.synergy,
  },
  {
    id: 'q65', icon: '💋', category: 'История', title: 'Ох..',
    description: 'Собери 25 «Первых поцелуев на остановке»', target: 25, reward: 165000,
    getProgress: (s) => getUpgOwned(s, 'pen'),
  },
  {
    id: 'q69', icon: '🥪', category: 'История', title: 'Двадцать пять бутербродов',
    description: 'Собери 25 «Бутербродов из Умки»', target: 25, reward: 220000,
    getProgress: (s) => getUpgOwned(s, 'cat'),
  },
  {
    id: 'q100', icon: '💎', category: 'Мастерство', title: 'Империя сердец',
    description: 'Заработай 15M ❤️ за всё время', target: 15000000, reward: 250000,
    getProgress: (s) => Math.floor(s.stats.totalEarned),
  },
  {
    id: 'q77', icon: '💞', category: 'История', title: 'Ах..',
    description: 'Собери 20 апгрейдов «Сила любви»', target: 20, reward: 320000,
    getProgress: (s) => getUpgOwned(s, 'ai'),
  },
  {
    id: 'q92', icon: '✨', category: 'Синергия', title: 'Космическая синергия',
    description: 'Собери 130 апгрейдов (+260%)', target: 130, reward: 340000,
    getProgress: (s) => s.synergy,
  },
  {
    id: 'q81', icon: '🏆', category: 'Мастерство', title: 'Двадцатка',
    description: 'Купи по 20 шт. каждого из 6 апгрейдов', target: 6, reward: 380000,
    getProgress: (s) => s.upgrades.filter((u) => u.owned >= 20).length,
  },
];

export function createInitialState(): GameState {
  return {
    score: 0,
    perClick: 1,
    perSec: 0,
    critChance: 0,
    critMult: 2,
    synergy: 0,
    buffType: null,
    buffMult: 1,
    buffUntil: 0,
    buffDuration: 20000,
    legendUnlocked: false,
    legendUnlockAt: 0,
    debuffActive: false,
    debuffUntil: 0,
    debuffMult: 0.5,
    upgrades: [
      { id: 'brush', icon: '🌙', name: 'Посиделки на качелях', desc: '+1 за клик', cost: 15, type: 'click', value: 1, owned: 0, baseCost: 15, growth: 1.45 },
      { id: 'pen', icon: '💋', name: 'Первый поцелуй на остановке', desc: '+3 за клик', cost: 120, type: 'click', value: 3, owned: 0, baseCost: 120, growth: 1.5 },
      { id: 'night', icon: '✨', name: 'Ночька', desc: '+10 за клик', cost: 800, type: 'click', value: 10, owned: 0, baseCost: 800, growth: 1.5 },
      { id: 'tablet', icon: '📿', name: 'Парные браслеты', desc: '+1 сердечко/сек', cost: 40, type: 'auto', value: 1, owned: 0, baseCost: 40, growth: 1.45 },
      { id: 'cat', icon: '🥪', name: 'Бутерброд из Умки', desc: '+4 сердечка/сек', cost: 350, type: 'auto', value: 4, owned: 0, baseCost: 350, growth: 1.5 },
      { id: 'ai', icon: '💞', name: 'Сила любви', desc: '+15 сердечек/сек', cost: 2000, type: 'auto', value: 15, owned: 0, baseCost: 2000, growth: 1.6 },
    ],
    crits: [
      { id: 'c1', icon: '🎯', name: 'Кританул', desc: '+2% шанс крита', cost: 200, type: 'chance', value: 0.02, owned: 0, baseCost: 200, growth: 1.65 },
      { id: 'c2', icon: '💥', name: 'Удар по яйцам', desc: '+0.5 к множителю крита', cost: 600, type: 'mult', value: 0.5, owned: 0, baseCost: 600, growth: 1.75 },
    ],
    gifts: [
      { id: 'g1', icon: '🎁', name: 'Подарок №1', cost: 2000, hint: 'Я знаю что ты любишь какать... (Проси у админа подарок)', owned: false, legend: false },
      { id: 'g2', icon: '🎀', name: 'Подарок №2', cost: 10000, hint: 'Угадай что там?', owned: false, legend: false },
      { id: 'g3', icon: '💝', name: 'Подарок №3', cost: 50000, hint: 'Мяу мяу.. мяу-мяуу...', owned: false, legend: false },
      { id: 'g4', icon: '💖', name: 'Подарок №4', cost: 150000, hint: 'Клоун', owned: false, legend: false },
      { id: 'g5', icon: '💖', name: 'Подарок №5', cost: 400000, hint: 'Теперь можно кликать сколько хочешь...', owned: false, legend: false },
      { id: 'g6', icon: '🎁', name: 'Подарок #6', cost: 1000000, hint: '🎵🎶🎼🎧🎤🎸🎹🥁🎷🎺🎻', owned: false, legend: false },
      { id: 'g7', icon: '👑', name: 'Премиум подарок', cost: 2500000, hint: 'Что', owned: false, legend: true },
    ],
    stats: {
      totalClicks: 0,
      totalEarned: 0,
      totalCrits: 0,
      goldCaught: 0,
      rainCaught: 0,
      blessingsGot: 0,
      rocketsHit: 0,
      maxCombo: 0,
      questsDone: 0,
    },
    claimedQuestIds: [],
    achievements: {},
    achievementsSeen: [],
    recommendMode: 'auto',
    comboEnabled: true,
    heartSkin: 'crystal',
  };
}
