/**
 * Headless smoke test: рендерит настоящее приложение в jsdom и прогоняет
 * ключевой цикл — клики, мини-цели, настройки, сюрприз с премиумом и финал.
 * Запуск: node scripts/smoke-test.mjs
 */
import { JSDOM } from 'jsdom';
import { build } from 'esbuild';
import { mkdirSync, rmSync } from 'node:fs';

const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
  url: 'http://localhost/',
  pretendToBeVisual: true,
});

const { window } = dom;
const errors = [];
window.HTMLMediaElement.prototype.play = function () {
  return Promise.resolve();
};
window.HTMLMediaElement.prototype.pause = function () {};
window.addEventListener('error', (e) => errors.push('window error: ' + e.message));
const origError = console.error;
console.error = (...args) => {
  errors.push(args.map(String).join(' '));
  origError(...args);
};

for (const key of [
  'window',
  'document',
  'navigator',
  'HTMLElement',
  'HTMLMediaElement',
  'Node',
  'Event',
  'MouseEvent',
  'KeyboardEvent',
  'Audio',
  'localStorage',
  'requestAnimationFrame',
  'cancelAnimationFrame',
  'getComputedStyle',
]) {
  globalThis[key] = window[key];
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const harness = `
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './src/App';
import { QUESTS, createInitialState, SAVE_KEY } from './src/game/constants';
import { getReadyQuests, getRecommendedCandidates, getSynergyBonus, getSynergyMult, getUpgradeValue, loadSavedState, saveGameState } from './src/game/utils';
import { ACHIEVEMENTS, ALBUM_SIZE, getUnlockedAchievementCount } from './src/game/achievements';
const readSave = () => JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const ok = (name, cond, extra) => {
  results.push({ name, pass: !!cond, extra: extra || '' });
  if (!cond) console.log('FAIL: ' + name + (extra ? ' -> ' + extra : ''));
};
const text = () => document.body.textContent || '';
const findBtn = (label) =>
  Array.from(document.querySelectorAll('button')).find((b) =>
    (b.textContent || '').includes(label)
  );
const click = async (el) => {
  await act(async () => {
    el.dispatchEvent(new window.MouseEvent('click', { bubbles: true, clientX: 200, clientY: 300 }));
    await sleep(20);
  });
};

// --- 1. Целостность данных квестов ---
ok('ровно 100 мини-целей', QUESTS.length === 100, 'получено ' + QUESTS.length);
ok('уникальные id квестов', new Set(QUESTS.map((q) => q.id)).size === 100);
const initial = createInitialState();
ok(
  'ни одна цель не требует премиум подарок',
  QUESTS.filter((q) => q.category === 'Подарок').every((q) => q.target <= 6)
);
ok(
  'прогресс всех 100 квестов вычисляется',
  QUESTS.every((q) => Number.isFinite(q.getProgress(initial)) && q.reward > 0)
);
const oldRewards = [
  25, 40, 65, 90, 120, 180, 240, 300, 380, 460,
  700, 900, 1100, 1300, 1600, 1900, 2300, 2800, 3400, 4000,
  5000, 6000, 7000, 8500, 10000, 12000, 14000, 16500, 19000, 23000,
  27000, 31000, 36000, 42000, 48000, 55000, 64000, 75000, 86000, 98000,
  112000, 128000, 145000, 175000, 200000, 230000, 265000, 310000, 420000, 600000,
];
const questById = new Map(QUESTS.map((q) => [q.id, q]));
ok(
  'исходные 50 выплат сохранены (в 10 раз меньше)',
  oldRewards.every((orig, i) => questById.get('q' + (i + 1))?.reward === orig / 10)
);
ok(
  'много заданий на сбор апгрейдов (35+)',
  QUESTS.filter((q) => q.category === 'История').length >= 35,
  'найдено ' + QUESTS.filter((q) => q.category === 'История').length
);
ok('дробные награды не округлены', questById.get('q1')?.reward === 2.5 && questById.get('q3')?.reward === 6.5);
// Баланс возвращён к исходному
const giftCosts = initial.gifts.map((g) => g.cost);
ok('цены подарков вернулись к исходным: 2K → 100K → 2.5M',
  giftCosts.join(',') === '2000,10000,50000,150000,400000,1000000,2500000');
ok('множитель крита «Удар по яйцам» вернулся к +0.5',
  initial.crits.find((c) => c.id === 'c2')?.value === 0.5);
ok('рост цен апгрейдов вернулся к исходному',
  initial.upgrades.map((u) => u.growth).join(',') === '1.45,1.5,1.5,1.45,1.5,1.6');
ok('подсказки подарков сохранены',
  initial.gifts[0].hint.includes('какать') && initial.gifts[2].hint.includes('мяу') &&
  initial.gifts[3].hint === 'Клоун' && initial.gifts[5].hint.includes('🎵'));

// Подарки полностью исключены из рекомендаций, даже если они доступны и премиум открыт.
const giftRich = createInitialState();
giftRich.score = 3000000;
giftRich.legendUnlocked = true;
const recsRich = getRecommendedCandidates(giftRich, 6, Date.now(), 1.5);
ok('в рекомендациях нет подарков при любом балансе',
  recsRich.length > 0 && recsRich.every((r) => r.kind !== 'gift'),
  'типы: ' + recsRich.map((r) => r.kind).join(','));
const recsFresh = getRecommendedCandidates(createInitialState(), 0, Date.now(), 1);
ok('стартовые рекомендации тоже без подарков',
  recsFresh.length > 0 && recsFresh.every((r) => r.kind !== 'gift'));

// --- 2. Свежая игра: клики и первая мини-цель ---
localStorage.clear();
let container = document.getElementById('root');
let root = createRoot(container);
await act(async () => {
  root.render(React.createElement(App));
  await sleep(60);
});
ok('приложение отрисовалось', text().includes('Сердечный кликер'));

const heart = document.querySelector('button[aria-label="Кликнуть по сердечку"]');
ok('сердце кликабельно', !!heart);
ok('нет подсказки про Пробел', !text().includes('Пробел'));

// Проверка, что пробел больше НЕ тапает по сердцу (ни глобально, ни на кнопке)
await act(async () => {
  window.dispatchEvent(new window.KeyboardEvent('keydown', { code: 'Space', key: ' ', bubbles: true }));
  heart?.focus();
  const ev = new window.KeyboardEvent('keydown', { code: 'Space', key: ' ', bubbles: true, cancelable: true });
  heart?.dispatchEvent(ev);
  await sleep(30);
});
const clicksAfterSpace = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}').stats?.totalClicks || 0;
ok('пробел не тапает по сердечку', clicksAfterSpace === 0, 'clicks=' + clicksAfterSpace);

for (let i = 0; i < 20; i++) await click(heart);
ok('клик приносит сердечки (20+)', /\\b2[0-9]\\b/.test(text()), '');

await act(async () => {
  window.hearts(0); // Сохраняем баланс после кликов, чтобы сравнить точную награду.
  await sleep(20);
});
const beforeFirstReward = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}').score;
const claim = findBtn('Забрать +');
ok('первая мини-цель готова к получению', !!claim);
if (claim) await click(claim);
const firstRewardSave = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
ok('первая награда ровно 2.5 ❤️', firstRewardSave.score - beforeFirstReward === 2.5);
ok('первый квест отмечен как полученный', firstRewardSave.claimedQuestIds?.includes('q1'));
ok('готовый более поздний квест показан сразу', text().includes('Тёплые ладони'));

// --- 2.5. Скрытый чит hearts(n) ---
const scoreBeforeCheat = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}').score || 0;
await act(async () => {
  window.hearts(5000);
  await sleep(30);
});
const scoreAfterCheat = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}').score || 0;
ok(
  'hearts(5000) добавляет ровно 5000 сердечек',
  Math.abs(scoreAfterCheat - scoreBeforeCheat - 5000) < 1,
  'было ' + scoreBeforeCheat + ', стало ' + scoreAfterCheat
);
ok('чит не виден в интерфейсе', !text().includes('hearts('));

// --- 3. Настройки без тестовых событий ---
await click(document.querySelector('button[aria-label="Настройки"]'));
ok('в настройках нет проверки событий', !text().includes('Проверить события'));
ok('в настройках есть выбор текстуры', text().includes('Текстура сердца'));
await click(document.querySelector('button[aria-label="Настройки"]'));

// --- 4. Журнал из 100 целей ---
const journalBtn = Array.from(document.querySelectorAll('button')).find((b) =>
  (b.getAttribute('title') || '').includes('список всех мини-целей')
);
if (journalBtn) {
  await click(journalBtn);
  ok('журнал показывает 100 целей',
    text().includes('#100') && document.querySelectorAll('[data-quest-id]').length === 100);
  const laterQuestButton = document.querySelector('[data-quest-id="q5"] button[data-action="claim-quest"]');
  ok('можно забрать пятый квест до второго', !!laterQuestButton);
  if (laterQuestButton) {
    const before = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}').score;
    await click(laterQuestButton);
    const after = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    ok('пятый квест выдал ровно 12 ❤️', after.score - before === 12);
    ok('второй квест остался неполученным', !after.claimedQuestIds.includes('q2'));
    ok('полученное задание нельзя забрать повторно',
      !document.querySelector('[data-quest-id="q5"] button[data-action="claim-quest"]'));
  }
  const closeBtn = document.querySelector('button[aria-label="Закрыть"]');
  if (closeBtn) await click(closeBtn);
} else {
  ok('кнопка журнала найдена', false);
}

await act(async () => {
  root.unmount();
  await sleep(30);
});

// --- 4.1. Совместимость со старым последовательным сохранением ---
const legacy = { ...createInitialState(), questIndex: 3, score: 123.5 };
delete legacy.claimedQuestIds;
localStorage.setItem(SAVE_KEY, JSON.stringify(legacy));
const migrated = loadSavedState();
ok('старый questIndex переведён в ID полученных наград',
  migrated.claimedQuestIds.join(',') === 'q1,q2,q3');
ok('миграция не списывает старые сердечки', migrated.score === 123.5);
saveGameState(migrated);
ok('после сохранения полученные награды не пропадают',
  loadSavedState().claimedQuestIds.join(',') === 'q1,q2,q3');

// --- 4.2. Несколько наград готовы одновременно: любая и «Забрать все» ---
const outOfOrder = createInitialState();
outOfOrder.score = 100;
outOfOrder.stats.totalClicks = 75;
outOfOrder.stats.maxCombo = 24;
outOfOrder.upgrades[0].owned = 1;
localStorage.setItem(SAVE_KEY, JSON.stringify(outOfOrder));
container = document.getElementById('root');
root = createRoot(container);
await act(async () => {
  root.render(React.createElement(App));
  await sleep(60);
});
const mobileJournal = document.querySelector('main section button[title="Открыть список всех мини-целей"]');
ok('журнал доступен на мобильном при готовой награде', !!mobileJournal);
if (mobileJournal) await click(mobileJournal);
ok('в журнале показаны все готовые награды', text().includes('Забрать все (5)'));

const q12Button = document.querySelector('[data-quest-id="q12"] button[data-action="claim-quest"]');
ok('поздний квест №12 доступен независимо от №1', !!q12Button);
if (q12Button) await click(q12Button);
let outOfOrderSave = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
ok('квест №12 выдал ровно 90 ❤️', outOfOrderSave.score === 190);
ok('получен только выбранный квест',
  outOfOrderSave.claimedQuestIds?.join(',') === 'q12' && outOfOrderSave.stats.questsDone === 1);

const q7Button = document.querySelector('[data-quest-id="q7"] button[data-action="claim-quest"]');
if (q7Button) await click(q7Button);
outOfOrderSave = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
ok('другой квест можно забрать вне порядка',
  outOfOrderSave.claimedQuestIds?.join(',') === 'q12,q7' && outOfOrderSave.score === 214);

const readyToCollect = getReadyQuests(loadSavedState());
const expectedBatchReward = readyToCollect.reduce((sum, q) => sum + q.reward, 0);
const claimAll = findBtn('Забрать все');
if (claimAll) await click(claimAll);
const afterBatch = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
ok('Забрать все выдаёт сумму только готовых наград',
  afterBatch.score === outOfOrderSave.score + expectedBatchReward &&
  afterBatch.claimedQuestIds.length === 5);
ok('все выданные награды учтены в статистике', afterBatch.stats.questsDone === 5);
ok('квесты без прогресса остаются доступными позже',
  !afterBatch.claimedQuestIds.includes('q3'));

await act(async () => {
  root.unmount();
  await sleep(30);
});
ok('после перезагрузки награды сохраняются', loadSavedState().claimedQuestIds.length === 5);

// --- 4.3. 📸 Альбом достижений ---
ok('в альбоме 10 мест и все 10 достижений заполнены', ALBUM_SIZE === 10 && ACHIEVEMENTS.length === 10);
const expectedTitles = [
  'Хочу кушать..',
  'Браслетики',
  'Блин, мы такие крутые',
  'Любовь',
  'Ура, пожрали говна',
  'Ночька',
  'Реальная вонь',
  'Яйки мы любим',
  'Дизлайк',
  'Ыыы',
];
ok('названия всех 10 достижений совпадают',
  ACHIEVEMENTS.map((a) => a.title).join('|') === expectedTitles.join('|'));
const synergySeed = createInitialState();
ok('на старте синергия x1.00', getSynergyMult(synergySeed) === 1);
synergySeed.achievements = { a1: Date.now(), a2: Date.now(), unused: Date.now() };
ok('каждое реальное фото добавляет 10% синергии',
  getUnlockedAchievementCount(synergySeed) === 2 &&
  Math.round(getSynergyBonus(synergySeed) * 100) === 20 &&
  getSynergyMult(synergySeed) === 1.2);
synergySeed.synergy = 5;
ok('фото суммируются с обычной синергией +2% за апгрейд',
  Math.abs(getSynergyMult(synergySeed) - 1.3) < 0.000001);
ok('значение следующего апгрейда учитывает бонус фото',
  Math.abs(getUpgradeValue(synergySeed.upgrades[0], synergySeed) - 1.3) < 0.000001);
const achSeed = createInitialState();
achSeed.score = 1500;
achSeed.upgrades = achSeed.upgrades.map((u) =>
  u.id === 'cat' ? { ...u, owned: 2 } : u.id === 'tablet' ? { ...u, owned: 7 } : u
);
achSeed.perSec = 50;
localStorage.setItem(SAVE_KEY, JSON.stringify(achSeed));
container = document.getElementById('root');
root = createRoot(container);
await act(async () => {
  root.render(React.createElement(App));
  await sleep(80);
});
let achSave = readSave();
ok('достижения 1 и 2 выданы автоматически',
  !!achSave.achievements?.a1 && !!achSave.achievements?.a2);
ok('невыполненные достижения не выданы',
  !achSave.achievements?.a3 && !achSave.achievements?.a4 && !achSave.achievements?.a5 &&
  !achSave.achievements?.a6 && !achSave.achievements?.a7 && !achSave.achievements?.a8 &&
  !achSave.achievements?.a9 && !achSave.achievements?.a10);
ok('два открытых фото дают +20% к синергии без повторной покупки',
  getSynergyMult(loadSavedState()) === 1.2);
ok('рекомендация тоже учитывает фото',
  getRecommendedCandidates(loadSavedState(), 1, Date.now(), 1).some(
    (r) => r.kind === 'upgrade' && r.id === 'brush' && r.effectText.includes('+1.2') && r.synergyBoosted
  ));
ok('показано уведомление о достижении', !!document.querySelector('[data-testid="achievement-toast"]'));
ok('бейдж вкладки показывает 2 новых', (document.querySelector('[data-tab="album"]')?.textContent || '').includes('2'));

await click(document.querySelector('[data-tab="album"]'));
ok('альбом показывает 10 карточек', document.querySelectorAll('[data-achievement-slot]').length === 10);
ok('2 открыты, 8 закрыты, 0 пустых',
  document.querySelectorAll('[data-state="unlocked"]').length === 2 &&
  document.querySelectorAll('[data-state="locked"]').length === 8 &&
  document.querySelectorAll('[data-state="empty"]').length === 0);
ok('альбом показывает бонус +10% за фото и суммарные +20%',
  (document.querySelector('main section')?.textContent || '').includes('Каждое фото даёт +10% к синергии. Бонус альбома: +20%'));
ok('у открытой карточки нет строки с датой получения',
  !(document.querySelector('[data-achievement-slot="a1"]')?.textContent || '').includes('Получено'));
ok('закрытая карточка показывает прогресс',
  (document.querySelector('[data-achievement-slot="a4"]')?.textContent || '').includes('50 / 100'));
const lockedCards = Array.from(document.querySelectorAll('[data-state="locked"]'));
const emojiRe = /\\p{Extended_Pictographic}/u;
ok('на закрытых карточках нет эмодзи — только замочек',
  lockedCards.length === 8 &&
  lockedCards.every((el) => !emojiRe.test(el.textContent || '')) &&
  lockedCards.every((el) => el.querySelector('svg.lucide-lock')));

const a1Card = document.querySelector('[data-achievement-slot="a1"]');
if (a1Card) await click(a1Card);
ok('карточка открывается крупно', !!document.querySelector('[data-testid="achievement-viewer"]'));
ok('в просмотре нет даты, указан бонус синергии',
  !(document.querySelector('[data-testid="achievement-viewer"]')?.textContent || '').includes('Получено') &&
  (document.querySelector('[data-testid="achievement-viewer"]')?.textContent || '').includes('+10% к синергии'));
await act(async () => { await sleep(30); });
ok('после просмотра карточка отмечена', readSave().achievementsSeen?.includes('a1'));
const closeAch = document.querySelector('[data-testid="achievement-viewer"] button[aria-label="Закрыть"]');
if (closeAch) await click(closeAch);
ok('просмотр закрывается', !document.querySelector('[data-testid="achievement-viewer"]'));
await click(document.querySelector('[data-tab="shop"]'));
ok('магазин показывает общий бонус с фотографиями',
  (document.querySelector('main section')?.textContent || '').includes('Синергия +20%') &&
  (document.querySelector('main section')?.textContent || '').includes('Фото в альбоме: +20%'));
const brushCard = Array.from(document.querySelectorAll('main section button')).find(
  (el) => (el.textContent || '').includes('Посиделки на качелях')
);
ok('покупка апгрейда доступна при открытых фото', !!brushCard && !brushCard.disabled);
if (brushCard) await click(brushCard);
const afterPhotoPurchase = loadSavedState();
ok('реальная покупка дала +1.2 за клик, а не +1',
  Math.abs(afterPhotoPurchase.perClick - 2.2) < 0.000001);
ok('после покупки синергия стала +22%',
  Math.abs(getSynergyMult(afterPhotoPurchase) - 1.22) < 0.000001 &&
  (document.querySelector('main section')?.textContent || '').includes('Синергия +22%'));
await act(async () => {
  root.unmount();
  await sleep(30);
});
ok('достижения сохраняются после перезагрузки', Object.keys(loadSavedState().achievements).length === 2);
ok('бонус фотографий сохраняется после перезагрузки',
  Math.abs(getSynergyMult(loadSavedState()) - 1.22) < 0.000001);

// Получение фото во время игры: бонус должен появиться сразу после нужной покупки.
const oneSandwich = createInitialState();
oneSandwich.score = 5000;
oneSandwich.synergy = 1;
oneSandwich.perSec = 4;
oneSandwich.upgrades = oneSandwich.upgrades.map((u) =>
  u.id === 'cat' ? { ...u, owned: 1, cost: 525 } : u
);
localStorage.setItem(SAVE_KEY, JSON.stringify(oneSandwich));
container = document.getElementById('root');
root = createRoot(container);
await act(async () => {
  root.render(React.createElement(App));
  await sleep(50);
});
await click(document.querySelector('[data-tab="shop"]'));
const secondSandwich = Array.from(document.querySelectorAll('main section button')).find(
  (el) => (el.textContent || '').includes('Бутерброд из Умки')
);
ok('второй бутерброд доступен для покупки', !!secondSandwich && !secondSandwich.disabled);
if (secondSandwich) await click(secondSandwich);
const earnedPhoto = loadSavedState();
ok('при покупке второго бутерброда автоматически открывается фото',
  !!earnedPhoto.achievements.a1);
ok('новое фото сразу даёт +10% сверх синергии двух апгрейдов',
  Math.abs(getSynergyMult(earnedPhoto) - 1.14) < 0.000001 &&
  (document.querySelector('main section')?.textContent || '').includes('Синергия +14%'));
const nextBrush = Array.from(document.querySelectorAll('main section button')).find(
  (el) => (el.textContent || '').includes('Посиделки на качелях')
);
if (nextBrush) await click(nextBrush);
ok('следующая покупка уже усилена новым фото',
  Math.abs(loadSavedState().perClick - 2.14) < 0.000001);
await act(async () => {
  root.unmount();
  await sleep(30);
});

// Проверка условий новых достижений a6..a10 (ночька, ракета/Дмитрий Аммераханов, яйки 15, подарок №4, 10 падающих сердечек)
const newAchSeed = createInitialState();
newAchSeed.score = 300000;
newAchSeed.upgrades = newAchSeed.upgrades.map((u) => (u.id === 'night' ? { ...u, owned: 15 } : u));
newAchSeed.crits = newAchSeed.crits.map((c) => (c.id === 'c2' ? { ...c, owned: 15 } : c));
newAchSeed.stats.rocketsHit = 1;
newAchSeed.stats.rainCaught = 10;
localStorage.setItem(SAVE_KEY, JSON.stringify(newAchSeed));
container = document.getElementById('root');
root = createRoot(container);
await act(async () => {
  root.render(React.createElement(App));
  await sleep(60);
});
let newAchSave = loadSavedState();
ok('a6, a7, a8, a10 выданы по своим условиям (+a3 за 10 ударов)',
  !!newAchSave.achievements.a6 &&
  !!newAchSave.achievements.a7 &&
  !!newAchSave.achievements.a8 &&
  !!newAchSave.achievements.a10 &&
  !!newAchSave.achievements.a3 &&
  !newAchSave.achievements.a9);
await click(document.querySelector('[data-tab="shop"]'));
const g4card = Array.from(document.querySelectorAll('button')).find((b) =>
  (b.textContent || '').includes('Подарок №4')
);
if (g4card) await click(g4card);
newAchSave = loadSavedState();
ok('открытие Подарка №4 сразу выдаёт достижение Дизлайк (a9)', !!newAchSave.achievements.a9);
await act(async () => {
  root.unmount();
  await sleep(30);
});

// --- 4.5. Покупка 5-го и 6-го подарков через магазин ---
const preSixth = createInitialState();
preSixth.score = 2000000;
preSixth.perClick = 30;
preSixth.claimedQuestIds = QUESTS.slice(0, 43).map((q) => q.id);
preSixth.gifts = preSixth.gifts.map((g) =>
  ['g1', 'g2', 'g3', 'g4'].includes(g.id) ? { ...g, owned: true } : g
);
localStorage.setItem(SAVE_KEY, JSON.stringify(preSixth));
container = document.getElementById('root');
root = createRoot(container);
await act(async () => {
  root.render(React.createElement(App));
  await sleep(60);
});
await click(findBtn('Магазин'));
const g5card = Array.from(document.querySelectorAll('button')).find((b) =>
  (b.textContent || '').includes('Подарок №5')
);
if (g5card) await click(g5card);
const afterG5 = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
ok('пятый подарок НЕ открывает премиум', !afterG5.legendUnlockAt && !afterG5.legendUnlocked);
const closeG5 = findBtn('Ура!');
if (closeG5) await click(closeG5);
ok('после пятого нет отсчёта', !text().includes('Что-то происходит'));

const g6card = Array.from(document.querySelectorAll('button')).find((b) =>
  (b.textContent || '').includes('Подарок #6')
);
ok('шестой подарок доступен', !!g6card);
const beforeBuy = Date.now();
if (g6card) await click(g6card);
const afterG6 = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
const delay = afterG6.legendUnlockAt - beforeBuy;
ok('шестой подарок ставит таймер ~30с', delay > 29000 && delay <= 30500, 'delay=' + delay);
ok('премиум всё ещё скрыт', !afterG6.legendUnlocked);
const closeG6 = findBtn('Так, стоп…');
if (closeG6) await click(closeG6);
ok('появилась карточка интриги', text().includes('Что-то происходит'));
await act(async () => {
  root.unmount();
  await sleep(30);
});

// --- 5. Сюрприз через полминуты после шестого подарка ---
const seeded = createInitialState();
seeded.score = 3000000;
seeded.perClick = 50;
seeded.perSec = 20;
seeded.synergy = 12;
seeded.claimedQuestIds = QUESTS.slice(0, 49).map((q) => q.id);
seeded.stats.totalEarned = 2000000;
seeded.gifts = seeded.gifts.map((g) => (g.legend ? g : { ...g, owned: true }));
seeded.legendUnlocked = false;
seeded.legendUnlockAt = Date.now() + 500;
localStorage.setItem(SAVE_KEY, JSON.stringify(seeded));

container = document.getElementById('root');
root = createRoot(container);
await act(async () => {
  root.render(React.createElement(App));
  await sleep(80);
});
ok('идёт отсчёт интриги', text().includes('Что-то происходит'));
ok('премиум ещё скрыт в магазине', !text().includes('ПРЕМИУМ ПОДАРОК'));

await act(async () => {
  await sleep(700);
});
ok('сюрприз появился сам', text().includes('Кажется, это ещё не всё'));

await act(async () => {
  await sleep(2300);
});
ok('сюрприз раскрыл премиум', text().includes('ПРЕМИУМ ПОДАРОК'));

const claimPremium = findBtn('Забрать доступ');
ok('кнопка получения доступа есть', !!claimPremium);
if (claimPremium) await click(claimPremium);

const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
ok('доступ сохранён в сейв', saved.legendUnlocked === true && saved.legendUnlockAt === 0);
ok('премиум виден в магазине', text().includes('Премиум подарок'));

// --- 6. Покупка премиума и финал ---
const premiumCard = Array.from(document.querySelectorAll('button')).find((b) =>
  (b.textContent || '').includes('Премиум подарок')
);
ok('карточка премиума кликабельна', !!premiumCard);
if (premiumCard) await click(premiumCard);
await act(async () => {
  await sleep(600);
});
ok('финальный экран показан', text().includes('Настоящий гвоздь'));
const finale = findBtn('Забрать 🎁');
if (finale) await click(finale);
ok('финал закрывается', !text().includes('Настоящий гвоздь'));

// --- 7. Сброс прогресса ---
await click(document.querySelector('button[aria-label="Настройки"]'));
const resetBtn = findBtn('Сбросить прогресс');
if (resetBtn) {
  await click(resetBtn);
  const confirmBtn = findBtn('Точно сбросить всё?');
  if (confirmBtn) await click(confirmBtn);
}
const afterReset = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
ok(
  'сброс обнулил прогресс',
  afterReset === null || (afterReset.score === 0 && afterReset.legendUnlocked === false && afterReset.claimedQuestIds?.length === 0)
);
ok('после сброса нет сюрприза', !text().includes('Кажется, это ещё не всё'));

await act(async () => {
  root.unmount();
  await sleep(50);
});

const failed = results.filter((r) => !r.pass);
console.log('\\n=== SMOKE TEST: ' + (results.length - failed.length) + '/' + results.length + ' passed ===');
results.forEach((r) => console.log((r.pass ? '  ok   ' : '  FAIL ') + r.name));
globalThis.__SMOKE_FAILED__ = failed.length;
`;

mkdirSync('.smoke', { recursive: true });
await build({
  stdin: {
    contents: harness,
    resolveDir: process.cwd(),
    sourcefile: 'smoke-entry.tsx',
    loader: 'tsx',
  },
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: '.smoke/bundle.mjs',
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"development"' },
  logLevel: 'error',
});

await import('../.smoke/bundle.mjs');
rmSync('.smoke', { recursive: true, force: true });

const realErrors = errors.filter(
  (e) => !e.includes('Not implemented') && !e.includes('Could not parse CSS')
);
if (realErrors.length) {
  console.log('\nRuntime errors detected:');
  realErrors.slice(0, 8).forEach((e) => console.log('  ' + e.slice(0, 300)));
}
process.exit(globalThis.__SMOKE_FAILED__ || realErrors.length ? 1 : 0);
