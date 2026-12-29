/*
 * The About game: walk the hero from the data to a developer, a builder and a CEO, and help each one.
 * Pixel art drawn on a small canvas; the words are real text on top of it.
 */
export function startGame(root) {
const W = 424, H = 104, TOP = 9, FLOOR = 87, LINE = 96;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let running = 0;
// one palette for everything
const P = {
  k:'#16120e', w:'#f1ece2', q:'#cfc6b6', g:'#9c9283', G:'#6d6457', d:'#4a4236', D:'#3b3327', x:'#2a241c',
  a:'#ffb454', A:'#c47f30', y:'#ffe0a8',
  t:'#4fa59b', T:'#347570', l:'#7cc4b8',
  s:'#dda477', S:'#b47a52', z:'#a87049', Z:'#83533a', f:'#eec09a',
  h:'#2b1d15', H:'#52382a', o:'#8a5a34', O:'#66422a', j:'#a2734a',
  b:'#5f84a9', B:'#43617f', c:'#8fb0cc', n:'#3a4763', N:'#2a3349',
  r:'#cc6552', R:'#984535', p:'#8e77ab', v:'#685383', e:'#79b884', E:'#4d8059',
  m:'#a8664e', M:'#80493a',
};

const canvas = root.querySelector('canvas');
const ctx = canvas.getContext('2d');
let cam = 0;
const R = (x, y, w, h, c) => { ctx.fillStyle = P[c] || c; ctx.fillRect(Math.round(x) - cam, Math.round(y) - TOP, w, h); };
// outlined block with a lit top-left and a shaded right side
function block(x, y, w, h, fill, light, shade) {
  R(x, y, w, h, 'k'); R(x+1, y+1, w-2, h-2, fill);
  if (light) R(x+1, y+1, w-2, 1, light);
  if (shade) R(x+w-3, y+2, 2, h-3, shade);
}

// ---------------------------------------------------------- sprites
const cache = new Map();
function sprite(rows, map) {
  const c = document.createElement('canvas');
  c.width = Math.max(...rows.map(r => r.length)); c.height = rows.length;
  const g = c.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.') return;
    g.fillStyle = P[(map && map[ch]) || ch]; g.fillRect(x, y, 1, 1);
  }));
  return c;
}
function put(rows, x, y, map, flip) {
  const key = rows.join('/') + JSON.stringify(map || 0);
  let s = cache.get(key);
  if (!s) cache.set(key, s = sprite(rows, map));
  ctx.save();
  ctx.translate(Math.round(x) - cam + (flip ? s.width : 0), Math.round(y) - TOP);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(s, 0, 0);
  ctx.restore();
}

// heads face right (three-quarter view), 18 wide
const HEAD_SAMI = [
  '.....kk.kkk.kk....',
  '...kkHhkhHhkHhk...',
  '..kHhhhhhhhhhhhk..',
  '.khhhHhhhHhhhHhhk.',
  '.kHhhhhhhhhhhhhhk.',
  'khhhHhhhHhhhhHhhk.',
  'kHhhhhhhsssshsshk.',
  '.khhHhsssssssssk..',
  '.khhhSsssksssksk..',
  '..khSSsssksssksk..',
  '..kkkSsssssssssk..',
  '....kSSsssSSSsk...',
  '.....kSsssssSk....',
  '......kkSSSkk.....',
];
const HEAD_DEV = [
  '..................',
  '.....kkkkkkk......',
  '...kkjjjjjoookk...',
  '..kojooooooooook..',
  '..koooooooooooook.',
  '.kOooooooooooOOk..',
  '.kOOoooffffffook..',
  '.kOOOofffffffffk..',
  '.kOOOSsffkfffkfk..',
  '..kOSSsffkfffkfk..',
  '..kkkSsfffffffffk.',
  '....kSsffffffffk..',
  '.....kSsfffSSfk...',
  '......kkSSSSkk....',
];
const HEAD_IDEA = [
  '......kkkkkk......',
  '....kkHHHhhhkk....',
  '...kHHhhhhhhhhk...',
  '..kHhhhhhhhhhhhk..',
  '.kHhhhhhhhhhhhhhk.',
  '.khhhhzzzzhhzzhhk.',
  '.khhhzzzzzzzzzhhk.',
  '.khhhzGGGzzGGGhhk.',
  '.khhhzGzkGGGzkGhk.',
  '.khhhZzGGGzzGGGhk.',
  '.khhhZzzzzzzzzzhk.',
  '.khhhkZzzzZZzzkhk.',
  'khhhhhkZzzzzZkhhhk',
  'khhhhkkkZZZZkkkhhk',
];
const HEAD_BOSS = [
  '..................',
  '.....kkkkkkk......',
  '...kkqqqqqqqkk....',
  '..kqqgggggggqqk...',
  '..kqggggggggggqk..',
  '..kgggffffffffgk..',
  '..kggfffffffffffk.',
  '..kggffkkkffkkkfk.',
  '..kgSsfkwkkkkwkkk.',
  '...kSsfkkkffkkkfk.',
  '...kSsfffffffffk..',
  '....kSffffffffk...',
  '.....kSfffSSfk....',
  '......kkSSSSk.....',
];

// torsos: 1 shirt, 2 shade, 3 light; arms down
const TORSO = [
  '.....k11sSS1k.....',
  '....k3311111kk....',
  '...k33111111121k..',
  '..k131k1111k1121k.',
  '..k131k1111k1121k.',
  '..k111k1111k1111k.',
  '..k111k1111k1111k.',
  '..ksSk21111k1sSk..',
  '..kssk22222k2ssk..',
  '...kk.kkkkkk.kk...',
];
// one arm forward
const TORSO_REACH = [
  '.....k11sSS1k.......',
  '....k3311111kkk.....',
  '...k33111111111kkkk.',
  '..k131k11113111111sk',
  '..k131k11111111111ssk',
  '..k111k1111122222kssk',
  '..k111k11111kkkkk.kk.',
  '..ksSk21111k........',
  '..kssk22222k........',
  '...kk.kkkkkk........',
];
const TORSO_SUIT = [
  '.....k1wwsSwk.....',
  '....k331wrrwkk....',
  '...k33111rr1121k..',
  '..k131k11rr11121k.',
  '..k131k11r111121k.',
  '..k111k11111k111k.',
  '..k111k1w111k111k.',
  '..kfSk21111k1fSk..',
  '..kffk22222k2ffk..',
  '...kk.kkkkkk.kk...',
];
// the CEO without the pressing arm, which is drawn as it moves
const SUIT_ONE = [
  '.....k1wwsSwk.....',
  '....k331wrrwkk....',
  '...k33111rr112k...',
  '..k131k11rr1111k..',
  '..k131k11r11111k..',
  '..k111k11111k1k...',
  '..k111k1w111k.....',
  '..kfSk21111k......',
  '..kffk22222k......',
  '...kk.kkkkkk......',
];
// legs: 4 trousers, 5 shade
const LEGS = [
  '.....k4444445k....',
  '.....k4444445k....',
  '.....k444k445k....',
  '.....k445k445k....',
  '.....k445k445k....',
  '.....k445k445k....',
  '.....kwqqkkwqqk...',
  '.....kkkkk.kkkkk..',
];
const STEP_A = [
  '.....k4444445k....',
  '....k44444444k....',
  '...k444kk4444k....',
  '..k554k...k444k...',
  '..k55k.....k444k..',
  '.k55k.......k44k..',
  '.kwqk.......kwqqk.',
  '..kk........kkkkk.',
];
const STEP_B = [
  '.....k4444445k....',
  '.....k4444445k....',
  '......k44445k.....',
  '......k55445k.....',
  '.....k55kk44k.....',
  '.....kwqk.k4k.....',
  '......kk..kwqqk...',
  '..........kkkkk...',
];
// the developer, seated, hands toward the desk
const SIT = [
  '.....k11sSS1k.........',
  '....k3311111kk........',
  '...k33111111111k......',
  '...k31k111111111k.....',
  '...k11k11111kk111kkk..',
  '...k11k211111k11111ffk',
  '...k11k21111111111kffk',
  '...k2kk22222kkkkkk.kk.',
  '....k444444444445k....',
  '....k4444444444445k...',
  '.....kkkkkkkkk4445k...',
  '..............k445k...',
  '..............k445k...',
  '..............kwqqk...',
  '..............kkkkkk..',
];
const SAMI = {1:'t',2:'T',3:'l',4:'n',5:'N'}, DEV = {1:'e',2:'E',3:'e',4:'n',5:'N'},
      IDEA = {1:'p',2:'v',3:'p',4:'d',5:'x'}, BOSS = {1:'n',2:'N',3:'b',4:'n',5:'N'};

// feet stand on FLOOR
function person(x, head, colours, { torso = TORSO, legs = LEGS, flip = false, bob = 0, dy = 0 } = {}) {
  const top = FLOOR - 31 + dy, ox = flip ? x - 9 : x - 9;
  const part = (rows, y) => {
    const width = Math.max(...rows.map(r => r.length));
    put(rows, flip ? x + 9 - width : ox, y, colours, flip);
  };
  part(legs, top + 23);
  part(torso, top + 13 + bob);
  part(head, top + bob);
}

// ---------------------------------------------------------- small 3x5 letters
const F = { A:'010101111101101', B:'110101110101110', C:'011100100100011', D:'110101101101110', E:'111100110100111',
  G:'011100101101011', H:'101101111101101', I:'111010010010111', L:'100100100100111', N:'101111111111101',
  O:'010101101101010', P:'110101110100100', R:'110101110101101', S:'011100010001110', T:'111010010010010',
  U:'101101101101111', W:'1000110001101011010101010' };
function word(text, cx, y, c) {
  const wide = ch => F[ch].length / 5;
  let x = cx - Math.floor([...text].reduce((n, ch) => n + wide(ch) + 1, -1) / 2);
  for (const ch of text) { const w = wide(ch); [...F[ch]].forEach((b, i) => { if (b === '1') R(x + i % w, y + (i / w | 0), 1, 1, c); }); x += w + 1; }
}

F.N = '110101101101101';
// ---------------------------------------------------------- game state
const SPEED = 62, END = 398;
// where the hero can talk to each person: [from, to]
const ZONE = { dev: [112, 182], maker: [186, 252], boss: [322, 398] };
let s, clock = 0;
const timers = [];
const later = (run, ms) => timers.push(setTimeout(run, ms));
function fresh() {
  timers.splice(0).forEach(clearTimeout);
  root.querySelectorAll('.game__xp').forEach(e => e.remove());
  s = { x: 16, face: 1, walking: false, xp: 0, front: 30,
    dev: null, maker: null, boss: null,   // time each one was helped
    hard: -9, pick: 'sam', met: null };
}
fresh();
const since = (at) => (at === null ? -1 : clock - at);
const near = () => Object.keys(ZONE).find(k => s.x >= ZONE[k][0] && s.x <= ZONE[k][1]) || null;
const busy = () => clock - s.hard < 1.8;

const stage = root.querySelector('.game__stage'), layer = root.querySelector('.game__layer'), frame = root.querySelector('.game__frame');
const xpNow = root.querySelector('.game__xp-now'), goalText = root.querySelector('.game__goal'), help = root.querySelector('.game__help');
function reward(x) {
  s.xp += 10;
  xpNow.textContent = s.xp;
  const e = document.createElement('div');
  e.className = 'game__xp'; e.textContent = '+10 XP';
  place(e, x, 40);
  stage.appendChild(e);
  later(() => e.remove(), 1500);
}
function choose(what) {
  if (near() !== 'maker' || s.maker !== null || busy()) return;
  s.pick = what;
  if (layer.contains(document.activeElement)) frame.focus({ preventScroll: true });
  if (what === 'hard') s.hard = clock;
  else { s.maker = clock; s.face = 1; later(() => reward(214), 900); }
}
function act() {
  const who = near();
  if (who === 'dev' && s.dev === null) { s.dev = clock; s.face = s.x < 150 ? 1 : -1; later(() => reward(139), 900); }
  else if (who === 'maker') choose(s.pick);
  else if (who === 'boss' && s.boss === null) { s.boss = clock; s.face = 1; later(() => reward(358), 700); }
}

// ---------------------------------------------------------- scenery
function floor() {
  for (let x = 6; x < W - 8; x += 8) { R(x, FLOOR - 2, 4, 1, 'g'); R(x, FLOOR - 1, 4, 1, 'G'); }
  R(2, FLOOR, W - 4, 1, 'G'); R(2, FLOOR + 1, W - 4, 3, 'd'); R(2, FLOOR + 4, W - 4, 9, 'D'); R(2, FLOOR + 13, W - 4, 1, 'x');
}
function line() {
  const front = Math.round(s.front), broken = s.dev === null;
  R(30, LINE - 1, 364, 4, 'x'); R(30, LINE, 364, 2, 'd');
  R(30, LINE, front - 30, 2, 'A'); R(30, LINE, front - 30, 1, 'a');
  if (broken) { R(158, LINE - 2, 9, 6, 'D'); R(157, LINE, 1, 2, 'r'); R(167, LINE, 1, 2, 'r'); R(160, LINE + 3, 2, 1, 'r'); R(164, LINE - 2, 1, 1, 'r'); }
  const at = 30 + (clock * 34) % 110;
  if (!calm) for (let x = at; x < front - 8; x += 110) R(x, LINE, 9, 2, 'y');
  for (const x of [56, 158, 214, 394]) {
    const on = front >= x && !(broken && x === 158);
    R(x - 1, FLOOR, 4, LINE - FLOOR, 'x'); R(x, FLOOR, 2, LINE - FLOOR, on ? 'A' : 'd');
    R(x - 2, LINE - 1, 6, 4, on ? 'a' : 'G');
  }
  for (const [name, x, on] of [['DATA', 56, true], ['CODE', 158, !broken], ['BUILD', 214, s.maker !== null], ['INSIGHT', 370, s.boss !== null]])
    word(name, x, LINE + 7, on ? 'q' : 'G');
}
function database() {
  const x = 42, w = 28;
  for (let i = 0; i < 3; i++) {
    const y = FLOOR - 13 - i * 12;
    R(x+4, y-3, w-8, 1, 'k'); R(x+1, y-2, 3, 1, 'k'); R(x+w-4, y-2, 3, 1, 'k'); R(x, y-1, 1, 12, 'k'); R(x+w-1, y-1, 1, 12, 'k');
    R(x+4, y-2, w-8, 1, 'c'); R(x+1, y-1, w-2, 3, 'c');
    R(x+1, y+2, w-2, 9, 'b'); R(x+1, y+1, 3, 1, 'b'); R(x+w-4, y+1, 3, 1, 'b'); R(x+4, y+2, w-8, 1, 'w');
    R(x+w-7, y+3, 6, 8, 'B'); R(x+3, y+4, 2, 6, 'c');
    R(x+1, y+11, 3, 1, 'k'); R(x+w-4, y+11, 3, 1, 'k'); R(x+4, y+12, w-8, 1, 'k'); R(x+4, y+11, w-8, 1, 'B');
    R(x+9, y+6, 7, 2, 'y'); R(x+18, y+6, 2, 2, 'e');
  }
}
function desk() {
  const o = 50, fixed = s.dev !== null && since(s.dev) > 0.8;
  block(78+o, FLOOR - 26, 4, 17, 'n', 'b'); block(78+o, FLOOR - 11, 16, 4, 'n', 'b'); R(85+o, FLOOR - 7, 3, 5, 'k'); R(81+o, FLOOR - 2, 11, 2, 'k');
  person(89+o, HEAD_DEV, DEV, { legs: ['..................'], torso: ['..................'], dy: 3 });
  put(SIT, 80+o, FLOOR - 15, DEV);
  if (fixed && Math.floor(clock * 3) % 2) R(100+o, FLOOR - 11, 2, 1, 'f');
  R(101+o, FLOOR - 7, 30, 3, 'k'); R(102+o, FLOOR - 6, 28, 1, 'j'); R(127+o, FLOOR - 4, 3, 4, 'k'); R(128+o, FLOOR - 4, 1, 4, 'O'); R(106+o, FLOOR - 4, 3, 4, 'k'); R(107+o, FLOOR - 4, 1, 4, 'O');
  block(100+o, FLOOR - 9, 9, 3, 'g', 'q');
  R(117+o, FLOOR - 11, 4, 4, 'k'); R(113+o, FLOOR - 8, 12, 2, 'k');
  block(105+o, FLOOR - 34, 26, 24, 'd', 'G');
  R(107+o, FLOOR - 32, 22, 20, '#14202b');
  [[0,11],[3,8],[3,14],[6,7],[0,10]].forEach(([indent, len], i) => {
    const y = FLOOR - 30 + i * 3;
    if (!fixed && i === 2) { R(109+o + indent, y, 5, 1, 'r'); R(118+o, y + 1, 5, 1, 'r'); }
    else R(109+o + indent, y, len, 1, !fixed && i > 2 ? 'G' : fixed ? 'e' : 'r');
  });
}
function factory() {
  const x = 236, y = FLOOR - 36, on = s.maker !== null && since(s.maker) > 1.2;
  block(x + 30, y - 19, 9, 22, 'm', 'q', 'M'); R(x + 29, y - 20, 11, 3, 'k'); R(x + 30, y - 19, 9, 1, 'g');
  for (let i = 0; i < 3; i++) {
    const rx = x + i * 16;
    for (let c = 0; c < 16; c++) { const hh = 1 + Math.floor(c * 0.6); R(rx + c, y - hh, 1, 1, 'k'); R(rx + c, y - hh + 1, 1, hh - 1, c > 12 ? 'G' : 'g'); }
    R(rx + 15, y - 10, 1, 10, 'k');
  }
  block(x, y, 49, 36, 'm');
  for (let r = 0; r < 8; r++) { R(x + 1, y + 4 + r * 4, 47, 1, 'M'); for (let c = (r % 2) * 5 + 4; c < 46; c += 10) R(x + c, y + 1 + r * 4, 1, 3, 'M'); }
  for (let i = 0; i < 3; i++) { const wx = x + 5 + i * 15; block(wx, y + 7, 10, 10, on ? 'y' : '#14202b'); R(wx + 4, y + 8, 1, 8, on ? 'A' : 'd'); R(wx + 1, y + 11, 8, 1, on ? 'A' : 'd'); }
  block(x + 17, y + 22, 15, 14, 'x', 'd');
}
// a brick with its two studs on top, or underneath when it is upside down
function brick(x, y, [c, hi, sh], down) {
  const sy = down ? y + 7 : y - 2;
  for (const sx of [x + 3, x + 9]) { R(sx, sy, 4, 2, 'k'); R(sx + 1, sy + (down ? 0 : 1), 2, 1, c); }
  block(x, y, 16, 7, c, hi, sh);
}
const BLUE = ['b', 'c', 'B'], RED = ['r', 'f', 'R'], YELLOW = ['a', 'y', 'A'], TEAL = ['t', 'l', 'T'];
function bricks() {
  const x = 204;
  block(x - 2, FLOOR - 9, 20, 9, 'o', 'j', 'O');          // her crate
  const base = FLOOR - 16, t = since(s.maker);
  const shaking = busy() ? Math.round(Math.sin(clock * 40)) : 0;
  brick(x, base, BLUE);
  if (s.maker === null) brick(x + shaking, base - 11 - (busy() ? Math.abs(Math.round(Math.sin(clock * 20) * 2)) : 0), RED, true); // studs against studs
  else if (t < 0.9) {
    const p = clamp01(t / 0.9);
    brick(x, base - 11 - Math.round(Math.sin(p * Math.PI) * 14) + Math.round(p * 4), RED, p < 0.5);
  } else {
    brick(x, base - 7, RED);
    if (t > 1.2) brick(x, base - 14 - Math.round(Math.max(0, 1.5 - t) * 20), YELLOW);
    if (t > 1.6) brick(x, base - 21 - Math.round(Math.max(0, 1.9 - t) * 20), TEAL);
  }
}
const clamp01 = v => Math.min(1, Math.max(0, v));
// her ideas, in a thought bubble, until it is built
function ideas() {
  if (s.maker !== null) return;
  const x = 204, y = 22, w = 58, h = 22;
  R(x+2, y, w-4, h, 'k'); R(x, y+2, w, h-4, 'k'); R(x+2, y+1, w-4, h-2, 'w'); R(x+1, y+2, w-2, h-4, 'w');
  R(226, y+h+2, 5, 4, 'k'); R(227, y+h+3, 3, 2, 'w'); R(229, y+h+8, 3, 3, 'k');
  put(['...kkkk...','..kaaaak..','.kayyaaak.','.kayaaaak.','.kaaaaaak.','..kaaaak..','...kAAk...','...kggk...','...kGGk...','....kk....'], x+5, y+6);
  put(['...nnnn...','..n....n..','.n..n...n.','n...n....n','n...n....n','n...nnn..n','n........n','.n......n.','..n....n..','...nnnn...'], x+24, y+6);
  put(['..pppp..','.pp..pp.','.pp..pp.','.....pp.','....pp..','...pp...','...pp...','........','...pp...','...pp...'], x+44, y+6);
}
function maker() {
  const built = s.maker !== null && since(s.maker) > 0.9;
  const jitter = busy() ? (Math.floor(clock * 24) % 2 ? 1 : -1) : 0;
  person(230 + jitter, HEAD_IDEA, IDEA, { flip: true, torso: built ? TORSO : TORSO_REACH });
  if (busy()) for (const [dx, dy] of [[0,0],[1,1],[3,1],[4,0],[0,4],[1,3],[3,3],[4,4]]) R(238 + dx, FLOOR - 36 + dy, 1, 1, 'r');
}
function dashboard() {
  const x = 372, y = FLOOR - 54, p = s.boss === null ? 0 : clamp01((since(s.boss) - 0.5) / 1.6);
  R(x + 10, y + 30, 3, 24, 'k'); R(x + 11, y + 30, 1, 24, 'G'); R(x + 24, y + 30, 3, 24, 'k'); R(x + 25, y + 30, 1, 24, 'G');
  block(x, y, 38, 32, 'd', 'G');
  R(x + 2, y + 2, 34, 28, '#14202b');
  if (!p) return;
  R(x + 3, y + 3, 15, 14, '#223246'); R(x + 20, y + 3, 15, 14, '#223246'); R(x + 3, y + 19, 32, 10, '#223246');
  [4, 6, 5, 8, 10].forEach((v, i) => { const h = Math.round(v * p); R(x + 4 + i * 3, y + 16 - h, 2, h, 'b'); });
  const pts = [[21,14],[24,12],[26,13],[29,9],[31,10],[33,5]];
  for (let i = 1; i < pts.length; i++) if (p * 5 >= i) {
    const [ax, ay] = pts[i-1], [bx, by] = pts[i];
    for (let k = 0; k <= 4; k++) R(x + Math.round(ax + (bx-ax)*k/4), y + Math.round(ay + (by-ay)*k/4), 1, 1, 'e');
  }
  for (let i = 0; i < 4; i++) if (p * 4 > i + 0.5) R(x + 7 + i * 7, y + 24, 7, 1, 'c');
  for (let i = 0; i < 5; i++) if (p * 4 >= i) R(x + 6 + i * 7, y + 23, 3, 3, 'a');
}
function boss() {
  const pressed = s.boss !== null && since(s.boss) > 0.35;
  const reach = s.boss === null ? 0 : clamp01(since(s.boss) / 0.35) * (1 - clamp01((since(s.boss) - 1.6) / 0.4));
  person(358, HEAD_BOSS, BOSS, { flip: false, torso: reach > 0.05 ? SUIT_ONE : TORSO_SUIT });
  R(361, FLOOR - 13, 35, 4, 'k'); R(362, FLOOR - 12, 33, 1, 'j'); R(362, FLOOR - 11, 33, 1, 'o');
  R(382, FLOOR - 9, 4, 9, 'k'); R(383, FLOOR - 9, 2, 9, 'O'); R(378, FLOOR - 1, 12, 1, 'k');
  block(363, FLOOR - 15, 12, 3, 'g');
  const top = pressed ? FLOOR - 16 : FLOOR - 18, h = FLOOR - 15 - top;
  R(363, top - 1, 12, h + 1, 'k'); R(364, top, 10, h, 'r'); R(364, top, 5, 1, 'f');
  if (reach <= 0.05) return;
  const hx = 357 + Math.round(8 * reach), hy = Math.round(FLOOR - 12 - 10 * reach + (pressed ? 4 : 0) * reach);
  const arm = (size, c) => { for (let i = 0; i <= 10; i++) R(359 + (hx - 359) * i / 10 - (size >> 1), FLOOR - 15 + (hy + 1 - (FLOOR - 15)) * i / 10 - (size >> 1), size, size, c); };
  arm(5, 'k'); arm(3, 'n');
  R(hx, hy - 1, 5, 5, 'k'); R(hx + 1, hy, 4, 3, 'f'); R(hx + 1, hy + 2, 4, 1, 'S');
}
function hero() {
  const x = Math.round(s.x), phase = Math.floor(x / 4) % 4;
  const helping = (s.dev !== null && since(s.dev) < 1) || (s.maker !== null && since(s.maker) < 1.8);
  person(x, HEAD_SAMI, SAMI, {
    flip: s.face < 0,
    legs: s.walking ? [STEP_A, LEGS, STEP_B, LEGS][phase] : LEGS,
    torso: helping && !s.walking ? TORSO_REACH : TORSO,
    bob: s.walking && phase % 2 ? -1 : 0,
  });
}
// the block the hero hands to the developer
const tag = () => {
  const t = since(s.dev);
  if (t < 0 || t > 3) return null;
  const p = clamp01(t / 0.8);
  return { x: Math.round(s.x + (150 - s.x) * p), y: Math.round(FLOOR - 24 - Math.sin(p * Math.PI) * 16) };
};

// ---------------------------------------------------------- words on screen (real text, so it stays sharp)
let scale = 4, view = 264, room = 0; // room: the stage's width, read on resize
function place(e, x, y) {
  const left = (room - view * scale) / 2;
  e.style.left = left + (x - cam) * scale + 'px';
  e.style.top = (y - TOP) * scale + 'px';
}
const made = new Map();
function say(id, x, y, html, cls = '') {
  let e = made.get(id);
  if (!e) { e = document.createElement('div'); e.dataset.id = id; layer.appendChild(e); made.set(id, e); }
  const fresh_ = e.dataset.html !== html || e.hidden;
  if (e.dataset.html !== html) { e.innerHTML = html; e.dataset.html = html; }
  e.className = 'game__say ' + cls; e.hidden = false; e.seen = true;
  place(e, x, y);
  // keep it on screen, with the tail still pointing at the speaker
  if (fresh_ || !e.wide) e.wide = e.offsetWidth;
  const half = e.wide / 2 + 6, at = parseFloat(e.style.left);
  const held = Math.min(room - half, Math.max(half, at));
  e.style.left = held + 'px';
  e.style.setProperty('--tail', Math.min(92, Math.max(8, 50 + (at - held) / e.wide * 100)) + '%');
}
const hint = (text) => `<small>${text}</small>`;
function words() {
  for (const e of made.values()) e.seen = false;
  const who = near(), head = FLOOR - 36;
  const block_ = tag();
  if (block_) say('tag', block_.x, block_.y, '{success:true}', 'is-hero');
  if (s.dev === null) {
    say('dev', 139, head, who === 'dev' ? `whois JSON ?${hint('press SPACE to help')}` : '!');
  } else if (since(s.dev) > 1 && who === 'dev') say('dev', 139, head, 'It works!');
  if (who === 'maker') {
    if (busy()) say('maker', 232, head, 'Grrr!');
    else if (s.maker === null) {
      say('choice', cam + view / 2, TOP, `<button type="button" data-pick="sam" aria-current="${s.pick === 'sam'}">1) Better Call Sam</button><button type="button" data-pick="hard" aria-current="${s.pick === 'hard'}">2) Try harder</button>`, 'is-dialog');
    } else if (since(s.maker) > 2) say('maker', 232, head, 'It stacks!');
  }
  if (who === 'boss') {
    if (s.boss === null) {
      say('boss', 362, head - 26, 'How to turn this on ?');
      say('me', s.x, head + 2, `Just press the magic button${hint('use SPACE')}`, 'is-hero');
    } else if (since(s.boss) > 2) say('boss', 358, head + 2, 'Oh. Nice.');
  }
  if (s.dev !== null && s.maker !== null && s.boss !== null && since(s.boss) > 2.4) {
    say('end', cam + view / 2, TOP, `Everything connected. ${s.xp} XP${hint('press R to play again')}`);
    made.get('end').classList.add('is-banner');
  }
  for (const e of made.values()) if (!e.seen) e.hidden = true;
  const left = 3 - [s.dev, s.maker, s.boss].filter(v => v !== null).length;
  const goal = left ? `${left} to help.` : 'All connected.';
  if (goalText.textContent !== goal) goalText.textContent = goal;
}

// ---------------------------------------------------------- loop, input, size
const held = new Set();
function step(dt) {
  clock += dt;
  let dir = (held.has('ArrowRight') ? 1 : 0) - (held.has('ArrowLeft') ? 1 : 0);
  s.walking = dir !== 0;
  if (dir) { s.face = dir; s.x = Math.min(END, Math.max(12, s.x + dir * SPEED * dt)); }
  const goal = s.dev === null ? 158 : s.maker === null ? 214 : s.boss === null ? 330 : 394;
  if (s.front < goal) s.front = Math.min(goal, s.front + 90 * dt);
}
function render() {
  const want = Math.min(W - view, Math.max(0, s.x - view * 0.42));
  cam = Math.round(want);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  floor(); factory(); database(); line(); desk(); ideas(); maker(); bricks(); dashboard(); boss(); hero();
  const b = tag(); if (b) block(b.x - 4, b.y, 8, 7, 'e', 'w', 'E');
  words();
  root.dataset.x = Math.round(s.x);
  root.dataset.xp = s.xp;
}
let last = 0;
function tick(now) {
  if (last) step(Math.min(0.05, (now - last) / 1000));
  last = now;
  render();
  running = requestAnimationFrame(tick);
}
function press(key) {
  if (key === 'ArrowLeft' || key === 'ArrowRight') held.add(key);
  else if (key === ' ' || key === 'Enter') act();
  else if (key === '1') choose('sam');
  else if (key === '2') choose('hard');
  else if (key === 'ArrowUp' || key === 'ArrowDown') s.pick = s.pick === 'sam' ? 'hard' : 'sam';
  else if (key === 'r' || key === 'R') { fresh(); xpNow.textContent = 0; }
  else if (key === 'Escape') document.activeElement?.blur();
  else return false;
  return true;
}
root.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  // a focused button handles its own Space and Enter
  if (e.target.closest('button') && (e.key === ' ' || e.key === 'Enter')) return;
  if (e.repeat && !e.key.startsWith('Arrow')) { e.preventDefault(); return; }
  if (press(e.key)) e.preventDefault();
});
root.addEventListener('keyup', (e) => held.delete(e.key));
const touch = matchMedia('(pointer: coarse)').matches;
function explain() {
  help.textContent = touch ? 'Hold the arrows to walk, tap SPACE to help.'
    : root.contains(document.activeElement) ? '\u2190 \u2192 walk \u00b7 SPACE help \u00b7 1 / 2 choose \u00b7 R restart \u00b7 Esc leave'
    : 'Click the game to play: arrows to walk, SPACE to help.';
}
root.addEventListener('focusin', explain);
root.addEventListener('focusout', (e) => {
  if (!root.contains(e.relatedTarget)) held.clear();
  setTimeout(explain);
});
addEventListener('blur', () => held.clear());
stage.addEventListener('pointerdown', (e) => { e.preventDefault(); frame.focus({ preventScroll: true }); });
layer.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) choose(b.dataset.pick); });
for (const b of root.querySelectorAll('.game__keys button')) {
  const key = b.dataset.key;
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); frame.focus({ preventScroll: true }); b.setPointerCapture(e.pointerId); press(key); });
  for (const type of ['pointerup', 'pointercancel']) b.addEventListener(type, () => held.delete(key));
  b.addEventListener('click', (e) => { if (e.detail === 0 && key === ' ') press(key); });
}
function resize() {
  const css = stage.clientWidth, dpr = window.devicePixelRatio || 1;
  room = css;
  for (const e of made.values()) e.wide = 0;
  const k = css < 600 ? Math.round(2 * dpr) : Math.max(1, Math.round(css * dpr / 340)); // screen pixels per art pixel
  view = Math.min(W, Math.floor(css * dpr / k));
  scale = k / dpr;
  canvas.width = view; canvas.height = H;
  canvas.style.width = view * scale + 'px'; canvas.style.height = H * scale + 'px';
  ctx.imageSmoothingEnabled = false;
  render();
}
new ResizeObserver(resize).observe(stage);
// draw only while on screen
new IntersectionObserver(([entry]) => {
  cancelAnimationFrame(running);
  last = 0;
  if (entry.isIntersecting) running = requestAnimationFrame(tick);
}).observe(stage);
explain();
resize();
}
