// The Clockmaker's Vault — a point-and-click escape room in three rooms.
// You are locked in Mabel & Sons' clock workshop at midnight. The vault
// door is the only way out, and it wants a gear, a fuse, a crank and the
// moons' count before dawn — eight minutes of lamplight.
//
// Puzzle chain: brass key in the plant pot unlocks the study; a
// screwdriver from the toolbox opens the stopped clock (11:47) for its
// gear; the painting's four moons order the tall books that hide the
// crank; the safe keypad takes the clock's stopped time and yields a
// fuse; gear + fuse + crank + dials 3-1-4 open the vault.

import { W, H, rr, text, drawWorkshop, drawStudy, drawVault, drawItem, ITEM_NAMES, BOOKS } from './art.js';
import { sfx, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const c = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

const TIME_LIMIT = 8 * 60;
const BOOK_ORDER = ['red', 'gold', 'teal', 'violet'];
const SAFE_CODE = '1147';
const DIAL_CODE = [3, 1, 4];

let S;
function freshState() {
  return {
    screen: 'title',           // title | play | win | lose
    room: 'workshop',
    timeLeft: TIME_LIMIT,
    elapsed: 0,
    hints: 3,
    hintsUsed: 0,
    inventory: [],
    selected: null,
    flags: {},
    bookSeq: [],
    dials: [0, 0, 0],
    crankAngle: -0.7,
    doorOpen: 0,
    powered: false,
    modal: null,               // keypad | note | help
    keypadEntry: '',
    message: 'Midnight. The shop door is barred from outside — the vault is the only way out.',
    messageAt: 0,
    hover: null,
    mouse: { x: 0, y: 0 },
    shake: 0,
    score: 0,
  };
}
S = freshState();

function has(id) { return S.inventory.includes(id); }
function give(id) { if (!has(id)) S.inventory.push(id); sfx.pickup(); }
function take(id) { S.inventory = S.inventory.filter(i => i !== id); if (S.selected === id) S.selected = null; }
function say(msg) { S.message = msg; S.messageAt = performance.now() / 1000; }
function solved(msg) { say(msg); sfx.chime(); }

// ---------- hotspots: [x, y, w, h, id, label] ----------
function hotspots() {
  if (S.screen !== 'play') return [];
  if (S.modal === 'keypad') return keypadHotspots();
  if (S.modal) return [[0, 0, W, H, 'closeModal', 'Close']];
  const common = [
    [1086, 10, 84, 44, 'hint', `Hint (${S.hints})`],
    [1180, 10, 84, 44, 'help', 'Help'],
  ];
  if (S.room === 'workshop') return [...common,
    [1040, 380, 150, 230, 'plant', 'Potted fern'],
    [640, 396, 148, 64, 'toolbox', 'Toolbox'],
    [528, 78, 224, 310, 'clock', 'The stopped clock'],
    [428, 424, 128, 44, 'note', 'A note on the desk'],
    [910, 176, 168, 376, 'studyDoor', 'Door to the study'],
    [40, 330, 196, 310, 'vaultArch', 'Archway to the vault'],
    [340, 560, 520, 76, 'rug', 'Worn rug'],
    [66, 92, 220, 262, 'window', 'Window — moonlit rooftops'],
  ];
  if (S.room === 'study') return [...common,
    ...BOOKS.map(b => [b.x - 4, 172, 62, 128, 'book:' + b.id, `Tall ${b.name} book`]),
    [838, 118, 358, 252, 'painting', 'Painting: four moons'],
    [872, 416, 268, 184, 'safe', 'Mabel safe'],
    [44, 198, 130, 354, 'backWorkshop', 'Back to the workshop'],
    [150, 362, 138, 242, 'globe', 'Spinning globe'],
    [292, 128, 512, 356, 'shelf', 'Bookshelves'],
  ];
  return [...common,
    [948, 196, 292, 392, 'panel', 'Vault works panel'],
    [358, 134, 476, 476, 'vaultDoor', 'The vault door'],
    [32, 226, 136, 326, 'backWorkshop', 'Back to the workshop'],
    [196, 150, 84, 92, 'gauge', 'Steam gauge'],
  ];
}
function keypadHotspots() {
  const hs = [];
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];
  keys.forEach((k, i) => {
    const x = 520 + (i % 3) * 84, y = 316 + Math.floor(i / 3) * 62;
    hs.push([x, y, 72, 54, 'key:' + k, 'Key ' + k]);
  });
  hs.push([760, 196, 52, 52, 'closeModal', 'Close']);
  return hs;
}
// panel sub-zones, checked before the whole-panel hotspot
function panelZone(x, y) {
  const px = 948, py = 196;
  if (Math.hypot(x - (px + 74), y - (py + 104)) < 52) return 'gearSocket';
  if (x > px + 160 && x < px + 268 && y > py + 58 && y < py + 150) return 'fuseSocket';
  for (let i = 0; i < 3; i++) {
    const cx = px + 62 + i * 84, cy = py + 262;
    if (Math.abs(x - cx) < 40 && y > cy - 66 && y < cy - 34) return 'dialUp:' + i;
    if (Math.abs(x - cx) < 40 && y > cy + 34 && y < cy + 66) return 'dialDown:' + i;
    if (Math.hypot(x - cx, y - cy) < 40) return 'dialUp:' + i;
  }
  if (Math.hypot(x - (px + 146), y - (py + 362)) < 58) return 'crankSocket';
  return 'panel';
}

// ---------- actions ----------
function refreshPower() {
  const was = S.powered;
  S.powered = !!(S.flags.gearFitted && S.flags.fuseFitted);
  if (S.powered && !was) { sfx.clunk(); setTimeout(() => sfx.gear(), 180); }
}
function tryOpenVault() {
  if (S.doorOpen > 0) return;
  if (!S.flags.gearFitted) return say('The vault works are missing their great gear. Something in the shop must hold one.');
  if (!S.flags.fuseFitted) return say('No power. The fuse socket is empty — a safe somewhere might keep a spare.');
  if (!S.flags.crankFitted) return say('Gear and fuse are in, but there is no crank to turn. Where would Mabel hide a handle?');
  if (S.dials.join('') !== DIAL_CODE.join('')) {
    sfx.locked(); S.shake = 6;
    return say(`The crank strains and stops. The dials read ${S.dials.join('-')} — not the moons' count.`);
  }
  S.flags.vaultOpening = true;
  sfx.rumble(); setTimeout(() => sfx.gear(), 400);
  say('Bolts draw back one by one… the vault door is opening!');
}
function hint() {
  if (S.hints <= 0) { sfx.denied(); return say('No hints left — the clocks tick on. Trust the clues you have seen.'); }
  S.hints--; S.hintsUsed++;
  const f = S.flags;
  let h;
  if (!f.keyTaken) h = 'Something glints in the fern’s soil, right of the study door.';
  else if (!f.screwdriverTaken) h = 'The red toolbox on the desk is not locked. Look inside.';
  else if (!f.clockOpen) h = 'Four screws hold the clock’s lower panel. You have the tool for them.';
  else if (!f.gearTaken) h = 'Take the bright gear from inside the clock.';
  else if (!f.studyUnlocked) h = 'The brass key fits the study door, on the right.';
  else if (!f.crankTaken) h = 'The painting’s four moons — crimson, gold, teal, violet — are the order of the tall books.';
  else if (!f.safeOpen) h = 'The safe wants four digits. The big clock stopped at a time worth remembering.';
  else if (!f.fuseTaken) h = 'Take the fuse from the open safe.';
  else if (!f.gearFitted || !f.fuseFitted || !f.crankFitted)
    h = 'In the vault: gear into the round socket, fuse into its box, crank onto its spindle.';
  else h = 'The safe’s note gave the moons’ count: three, one, four. Set the dials, then turn the crank.';
  say('Hint: ' + h);
  sfx.click();
}
function act(id, x, y) {
  const f = S.flags;
  if (id === 'hint') return hint();
  if (id === 'help') { S.modal = 'help'; sfx.click(); return; }
  if (id === 'closeModal') { S.modal = null; sfx.click(); return; }
  if (id.startsWith('key:')) return keypadPress(id.slice(4));
  if (S.room === 'vault' && id === 'panel') id = panelZone(x, y);

  switch (id) {
    case 'plant':
      if (!f.keyTaken) { f.keyTaken = true; give('brassKey');
        solved('Buried in the fern’s soil: a brass key. Mabel hid spares like a squirrel.'); }
      else { sfx.drawer(); say('Just soil and roots now. The fern keeps no more secrets.'); }
      break;
    case 'toolbox':
      if (!f.toolboxOpen) { f.toolboxOpen = true; sfx.drawer();
        say('The toolbox lid creaks open — screwdrivers, pliers, a smell of machine oil.'); }
      else if (!f.screwdriverTaken) { f.screwdriverTaken = true; give('screwdriver');
        solved('You take the red-handled screwdriver.'); }
      else { sfx.click(); say('Only pliers and spare springs remain.'); }
      break;
    case 'clock':
      if (!f.clockOpen) {
        if (has('screwdriver')) {
          f.clockOpen = true; sfx.screw();
          setTimeout(() => solved('The panel swings open. Inside, among the turning gears, one bright gear sits loose — and the hands stopped at 11:47.'), 380);
          say('Four screws, one by one…');
        } else { sfx.locked(); say('The clock stopped at 11:47. Its lower panel is screwed shut — you need a screwdriver.'); }
      } else if (!f.gearTaken) { f.gearTaken = true; give('gear');
        solved('You lift out the loose brass gear. It is heavy, warm, and exactly vault-sized.'); }
      else { sfx.click(); say('11:47, forever. The remaining gears turn without it.'); }
      break;
    case 'note': S.modal = 'note'; sfx.click(); break;
    case 'window': sfx.click();
      say('Moonlit rooftops, barred shutters. No way out that way — the vault, or nothing.'); break;
    case 'rug': sfx.drawer();
      say('Under the rug: floorboards, dust, and a chalk arrow pointing at the fern. Mabel’s sense of humour.'); break;
    case 'studyDoor':
      if (f.studyUnlocked) { S.room = 'study'; sfx.drawer(); say('The study smells of paper, leather and lamp oil.'); }
      else if (has('brassKey')) { f.studyUnlocked = true; sfx.keyTurn();
        solved('The brass key turns with a deep, satisfied clunk. The study is open.'); }
      else { sfx.locked(); S.shake = 4; say('Locked. A brass keyhole, polished bright by years of use.'); }
      break;
    case 'vaultArch': S.room = 'vault'; sfx.drawer();
      say('Cold stone, steam pipes, and the great round door. Dawn is on the other side of it.'); break;
    case 'backWorkshop': S.room = 'workshop'; sfx.drawer();
      say('Back among the ticking clocks.'); break;
    case 'painting': sfx.click();
      say('“Four moons over the harbour” — crimson, gold, teal and violet, in that order. A clue in plain sight.'); break;
    case 'globe': sfx.click();
      say('You spin the globe. It stops, as always, with the harbour facing you.'); break;
    case 'shelf': sfx.click();
      say('Clockmaking manuals, tide tables, three volumes on escapements. The four tall books stand out.'); break;
    case 'safe':
      if (f.safeOpen) {
        if (!f.fuseTaken) { f.fuseTaken = true; give('fuse');
          solved('Inside the safe: a fat glass fuse, and a note — “Vault dial: the moons’ count. Three, one, four.”'); }
        else { sfx.click(); say('The safe is empty but for Mabel’s note: three, one, four.'); }
      } else { S.modal = 'keypad'; S.keypadEntry = ''; sfx.click(); }
      break;
    case 'gauge': sfx.click();
      say(S.powered ? 'Steam pressure is up. The vault works are alive.' :
        'The needle rests at zero. The vault works have no power.'); break;
    case 'vaultDoor':
      if (S.doorOpen > 0.85) return win();
      sfx.clunk();
      say('Two tonnes of brass and steel. It opens from the works panel — gear, fuse, crank and the moons’ count.'); break;
    case 'gearSocket':
      if (f.gearFitted) { sfx.click(); say('The great gear sits true in its socket.'); }
      else if (has('gear')) { f.gearFitted = true; take('gear'); sfx.clunk(); refreshPower();
        solved('The gear drops into its socket with a ringing clunk.'); }
      else { sfx.locked(); say('An empty gear socket, sized for one particular brass gear.'); }
      break;
    case 'fuseSocket':
      if (f.fuseFitted) { sfx.click(); say('The fuse glows faintly. Power flows.'); }
      else if (has('fuse')) { f.fuseFitted = true; take('fuse'); sfx.keyTurn(); refreshPower();
        solved('The fuse clicks home. Somewhere, a dynamo wakes.'); }
      else { sfx.locked(); say('An empty fuse box. No fuse, no power, no opening.'); }
      break;
    case 'crankSocket':
      if (!f.crankFitted) {
        if (has('crank')) { f.crankFitted = true; take('crank'); sfx.clunk();
          solved('The crank handle slides onto its spindle. Now — the dials, then turn.'); }
        else { sfx.locked(); say('A bare spindle waits for a crank handle.'); }
      } else {
        S.crankAngle += Math.PI / 2; sfx.gear(); tryOpenVault();
      }
      break;
    default:
      if (id.startsWith('book:')) return pullBook(id.slice(5));
      if (id.startsWith('dialUp:')) return turnDial(+id.slice(7), 1);
      if (id.startsWith('dialDown:')) return turnDial(+id.slice(9), -1);
      sfx.click();
  }
}
function pullBook(id) {
  const f = S.flags;
  if (f.crankTaken) { sfx.click(); return say('The tall books stand pulled and proud. The compartment behind them is empty.'); }
  if (S.bookSeq.includes(id)) { sfx.click(); return say('That book is already pulled. It clicks, patient.'); }
  const expected = BOOK_ORDER[S.bookSeq.length];
  sfx.book(S.bookSeq.length);
  if (id !== expected) {
    S.bookSeq = []; S.shake = 4; setTimeout(() => sfx.denied(), 160);
    return say('A dull thunk — the books slide back flush. Wrong order. The painting knows the sequence.');
  }
  S.bookSeq.push(id);
  if (S.bookSeq.length === BOOK_ORDER.length) {
    f.crankTaken = true; give('crank');
    solved('Crimson, gold, teal, violet — a compartment sighs open behind the books. Inside: a crank handle!');
  } else {
    say(`The ${id} book pulls out and stays, clicking like a counter. ${S.bookSeq.length} of four.`);
  }
}
function turnDial(i, dir) {
  S.dials[i] = (S.dials[i] + dir + 10) % 10;
  sfx.beep(S.dials[i]);
  say(`Dial ${i + 1} clicks to ${S.dials[i]}. The three read ${S.dials.join('-')}.`);
}
function keypadPress(k) {
  if (k === 'C') { S.keypadEntry = ''; sfx.click(); return; }
  if (k === '⏎') {
    if (S.keypadEntry === SAFE_CODE) {
      S.flags.safeOpen = true; S.modal = null; sfx.keyTurn();
      setTimeout(() => solved('11:47 — the stopped clock was the combination all along. The safe swings open!'), 260);
    } else {
      S.keypadEntry = ''; S.shake = 7; sfx.denied();
      say('The keypad buzzes red. Wrong code. What time did the shop stop?');
    }
    return;
  }
  if (S.keypadEntry.length < 4) { S.keypadEntry += k; sfx.beep(+k); }
}
function win() {
  if (S.screen === 'win') return;
  S.screen = 'win';
  S.score = Math.max(100, Math.round(S.timeLeft) * 10 + S.hints * 150 - S.hintsUsed * 50);
  sfx.win();
}
function lose() {
  S.screen = 'lose'; S.modal = null; sfx.lose();
}
function startGame() {
  const keepMuted = isMuted();
  S = freshState(); S.screen = 'play';
  setMuted(keepMuted);
  sfx.unlockAudio(); sfx.chime();
}

// ---------- drawing: HUD, inventory, modals, screens ----------
function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}
function drawHUD(t) {
  const g = c.createLinearGradient(0, 0, 0, 64);
  g.addColorStop(0, '#1d2436'); g.addColorStop(1, '#121826');
  c.fillStyle = g; c.fillRect(0, 0, W, 64);
  c.fillStyle = '#c9a24d'; c.fillRect(0, 63, W, 2);
  text(c, 'THE CLOCKMAKER’S VAULT', 26, 33, 21, '#e8cf96', 'left', 'Georgia,serif', true);
  const roomName = { workshop: '· the workshop', study: '· the study', vault: '· the vault' }[S.room];
  text(c, roomName, 392, 34, 17, 'rgba(207,224,242,.8)', 'left');
  // countdown — lamplight until dawn
  const urgent = S.timeLeft < 90 && S.screen === 'play';
  const pulse = urgent ? 0.65 + 0.35 * Math.sin(t * 6) : 1;
  c.save(); c.globalAlpha = pulse;
  text(c, '🌙 ' + fmtTime(S.timeLeft), 760, 33, 30, urgent ? '#ff9a7a' : '#ffe9b8', 'center', 'Georgia,serif', true);
  c.restore();
  text(c, 'until dawn', 760, 54, 12, 'rgba(207,224,242,.65)');
  // progress locks
  const locks = [
    ['study', S.flags.studyUnlocked], ['gear', S.flags.gearFitted],
    ['power', S.powered], ['crank', S.flags.crankFitted],
  ];
  locks.forEach(([name, done], i) => {
    const x = 866 + i * 52;
    text(c, done ? '✓' : '🔒', x, 26, done ? 22 : 19, done ? '#8fe39a' : '#fff', 'center', 'Georgia,serif', true);
    text(c, name, x, 50, 11, done ? '#b8f0c0' : 'rgba(207,224,242,.6)');
  });
  [['hint', `Hint ${S.hints}`], ['help', 'Help ?']].forEach(([id, label], i) => {
    const x = 1086 + i * 94;
    const hov = S.hover === id;
    c.fillStyle = hov ? '#3a4a6b' : '#232f47'; rr(c, x, 10, 84, 44, 9); c.fill();
    c.strokeStyle = '#c9a24d'; c.lineWidth = 1.6; c.stroke();
    text(c, label, x + 42, 33, 16, '#ffe9b8', 'center', 'Georgia,serif', true);
  });
}
function drawInventory(t) {
  const g = c.createLinearGradient(0, 640, 0, 720);
  g.addColorStop(0, '#171e2e'); g.addColorStop(1, '#0d1220');
  c.fillStyle = g; c.fillRect(0, 640, W, 80);
  c.fillStyle = '#c9a24d'; c.fillRect(0, 640, W, 2);
  text(c, 'POCKETS', 26, 680, 14, 'rgba(232,207,150,.75)', 'left', 'Georgia,serif', true);
  for (let i = 0; i < 5; i++) {
    const x = 118 + i * 86, y = 650;
    const id = S.inventory[i];
    c.fillStyle = id && S.selected === id ? '#3a4a6b' : '#1d2639';
    rr(c, x, y, 74, 60, 10); c.fill();
    c.strokeStyle = id && S.selected === id ? '#ffe9b8' : 'rgba(201,162,77,.55)';
    c.lineWidth = id && S.selected === id ? 2.5 : 1.5; c.stroke();
    if (id) {
      drawItem(c, id, x + 37, y + 26, 42);
      text(c, ITEM_NAMES[id], x + 37, y + 51, 11.5, '#e8cf96');
    }
  }
  // message bar
  const age = performance.now() / 1000 - S.messageAt;
  c.save();
  c.fillStyle = 'rgba(10,14,24,.72)'; rr(c, 566, 650, 688, 60, 10); c.fill();
  c.strokeStyle = 'rgba(201,162,77,.4)'; c.lineWidth = 1.2; c.stroke();
  c.restore();
  wrapText(S.message, 586, 680, 648, 17.5, age < 0.4 ? '#fff3d0' : '#e6ddc4');
}
function wrapText(s, x, cy, maxW, size, color) {
  c.save(); c.font = `${size}px Georgia, serif`; c.fillStyle = color;
  c.textAlign = 'left'; c.textBaseline = 'middle';
  const words = s.split(' '); const lines = []; let line = '';
  for (const w of words) {
    if (c.measureText(line + ' ' + w).width > maxW && line) { lines.push(line); line = w; }
    else line = line ? line + ' ' + w : w;
  }
  if (line) lines.push(line);
  lines.slice(0, 3).forEach((l, i) =>
    c.fillText(l, x, cy + (i - (Math.min(lines.length, 3) - 1) / 2) * (size + 4)));
  c.restore();
}
function drawHoverLabel() {
  if (!S.hoverLabel || S.screen !== 'play' || S.modal) return;
  const { x, y } = S.mouse;
  c.save(); c.font = 'bold 15px Georgia, serif';
  const w = c.measureText(S.hoverLabel).width + 24;
  const bx = Math.min(Math.max(x - w / 2, 8), W - w - 8), by = Math.max(y - 52, 72);
  c.fillStyle = 'rgba(12,16,28,.88)'; rr(c, bx, by, w, 32, 8); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 1.4; c.stroke();
  text(c, S.hoverLabel, bx + w / 2, by + 17, 15, '#ffe9b8', 'center', 'Georgia,serif', true);
  c.restore();
}
function dim(alpha = 0.62) { c.fillStyle = `rgba(4,6,14,${alpha})`; c.fillRect(0, 0, W, H); }
function drawKeypad() {
  dim();
  const x = 468, y = 168, w = 344, h = 424;
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#39424e'); g.addColorStop(1, '#1c222b');
  c.fillStyle = g; rr(c, x, y, w, h, 18); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 3; c.stroke();
  text(c, 'MABEL SAFE Co.', x + w / 2, y + 36, 19, '#e8cf96', 'center', 'Georgia,serif', true);
  c.fillStyle = '#0e2417'; rr(c, x + 52, y + 58, w - 104, 54, 9); c.fill();
  c.strokeStyle = '#5d9a6a'; c.lineWidth = 2; c.stroke();
  const shown = (S.keypadEntry + '····').slice(0, 4).split('').join(' ');
  text(c, shown, x + w / 2, y + 86, 34, '#9fe8ae', 'center', 'Georgia,serif', true);
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];
  keys.forEach((k, i) => {
    const kx = 520 + (i % 3) * 84, ky = 316 + Math.floor(i / 3) * 62;
    const hov = S.hover === 'key:' + k;
    c.fillStyle = k === '⏎' ? (hov ? '#2e7d4c' : '#1e5d38') : (hov ? '#4d5866' : '#2c333d');
    rr(c, kx, ky, 72, 54, 10); c.fill();
    c.strokeStyle = 'rgba(201,162,77,.7)'; c.lineWidth = 1.6; c.stroke();
    text(c, k, kx + 36, ky + 28, 24, '#ffe9b8', 'center', 'Georgia,serif', true);
  });
  text(c, '✕', 786, 222, 26, '#e8cf96', 'center', 'Georgia,serif', true);
  text(c, 'Four digits. The shop remembers when it stopped.', x + w / 2, y + h - 24, 15, 'rgba(207,224,242,.8)');
}
function drawNote() {
  dim(0.55);
  c.save(); c.translate(640, 360); c.rotate(-0.018);
  c.fillStyle = '#f2e4c2'; rr(c, -300, -190, 600, 380, 6); c.fill();
  c.strokeStyle = '#b39b62'; c.lineWidth = 2; c.stroke();
  text(c, '— Mabel’s hand, in pencil —', 0, -142, 17, '#8a6a3a');
  const lines = [
    'If you are reading this, the door has',
    'barred itself again. Do not panic.',
    '',
    'The vault wants its gear back, a fuse',
    'with some life in it, and the crank',
    'that sleeps where the tall stories stand.',
    '',
    'The moons over the harbour keep the',
    'count, in paint and in brass alike.',
    '',
    'Mind the clock. It stopped for a reason.',
  ];
  lines.forEach((l, i) => text(c, l, 0, -100 + i * 27, 21, '#4a3319'));
  text(c, '(click anywhere to put it down)', 0, 164, 15, '#8a6a3a');
  c.restore();
}
function drawHelp() {
  dim(0.66);
  const x = 340, y = 120, w = 600, h = 470;
  c.fillStyle = '#171e2e'; rr(c, x, y, w, h, 16); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 2.5; c.stroke();
  text(c, 'HOW TO ESCAPE', 640, y + 48, 27, '#ffe9b8', 'center', 'Georgia,serif', true);
  const lines = [
    'Click anything that glints, creaks or looks',
    'suspicious. Hovering names what you can touch.',
    '',
    'Three rooms: the workshop, the study (locked),',
    'and the vault. The vault door is the only way',
    'out, and its works panel wants four things:',
    'a gear, a fuse, a crank, and the moons’ count.',
    '',
    'Items you find go in your pockets and are used',
    'automatically where they belong. Clues hide in',
    'plain sight — a stopped clock, a painting, a note.',
    '',
    'You have 8 minutes of lamplight and 3 hints.',
    'Keys: H hint · M sound · R restart',
  ];
  lines.forEach((l, i) => text(c, l, 640, y + 100 + i * 27, 19, '#e6ddc4'));
  text(c, '(click anywhere to close)', 640, y + h - 34, 15, 'rgba(207,224,242,.7)');
}
function drawTitle(t) {
  S.room = 'workshop'; drawWorkshop(c, S, t);
  dim(0.48);
  text(c, 'MABEL & SONS · EST. 1897', 640, 150, 18, 'rgba(232,207,150,.9)', 'center', 'Georgia,serif', true);
  c.save(); c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 18;
  text(c, 'The Clockmaker’s Vault', 640, 216, 64, '#ffe9b8', 'center', 'Georgia,serif', true);
  c.restore();
  text(c, 'An escape room in three rooms — gear, fuse, crank, and the moons’ count.', 640, 272, 20, '#e6ddc4');
  text(c, 'Locked in at midnight. Dawn in eight minutes. The vault is the only way out.', 640, 304, 18, 'rgba(207,224,242,.9)');
  const hov = S.mouse.x > 520 && S.mouse.x < 760 && S.mouse.y > 452 && S.mouse.y < 524;
  c.fillStyle = hov ? '#8a6420' : '#6b4d18'; rr(c, 520, 452, 240, 72, 14); c.fill();
  c.strokeStyle = '#ffe9b8'; c.lineWidth = 2.5; c.stroke();
  text(c, 'Begin the escape', 640, 489, 23, '#fff3d0', 'center', 'Georgia,serif', true);
  text(c, 'Mouse to explore · H hint · M sound · R restart', 640, 566, 16, 'rgba(207,224,242,.8)');
}
function drawEnd(t, won) {
  S.room = 'vault'; drawVault(c, S, t);
  dim(won ? 0.34 : 0.62);
  c.save(); c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 16;
  text(c, won ? 'You escaped at dawn!' : 'The lamplight dies…', 640, 210, 52,
    won ? '#fff3d0' : '#e8cf96', 'center', 'Georgia,serif', true);
  c.restore();
  if (won) {
    text(c, `Out with ${fmtTime(S.timeLeft)} of night to spare · ${S.hintsUsed} hint${S.hintsUsed === 1 ? '' : 's'} used`, 640, 282, 21, '#e6ddc4');
    text(c, `Score ${S.score}`, 640, 326, 34, '#ffe9b8', 'center', 'Georgia,serif', true);
    text(c, 'Behind you, a hundred clocks strike the hour — all of them, at last, agreeing.', 640, 374, 18, 'rgba(207,224,242,.92)');
  } else {
    text(c, 'Dawn finds the vault still shut and the shop still ticking.', 640, 282, 21, '#e6ddc4');
    text(c, 'Mabel will let you out at opening time. Probably.', 640, 316, 18, 'rgba(207,224,242,.9)');
  }
  const hov = S.mouse.x > 520 && S.mouse.x < 760 && S.mouse.y > 452 && S.mouse.y < 524;
  c.fillStyle = hov ? '#8a6420' : '#6b4d18'; rr(c, 520, 452, 240, 72, 14); c.fill();
  c.strokeStyle = '#ffe9b8'; c.lineWidth = 2.5; c.stroke();
  text(c, won ? '↻  Escape again' : '↻  Try again', 640, 489, 23, '#fff3d0', 'center', 'Georgia,serif', true);
}

// ---------- main loop ----------
let last = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - last) / 1000); last = nowMs;
  const t = nowMs / 1000;
  if (S.screen === 'play' && !SHOT) {
    S.elapsed += dt;
    if (!S.flags.vaultOpening) {
      S.timeLeft -= dt;
      if (S.timeLeft <= 0) { S.timeLeft = 0; lose(); }
    }
    sfx.tick(dt, S.timeLeft < 90);
  }
  if (S.flags.vaultOpening && S.doorOpen < 1) {
    S.doorOpen = Math.min(1, S.doorOpen + dt * 0.32);
    S.crankAngle += dt * 2.2;
    if (S.doorOpen >= 1 && S.screen === 'play') {
      say('Dawn pours through the vault. Click the doorway — you are free!');
      sfx.chime();
      setTimeout(() => { if (S.screen === 'play') win(); }, 1600);
    }
  }
  c.save();
  if (S.shake > 0) {
    c.translate((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake);
    S.shake = Math.max(0, S.shake - dt * 26);
  }
  if (S.screen === 'title') drawTitle(t);
  else if (S.screen === 'win') drawEnd(t, true);
  else if (S.screen === 'lose') drawEnd(t, false);
  else {
    if (S.room === 'workshop') drawWorkshop(c, S, t);
    else if (S.room === 'study') drawStudy(c, S, t);
    else drawVault(c, S, t);
    drawHUD(t); drawInventory(t);
    if (S.modal === 'keypad') drawKeypad();
    else if (S.modal === 'note') drawNote();
    else if (S.modal === 'help') drawHelp();
    else drawHoverLabel();
  }
  c.restore();
  requestAnimationFrame(frame);
}

// ---------- input ----------
function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
function fit() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.style.width = Math.floor(W * scale) + 'px';
  canvas.style.height = Math.floor(H * scale) + 'px';
}
addEventListener('resize', fit); fit();

canvas.addEventListener('mousemove', e => {
  S.mouse = toGame(e);
  S.hover = null; S.hoverLabel = null;
  for (const [x, y, w, h, id, label] of hotspots()) {
    if (S.mouse.x >= x && S.mouse.x <= x + w && S.mouse.y >= y && S.mouse.y <= y + h) {
      S.hover = id; S.hoverLabel = label; break;
    }
  }
  canvas.style.cursor = S.hover || S.screen !== 'play' ? 'pointer' : 'default';
});
canvas.addEventListener('click', e => {
  sfx.unlockAudio();
  const { x, y } = toGame(e); S.mouse = { x, y };
  if (S.screen === 'title' || S.screen === 'win' || S.screen === 'lose') {
    if (x > 520 && x < 760 && y > 452 && y < 524) startGame();
    return;
  }
  // inventory selection
  if (y > 640 && x > 100 && x < 560) {
    const i = Math.floor((x - 118) / 86);
    const id = S.inventory[i];
    if (id && x < 118 + i * 86 + 74) {
      S.selected = S.selected === id ? null : id; sfx.click();
      say(`${ITEM_NAMES[id]} — it will be used automatically where it belongs.`);
      return;
    }
  }
  for (const [hx, hy, hw, hh, id] of hotspots()) {
    if (x >= hx && x <= hx + hw && y >= hy && y <= hy + hh) { act(id, x, y); return; }
  }
});
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'm') { setMuted(!isMuted()); say(isMuted() ? 'Sound off.' : 'Sound on.'); }
  else if (k === 'r') startGame();
  else if (k === 'h' && S.screen === 'play' && !S.modal) hint();
  else if (S.modal === 'keypad' && /^[0-9]$/.test(k)) keypadPress(k);
  else if (S.modal === 'keypad' && k === 'enter') keypadPress('⏎');
  else if (k === 'escape') S.modal = null;
  else if ((k === ' ' || k === 'enter') && S.screen !== 'play') startGame();
});

// ---------- screenshot scenes (?shot=workshop|keypad|vault|win) ----------
if (SHOT) {
  S.screen = 'play'; S.timeLeft = 372; S.hints = 2;
  if (SHOT === 'workshop') {
    S.room = 'workshop'; S.inventory = ['brassKey', 'screwdriver'];
    S.flags = { keyTaken: true, toolboxOpen: true, screwdriverTaken: true };
    say('The clock stopped at 11:47. Its panel is screwed shut — and you have just the tool.');
  } else if (SHOT === 'keypad') {
    S.room = 'study'; S.inventory = ['gear', 'crank'];
    S.flags = { keyTaken: true, screwdriverTaken: true, clockOpen: true, gearTaken: true,
      studyUnlocked: true, crankTaken: true };
    S.bookSeq = [...BOOK_ORDER]; S.modal = 'keypad'; S.keypadEntry = '11';
    say('The safe wants four digits. The big clock stopped at a time worth remembering.');
  } else if (SHOT === 'vault') {
    S.room = 'vault'; S.inventory = [];
    S.flags = { studyUnlocked: true, gearFitted: true, fuseFitted: true, crankFitted: true };
    S.dials = [3, 1, 4]; S.powered = true; S.doorOpen = 0.45; S.crankAngle = 0.8;
    say('Bolts draw back one by one… the vault door is opening!');
  } else if (SHOT === 'win') {
    S.screen = 'win'; S.room = 'vault'; S.doorOpen = 1; S.powered = true;
    S.flags = { studyUnlocked: true, gearFitted: true, fuseFitted: true, crankFitted: true };
    S.dials = [3, 1, 4]; S.timeLeft = 214; S.hints = 2; S.hintsUsed = 1; S.score = 2390;
  } else if (SHOT === 'title') {
    S.screen = 'title';
  }
}
requestAnimationFrame(frame);
