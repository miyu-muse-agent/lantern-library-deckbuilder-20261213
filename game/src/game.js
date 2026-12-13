// The Moth Librarian — a roguelike deckbuilder in one small engine.
//
// A little moth with a paper lantern climbs a sunken, flooded library.
// Candlelight is energy, bookmark-spells are cards, and the branching map
// of damp rooms ends at the Drowned Index. Runs are seeded (?seed=123),
// everything is drawn with CSS/SVG, and sound is WebAudio beeps — the game
// is static files only and works offline.
//
// Screens: title -> map -> (combat | elite | rest | shop | event |
// treasure) -> card reward -> map ... -> boss -> victory/defeat.
// The ?shot=map|combat|reward|boss states are reached by really starting a
// run and playing/simulating into that state, for screenshots.

import { CARDS, STARTER_DECK, ENEMIES, RELICS, EVENTS } from './data.js';
import { creature } from './art.js';

/* ---------------- seeded random ---------------- */
function hashSeed(text) {
  let h = 2166136261;
  for (const ch of String(text)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function mulberry32(a) {
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------------- state ---------------- */
let uid = 1;
const inst = (id, up = false) => ({ uid: uid++, id, up });
const cardDef = (c) => CARDS[c.id];
function cardNumbers(c) {
  const d = cardDef(c);
  return {
    dmg: d.dmg ? d.dmg + (c.up ? 3 : 0) : 0,
    block: d.block ? d.block + (c.up ? 3 : 0) : 0,
    burn: d.burn ? d.burn + (c.up ? 1 : 0) : 0,
  };
}
function cardText(c) {
  const n = cardNumbers(c);
  return cardDef(c).text.replace('{d}', n.dmg).replace('{b}', n.block);
}

let G = null;          // the whole run
let overlay = null;    // 'help' | 'deck' | null
let muted = false;
try { muted = localStorage.getItem('moth-muted') === '1'; } catch { /* private mode */ }

function newRun(seedText) {
  const seed = String(seedText ?? Math.floor(Math.random() * 900000 + 100000));
  uid = 1;
  G = {
    seed, rng: mulberry32(hashSeed(seed)),
    screen: 'title',
    hp: 80, maxHp: 80, gold: 60,
    deck: STARTER_DECK.map((id) => inst(id)),
    relics: [],
    map: [], currentNode: null, available: [], visited: new Set(),
    combat: null, reward: null, shop: null, event: null, treasure: null,
    restMode: null, log: [],
    stats: { floors: 0, combats: 0, elites: 0, cardsPlayed: 0, goldEarned: 0, damage: 0, turns: 0 },
    floaters: [], shake: null, startedAt: Date.now(),
  };
  buildMap();
  return G;
}
const rnd = () => G.rng();
const ri = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
function shuffled(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const hasRelic = (id) => G.relics.includes(id);

/* ---------------- the branching map ---------------- */
const NODE_META = {
  combat:   { sym: '✕', label: 'Fight' },
  elite:    { sym: '♜', label: 'Elite' },
  rest:     { sym: '☾', label: 'Rest' },
  shop:     { sym: '◎', label: 'Shop' },
  event:    { sym: '?', label: 'Event' },
  treasure: { sym: '✦', label: 'Treasure' },
  boss:     { sym: '♛', label: 'The Drowned Index' },
};
function roomType(row) {
  const roll = rnd();
  if (row >= 3 && roll < 0.13) return 'elite';
  if (roll < 0.62) return 'combat';
  if (roll < 0.77) return 'event';
  if (roll < 0.86) return 'shop';
  if (roll < 0.94) return 'rest';
  return 'treasure';
}
function buildMap() {
  const rows = [];
  for (let row = 0; row <= 8; row++) {
    const count = row === 8 ? 1 : row === 0 ? 3 : row === 7 ? ri(2, 3) : ri(3, 4);
    const nodes = [];
    for (let col = 0; col < count; col++) {
      let type = row === 8 ? 'boss' : row === 0 ? 'combat' : roomType(row);
      if (row === 4 && col === 0) type = 'treasure';
      if (row === 5 && col === 0) type = 'rest';
      if (row === 6 && col === count - 1) type = 'shop';
      if (row === 7 && col === 0) type = 'elite';
      if (row === 7 && col === count - 1 && count > 1) type = 'rest';
      const spread = count === 1 ? 0.5 : 0.13 + (0.74 * col) / (count - 1);
      nodes.push({
        id: `r${row}c${col}`, row, col, type, children: [],
        x: row === 8 ? 0.5 : spread + (rnd() - 0.5) * 0.045,
        y: 0.905 - row * 0.102,
      });
    }
    rows.push(nodes);
  }
  for (let row = 0; row < 8; row++) {
    for (const node of rows[row]) {
      const near = [...rows[row + 1]].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.children.push(near[0].id);
      if (near[1] && rnd() < 0.5) node.children.push(near[1].id);
    }
    for (const next of rows[row + 1]) {
      if (!rows[row].some((n) => n.children.includes(next.id))) {
        const from = [...rows[row]].sort((a, b) => Math.abs(a.x - next.x) - Math.abs(b.x - next.x))[0];
        from.children.push(next.id);
      }
    }
  }
  G.map = rows.flat();
  G.available = rows[0].map((n) => n.id);
}
const nodeById = (id) => G.map.find((n) => n.id === id);

/* ---------------- sound (WebAudio, no files) ---------------- */
let audioCtx = null;
function tone(freq, dur = 0.12, type = 'sine', gain = 0.06, slideTo = null, delay = 0) {
  if (muted || typeof window === 'undefined') return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const amp = audioCtx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(audioCtx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch { /* sound is decoration; never break the game for it */ }
}
const sfx = {
  card: () => tone(520, 0.09, 'triangle', 0.05, 760),
  hit: () => tone(160, 0.14, 'square', 0.045, 70),
  block: () => tone(300, 0.1, 'triangle', 0.05, 240),
  hurt: () => tone(220, 0.18, 'sawtooth', 0.04, 110),
  gold: () => { tone(880, 0.09, 'sine', 0.05); tone(1320, 0.13, 'sine', 0.05, null, 0.08); },
  heal: () => { tone(523, 0.14, 'sine', 0.05); tone(784, 0.18, 'sine', 0.05, null, 0.1); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.06, null, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.26, 'triangle', 0.06, null, i * 0.16)),
  step: () => tone(392, 0.08, 'triangle', 0.04, 494),
};

/* ---------------- combat ---------------- */
function makeEnemy(id, row) {
  const d = ENEMIES[id];
  const hp = d.hp + (d.boss ? 0 : row * 2) + ri(0, 4);
  return {
    id, name: d.name, art: d.art, elite: !!d.elite, boss: !!d.boss,
    hp, maxHp: hp, block: 0, burn: 0, weak: 0, vuln: 0, str: 0,
    dmgBonus: d.boss ? 0 : Math.floor(row / 3),
    intent: null, lastMove: -1, enraged: false,
  };
}
function chooseIntent(enemy) {
  const moves = ENEMIES[enemy.id].moves;
  let idx = Math.floor(rnd() * moves.length);
  if (idx === enemy.lastMove && moves.length > 2 && rnd() < 0.7) idx = (idx + 1) % moves.length;
  enemy.lastMove = idx;
  enemy.intent = { ...moves[idx] };
  if (enemy.intent.dmg) enemy.intent.dmg += enemy.dmgBonus;
}
function encounterFor(node) {
  if (node.type === 'boss') return ['drowned-index'];
  if (node.type === 'elite') return [pick(['dust-knight', 'flooded-archivist'])];
  const early = ['ink-sprite', 'paper-wasp', 'mildew-hound'];
  const late = ['ink-sprite', 'paper-wasp', 'mildew-hound', 'soggy-tome', 'candle-wraith'];
  if (node.row <= 1) return [pick(early)];
  if (node.row <= 3) return rnd() < 0.68 ? [pick(late)] : shuffled(early).slice(0, 2);
  return rnd() < 0.5 ? [pick(late.slice(2))] : shuffled(late).slice(0, 2);
}
function startCombat(node, forcedIds = null) {
  const ids = forcedIds || encounterFor(node);
  G.combat = {
    node, turn: 0, energy: 0, maxEnergy: 3,
    drawPile: shuffled(G.deck), hand: [], discard: [], exhaust: [],
    enemies: ids.map((id) => makeEnemy(id, node.row)),
    block: hasRelic('glass-chimney') ? 9 : 0,
    burn: 0, weak: 0, vuln: 0, str: 0, dex: 0, powers: [],
    selected: null, firstAttackUsed: false, over: false,
  };
  G.combat.enemies.forEach(chooseIntent);
  G.screen = 'combat';
  G.log = [node.type === 'boss'
    ? 'The Drowned Index opens its eyes. Every page you ever dog-eared is in there.'
    : `${G.combat.enemies.map((e) => e.name).join(' and ')} ${G.combat.enemies.length > 1 ? 'block' : 'blocks'} the stairs.`];
  beginTurn(true);
}
function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = shuffled(c.discard); c.discard = [];
      log('The discard pile is shuffled back into the deck.');
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
    else c.discard.push(c.drawPile.pop());
  }
}
function beginTurn(first = false) {
  const c = G.combat;
  c.turn++; G.stats.turns++;
  c.block = first ? c.block : 0;
  c.energy = c.maxEnergy
    + (c.powers.includes('everlit-wick') ? 1 : 0)
    + (first && hasRelic('silver-thimble') ? 1 : 0);
  if (c.powers.includes('dust-jacket')) c.block += 4;
  drawCards(5 + (c.powers.includes('reading-glasses') ? 1 : 0) + (first && hasRelic('brass-bookmark') ? 1 : 0));
  c.selected = null;
}
function log(msg) { G.log.push(msg); if (G.log.length > 6) G.log.shift(); }
function floater(x, y, text, cls = '') {
  const f = { id: uid++, x, y, text, cls };
  G.floaters.push(f);
  setTimeout(() => { G.floaters = G.floaters.filter((o) => o.id !== f.id); render(); }, 1100);
}
const enemyX = (i, n) => (n === 1 ? 760 : n === 2 ? [620, 920][i] : [520, 760, 1000][i]);

function dealDamage(target, raw, isPlayerTarget = false) {
  let dmg = Math.max(0, Math.floor(raw));
  const blocked = Math.min(target.block, dmg);
  target.block -= blocked; dmg -= blocked;
  target.hp -= dmg;
  if (!isPlayerTarget) G.stats.damage += dmg;
  return { dmg, blocked };
}
function attackDamage(base, attackerWeak, attackerStr, targetVuln) {
  let dmg = base + attackerStr;
  if (attackerWeak > 0) dmg = Math.floor(dmg * 0.75);
  if (targetVuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

function playCard(handIndex, targetIndex = null) {
  const c = G.combat;
  if (!c || c.over) return;
  const card = c.hand[handIndex];
  if (!card) return;
  const d = cardDef(card);
  if (d.cost > c.energy) { log('Not enough Candlelight for that one.'); render(); return; }
  const alive = c.enemies.filter((e) => e.hp > 0);
  if (d.target === 'enemy' && targetIndex === null) {
    if (alive.length > 1) { c.selected = handIndex; sfx.step(); render(); return; }
    targetIndex = c.enemies.indexOf(alive[0]);
  }
  c.energy -= d.cost;
  c.hand.splice(handIndex, 1);
  c.selected = null;
  G.stats.cardsPlayed++;
  const n = cardNumbers(card);
  const targets = d.target === 'all' ? alive : d.target === 'enemy' ? [c.enemies[targetIndex]].filter(Boolean) : [];
  sfx.card();

  if (d.dmg) {
    for (const enemy of targets) {
      const hits = d.hits || 1;
      for (let h = 0; h < hits && enemy.hp > 0; h++) {
        let base = n.dmg;
        if (d.bonusVuln && enemy.vuln > 0) base += d.bonusVuln;
        if (!c.firstAttackUsed && hasRelic('soot-pearl')) { base += 5; c.firstAttackUsed = true; }
        const raw = attackDamage(base, c.weak, c.str, enemy.vuln);
        const { dmg, blocked } = dealDamage(enemy, raw);
        floater(enemyX(c.enemies.indexOf(enemy), c.enemies.length), 300, dmg > 0 ? `-${dmg}` : 'Blocked', dmg > 0 ? 'hurt' : '');
        if (blocked) log(`${enemy.name}'s Block soaks up ${blocked}.`);
        sfx.hit();
      }
      if (enemy.hp <= 0) log(`${enemy.name} dissolves into wet confetti.`);
    }
  }
  const burnAmt = n.burn ? n.burn + (hasRelic('ember-quill') ? 1 : 0) : 0;
  for (const enemy of targets) {
    if (burnAmt) { enemy.burn += burnAmt; log(`${enemy.name} catches ${burnAmt} Burn.`); }
    if (d.weak) enemy.weak += d.weak;
    if (d.vuln) enemy.vuln += d.vuln;
  }
  if (n.block) { c.block += n.block + c.dex; sfx.block(); floater(200, 320, `+${n.block + c.dex} Block`, 'good'); }
  if (d.str) c.str += d.str;
  if (d.dex) c.dex += d.dex;
  if (d.power && !c.powers.includes(d.power)) c.powers.push(d.power);
  if (d.heal) { heal(d.heal); floater(200, 290, `+${d.heal} HP`, 'good'); sfx.heal(); }
  if (d.energy) c.energy += d.energy;
  if (d.draw) drawCards(d.draw);
  log(`You play ${d.name}${card.up ? '+' : ''}.`);

  if (d.kind === 'power' || d.exhaust) c.exhaust.push(card); else c.discard.push(card);
  checkCombatEnd();
  render();
}

function heal(amount) { G.hp = Math.min(G.maxHp, G.hp + amount); }
function hurtPlayer(raw, sourceName) {
  const c = G.combat;
  const { dmg, blocked } = dealDamage({ get block() { return c.block; }, set block(v) { c.block = v; }, get hp() { return G.hp; }, set hp(v) { G.hp = v; } }, raw, true);
  if (dmg > 0) { floater(200, 300, `-${dmg}`, 'hurt'); G.shake = 'hero'; sfx.hurt(); }
  log(dmg > 0 ? `${sourceName} hits you for ${dmg}${blocked ? ` (${blocked} blocked)` : ''}.`
              : `${sourceName} thumps against your Block.`);
  return dmg;
}

function endTurn() {
  const c = G.combat;
  if (!c || c.over) return;
  c.discard.push(...c.hand); c.hand = []; c.selected = null;

  // Burn ticks before anyone acts, and ignores Block.
  for (const enemy of c.enemies) {
    if (enemy.hp > 0 && enemy.burn > 0) {
      enemy.hp -= enemy.burn;
      floater(enemyX(c.enemies.indexOf(enemy), c.enemies.length), 280, `Burn -${enemy.burn}`, 'hurt');
      log(`${enemy.name} smoulders for ${enemy.burn}.`);
      enemy.burn = Math.max(0, enemy.burn - 1);
      if (enemy.hp <= 0) log(`${enemy.name} burns down to a bookmark.`);
    }
  }
  if (checkCombatEnd()) { render(); return; }
  if (c.burn > 0) {
    G.hp -= c.burn;
    floater(200, 280, `Burn -${c.burn}`, 'hurt');
    log(`Your sleeve smoulders for ${c.burn}.`);
    c.burn = Math.max(0, c.burn - 1);
    if (G.hp <= 0) { defeat(); render(); return; }
  }

  for (const enemy of c.enemies) {
    if (enemy.hp <= 0) continue;
    enemy.block = 0;
    const m = enemy.intent;
    if (m.kind === 'attack') {
      const hits = m.hits || 1;
      for (let h = 0; h < hits && G.hp > 0; h++) {
        hurtPlayer(attackDamage(m.dmg, enemy.weak, enemy.str, c.vuln), `${enemy.name}'s ${m.label}`);
      }
      if (m.burn) { c.burn += m.burn; log(`You catch ${m.burn} Burn.`); }
      if (m.vuln) { c.vuln += m.vuln; log('You are Vulnerable.'); }
    } else if (m.kind === 'block') {
      enemy.block += m.block;
      if (m.str) enemy.str += m.str;
      log(`${enemy.name} uses ${m.label}: +${m.block} Block${m.str ? `, +${m.str} Strength` : ''}.`);
      sfx.block();
    } else if (m.kind === 'buff') {
      if (m.str) enemy.str += m.str;
      if (m.block) enemy.block += m.block;
      log(`${enemy.name} uses ${m.label}.`);
    } else if (m.kind === 'debuff') {
      if (m.weak) c.weak += m.weak;
      if (m.vuln) c.vuln += m.vuln;
      if (m.burn) c.burn += m.burn;
      log(`${enemy.name} uses ${m.label} on you.`);
      sfx.hurt();
    }
    if (enemy.boss && !enemy.enraged && enemy.hp <= enemy.maxHp / 2) {
      enemy.enraged = true; enemy.str += 3;
      log('The Drowned Index tears out its own appendix: +3 Strength!');
    }
    if (enemy.weak > 0) enemy.weak--;
    if (enemy.vuln > 0) enemy.vuln--;
    chooseIntent(enemy);
    if (G.hp <= 0) { defeat(); render(); return; }
  }
  if (c.weak > 0) c.weak--;
  if (c.vuln > 0) c.vuln--;
  beginTurn();
  render();
}

function checkCombatEnd() {
  const c = G.combat;
  if (!c || c.over) return true;
  if (G.hp <= 0) { defeat(); return true; }
  if (c.enemies.every((e) => e.hp <= 0)) {
    c.over = true;
    G.stats.combats++;
    if (c.node.type === 'elite') G.stats.elites++;
    if (c.node.type !== 'boss') heal(3); // a breath on the stairs
    if (hasRelic('velvet-ribbon')) heal(4);
    completeNode(c.node);
    if (c.node.type === 'boss') { victory(); return true; }
    const gold = c.node.type === 'elite' ? ri(42, 58) : ri(17, 32);
    G.gold += gold; G.stats.goldEarned += gold;
    const relicId = c.node.type === 'elite' ? gainRelic() : null;
    G.reward = { cards: rollCardChoices(), gold, relicId, elite: c.node.type === 'elite' };
    G.screen = 'reward';
    sfx.win(); sfx.gold();
    return true;
  }
  return false;
}
function completeNode(node) {
  G.visited.add(node.id);
  G.currentNode = node.id;
  G.available = node.children;
  G.stats.floors = Math.max(G.stats.floors, node.row + 1);
}
function rollCardChoices() {
  const count = hasRelic('moonstone-lens') ? 4 : 3;
  const pool = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
  const weighted = [];
  for (const id of pool) {
    const w = CARDS[id].rarity === 'rare' ? 1 : CARDS[id].rarity === 'uncommon' ? 3 : 6;
    for (let i = 0; i < w; i++) weighted.push(id);
  }
  const chosen = [];
  while (chosen.length < count) {
    const id = pick(weighted);
    if (!chosen.includes(id)) chosen.push(id);
  }
  return chosen;
}
function gainRelic() {
  const unowned = Object.keys(RELICS).filter((id) => !hasRelic(id));
  if (!unowned.length) { G.gold += 50; G.stats.goldEarned += 50; return null; }
  const id = pick(unowned);
  G.relics.push(id);
  if (id === 'beeswax-heart') { G.maxHp += 10; heal(10); }
  return id;
}
function victory() { G.screen = 'end'; G.won = true; sfx.win(); }
function defeat() { G.hp = Math.max(0, G.hp); G.screen = 'end'; G.won = false; sfx.lose(); }

/* ---------------- rooms ---------------- */
function chooseNode(id) {
  if (!G.available.includes(id)) return;
  const node = nodeById(id);
  sfx.step();
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') { startCombat(node); render(); return; }
  completeNode(node);
  if (node.type === 'rest') { G.screen = 'rest'; G.restMode = 'choose'; }
  if (node.type === 'shop') openShop();
  if (node.type === 'event') { G.event = { ...pick(EVENTS), result: null }; G.screen = 'event'; }
  if (node.type === 'treasure') {
    G.treasure = { relicId: gainRelic(), gold: ri(25, 45) };
    G.gold += G.treasure.gold; G.stats.goldEarned += G.treasure.gold;
    G.screen = 'treasure'; sfx.gold();
  }
  render();
}
function openShop() {
  const discount = hasRelic('catalog-card') ? 0.75 : 1;
  const price = (base) => Math.round(base * discount);
  G.shop = {
    cards: rollCardChoices().slice(0, 3).map((id) => ({
      id, sold: false,
      price: price(CARDS[id].rarity === 'rare' ? 130 : CARDS[id].rarity === 'uncommon' ? 85 : 55),
    })),
    relic: (() => {
      const unowned = Object.keys(RELICS).filter((id) => !hasRelic(id));
      return unowned.length ? { id: pick(unowned), price: price(150), sold: false } : null;
    })(),
    healPrice: price(45), removePrice: price(75), removing: false, message: 'Mind the puddles, dear. Everything must go — the water insists.',
  };
  G.screen = 'shop';
}
function applyEvent(effect) {
  const ev = G.event;
  const hurt = (n) => { G.hp -= n; };
  switch (effect) {
    case 'heal14': heal(14); ev.result = 'You wake with a cushion mark on one cheek and 14 HP back.'; break;
    case 'heal10': heal(10); ev.result = 'Warmth, gratitude, 10 HP. A fair trade.'; break;
    case 'heal6': heal(6); ev.result = 'Dry feet, clear head, +6 HP.'; break;
    case 'card-hurt': {
      const id = pick(rollCardChoices());
      G.deck.push(inst(id)); hurt(5);
      ev.result = `The notes teach you ${CARDS[id].name}. A loose page nips you for 5 HP on the way out.`;
      break;
    }
    case 'gold45': G.gold += 45; G.stats.goldEarned += 45; ev.result = '45 gold, smelling faintly of upholstery.'; break;
    case 'gold30': G.gold += 30; G.stats.goldEarned += 30; ev.result = 'The sprite pays 30 gold for the company.'; break;
    case 'gold60': G.gold += 60; G.stats.goldEarned += 60; ev.result = '60 gold. The wheel gleams, unturned.'; break;
    case 'upgrade-random': {
      const candidates = G.deck.filter((c) => !c.up);
      if (candidates.length) { const c = pick(candidates); c.up = true; ev.result = `${CARDS[c.id].name} comes out of the ink upgraded.`; }
      else ev.result = 'Every card is already as fine as ink can make it.';
      break;
    }
    case 'maxhp-hurt': G.maxHp += 6; hurt(8); ev.result = 'It tastes of midnight. +6 Max HP, -8 HP.'; break;
    case 'relic-hurt': { const id = gainRelic(); hurt(10); ev.result = `The vault holds ${id ? RELICS[id].name : '50 gold'}. The water takes 10 HP in toll.`; break; }
    case 'relic-hurt6': { const id = gainRelic(); hurt(6); ev.result = `The beetle bows and gives you ${id ? RELICS[id].name : '50 gold'}. Your back files a complaint (-6 HP).`; break; }
    case 'remove-starter': {
      const i = G.deck.findIndex((c) => CARDS[c.id].rarity === 'starter');
      if (i >= 0) { const [gone] = G.deck.splice(i, 1); ev.result = `You trade away ${CARDS[gone.id].name}. The deck feels lighter.`; }
      else ev.result = 'You have no starter cards left to trade.';
      break;
    }
    default: ev.result = 'Nothing happens, beautifully.';
  }
  if (G.hp <= 0) defeat();
  sfx.gold();
}

/* ---------------- actions (mouse, keys, and tests share these) ---------------- */
export function doAction(action, arg = null) {
  switch (action) {
    case 'start': newRun(arg || G.seed); G.screen = 'map'; sfx.step(); break;
    case 'title': newRun(G.seed); break;
    case 'restart-same': newRun(G.seed); G.screen = 'map'; break;
    case 'restart-new': newRun(); G.screen = 'map'; break;
    case 'node': chooseNode(arg); return;
    case 'card': playCard(Number(arg)); return;
    case 'enemy': {
      const c = G.combat;
      if (c && c.selected !== null) { playCard(c.selected, Number(arg)); return; }
      break;
    }
    case 'end-turn': endTurn(); return;
    case 'reward-pick': {
      const id = G.reward.cards[Number(arg)];
      if (id) G.deck.push(inst(id));
      G.reward = null; G.screen = 'map'; sfx.card();
      break;
    }
    case 'reward-skip': G.reward = null; G.screen = 'map'; break;
    case 'rest-heal': heal(Math.round(G.maxHp * 0.3)); G.screen = 'map'; sfx.heal(); break;
    case 'rest-upgrade-mode': G.restMode = 'upgrade'; break;
    case 'rest-upgrade': {
      const card = G.deck.find((c) => c.uid === Number(arg));
      if (card && !card.up) card.up = true;
      G.screen = 'map'; sfx.heal();
      break;
    }
    case 'shop-card': {
      const item = G.shop.cards[Number(arg)];
      if (item && !item.sold && G.gold >= item.price) {
        G.gold -= item.price; item.sold = true; G.deck.push(inst(item.id));
        G.shop.message = `${CARDS[item.id].name} is yours. No refunds; the river has the receipt book.`;
        sfx.gold();
      }
      break;
    }
    case 'shop-relic': {
      const item = G.shop.relic;
      if (item && !item.sold && G.gold >= item.price) {
        G.gold -= item.price; item.sold = true;
        G.relics.push(item.id);
        if (item.id === 'beeswax-heart') { G.maxHp += 10; heal(10); }
        G.shop.message = `${RELICS[item.id].name}, wrapped in wax paper.`;
        sfx.gold();
      }
      break;
    }
    case 'shop-heal':
      if (G.gold >= G.shop.healPrice && G.hp < G.maxHp) {
        G.gold -= G.shop.healPrice; heal(18);
        G.shop.message = 'Hot tea and a dry towel. +18 HP.';
        sfx.heal();
      }
      break;
    case 'shop-remove-mode': G.shop.removing = true; break;
    case 'shop-remove': {
      const i = G.deck.findIndex((c) => c.uid === Number(arg));
      if (i >= 0 && G.gold >= G.shop.removePrice) {
        G.gold -= G.shop.removePrice;
        const [gone] = G.deck.splice(i, 1);
        G.shop.removing = false;
        G.shop.message = `${CARDS[gone.id].name} goes into the returns bin. Forever.`;
        sfx.gold();
      }
      break;
    }
    case 'shop-leave': G.shop = null; G.screen = 'map'; break;
    case 'event-choice': applyEvent(G.event.choices[Number(arg)].effect); break;
    case 'event-leave': G.event = null; if (G.screen !== 'end') G.screen = 'map'; break;
    case 'treasure-leave': G.treasure = null; G.screen = 'map'; break;
    case 'help': overlay = 'help'; break;
    case 'deck': overlay = 'deck'; break;
    case 'close-overlay': overlay = null; break;
    case 'mute':
      muted = !muted;
      try { localStorage.setItem('moth-muted', muted ? '1' : '0'); } catch { /* ignore */ }
      if (!muted) sfx.step();
      break;
    default: break;
  }
  render();
}

/* ---------------- rendering ---------------- */
const stage = typeof document !== 'undefined' ? document.getElementById('stage') : null;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

function topbar() {
  const relicIcons = G.relics.map((id) =>
    `<span class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${RELICS[id].sym}</span>`).join('')
    || '<span class="relic relic-empty" title="No relics yet">✦</span>';
  return `<div class="topbar">
    <div class="brand">The Moth Librarian<small>a flooded-library climb</small></div>
    <div class="stat hpwrap"><span class="ic">♥</span><div style="flex:1">
      <div class="hpbar"><div class="hpfill" style="width:${Math.max(0, (G.hp / G.maxHp) * 100)}%"></div></div>
      <div class="hpnum">${G.hp} / ${G.maxHp} HP</div></div></div>
    <div class="stat"><span class="ic" style="color:var(--gold)">◎</span> ${G.gold} gold</div>
    <button class="topbtn" data-action="deck" title="View your deck (D)">▤ Deck ${G.deck.length}</button>
    <div class="relics">${relicIcons}</div>
    <span class="seedtag">seed ${esc(G.seed)}</span>
    <button class="topbtn" data-action="mute" title="Mute (M)">${muted ? '♪̸ Muted' : '♪ Sound'}</button>
    <button class="topbtn" data-action="help" title="Help (H)">? Help</button>
  </div>`;
}

function badgesFor(fighter, isPlayer = false) {
  const out = [];
  if (fighter.block > 0) out.push(`<span class="badge block">◐ Block ${fighter.block}</span>`);
  if (fighter.burn > 0) out.push(`<span class="badge burn">♨ Burn ${fighter.burn}</span>`);
  if (fighter.weak > 0) out.push(`<span class="badge weak">Weak ${fighter.weak}</span>`);
  if (fighter.vuln > 0) out.push(`<span class="badge vuln">Vulnerable ${fighter.vuln}</span>`);
  if (fighter.str > 0) out.push(`<span class="badge str">Strength +${fighter.str}</span>`);
  if (isPlayer && fighter.dex > 0) out.push(`<span class="badge str">Dexterity +${fighter.dex}</span>`);
  if (isPlayer) for (const p of fighter.powers) {
    const card = Object.values(CARDS).find((d) => d.power === p);
    if (card) out.push(`<span class="badge power">✦ ${card.name}</span>`);
  }
  return `<div class="badges">${out.join('')}</div>`;
}

function cardHtml(card, attrs = '', extraClass = '', keyHint = '') {
  const d = cardDef(card);
  return `<button class="card ${d.kind} ${d.rarity === 'rare' ? 'rare' : ''} ${card.up ? 'upgraded' : ''} ${extraClass}" ${attrs}
    aria-label="${esc(d.name)}, costs ${d.cost} candlelight">
    <span class="cost">${d.cost}</span>
    <span class="cname">${esc(d.name)}${card.up ? '+' : ''}</span>
    <span class="cart">${d.sym}</span>
    <span class="ctype">${d.kind}${d.rarity === 'rare' ? ' · rare' : ''}</span>
    <span class="ctext">${cardText(card)}</span>
    ${keyHint ? `<span class="keyhint">${keyHint}</span>` : ''}
  </button>`;
}

function intentHtml(enemy) {
  const m = enemy.intent;
  if (!m) return '';
  let main; let calm = false;
  if (m.kind === 'attack') main = `✕ Attack ${m.dmg + enemy.str}${m.hits ? ` ×${m.hits}` : ''}`;
  else if (m.kind === 'block') { main = `◐ Block ${m.block}`; calm = true; }
  else if (m.kind === 'buff') { main = `✦ Buff${m.str ? ` +${m.str} Str` : ''}`; calm = true; }
  else main = `☾ ${[m.weak && `Weak ${m.weak}`, m.vuln && `Vuln ${m.vuln}`, m.burn && `Burn ${m.burn}`].filter(Boolean).join(' · ')}`;
  return `<div class="intent ${calm ? 'calm' : ''}" title="What ${esc(enemy.name)} will do next turn">${main}<small>${esc(m.label)}</small></div>`;
}

function titleScreen() {
  return `<div class="screen title-screen" style="inset:0 54px">
    <div class="title-art">${creature('moth')}</div>
    <div class="title-copy">
      <h1 class="title">The Moth<br>Librarian</h1>
      <p class="subtitle">The library sank, but the catalogue did not. Climb nine flooded
      floors by lantern light, fight ink-sprites and mildew beasts with bookmark-spells,
      and take the dry reading room back from <b>The Drowned Index</b>.</p>
      <button class="btn" data-action="start">✦ Start the climb</button>
      <button class="btn ghost" data-action="help">How to play</button>
      <div class="seedrow"><label for="seed-input">Run seed</label>
        <input id="seed-input" value="${esc(G.seed)}" maxlength="24" aria-label="Run seed">
        <span>same seed, same library</span></div>
      <p class="keys-hint"><kbd>1</kbd>–<kbd>9</kbd> play a card · <kbd>E</kbd> end turn ·
      <kbd>D</kbd> deck · <kbd>H</kbd> help · <kbd>M</kbd> mute</p>
    </div>
  </div>`;
}

function mapScreen() {
  const byId = Object.fromEntries(G.map.map((n) => [n.id, n]));
  const lines = G.map.flatMap((n) => n.children.map((cid) => {
    const t = byId[cid];
    const lit = G.visited.has(n.id) && (G.visited.has(cid) || G.available.includes(cid));
    return `<line x1="${n.x * 100}" y1="${n.y * 100}" x2="${t.x * 100}" y2="${t.y * 100}"
      stroke="${lit ? '#f0a832' : '#3f7a7d'}" stroke-width="${lit ? 0.55 : 0.35}"
      stroke-dasharray="${lit ? '' : '1.4 1.1'}" opacity="${lit ? 0.95 : 0.55}"/>`;
  })).join('');
  const nodes = G.map.map((n) => {
    const meta = NODE_META[n.type];
    const cls = ['node', n.type,
      G.visited.has(n.id) ? 'done' : '',
      G.currentNode === n.id ? 'current' : '',
      G.available.includes(n.id) ? 'avail' : 'locked'].join(' ');
    const canGo = G.available.includes(n.id);
    return `<button class="${cls}" style="left:${n.x * 100}%;top:${n.y * 100}%"
      ${canGo ? `data-action="node" data-arg="${n.id}"` : 'disabled'}
      title="${meta.label} — floor ${n.row + 1}">${meta.sym}
      <span class="nlabel">${meta.label}</span></button>`;
  }).join('');
  const floors = Array.from({ length: 9 }, (_, r) =>
    `<span class="floor-tag" style="top:calc(${(0.905 - r * 0.102) * 100}% - 8px)">${r === 8 ? 'Roof' : `Floor ${r + 1}`}</span>`).join('');
  const next = G.available.map((id) => NODE_META[byId[id].type].label).join(', ');
  return `<div class="screen map-screen">
    <div class="map-side">
      <h2>Choose your<br>next room</h2>
      <p>The water is rising behind you. Glowing rooms are within reach — pick one,
      and the stairs you skip are gone for this run.</p>
      <p><b style="color:var(--flame)">Within reach:</b> ${esc(next)}</p>
      <div class="legend">
        <div><b>✕ Fight</b> — cards &amp; gold</div>
        <div><b>♜ Elite</b> — hard fight, wins a relic</div>
        <div><b>☾ Rest</b> — heal or upgrade a card</div>
        <div><b>◎ Shop</b> — spend gold</div>
        <div><b>? Event</b> — strange choices</div>
        <div><b>✦ Treasure</b> — a relic, free</div>
        <div><b>♛ Roof</b> — The Drowned Index</div>
      </div>
    </div>
    <div class="map-area">
      <svg class="edges" viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>
      ${floors}${nodes}
    </div>
  </div>`;
}

function combatScreen() {
  const c = G.combat;
  const enemies = c.enemies.map((e, i) => {
    const left = e.boss ? 620 : [430, 660, 890][i] ?? 660;
    const shifted = c.enemies.length === 1 && !e.boss ? 640 : c.enemies.length === 2 ? [520, 830][i] : left;
    return `<div class="fighter enemy-box ${e.boss ? 'boss-box' : ''} ${e.hp <= 0 ? 'dead' : ''} ${c.selected !== null && e.hp > 0 ? 'targetable' : ''}"
      style="left:${shifted}px" ${c.selected !== null && e.hp > 0 ? `data-action="enemy" data-arg="${i}" role="button" aria-label="Target ${esc(e.name)}"` : ''}>
      ${e.hp > 0 ? intentHtml(e) : '<div class="intent calm">Dissolved</div>'}
      ${creature(e.art)}
      <div class="nameplate"><div class="nm">${esc(e.name)}${e.elite ? ' ♜' : ''}</div>
        <div class="ehp"><div class="ehpfill" style="width:${Math.max(0, (e.hp / e.maxHp) * 100)}%"></div></div>
        <div class="hptext">${Math.max(0, e.hp)} / ${e.maxHp} HP</div>
        ${badgesFor(e)}</div>
    </div>`;
  }).join('');
  const hand = c.hand.map((card, i) => cardHtml(card,
    `data-action="card" data-arg="${i}"`,
    `${c.selected === i ? 'selected' : ''} ${cardDef(card).cost > c.energy ? 'unaffordable' : ''}`,
    `${i + 1}`)).join('');
  const logLines = G.log.slice(-2);
  return `<div class="screen combat-screen">
    <div class="waterline"></div>
    <div class="turntag">Floor ${c.node.row + 1} · Turn ${c.turn}</div>
    <div class="logstrip">${logLines.map((l, i) =>
      `<div class="${i < logLines.length - 1 ? 'old' : ''}">${esc(l)}</div>`).join('')}</div>
    <div class="fighter hero-box ${G.shake === 'hero' ? 'shake' : ''}">
      ${creature('moth')}
      <div class="nameplate"><div class="nm">You, the Moth Librarian</div>
        <div class="ehp"><div class="ehpfill" style="width:${Math.max(0, (G.hp / G.maxHp) * 100)}%"></div></div>
        <div class="hptext">${G.hp} / ${G.maxHp} HP</div>
        ${badgesFor(c, true)}</div>
    </div>
    ${enemies}
    ${c.selected !== null ? '<div class="target-hint">Choose a target — click an enemy, or press its number</div>' : ''}
    <div class="energy-orb" title="Candlelight: your energy this turn">
      <div class="enum">${c.energy}/${c.maxEnergy + (c.powers.includes('everlit-wick') ? 1 : 0)}</div>
      <div class="elab">Candlelight</div></div>
    <div class="piles left">
      <div class="pile">▤ Draw pile <b>${c.drawPile.length}</b></div>
      <div class="pile">Exhaust <b>${c.exhaust.length}</b></div>
    </div>
    <div class="hand">${hand || '<p style="align-self:center;font-size:19px;color:#bcd8d2">No cards in hand — end the turn.</p>'}</div>
    <button class="btn endturn" data-action="end-turn">End turn ▸</button>
    <div class="piles right"><div class="pile">Discard pile <b>${c.discard.length}</b></div></div>
  </div>`;
}

function rewardScreen() {
  const r = G.reward;
  const gains = [`◎ +${r.gold} gold`];
  if (r.relicId) gains.push(`${RELICS[r.relicId].sym} Relic: ${RELICS[r.relicId].name} — ${RELICS[r.relicId].text}`);
  gains.push('♥ +3 HP catching your breath');
  if (hasRelic('velvet-ribbon')) gains.push('≋ Velvet Ribbon healed 4 more HP');
  return `<div class="screen panel-screen">
    <h2>${r.elite ? '♜ Elite defeated!' : 'The stairs are clear'}</h2>
    <p class="lede">Among the wet pages, one bookmark-spell still glows.
    Add <b>one</b> card to your deck — or keep the deck lean and skip.</p>
    <div class="gain-banner">${gains.map((g) => `<span class="gain">${esc(g)}</span>`).join('')}</div>
    <div class="reward-row">${r.cards.map((id, i) =>
      cardHtml(inst(id), `data-action="reward-pick" data-arg="${i}"`)).join('')}</div>
    <button class="btn ghost" data-action="reward-skip">Skip — keep my deck lean</button>
  </div>`;
}

function restScreen() {
  if (G.restMode === 'upgrade') {
    const cards = G.deck.filter((c) => !c.up);
    return `<div class="screen panel-screen">
      <h2>☾ Rewrite a bookmark</h2>
      <p class="lede">Choose one card to upgrade for the rest of the run
      (+3 damage or Block, +1 Burn).</p>
      <div class="deck-grid">${cards.map((c) => {
        const d = cardDef(c);
        return `<button class="mini-card" data-action="rest-upgrade" data-arg="${c.uid}">
          <b>${d.sym} ${esc(d.name)} → ${esc(d.name)}+</b>${cardText(c)}<br>
          <span style="color:#7a5c28">${d.cost} Candlelight · ${d.kind}</span></button>`;
      }).join('') || '<p>Every card is already upgraded.</p>'}</div>
    </div>`;
  }
  const healAmt = Math.round(G.maxHp * 0.3);
  return `<div class="screen panel-screen">
    <h2>☾ A dry landing</h2>
    <p class="lede">A reading chair above the waterline, still warm from somebody
    long gone. Your lantern steadies. HP ${G.hp} / ${G.maxHp}.</p>
    <div class="choice-col">
      <button class="choice" data-action="rest-heal"><b>Rest</b><br>Heal ${healAmt} HP (30% of max).</button>
      <button class="choice" data-action="rest-upgrade-mode"><b>Rewrite a bookmark</b><br>
        Upgrade one card in your deck instead of healing.</button>
    </div>
  </div>`;
}

function shopScreen() {
  const s = G.shop;
  if (s.removing) {
    return `<div class="screen panel-screen">
      <h2>◎ The returns bin</h2>
      <p class="lede">Choose a card to remove from your deck forever (${s.removePrice} gold).
      You have ${G.gold} gold.</p>
      <div class="deck-grid">${G.deck.map((c) => {
        const d = cardDef(c);
        return `<button class="mini-card" data-action="shop-remove" data-arg="${c.uid}" ${G.gold < s.removePrice ? 'disabled' : ''}>
          <b>${d.sym} ${esc(d.name)}${c.up ? '+' : ''}</b>${cardText(c)}</button>`;
      }).join('')}</div>
      <button class="btn ghost small" data-action="shop-leave" style="margin-top:16px">Leave the shop</button>
    </div>`;
  }
  const cards = s.cards.map((item, i) => {
    const html = cardHtml(inst(item.id),
      `data-action="shop-card" data-arg="${i}" ${item.sold || G.gold < item.price ? 'disabled' : ''}`,
      item.sold ? 'unaffordable' : '');
    return `<div style="text-align:center">${html}
      <div class="gain" style="margin-top:12px">${item.sold ? 'Sold' : `◎ ${item.price} gold`}</div></div>`;
  }).join('');
  return `<div class="screen panel-screen">
    <h2>◎ The Flooded Bookshop</h2>
    <p class="lede">“${esc(s.message)}” &nbsp;·&nbsp; You have <b>${G.gold} gold</b>.</p>
    <div class="reward-row">${cards}</div>
    <div style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center;margin-top:10px">
      ${s.relic ? `<button class="btn small" data-action="shop-relic" ${s.relic.sold || G.gold < s.relic.price ? 'disabled' : ''}>
        ${RELICS[s.relic.id].sym} ${esc(RELICS[s.relic.id].name)} — ${s.relic.sold ? 'sold' : `${s.relic.price} gold`}</button>` : ''}
      <button class="btn small ghost" data-action="shop-heal" ${G.gold < s.healPrice || G.hp >= G.maxHp ? 'disabled' : ''}>
        ♥ Tea &amp; towel: heal 18 — ${s.healPrice} gold</button>
      <button class="btn small ghost" data-action="shop-remove-mode" ${G.gold < s.removePrice ? 'disabled' : ''}>
        ✂ Remove a card — ${s.removePrice} gold</button>
      <button class="btn small" data-action="shop-leave">Leave ▸</button>
    </div>
    ${s.relic && !s.relic.sold ? `<p class="lede" style="font-size:15px">${esc(RELICS[s.relic.id].name)}: ${esc(RELICS[s.relic.id].text)}</p>` : ''}
  </div>`;
}

function eventScreen() {
  const ev = G.event;
  if (ev.result) {
    return `<div class="screen panel-screen">
      <h2>? ${esc(ev.title)}</h2>
      <p class="lede" style="font-size:21px;margin-top:36px">${esc(ev.result)}</p>
      <p class="lede">HP ${G.hp} / ${G.maxHp} · ${G.gold} gold · deck ${G.deck.length} cards</p>
      <button class="btn" data-action="event-leave" style="margin-top:22px">Climb on ▸</button>
    </div>`;
  }
  return `<div class="screen panel-screen">
    <h2>? ${esc(ev.title)}</h2>
    <p class="lede">${esc(ev.body)}</p>
    <div class="choice-col">${ev.choices.map((ch, i) =>
      `<button class="choice" data-action="event-choice" data-arg="${i}">
        <b>${esc(ch.label)}</b><br>${esc(ch.detail)}</button>`).join('')}
    </div>
  </div>`;
}

function treasureScreen() {
  const t = G.treasure;
  return `<div class="screen panel-screen">
    <h2>✦ A waterproof strongbox</h2>
    <p class="lede">It clicks open like it was waiting for exactly your key —
    which is to say, a bent bookmark and optimism.</p>
    <div class="gain-banner" style="margin:30px 0">
      ${t.relicId ? `<span class="gain" style="font-size:19px;padding:12px 26px">${RELICS[t.relicId].sym}
        ${esc(RELICS[t.relicId].name)} — ${esc(RELICS[t.relicId].text)}</span>` : '<span class="gain">◎ 50 gold (no relics left in the library)</span>'}
      <span class="gain" style="font-size:19px;padding:12px 26px">◎ +${t.gold} gold</span>
    </div>
    <button class="btn" data-action="treasure-leave">Take it and climb ▸</button>
  </div>`;
}

function endScreen() {
  const s = G.stats;
  const mins = Math.max(1, Math.round((Date.now() - G.startedAt) / 60000));
  const boxes = [
    [s.floors, 'floors climbed'], [s.combats, 'fights won'],
    [s.elites, 'elites beaten'], [s.cardsPlayed, 'cards played'],
    [s.damage, 'damage dealt'], [s.goldEarned, 'gold earned'],
    [G.deck.length, 'cards in deck'], [G.relics.length, 'relics kept'],
  ].map(([v, k]) => `<div class="stat-box"><div class="v">${v}</div><div class="k">${k}</div></div>`).join('');
  return `<div class="screen panel-screen">
    <div class="end-art">${creature(G.won ? 'moth' : 'boss')}</div>
    <h2>${G.won ? '☼ The reading room is dry' : 'The water keeps the catalogue'}</h2>
    <p class="lede">${G.won
      ? 'The Drowned Index closes with a sigh like a hundred wet pages. Dawn comes through the roof glass, and every book in the library is, for one morning, exactly where it belongs.'
      : `The lantern gutters out on floor ${Math.max(1, s.floors)}. Somewhere above, a dry chair waits for the next moth.`}
      <br>Seed ${esc(G.seed)} · about ${mins} minute${mins === 1 ? '' : 's'} · final HP ${G.hp} / ${G.maxHp}</p>
    <div class="stats-grid">${boxes}</div>
    <div style="display:flex;gap:16px">
      <button class="btn" data-action="restart-same">↻ Same seed again</button>
      <button class="btn ghost" data-action="restart-new">✦ New library (new seed)</button>
      <button class="btn ghost" data-action="title">Title</button>
    </div>
  </div>`;
}

function overlayHtml() {
  if (!overlay) return '';
  if (overlay === 'deck') {
    const sorted = [...G.deck].sort((a, b) => cardDef(a).name.localeCompare(cardDef(b).name));
    return `<div class="overlay"><div class="sheet">
      <h2>▤ Your deck (${G.deck.length} cards)</h2>
      <p>Relics: ${G.relics.length ? G.relics.map((id) => `<b>${RELICS[id].sym} ${esc(RELICS[id].name)}</b> (${esc(RELICS[id].text)})`).join(' · ') : 'none yet — beat an elite or find treasure.'}</p>
      <div class="deck-grid" style="justify-content:flex-start">${sorted.map((c) => {
        const d = cardDef(c);
        return `<div class="mini-card"><b>${d.sym} ${esc(d.name)}${c.up ? '+' : ''}</b>${cardText(c)}<br>
          <span style="color:#7a5c28">${d.cost} Candlelight · ${d.kind}</span></div>`;
      }).join('')}</div>
      <div class="close-row"><button class="btn small" data-action="close-overlay">Close (Esc)</button></div>
    </div></div>`;
  }
  return `<div class="overlay"><div class="sheet">
    <h2>☼ How to climb</h2>
    <p>You are a moth librarian with a paper lantern. The library flooded; the
    dry reading room is nine floors up, guarded by <b>The Drowned Index</b>.
    HP carries between fights, so every room choice matters.</p>
    <h3>The map</h3>
    <ul><li>Glowing rooms are reachable. Fights give gold and a choice of 1 of 3 cards (or skip).</li>
    <li><b>Elites</b> are hard but always drop a relic. <b>Rest</b> heals 30% or upgrades a card.
    <b>Shops</b> sell cards, a relic, healing and card removal. <b>Events</b> and <b>treasure</b> are gambles and gifts.</li></ul>
    <h3>Combat</h3>
    <ul><li><b>Candlelight</b> is energy: 3 per turn, refilled each turn. Cards cost 0–3.</li>
    <li>Enemy <b>intent badges</b> show exactly what they will do next turn — plan Block around them.</li>
    <li><b>Block</b> soaks damage and fades at the start of your turn. <b>Burn</b> ticks before enemies act and ignores Block.
    <b>Weak</b> cuts attack damage by a quarter; <b>Vulnerable</b> makes attacks hit half again as hard.</li>
    <li>Draw 5 cards a turn; leftovers are discarded. Empty draw pile shuffles the discard back in.
    <b>Exhaust</b> cards and played <b>Powers</b> leave the fight.</li>
    <li>Click a card, then click its target if asked. Or use the keyboard.</li></ul>
    <h3>Keys</h3>
    <p><kbd>1</kbd>–<kbd>9</kbd> play card / choose target · <kbd>E</kbd> or <kbd>Space</kbd> end turn ·
    <kbd>D</kbd> deck · <kbd>H</kbd> help · <kbd>M</kbd> mute · <kbd>Esc</kbd> close / cancel</p>
    <div class="close-row"><button class="btn small" data-action="close-overlay">Back to the climb (Esc)</button></div>
  </div></div>`;
}

function render() {
  if (!stage || !G) return;
  const screens = {
    title: titleScreen, map: mapScreen, combat: combatScreen, reward: rewardScreen,
    rest: restScreen, shop: shopScreen, event: eventScreen, treasure: treasureScreen, end: endScreen,
  };
  const floaters = G.floaters.map((f) =>
    `<div class="float-num ${f.cls}" style="left:${f.x}px;top:${f.y}px">${esc(f.text)}</div>`).join('');
  stage.innerHTML = `<div class="dust"></div>`
    + (G.screen === 'title' ? '' : topbar())
    + screens[G.screen]()
    + floaters + overlayHtml();
  if (G.shake) { const s = G.shake; setTimeout(() => { if (G.shake === s) G.shake = null; }, 360); }
}

/* ---------------- screenshot states (real play, posed mid-run) ---------------- */
function setupShot(shot, seed) {
  newRun(seed);
  if (shot === 'map') {
    G.relics = ['brass-bookmark', 'velvet-ribbon'];
    G.gold = 137; G.hp = 54;
    G.deck.push(inst('ember-ribbon'), inst('candle-drip'), inst('marginalia', true));
    let path = null;
    const walk = (node, trail) => {
      if (path) return;
      if (trail.length === 3) { if (node.children.length >= 2) path = trail; return; }
      for (const cid of node.children) walk(nodeById(cid), [...trail, nodeById(cid)]);
    };
    for (const start of G.map.filter((n) => n.row === 0)) walk(start, [start]);
    for (const node of path || [G.map[0]]) completeNode(node);
    G.stats.combats = 2; G.stats.cardsPlayed = 17; G.stats.goldEarned = 96;
    G.screen = 'map';
  } else if (shot === 'combat') {
    G.relics = ['glass-chimney', 'ember-quill'];
    G.gold = 84; G.hp = 51;
    G.deck.push(inst('ember-ribbon'), inst('footnote-flurry'), inst('marginalia'),
      inst('candle-drip'), inst('wax-seal'));
    const node = G.map.find((n) => n.row === 3 && n.type === 'combat') || G.map.find((n) => n.row === 3);
    completeNode(G.map[1]);
    startCombat(node, ['ink-sprite', 'mildew-hound']);
    const c = G.combat;
    c.turn = 3; c.energy = 2; c.block = 8;
    c.hand = [inst('ember-ribbon'), inst('paper-shield'), inst('footnote-flurry'),
      inst('marginalia'), inst('candle-drip')];
    c.drawPile = [inst('lantern-jab'), inst('paper-shield'), inst('lantern-jab'),
      inst('bookmark-slash'), inst('paper-shield'), inst('wax-seal')];
    c.discard = [inst('lantern-jab'), inst('kindle'), inst('paper-shield')];
    c.exhaust = [inst('torn-page')];
    c.enemies[0].hp = 19; c.enemies[0].burn = 2;
    c.enemies[0].intent = { kind: 'attack', dmg: 6, label: 'Splatter' };
    c.enemies[1].hp = 31; c.enemies[1].weak = 1;
    c.enemies[1].intent = { kind: 'attack', dmg: 9, label: 'Snap' };
    G.log = ['Ember Ribbon sets the Ink Sprite smouldering.',
      'Your turn — 2 Candlelight left. The Hound is Weak; the Sprite will Burn.'];
  } else if (shot === 'reward') {
    G.relics = ['brass-bookmark', 'soot-pearl'];
    G.gold = 126; G.hp = 47;
    G.deck.push(inst('ember-ribbon'), inst('wax-seal'));
    const node = G.map.find((n) => n.row === 4) || G.map[4];
    completeNode(node);
    G.reward = { cards: ['candle-drip', 'everlit-wick', 'moth-dance'], gold: 48, relicId: 'soot-pearl', elite: true };
    G.screen = 'reward';
  } else if (shot === 'boss') {
    G.relics = ['brass-bookmark', 'glass-chimney', 'ember-quill', 'velvet-ribbon'];
    G.gold = 92; G.hp = 44; G.maxHp = 80;
    G.deck.push(inst('ember-ribbon'), inst('candle-drip'), inst('gilded-edge'),
      inst('smolder'), inst('moth-dance'), inst('chapter-end'));
    const bossNode = G.map.find((n) => n.type === 'boss');
    G.stats.floors = 8; G.stats.combats = 6; G.stats.elites = 1;
    startCombat(bossNode, ['drowned-index']);
    const c = G.combat;
    c.turn = 4; c.energy = 2; c.block = 11; c.str = 2;
    c.powers = ['dust-jacket', 'red-pencil'];
    c.hand = [inst('gilded-edge'), inst('wax-seal'), inst('footnote-flurry'),
      inst('smolder'), inst('marginalia')];
    c.drawPile = Array.from({ length: 7 }, () => inst('lantern-jab'));
    c.discard = [inst('paper-shield'), inst('kindle'), inst('lantern-jab'), inst('bookmark-slash')];
    c.exhaust = [inst('dust-jacket'), inst('red-pencil')];
    c.enemies[0].hp = 86; c.enemies[0].burn = 3; c.enemies[0].vuln = 1;
    c.enemies[0].intent = { kind: 'attack', dmg: 7, hits: 3, label: 'Index, Index, Index' };
    G.log = ['The Drowned Index is Vulnerable and Burning.',
      'It strikes 7 ×3 next turn. Block 11 is not quite enough.'];
  } else {
    G.screen = 'title';
  }
}

/* ---------------- boot + input ---------------- */
export { newRun, chooseNode, playCard, endTurn, setupShot };
export const state = () => G;

if (typeof document !== 'undefined' && stage) {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  const seed = params.get('seed');
  if (shot) setupShot(shot, seed || '20261213');
  else newRun(seed || undefined);
  render();

  stage.addEventListener('click', (event) => {
    const el = event.target.closest('[data-action]');
    if (!el || el.disabled) return;
    const action = el.dataset.action;
    if (action === 'start') {
      const input = document.getElementById('seed-input');
      doAction('start', input && input.value.trim() ? input.value.trim() : null);
      return;
    }
    doAction(action, el.dataset.arg ?? null);
  });

  document.addEventListener('keydown', (event) => {
    if (event.target && event.target.tagName === 'INPUT') {
      if (event.key === 'Enter') doAction('start', event.target.value.trim() || null);
      return;
    }
    const key = event.key.toLowerCase();
    if (key === 'escape') {
      if (overlay) doAction('close-overlay');
      else if (G.combat && G.combat.selected !== null) { G.combat.selected = null; render(); }
      return;
    }
    if (key === 'm') { doAction('mute'); return; }
    if (key === 'h') { overlay = overlay === 'help' ? null : 'help'; render(); return; }
    if (key === 'd') { overlay = overlay === 'deck' ? null : 'deck'; render(); return; }
    if (overlay) return;
    if (G.screen === 'combat') {
      if (key === 'e' || key === ' ') { event.preventDefault(); endTurn(); return; }
      const num = Number(key);
      if (num >= 1 && num <= 9) {
        const c = G.combat;
        if (c.selected !== null && c.enemies[num - 1] && c.enemies[num - 1].hp > 0) playCard(c.selected, num - 1);
        else playCard(num - 1);
      }
    } else if (G.screen === 'title' && key === 'enter') {
      doAction('start', G.seed);
    }
  });
}
