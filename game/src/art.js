// Hand-drawn inline SVG creatures. No images, no emoji: every fighter in the
// flooded library is a few ellipses, paths and one warm lantern glow.

const glow = (cx, cy, r) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#lampglow)"/>`;

const DEFS = `<defs>
  <radialGradient id="lampglow"><stop offset="0%" stop-color="#ffd97a" stop-opacity=".85"/>
  <stop offset="45%" stop-color="#f0a832" stop-opacity=".35"/>
  <stop offset="100%" stop-color="#f0a832" stop-opacity="0"/></radialGradient>
  <linearGradient id="wing" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#f3e2bb"/><stop offset="100%" stop-color="#c9a86a"/></linearGradient>
  <linearGradient id="inkbody" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#2c4a63"/><stop offset="100%" stop-color="#12242f"/></linearGradient>
  <linearGradient id="mildew" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#7fae5a"/><stop offset="100%" stop-color="#3d5c2e"/></linearGradient>
  <linearGradient id="page" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#f7e8c4"/><stop offset="100%" stop-color="#d9bc82"/></linearGradient>
</defs>`;

function moth() {
  return `<svg viewBox="0 0 240 240" role="img" aria-label="The moth librarian with her paper lantern">
  ${DEFS}${glow(186, 150, 74)}
  <ellipse cx="70" cy="96" rx="62" ry="34" fill="url(#wing)" opacity=".92" transform="rotate(-32 70 96)"/>
  <ellipse cx="168" cy="92" rx="58" ry="32" fill="url(#wing)" opacity=".92" transform="rotate(30 168 92)"/>
  <circle cx="52" cy="82" r="11" fill="#8a5c2e" opacity=".65"/><circle cx="186" cy="76" r="10" fill="#8a5c2e" opacity=".65"/>
  <ellipse cx="84" cy="150" rx="44" ry="24" fill="#e8cf9c" opacity=".85" transform="rotate(28 84 150)"/>
  <ellipse cx="156" cy="148" rx="42" ry="23" fill="#e8cf9c" opacity=".85" transform="rotate(-26 156 148)"/>
  <ellipse cx="120" cy="138" rx="27" ry="52" fill="#a87f4f"/>
  <ellipse cx="120" cy="142" rx="18" ry="42" fill="#c9a86a"/>
  <path d="M104 118 q16 10 32 0 M102 142 q18 11 36 0 M104 166 q16 10 32 0" stroke="#8a6535" stroke-width="4" fill="none" stroke-linecap="round"/>
  <circle cx="120" cy="76" r="30" fill="#b8905c"/>
  <path d="M104 54 q-22 -30 -44 -34 M136 54 q22 -30 44 -34" stroke="#6e4d24" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="58" cy="19" r="7" fill="#e8cf9c"/><circle cx="182" cy="19" r="7" fill="#e8cf9c"/>
  <circle cx="109" cy="74" r="6.5" fill="#241608"/><circle cx="131" cy="74" r="6.5" fill="#241608"/>
  <circle cx="111" cy="71" r="2.2" fill="#fff3c4"/><circle cx="133" cy="71" r="2.2" fill="#fff3c4"/>
  <circle cx="109" cy="74" r="13" fill="none" stroke="#5a3d14" stroke-width="3"/>
  <circle cx="131" cy="74" r="13" fill="none" stroke="#5a3d14" stroke-width="3"/>
  <path d="M122 74 h-4" stroke="#5a3d14" stroke-width="3"/>
  <path d="M112 90 q8 6 16 0" stroke="#5a3d14" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <path d="M140 128 q34 8 44 26" stroke="#6e4d24" stroke-width="6" fill="none" stroke-linecap="round"/>
  <rect x="168" y="122" width="38" height="56" rx="9" fill="#f6bc4e" stroke="#8a5a10" stroke-width="3.5"/>
  <path d="M168 140 h38 M168 160 h38" stroke="#c97e14" stroke-width="3"/>
  <rect x="180" y="110" width="14" height="12" rx="3" fill="#8a5a10"/>
  <ellipse cx="187" cy="150" rx="8" ry="14" fill="#fff3c4"/>
  <path d="M96 186 l-8 22 M144 186 l8 22" stroke="#6e4d24" stroke-width="6" stroke-linecap="round"/>
  </svg>`;
}

function sprite() {
  return `<svg viewBox="0 0 240 240" role="img" aria-label="Ink sprite">${DEFS}
  <path d="M120 34 q58 44 52 104 q-5 52 -52 52 q-47 0 -52 -52 q-6 -60 52 -104z" fill="url(#inkbody)"/>
  <path d="M84 66 q-14 -26 -34 -30 M156 66 q14 -26 34 -30" stroke="#2c4a63" stroke-width="9" fill="none" stroke-linecap="round"/>
  <circle cx="96" cy="112" r="13" fill="#eaf6f2"/><circle cx="144" cy="112" r="13" fill="#eaf6f2"/>
  <circle cx="98" cy="116" r="6" fill="#0a1a22"/><circle cx="142" cy="116" r="6" fill="#0a1a22"/>
  <path d="M96 152 q24 16 48 0" stroke="#9fd8d2" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="78" cy="138" r="8" fill="#3f7a8c" opacity=".8"/><circle cx="164" cy="132" r="6" fill="#3f7a8c" opacity=".8"/>
  <path d="M92 190 q4 18 -4 26 M148 190 q-4 18 4 26" stroke="#12242f" stroke-width="10" fill="none" stroke-linecap="round"/>
  </svg>`;
}

function hound() {
  return `<svg viewBox="0 0 240 240" role="img" aria-label="Mildew hound">${DEFS}
  <ellipse cx="122" cy="140" rx="76" ry="46" fill="url(#mildew)"/>
  <circle cx="66" cy="104" r="40" fill="#6d9a4e"/>
  <path d="M40 84 q-24 -30 -8 -52 q26 8 30 38z M92 80 q6 -36 34 -42 q10 28 -10 46z" fill="#4d7038"/>
  <ellipse cx="44" cy="122" rx="26" ry="18" fill="#8fbc6e"/>
  <circle cx="30" cy="116" r="8" fill="#24351a"/>
  <circle cx="70" cy="98" r="7" fill="#1c2c12"/><circle cx="72" cy="95" r="2.4" fill="#eaf6d8"/>
  <path d="M34 134 q14 10 30 4 l-6 12 l-8 -9 l-7 10 l-6 -11z" fill="#f3e2bb"/>
  <circle cx="120" cy="112" r="15" fill="#a8cc82" opacity=".8"/><circle cx="160" cy="140" r="19" fill="#a8cc82" opacity=".65"/>
  <circle cx="96" cy="152" r="11" fill="#c4e09c" opacity=".7"/>
  <path d="M190 118 q40 -18 42 -52" stroke="#5c8442" stroke-width="13" fill="none" stroke-linecap="round"/>
  <path d="M78 176 v34 M168 176 v34" stroke="#4d7038" stroke-width="15" stroke-linecap="round"/>
  </svg>`;
}

function wasp() {
  return `<svg viewBox="0 0 240 240" role="img" aria-label="Paper wasp">${DEFS}
  <ellipse cx="82" cy="72" rx="56" ry="22" fill="#eaf6f2" opacity=".55" transform="rotate(-26 82 72)"/>
  <ellipse cx="162" cy="66" rx="52" ry="20" fill="#eaf6f2" opacity=".45" transform="rotate(22 162 66)"/>
  <ellipse cx="122" cy="142" rx="44" ry="62" fill="url(#page)"/>
  <path d="M84 118 q38 16 76 0 M80 150 q42 18 84 0 M90 184 q32 14 64 0" stroke="#8a6a35" stroke-width="9" fill="none"/>
  <circle cx="122" cy="70" r="27" fill="#e8cf9c"/>
  <circle cx="111" cy="66" r="6" fill="#241608"/><circle cx="133" cy="66" r="6" fill="#241608"/>
  <path d="M108 48 q-16 -24 -36 -26 M136 48 q16 -24 36 -26" stroke="#8a6a35" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M122 202 l-9 30 h18z" fill="#8a5c2e"/>
  <path d="M86 130 l-34 22 M158 130 l34 22 M88 168 l-30 26 M156 168 l30 26" stroke="#8a6a35" stroke-width="6" stroke-linecap="round"/>
  </svg>`;
}

function tome() {
  return `<svg viewBox="0 0 240 240" role="img" aria-label="Soggy tome">${DEFS}
  <path d="M120 52 q-52 -26 -88 -12 v138 q36 -14 88 12 q52 -26 88 -12 V40 q-36 -14 -88 12z" fill="url(#page)" stroke="#8a6a35" stroke-width="4"/>
  <path d="M120 52 v138" stroke="#b08d4f" stroke-width="4"/>
  <path d="M48 78 q34 -10 58 4 M48 104 q34 -10 58 4 M48 130 q34 -10 58 4 M134 82 q24 -14 58 -4 M134 108 q24 -14 58 -4 M134 134 q24 -14 58 -4" stroke="#a88a5c" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="88" cy="160" r="8" fill="#241608"/><circle cx="152" cy="160" r="8" fill="#241608"/>
  <path d="M104 176 q16 -10 32 0" stroke="#5a3d14" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M40 178 q-6 26 8 34 M200 178 q6 26 -8 34" stroke="#3f7a8c" stroke-width="9" fill="none" stroke-linecap="round"/>
  <circle cx="60" cy="58" r="10" fill="#7fae5a" opacity=".75"/><circle cx="186" cy="66" r="13" fill="#7fae5a" opacity=".6"/>
  </svg>`;
}

function wraith() {
  return `<svg viewBox="0 0 240 240" role="img" aria-label="Candle wraith">${DEFS}${glow(120, 92, 86)}
  <path d="M120 26 q30 40 24 74 q-5 30 -24 30 q-19 0 -24 -30 q-6 -34 24 -74z" fill="#ffd97a"/>
  <path d="M120 62 q16 24 12 44 q-3 16 -12 16 q-9 0 -12 -16 q-4 -20 12 -44z" fill="#fff3c4"/>
  <circle cx="111" cy="98" r="4.5" fill="#7a3a08"/><circle cx="129" cy="98" r="4.5" fill="#7a3a08"/>
  <path d="M82 140 h76 l8 74 q-24 -14 -46 0 q-22 -14 -46 0z" fill="#e8dcc0"/>
  <path d="M96 140 q-2 30 6 44 M144 140 q2 26 -5 40" stroke="#c9b183" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M84 158 q-34 10 -40 36 M156 158 q34 10 40 36" stroke="#d9c9a2" stroke-width="11" fill="none" stroke-linecap="round"/>
  </svg>`;
}

function knight() {
  return `<svg viewBox="0 0 240 240" role="img" aria-label="Dust knight">${DEFS}
  <path d="M120 30 q52 0 52 58 v54 q0 40 -52 58 q-52 -18 -52 -58 V88 q0 -58 52 -58z" fill="#9aa48e"/>
  <path d="M120 30 q52 0 52 58 v10 H68 V88 q0 -58 52 -58z" fill="#b6bfa4"/>
  <rect x="82" y="108" width="76" height="13" rx="6" fill="#2c3324"/>
  <circle cx="100" cy="114" r="4" fill="#ffd97a"/><circle cx="140" cy="114" r="4" fill="#ffd97a"/>
  <path d="M120 132 v52 M92 158 h56" stroke="#6e7a5e" stroke-width="7" stroke-linecap="round"/>
  <path d="M120 30 q-6 -26 18 -34 q4 22 -6 36z" fill="#c84b3a"/>
  <circle cx="86" cy="70" r="12" fill="#c4cdb2" opacity=".8"/><circle cx="158" cy="150" r="15" fill="#c4cdb2" opacity=".6"/>
  <path d="M52 128 l-26 66 M188 128 l26 66" stroke="#7a8668" stroke-width="14" stroke-linecap="round"/>
  <path d="M188 128 l34 -58 l10 6 l-24 62z" fill="#d9c9a2" stroke="#8a6a35" stroke-width="3"/>
  </svg>`;
}

function archivist() {
  return `<svg viewBox="0 0 240 240" role="img" aria-label="Flooded archivist">${DEFS}
  <path d="M64 214 q4 -84 56 -84 q52 0 56 84z" fill="#274e4a"/>
  <path d="M92 150 h56 l-8 64 h-40z" fill="#1f4046"/>
  <circle cx="120" cy="92" r="44" fill="#c9d8c8"/>
  <path d="M78 84 q6 -48 42 -48 q36 0 42 48 q-20 -20 -42 -20 q-22 0 -42 20z" fill="#3d5c4a"/>
  <circle cx="103" cy="92" r="6" fill="#12242f"/><circle cx="137" cy="92" r="6" fill="#12242f"/>
  <circle cx="103" cy="92" r="15" fill="none" stroke="#8a6a35" stroke-width="3.5"/>
  <circle cx="137" cy="92" r="15" fill="none" stroke="#8a6a35" stroke-width="3.5"/>
  <path d="M106 120 q14 8 28 0" stroke="#3d5c4a" stroke-width="4.5" fill="none" stroke-linecap="round"/>
  <rect x="146" y="150" width="58" height="44" rx="5" fill="#6e3b2a" transform="rotate(8 175 172)"/>
  <rect x="154" y="158" width="42" height="28" rx="3" fill="url(#page)" transform="rotate(8 175 172)"/>
  <path d="M70 168 q-30 14 -34 40 M170 160 q28 4 36 26" stroke="#274e4a" stroke-width="14" fill="none" stroke-linecap="round"/>
  <path d="M52 214 q16 -10 32 0 q16 10 32 0 q16 -10 32 0 q16 10 32 0" stroke="#3f9aa2" stroke-width="6" fill="none" stroke-linecap="round"/>
  </svg>`;
}

function boss() {
  return `<svg viewBox="0 0 240 240" role="img" aria-label="The Drowned Index">${DEFS}${glow(120, 96, 92)}
  <path d="M120 44 q-58 -30 -96 -14 v150 q38 -16 96 14 q58 -30 96 -14 V30 q-38 -16 -96 14z" fill="#17363b" stroke="#c9a86a" stroke-width="4"/>
  <path d="M120 52 q-50 -24 -84 -12 v128 q34 -12 84 12 q50 -24 84 -12 V40 q-34 -12 -84 12z" fill="url(#page)"/>
  <path d="M120 52 v128" stroke="#b08d4f" stroke-width="4"/>
  <path d="M48 76 q30 -8 52 2 M48 98 q30 -8 52 2 M140 78 q22 -10 52 -2 M140 100 q22 -10 52 -2" stroke="#a88a5c" stroke-width="5" fill="none" stroke-linecap="round"/>
  <ellipse cx="120" cy="126" rx="34" ry="26" fill="#f7e8c4" stroke="#8a6a35" stroke-width="3.5"/>
  <circle cx="120" cy="126" r="15" fill="#145055"/><circle cx="120" cy="126" r="7" fill="#071d22"/>
  <circle cx="125" cy="120" r="3.4" fill="#ffd97a"/>
  <path d="M84 166 q36 22 72 0 l-10 14 l-12 -10 l-14 12 l-14 -12 l-12 10z" fill="#5a2a20"/>
  <path d="M34 150 q-30 26 -16 56 M206 150 q30 26 16 56 M60 188 q-14 30 4 44 M180 188 q14 30 -4 44" stroke="#145055" stroke-width="12" fill="none" stroke-linecap="round"/>
  <circle cx="18" cy="208" r="9" fill="#1f6a72"/><circle cx="222" cy="208" r="9" fill="#1f6a72"/>
  <path d="M96 30 l8 -18 l10 14 l10 -18 l8 20" stroke="#e9c33c" stroke-width="6" fill="none" stroke-linejoin="round"/>
  </svg>`;
}

const ART = { moth, sprite, hound, wasp, tome, wraith, knight, archivist, boss };

export function creature(art) {
  return (ART[art] || sprite)();
}
