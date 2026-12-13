// Card, enemy, relic and event tables for The Moth Librarian.
// Everything here is plain data; game.js owns the rules that read it.
//
// Card fields: cost (candlelight), kind (attack/skill/power), target
// (enemy/all/none), and any of dmg, hits, block, draw, energy, burn, weak,
// vuln, str, dex, heal, power, exhaust. `text` is what the card face says;
// {d} and {b} are filled with the (possibly upgraded) damage and block.

export const CARDS = {
  'lantern-jab':    { name: 'Lantern Jab',    cost: 1, kind: 'attack', target: 'enemy', dmg: 7,  sym: '✦', rarity: 'starter', text: 'Deal <b>{d}</b> damage.' },
  'paper-shield':   { name: 'Paper Shield',   cost: 1, kind: 'skill',  target: 'none',  block: 6, sym: '◐', rarity: 'starter', text: 'Gain <b>{b}</b> Block.' },
  'bookmark-slash': { name: 'Bookmark Slash', cost: 1, kind: 'attack', target: 'enemy', dmg: 10,  sym: '❧', rarity: 'starter', text: 'Deal <b>{d}</b> damage.' },
  'kindle':         { name: 'Kindle',         cost: 0, kind: 'skill',  target: 'none',  draw: 1, energy: 1, exhaust: true, sym: '☼', rarity: 'starter', text: 'Gain <b>1</b> Candlelight. Draw <b>1</b> card. Exhaust.' },

  'ember-ribbon':   { name: 'Ember Ribbon',   cost: 1, kind: 'attack', target: 'enemy', dmg: 4, burn: 2, sym: '♨', rarity: 'common', text: 'Deal <b>{d}</b> damage. Apply <b>2 Burn</b>.' },
  'wax-seal':       { name: 'Wax Seal',       cost: 1, kind: 'skill',  target: 'none',  block: 8, sym: '◎', rarity: 'common', text: 'Gain <b>{b}</b> Block.' },
  'footnote-flurry':{ name: 'Footnote Flurry',cost: 1, kind: 'attack', target: 'enemy', dmg: 3, hits: 3, sym: '⁂', rarity: 'common', text: 'Deal <b>{d}</b> damage <b>3</b> times.' },
  'marginalia':     { name: 'Marginalia',     cost: 1, kind: 'skill',  target: 'none',  draw: 2, sym: '✎', rarity: 'common', text: 'Draw <b>2</b> cards.' },
  'torn-page':      { name: 'Torn Page',      cost: 0, kind: 'attack', target: 'enemy', dmg: 4, exhaust: true, sym: '✂', rarity: 'common', text: 'Deal <b>{d}</b> damage. Exhaust.' },
  'ink-blot':       { name: 'Ink Blot',       cost: 1, kind: 'attack', target: 'enemy', dmg: 7, vuln: 1, sym: '●', rarity: 'common', text: 'Deal <b>{d}</b> damage. Apply <b>1 Vulnerable</b>.' },
  'flutter':        { name: 'Flutter',        cost: 1, kind: 'skill',  target: 'none',  block: 4, draw: 1, sym: '≋', rarity: 'common', text: 'Gain <b>{b}</b> Block. Draw <b>1</b> card.' },
  'moonlit-margin': { name: 'Moonlit Margin', cost: 0, kind: 'skill',  target: 'none',  block: 3, sym: '☾', rarity: 'common', text: 'Gain <b>{b}</b> Block.' },
  'dust-veil':      { name: 'Dust Veil',      cost: 1, kind: 'skill',  target: 'enemy', block: 5, weak: 2, sym: '░', rarity: 'common', text: 'Gain <b>{b}</b> Block. Apply <b>2 Weak</b>.' },
  'careful-note':   { name: 'Careful Note',   cost: 1, kind: 'skill',  target: 'enemy', vuln: 2, draw: 1, sym: '✒', rarity: 'common', text: 'Apply <b>2 Vulnerable</b>. Draw <b>1</b> card.' },
  'brittle-binding':{ name: 'Brittle Binding',cost: 1, kind: 'attack', target: 'enemy', dmg: 10, weak: 1, sym: '⌁', rarity: 'common', text: 'Deal <b>{d}</b> damage. Apply <b>1 Weak</b>.' },

  'candle-drip':    { name: 'Candle Drip',    cost: 2, kind: 'attack', target: 'enemy', dmg: 14, burn: 3, sym: '♨', rarity: 'uncommon', text: 'Deal <b>{d}</b> damage. Apply <b>3 Burn</b>.' },
  'spine-breaker':  { name: 'Spine Breaker',  cost: 2, kind: 'attack', target: 'enemy', dmg: 16, vuln: 2, sym: '⚒', rarity: 'uncommon', text: 'Deal <b>{d}</b> damage. Apply <b>2 Vulnerable</b>.' },
  'moth-dance':     { name: 'Moth Dance',     cost: 2, kind: 'skill',  target: 'none',  block: 12, draw: 1, sym: '❋', rarity: 'uncommon', text: 'Gain <b>{b}</b> Block. Draw <b>1</b> card.' },
  'smolder':        { name: 'Smolder',        cost: 1, kind: 'skill',  target: 'all',   burn: 4, sym: '♨', rarity: 'uncommon', text: 'Apply <b>4 Burn</b> to ALL enemies.' },
  'quiet-reading':  { name: 'Quiet Reading',  cost: 1, kind: 'skill',  target: 'none',  heal: 5, draw: 1, exhaust: true, sym: '☾', rarity: 'uncommon', text: 'Heal <b>5</b> HP. Draw <b>1</b> card. Exhaust.' },
  'second-wind':    { name: 'Second Wind',    cost: 1, kind: 'skill',  target: 'none',  energy: 2, exhaust: true, sym: '≋', rarity: 'uncommon', text: 'Gain <b>2</b> Candlelight. Exhaust.' },
  'gilded-edge':    { name: 'Gilded Edge',    cost: 1, kind: 'attack', target: 'enemy', dmg: 7, bonusVuln: 7, sym: '✦', rarity: 'uncommon', text: 'Deal <b>{d}</b> damage. If the target is Vulnerable, deal <b>7</b> more.' },
  'archive-fire':   { name: 'Archive Fire',   cost: 2, kind: 'attack', target: 'all',   dmg: 8, burn: 2, sym: '♨', rarity: 'uncommon', text: 'Deal <b>{d}</b> damage and apply <b>2 Burn</b> to ALL enemies.' },
  'red-pencil':     { name: 'Red Pencil',     cost: 1, kind: 'power',  target: 'none',  str: 2, power: 'red-pencil', sym: '✎', rarity: 'uncommon', text: 'Gain <b>2 Strength</b> for this fight.' },
  'dust-jacket':    { name: 'Dust Jacket',    cost: 1, kind: 'power',  target: 'none',  power: 'dust-jacket', sym: '◐', rarity: 'uncommon', text: 'At the start of your turn, gain <b>4 Block</b>.' },
  'reading-glasses':{ name: 'Reading Glasses',cost: 1, kind: 'power',  target: 'none',  power: 'reading-glasses', sym: '◎', rarity: 'uncommon', text: 'Draw <b>1</b> extra card each turn.' },

  'chapter-end':    { name: 'Chapter End',    cost: 3, kind: 'attack', target: 'enemy', dmg: 27, sym: '❧', rarity: 'rare', text: 'Deal <b>{d}</b> damage.' },
  'everlit-wick':   { name: 'Everlit Wick',   cost: 2, kind: 'power',  target: 'none',  power: 'everlit-wick', sym: '☼', rarity: 'rare', text: 'Gain <b>1</b> extra Candlelight each turn.' },
  'wax-armor':      { name: 'Wax Armor',      cost: 2, kind: 'power',  target: 'none',  dex: 3, power: 'wax-armor', sym: '◎', rarity: 'rare', text: 'Your Block cards give <b>3</b> more Block this fight.' },
  'pyre-of-pages':  { name: 'Pyre of Pages',  cost: 2, kind: 'attack', target: 'all',   dmg: 11, burn: 3, exhaust: true, sym: '♨', rarity: 'rare', text: 'Deal <b>{d}</b> damage and apply <b>3 Burn</b> to ALL enemies. Exhaust.' },
};

export const STARTER_DECK = [
  'lantern-jab', 'lantern-jab', 'lantern-jab', 'lantern-jab',
  'paper-shield', 'paper-shield', 'paper-shield', 'paper-shield',
  'bookmark-slash', 'kindle',
];

// Enemy move kinds: attack (dmg, hits), block, buff (str), debuff
// (weak/vuln/burn on the moth), guard-attack (block then dmg).
export const ENEMIES = {
  'ink-sprite': {
    name: 'Ink Sprite', hp: 25, art: 'sprite',
    moves: [
      { kind: 'attack', dmg: 6, label: 'Splatter' },
      { kind: 'debuff', weak: 1, label: 'Smudge' },
      { kind: 'attack', dmg: 4, hits: 2, label: 'Drip Drip' },
    ],
  },
  'mildew-hound': {
    name: 'Mildew Hound', hp: 35, art: 'hound',
    moves: [
      { kind: 'attack', dmg: 9, label: 'Snap' },
      { kind: 'buff', str: 2, block: 6, label: 'Shake Off Spores' },
      { kind: 'attack', dmg: 12, label: 'Lunge' },
    ],
  },
  'paper-wasp': {
    name: 'Paper Wasp', hp: 22, art: 'wasp',
    moves: [
      { kind: 'attack', dmg: 4, hits: 2, label: 'Sting Sting' },
      { kind: 'debuff', vuln: 1, label: 'Pin Down' },
      { kind: 'attack', dmg: 8, label: 'Dive' },
    ],
  },
  'soggy-tome': {
    name: 'Soggy Tome', hp: 44, art: 'tome',
    moves: [
      { kind: 'block', block: 14, label: 'Swell Shut' },
      { kind: 'attack', dmg: 10, label: 'Slam' },
      { kind: 'debuff', burn: 2, label: 'Foxfire Pages' },
      { kind: 'buff', str: 2, label: 'Soak Up Ink' },
    ],
  },
  'candle-wraith': {
    name: 'Candle Wraith', hp: 32, art: 'wraith',
    moves: [
      { kind: 'attack', dmg: 7, burn: 1, label: 'Guttering Touch' },
      { kind: 'debuff', weak: 2, label: 'Dim the Lamp' },
      { kind: 'attack', dmg: 6, hits: 2, label: 'Twin Flames' },
    ],
  },
  'dust-knight': {
    name: 'Dust Knight', hp: 66, art: 'knight', elite: true,
    moves: [
      { kind: 'attack', dmg: 12, label: 'Bookmark Lance' },
      { kind: 'block', block: 18, str: 2, label: 'Raise the Cover' },
      { kind: 'attack', dmg: 7, hits: 2, vuln: 1, label: 'Two Margins' },
    ],
  },
  'flooded-archivist': {
    name: 'Flooded Archivist', hp: 76, art: 'archivist', elite: true,
    moves: [
      { kind: 'debuff', weak: 1, vuln: 1, label: 'Misfile You' },
      { kind: 'attack', dmg: 14, label: 'Ledger Slam' },
      { kind: 'block', block: 16, str: 2, label: 'Waterproof Coat' },
      { kind: 'attack', dmg: 9, hits: 2, label: 'Stamp, Stamp' },
    ],
  },
  'drowned-index': {
    name: 'The Drowned Index', hp: 130, art: 'boss', boss: true,
    moves: [
      { kind: 'attack', dmg: 13, label: 'Every Page at Once' },
      { kind: 'debuff', burn: 2, weak: 1, label: 'Sodden Curse' },
      { kind: 'attack', dmg: 7, hits: 3, label: 'Index, Index, Index' },
      { kind: 'block', block: 22, str: 2, label: 'Close the Cover' },
    ],
  },
};

export const RELICS = {
  'brass-bookmark': { name: 'Brass Bookmark', sym: '❧', text: 'Draw 1 extra card on the first turn of each fight.' },
  'beeswax-heart':  { name: 'Beeswax Heart', sym: '♥', text: '+10 Max HP, and heal 10, when picked up.' },
  'soot-pearl':     { name: 'Soot Pearl', sym: '●', text: 'Your first attack each fight deals 5 more damage.' },
  'glass-chimney':  { name: 'Glass Chimney', sym: '◐', text: 'Start each fight with 9 Block.' },
  'silver-thimble': { name: 'Silver Thimble', sym: '◎', text: 'Gain 1 extra Candlelight on the first turn of each fight.' },
  'catalog-card':   { name: 'Catalog Card', sym: '▤', text: 'Shop prices are 25% lower.' },
  'ember-quill':    { name: 'Ember Quill', sym: '✒', text: 'Burn you apply is increased by 1.' },
  'velvet-ribbon':  { name: 'Velvet Ribbon', sym: '≋', text: 'Heal 4 HP after each fight.' },
  'moonstone-lens': { name: 'Moonstone Lens', sym: '☾', text: 'Card rewards offer 4 choices instead of 3.' },
};

export const EVENTS = [
  {
    id: 'dry-nook', title: 'A Dry Nook',
    body: 'Behind a fallen shelf, a reading nook stayed dry. A cushion, a teapot gone cold, and somebody\u2019s careful notes in the margin: \u201Crest here. The water can wait.\u201D',
    choices: [
      { label: 'Rest a while', detail: 'Heal 14 HP.', effect: 'heal14' },
      { label: 'Read the margin notes', detail: 'Gain a random card. Lose 5 HP to a paper cut ambush.', effect: 'card-hurt' },
      { label: 'Search the cushions', detail: 'Find 45 gold in loose change.', effect: 'gold45' },
    ],
  },
  {
    id: 'inkwell', title: 'The Singing Inkwell',
    body: 'An inkwell hums a low note. The ink inside reflects a ceiling that is not this ceiling, and a moth that is almost you, holding a brighter lamp.',
    choices: [
      { label: 'Dip your bookmark in', detail: 'Upgrade a random card in your deck.', effect: 'upgrade-random' },
      { label: 'Drink a careful sip', detail: '+6 Max HP. Lose 8 HP now.', effect: 'maxhp-hurt' },
      { label: 'Leave it humming', detail: 'Gain 30 gold from a grateful sprite.', effect: 'gold30' },
    ],
  },
  {
    id: 'floodgate', title: 'The Floodgate Wheel',
    body: 'A brass wheel, green with age, marked DRAIN in three hands. Something below the water is breathing slowly through the pipes.',
    choices: [
      { label: 'Turn the wheel', detail: 'Drain a vault: gain a relic, but take 10 damage from the rush of water.', effect: 'relic-hurt' },
      { label: 'Oil it and sell the oil', detail: 'Gain 60 gold.', effect: 'gold60' },
      { label: 'Walk away dry', detail: 'Heal 6 HP and keep your feet dry.', effect: 'heal6' },
    ],
  },
  {
    id: 'lost-reader', title: 'A Lost Reader',
    body: 'A tiny beetle in spectacles is trying to carry a book three times its size up the stairs. It looks at your lantern the way sailors look at lighthouses.',
    choices: [
      { label: 'Carry the book up', detail: 'Lose 6 HP to the climb. Gain a relic the beetle was using as a bookmark.', effect: 'relic-hurt6' },
      { label: 'Light its way', detail: 'Heal 10 HP, warmed by being needed.', effect: 'heal10' },
      { label: 'Trade bookmarks', detail: 'Remove a random starter card from your deck.', effect: 'remove-starter' },
    ],
  },
];
