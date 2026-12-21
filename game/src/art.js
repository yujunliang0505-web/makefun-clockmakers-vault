// The Clockmaker's Vault — all art is drawn by this code on one canvas:
// a moonlit clock workshop, a book-lined study and a brass vault door.
// Warm lamplight against blue night, wood, brass and painted shadows.

export const W = 1280, H = 720;

export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function grad(c, x, y, w, h, stops, vertical = true) {
  const g = vertical ? c.createLinearGradient(x, y, x, y + h)
                     : c.createLinearGradient(x, y, x + w, y);
  for (const [o, col] of stops) g.addColorStop(o, col);
  c.fillStyle = g; c.fillRect(x, y, w, h);
}
function glow(c, x, y, r, color, a = 0.35) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.save(); c.globalAlpha = a; c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
function shadow(c, x, y, w, h, a = 0.35) {
  c.save(); c.globalAlpha = a; c.fillStyle = '#000';
  c.beginPath(); c.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2); c.fill(); c.restore();
}
export function text(c, s, x, y, size, color, align = 'center', font = 'Georgia, serif', bold = false) {
  c.save(); c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle';
  c.font = `${bold ? 'bold ' : ''}${size}px ${font}`; c.fillText(s, x, y); c.restore();
}
function wall(c, top, bottom) {
  grad(c, 0, 64, W, 440, [[0, top], [1, bottom]]);
  c.save(); c.globalAlpha = 0.16; c.strokeStyle = '#000'; c.lineWidth = 2;
  for (let x = 80; x < W; x += 160) { c.beginPath(); c.moveTo(x, 64); c.lineTo(x, 504); c.stroke(); }
  c.restore();
  grad(c, 0, 492, W, 14, [[0, '#3a2718'], [1, '#241708']]);           // skirting
  grad(c, 0, 506, W, 134, [[0, '#5a3d22'], [0.25, '#4a3018'], [1, '#2c1c0d']]); // floor
  c.save(); c.globalAlpha = 0.35; c.strokeStyle = '#1c1006'; c.lineWidth = 2;
  for (let i = -6; i < 14; i++) {
    c.beginPath(); c.moveTo(640 + i * 90, 506); c.lineTo(640 + i * 190, 640); c.stroke();
  }
  for (let y = 530; y < 640; y += 30) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  c.restore();
}
function dust(c, t, n = 46) {
  c.save(); c.fillStyle = '#ffe9b8';
  for (let i = 0; i < n; i++) {
    const x = (i * 173 + Math.sin(t * 0.24 + i) * 26 + 1280) % 1280;
    const y = 90 + ((i * 97 + t * (4 + (i % 5))) % 520);
    c.globalAlpha = 0.05 + 0.09 * (0.5 + 0.5 * Math.sin(t + i * 2.1));
    c.beginPath(); c.arc(x, y, 1.4 + (i % 3) * 0.7, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}
function vignette(c) {
  const g = c.createRadialGradient(640, 350, 320, 640, 360, 860);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(2,4,14,0.55)');
  c.fillStyle = g; c.fillRect(0, 64, W, 576);
}
export function gearShape(c, x, y, r, teeth, color, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2, s = Math.PI / teeth;
    const pts = [[a, r * 0.82], [a + s * 0.45, r * 0.82], [a + s * 0.62, r], [a + s * 1.38, r], [a + s * 1.55, r * 0.82]];
    for (const [ang, rad] of pts) {
      const px = Math.cos(ang) * rad, py = Math.sin(ang) * rad;
      if (i === 0 && ang === a) c.moveTo(px, py); else c.lineTo(px, py);
    }
  }
  c.closePath(); c.fill();
  c.fillStyle = 'rgba(20,13,5,0.92)';
  c.beginPath(); c.arc(0, 0, r * 0.34, 0, Math.PI * 2); c.fill();
  c.fillStyle = color;
  c.beginPath(); c.arc(0, 0, r * 0.16, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2;
  c.beginPath(); c.arc(0, 0, r * 0.62, 0, Math.PI * 2); c.stroke();
  c.restore();
}
function moonWindow(c, x, y, w, h, t) {
  shadow(c, x + w / 2, y + h + 14, w + 30, 22, 0.3);
  grad(c, x - 12, y - 12, w + 24, h + 24, [[0, '#4c3420'], [1, '#2c1c0e']]);
  grad(c, x, y, w, h, [[0, '#0d1b3d'], [0.7, '#1d3468'], [1, '#2c4a7d']]);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  for (let i = 0; i < 42; i++) {
    c.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t * 0.7 + i * 1.7));
    c.fillStyle = '#eaf2ff';
    c.fillRect(x + (i * 53) % w, y + (i * 37) % (h * 0.75), 2, 2);
  }
  c.globalAlpha = 1; glow(c, x + w * 0.72, y + h * 0.24, 90, '#dfeaff', 0.5);
  c.fillStyle = '#f4ecd2'; c.beginPath(); c.arc(x + w * 0.72, y + h * 0.24, 30, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#e2d5ae';
  [[-10, -6, 6], [9, 10, 5], [4, -14, 4]].forEach(([dx, dy, r]) => {
    c.beginPath(); c.arc(x + w * 0.72 + dx, y + h * 0.24 + dy, r, 0, Math.PI * 2); c.fill();
  });
  c.fillStyle = '#101c33';   // rooftops
  c.beginPath(); c.moveTo(x, y + h);
  c.lineTo(x, y + h * 0.8); c.lineTo(x + w * 0.3, y + h * 0.68); c.lineTo(x + w * 0.55, y + h * 0.8);
  c.lineTo(x + w * 0.78, y + h * 0.72); c.lineTo(x + w, y + h * 0.84); c.lineTo(x + w, y + h);
  c.closePath(); c.fill();
  c.fillStyle = '#ffca6a';
  [[0.16, 0.86], [0.42, 0.88], [0.66, 0.84], [0.86, 0.9]].forEach(([fx, fy]) =>
    c.fillRect(x + w * fx, y + h * fy, 7, 9));
  // moonlight shaft
  const g = c.createLinearGradient(x, y, x + w * 1.7, y + h * 1.5);
  g.addColorStop(0, 'rgba(190,214,255,0.20)'); g.addColorStop(1, 'rgba(190,214,255,0)');
  c.fillStyle = g; c.beginPath();
  c.moveTo(x + 8, y + h); c.lineTo(x + w - 8, y + h * 0.35);
  c.lineTo(x + w * 1.75, y + h * 1.55); c.lineTo(x + w * 0.7, y + h * 1.55);
  c.closePath(); c.fill();
  c.restore();
  c.strokeStyle = '#2c1c0e'; c.lineWidth = 9;
  c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h);
  c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.stroke();
  c.strokeStyle = 'rgba(255,220,160,.25)'; c.lineWidth = 2; c.strokeRect(x - 12, y - 12, w + 24, h + 24);
}
function bigClock(c, s, t) {
  const x = 640, y = 214, r = 84;
  shadow(c, x, y + 150, 210, 26, 0.35);
  // case
  grad(c, x - 108, y - 108, 216, 292, [[0, '#6b4525'], [0.5, '#4e3016'], [1, '#33200f']]);
  c.strokeStyle = '#20130a'; c.lineWidth = 4; c.strokeRect(x - 108, y - 108, 216, 292);
  c.fillStyle = '#7d5530'; c.beginPath();
  c.moveTo(x - 122, y - 108); c.lineTo(x, y - 142); c.lineTo(x + 122, y - 108); c.closePath(); c.fill();
  c.strokeStyle = '#20130a'; c.stroke();
  // face — stopped at 11:47, the safe-code clue hiding in plain sight
  glow(c, x, y, 130, '#ffdf9e', 0.22);
  c.fillStyle = '#c9a24d'; c.beginPath(); c.arc(x, y, r + 9, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = '#f2e4c2'; c.fill();
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2 - Math.PI / 2;
    const big = i % 3 === 0;
    c.strokeStyle = '#4a3319'; c.lineWidth = big ? 5 : 2.5;
    c.beginPath();
    c.moveTo(x + Math.cos(a) * (r - (big ? 20 : 13)), y + Math.sin(a) * (r - (big ? 20 : 13)));
    c.lineTo(x + Math.cos(a) * (r - 5), y + Math.sin(a) * (r - 5)); c.stroke();
  }
  text(c, 'XII', x, y - r + 34, 19, '#4a3319', 'center', 'Georgia,serif', true);
  text(c, 'VI', x, y + r - 32, 19, '#4a3319', 'center', 'Georgia,serif', true);
  const hand = (ang, len, wdt, col) => {
    c.strokeStyle = col; c.lineWidth = wdt; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y);
    c.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); c.stroke();
  };
  hand(-Math.PI / 2 + (11 + 47 / 60) / 12 * Math.PI * 2, 46, 8, '#2c1c0e'); // hour ≈ 11
  hand(-Math.PI / 2 + 47 / 60 * Math.PI * 2, 68, 5, '#2c1c0e');              // minute 47
  hand(-Math.PI / 2 + (t % 60) / 60 * Math.PI * 2, 72, 2, '#a33b2e');        // live second hand
  c.fillStyle = '#8a6420'; c.beginPath(); c.arc(x, y, 8, 0, Math.PI * 2); c.fill();
  text(c, 'MABEL & SONS · 1897', x, y + 44, 12.5, '#7a5a28', 'center', 'Georgia,serif', true);
  // pendulum cabinet / panel below the face
  grad(c, x - 78, y + 104, 156, 70, [[0, '#3d2712'], [1, '#241708']]);
  c.strokeStyle = '#c9a24d'; c.lineWidth = 2; c.strokeRect(x - 78, y + 104, 156, 70);
  if (s.flags.clockOpen) {
    gearShape(c, x - 38, y + 139, 27, 10, '#b08a3e', t * 0.7);
    gearShape(c, x + 16, y + 139, 19, 8, '#8a6420', -t * 1.05);
    if (!s.flags.gearTaken) gearShape(c, x + 56, y + 139, 21, 9, '#e8c268', t * 0.4);
    glow(c, x, y + 139, 80, '#ffca6a', 0.28);
  } else {
    const px = x + Math.sin(t * 2.1) * 34;
    c.strokeStyle = '#c9a24d'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x, y + 106); c.lineTo(px, y + 156); c.stroke();
    c.fillStyle = '#e8c268'; c.beginPath(); c.arc(px, y + 158, 13, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#8a6420';
    [[-70, 112], [70, 112], [-70, 166], [70, 166]].forEach(([dx, dy]) => {
      c.beginPath(); c.arc(x + dx, y + dy, 4, 0, Math.PI * 2); c.fill();
    });
  }
}
function deskAndTools(c, s, t) {
  shadow(c, 545, 592, 520, 34, 0.4);
  grad(c, 320, 452, 460, 26, [[0, '#7d5530'], [1, '#54381c']]);       // top
  grad(c, 336, 478, 428, 104, [[0, '#5d3f20'], [1, '#3a2712']]);      // body
  c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2;
  [360, 520].forEach(x => { c.strokeRect(x, 492, 130, 34); c.strokeRect(x, 534, 130, 34); });
  c.fillStyle = '#c9a24d';
  [425, 585].forEach(x => [509, 551].forEach(y => {
    c.beginPath(); c.arc(x, y, 5, 0, Math.PI * 2); c.fill();
  }));
  // scattered gears & papers on the desk
  gearShape(c, 392, 446, 17, 9, '#a8843c', 0.6);
  gearShape(c, 428, 450, 11, 8, '#7d5f28', 2.1);
  c.save(); c.translate(492, 446); c.rotate(-0.06);
  c.fillStyle = '#efe3c2'; c.fillRect(-52, -14, 104, 30);
  c.strokeStyle = 'rgba(90,64,32,.6)'; c.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-42, -5 + i * 8); c.lineTo(38 - i * 14, -5 + i * 8); c.stroke(); }
  c.restore();
  // lamp
  glow(c, 352, 392, 165, '#ffb84d', 0.4 + 0.05 * Math.sin(t * 7));
  c.strokeStyle = '#2c2c34'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(352, 452); c.lineTo(352, 402); c.stroke();
  c.fillStyle = '#1e4d3a'; c.beginPath();
  c.moveTo(316, 402); c.lineTo(388, 402); c.lineTo(368, 366); c.lineTo(336, 366); c.closePath(); c.fill();
  c.fillStyle = '#ffd98a'; c.beginPath(); c.ellipse(352, 404, 34, 7, 0, 0, Math.PI * 2); c.fill();
  // toolbox (screwdriver inside)
  const bx = 648, by = 404;
  shadow(c, bx + 66, by + 52, 150, 16, 0.35);
  grad(c, bx, by + 14, 132, 38, [[0, '#8c3324'], [1, '#5e2015']]);
  c.strokeStyle = '#33100a'; c.lineWidth = 3; c.strokeRect(bx, by + 14, 132, 38);
  if (s.flags.toolboxOpen) {
    c.save(); c.translate(bx, by + 14); c.rotate(-0.3);
    grad(c, 0, -16, 132, 16, [[0, '#a8432f'], [1, '#73291a']]); c.restore();
    if (!s.flags.screwdriverTaken) {
      c.save(); c.translate(bx + 66, by + 8); c.rotate(-0.35);
      c.fillStyle = '#c94f30'; rr(c, -34, -7, 40, 14, 6); c.fill();
      c.fillStyle = '#cfd6de'; c.fillRect(6, -3, 42, 6); c.restore();
      glow(c, bx + 66, by + 6, 46, '#ffca6a', 0.35);
    }
  } else {
    grad(c, bx, by, 132, 16, [[0, '#a8432f'], [1, '#73291a']]);
    c.strokeStyle = '#33100a'; c.strokeRect(bx, by, 132, 16);
  }
  c.strokeStyle = '#d8b25e'; c.lineWidth = 4;
  c.beginPath(); c.arc(bx + 66, by + 2, 20, Math.PI, 0); c.stroke();
  c.fillStyle = '#d8b25e'; c.fillRect(bx + 56, by + 12, 20, 16);
}
function plant(c, s, t) {
  const x = 1112;
  shadow(c, x, 606, 150, 24, 0.4);
  c.strokeStyle = '#2e5d3a'; c.lineWidth = 6; c.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34 + Math.sin(t * 0.8 + i) * 0.02;
    const len = 120 + (i % 3) * 34;
    c.beginPath(); c.moveTo(x, 528);
    c.quadraticCurveTo(x + Math.cos(a) * len * 0.5, 528 + Math.sin(a) * len * 0.7,
                       x + Math.cos(a) * len, 528 + Math.sin(a) * len);
    c.stroke();
    c.save(); c.translate(x + Math.cos(a) * len, 528 + Math.sin(a) * len); c.rotate(a + 0.7);
    c.fillStyle = i % 2 ? '#3f7d4c' : '#2e6b3e';
    c.beginPath(); c.ellipse(0, 0, 26, 10, 0, 0, Math.PI * 2); c.fill(); c.restore();
  }
  grad(c, x - 52, 522, 104, 82, [[0, '#b4653a'], [1, '#7d3f20']]);
  c.beginPath(); c.moveTo(x - 52, 522); c.lineTo(x + 52, 522); c.lineTo(x + 38, 604); c.lineTo(x - 38, 604);
  c.closePath(); c.fillStyle = '#9a5430'; c.fill();
  c.fillStyle = '#c47a48'; c.fillRect(x - 58, 512, 116, 18);
  c.fillStyle = '#3a2712'; c.beginPath(); c.ellipse(x, 514, 52, 8, 0, 0, Math.PI * 2); c.fill();
  if (!s.flags.keyTaken) {   // brass key glinting in the soil
    const gl = 0.5 + 0.5 * Math.sin(t * 3.2);
    glow(c, x + 30, 506, 30 + gl * 14, '#ffe08a', 0.4);
    c.strokeStyle = '#e8c268'; c.lineWidth = 5;
    c.beginPath(); c.arc(x + 22, 502, 9, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(x + 30, 508); c.lineTo(x + 48, 520); c.stroke();
    c.lineWidth = 4; c.beginPath(); c.moveTo(x + 42, 516); c.lineTo(x + 46, 526); c.stroke();
  }
}
function door(c, x, y, w, h, label, locked, t) {
  shadow(c, x + w / 2, y + h + 8, w + 26, 18, 0.35);
  grad(c, x - 12, y - 14, w + 24, h + 14, [[0, '#54381c'], [1, '#33200f']]);
  grad(c, x, y, w, h, [[0, '#6b4525'], [0.5, '#553619'], [1, '#402812']]);
  c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 3;
  c.strokeRect(x + 16, y + 22, w - 32, h * 0.36);
  c.strokeRect(x + 16, y + h * 0.48, w - 32, h * 0.4);
  c.save(); c.globalAlpha = 0.25; c.strokeStyle = '#ffdf9e'; c.lineWidth = 1.5;
  c.strokeRect(x + 20, y + 26, w - 40, h * 0.36 - 8); c.restore();
  if (!locked) glow(c, x + w - 4, y + h / 2, 70, '#ffca6a', 0.3 + 0.08 * Math.sin(t * 2));
  c.fillStyle = '#c9a24d'; c.beginPath(); c.arc(x + w - 26, y + h / 2, 9, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#8a6420'; c.fillRect(x + w - 34, y + h / 2 + 18, 16, 30);
  c.fillStyle = '#1c1006'; c.beginPath(); c.arc(x + w - 26, y + h / 2 + 30, 4.5, 0, Math.PI * 2); c.fill();
  c.fillRect(x + w - 28, y + h / 2 + 30, 4, 10);
  text(c, label, x + w / 2, y - 30, 17, '#e8cf96', 'center', 'Georgia,serif', true);
}
function archway(c, t) {
  const x = 52, y = 368, w = 172, h = 272;
  c.save();
  c.beginPath();
  c.moveTo(x, y + h); c.lineTo(x, y + 70);
  c.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 70);
  c.lineTo(x + w, y + h); c.closePath();
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#131c30'); g.addColorStop(1, '#05080f');
  c.fillStyle = g; c.fill(); c.clip();
  glow(c, x + w / 2, y + 150, 110, '#7fa8d8', 0.22 + 0.05 * Math.sin(t * 1.6));
  c.strokeStyle = 'rgba(150,180,220,.35)'; c.lineWidth = 3;
  c.beginPath(); c.arc(x + w / 2, y + 158, 52, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.arc(x + w / 2, y + 158, 34, 0, Math.PI * 2); c.stroke();
  c.restore();
  c.strokeStyle = '#54381c'; c.lineWidth = 12;
  c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + 70);
  c.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 70); c.lineTo(x + w, y + h); c.stroke();
  text(c, 'THE VAULT', x + w / 2, y + 16, 17, '#b9cdea', 'center', 'Georgia,serif', true);
}
function rug(c) {
  c.save(); c.translate(600, 602);
  c.fillStyle = '#6e2430'; c.beginPath(); c.ellipse(0, 0, 250, 38, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 3;
  c.beginPath(); c.ellipse(0, 0, 228, 30, 0, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = '#a86a7a'; c.lineWidth = 2;
  c.beginPath(); c.ellipse(0, 0, 180, 21, 0, 0, Math.PI * 2); c.stroke();
  for (let i = -4; i <= 4; i++) {
    c.save(); c.translate(i * 48, 0); c.rotate(Math.PI / 4);
    c.strokeStyle = '#e8cf96'; c.strokeRect(-8, -8, 16, 16); c.restore();
  }
  c.restore();
}

export function drawWorkshop(c, s, t) {
  wall(c, '#33415e', '#232f47');
  moonWindow(c, 78, 104, 196, 238, t);
  // shelf of little clocks, left of the big one
  grad(c, 300, 238, 210, 12, [[0, '#6b4525'], [1, '#402812']]);
  [[332, '#8c3324'], [392, '#1e4d3a'], [452, '#31517d']].forEach(([x, col], i) => {
    c.fillStyle = col; rr(c, x - 24, 178, 48, 60, 8); c.fill();
    c.fillStyle = '#f2e4c2'; c.beginPath(); c.arc(x, 204, 19, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#2c1c0e'; c.lineWidth = 2.5;
    const a1 = t * (0.5 + i * 0.37), a2 = -t * (0.13 + i * 0.05);
    c.beginPath(); c.moveTo(x, 204); c.lineTo(x + Math.cos(a1) * 14, 204 + Math.sin(a1) * 14); c.stroke();
    c.beginPath(); c.moveTo(x, 204); c.lineTo(x + Math.cos(a2) * 10, 204 + Math.sin(a2) * 10); c.stroke();
  });
  text(c, 'EST. 1897', 405, 150, 16, 'rgba(232,207,150,.75)', 'center', 'Georgia,serif', true);
  archway(c, t);
  bigClock(c, s, t);
  door(c, 922, 188, 142, 352, 'THE STUDY', !s.flags.studyUnlocked, t);
  deskAndTools(c, s, t);
  rug(c);
  plant(c, s, t);
  dust(c, t); vignette(c);
}

// ---------- study ----------
export const BOOKS = [
  { id: 'red', x: 356, color: '#a33327', name: 'crimson' },
  { id: 'gold', x: 468, color: '#c9972f', name: 'gold' },
  { id: 'teal', x: 580, color: '#1f6f6a', name: 'teal' },
  { id: 'violet', x: 692, color: '#5d3a8c', name: 'violet' },
];
function bookshelf(c, s, t) {
  const x = 292, y = 128, w = 512, h = 356;
  shadow(c, x + w / 2, y + h + 12, w + 30, 22, 0.4);
  grad(c, x, y, w, h, [[0, '#4e3016'], [1, '#33200f']]);
  c.strokeStyle = '#20130a'; c.lineWidth = 4; c.strokeRect(x, y, w, h);
  const palette = ['#7d3b2e', '#31517d', '#1e4d3a', '#8a6420', '#5d3a8c', '#93502c', '#2e5d6b'];
  [196, 316, 436].forEach((shelfY, row) => {
    let bx = x + 18;
    let i = row * 7;
    while (bx < x + w - 46) {
      const bw = 20 + ((i * 37) % 16), bh = 78 + ((i * 53) % 26);
      const special = row === 0 && BOOKS.some(b => Math.abs(b.x - bx) < 26);
      if (!special) {
        c.fillStyle = palette[i % palette.length];
        c.fillRect(bx, shelfY + 96 - bh, bw, bh);
        c.fillStyle = 'rgba(255,225,160,.55)';
        c.fillRect(bx + 3, shelfY + 96 - bh + 10, bw - 6, 3);
        c.fillRect(bx + 3, shelfY + 96 - bh + bh - 16, bw - 6, 3);
      }
      bx += bw + 4; i++;
    }
    grad(c, x + 8, shelfY + 96, w - 16, 12, [[0, '#6b4525'], [1, '#402812']]);
  });
  // the four tall story-books that are really a lock
  for (const b of BOOKS) {
    const pulled = s.bookSeq.includes(b.id) || s.flags.crankTaken;
    const dy = pulled ? 16 : 0;
    if (s.bookSeq.includes(b.id)) glow(c, b.x + 27, 240, 62, '#ffca6a', 0.4);
    grad(c, b.x, 178 + dy, 54, 114, [[0, b.color], [1, '#1c1006']]);
    c.fillStyle = b.color; c.fillRect(b.x, 178 + dy, 54, 114);
    c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 2; c.strokeRect(b.x, 178 + dy, 54, 114);
    c.fillStyle = '#e8cf96';
    c.fillRect(b.x + 7, 192 + dy, 40, 4); c.fillRect(b.x + 7, 262 + dy, 40, 4);
    text(c, '✦', b.x + 27, 232 + dy, 24, '#ffe9b8');
  }
  if (s.flags.crankTaken) {
    grad(c, 470, 404, 160, 62, [[0, '#160d05'], [1, '#241708']]);
    c.strokeStyle = '#c9a24d'; c.lineWidth = 2; c.strokeRect(470, 404, 160, 62);
    text(c, 'empty compartment', 550, 436, 15, 'rgba(232,207,150,.7)');
  }
}
function painting(c, t) {
  const x = 852, y = 132, w = 330, h = 216;
  shadow(c, x + w / 2, y + h + 16, w, 20, 0.35);
  grad(c, x - 14, y - 14, w + 28, h + 28, [[0, '#c9a24d'], [0.5, '#8a6420'], [1, '#c9a24d']]);
  grad(c, x, y, w, h, [[0, '#16294d'], [0.62, '#2c4a7d'], [1, '#0e1c33']]);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  // four moons in the order the tall books must be pulled
  const moons = [['#e0654f', 0.16], ['#f0c75e', 0.39], ['#4fc4b8', 0.62], ['#a583e0', 0.85]];
  moons.forEach(([col, fx], i) => {
    const mx = x + w * fx, my = y + 58 + Math.sin(i * 1.4) * 12;
    glow(c, mx, my, 52, col, 0.5);
    c.fillStyle = col; c.beginPath(); c.arc(mx, my, 21, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(10,18,36,.55)';
    c.beginPath(); c.arc(mx + 9, my - 5, 17, 0, Math.PI * 2); c.fill();
  });
  c.fillStyle = '#0a1424';
  c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + h * 0.72);
  c.lineTo(x + w * 0.35, y + h * 0.6); c.lineTo(x + w * 0.62, y + h * 0.74);
  c.lineTo(x + w, y + h * 0.64); c.lineTo(x + w, y + h); c.closePath(); c.fill();
  c.fillStyle = '#ffca6a';
  for (let i = 0; i < 9; i++) c.fillRect(x + 24 + i * 34, y + h - 26 - (i % 3) * 12, 6, 8);
  c.restore();
  text(c, '“Four moons over the harbour”', x + w / 2, y + h + 34, 16, 'rgba(232,207,150,.85)');
}
function safe(c, s, t) {
  const x = 880, y = 424, w = 252, h = 168;
  shadow(c, x + w / 2, y + h + 10, w + 24, 20, 0.45);
  grad(c, x, y, w, h, [[0, '#3d4450'], [0.5, '#2a3038'], [1, '#1a1f26']]);
  c.strokeStyle = '#0c0f14'; c.lineWidth = 4; c.strokeRect(x, y, w, h);
  c.strokeStyle = 'rgba(200,215,235,.28)'; c.lineWidth = 2; c.strokeRect(x + 12, y + 12, w - 24, h - 24);
  if (s.flags.safeOpen) {
    grad(c, x + 26, y + 26, w - 120, h - 52, [[0, '#0a0c10'], [1, '#161a20']]);
    if (!s.flags.fuseTaken) {
      glow(c, x + 86, y + 84, 56, '#ffca6a', 0.45);
      c.fillStyle = '#d8e2ec'; rr(c, x + 58, y + 70, 56, 26, 8); c.fill();
      c.fillStyle = '#e0654f'; c.fillRect(x + 78, y + 70, 16, 26);
      text(c, 'FUSE', x + 86, y + 118, 14, '#e8cf96', 'center', 'Georgia,serif', true);
    }
    // swung-open door
    c.save(); c.translate(x + w - 70, y + 14); c.transform(1, 0, -0.28, 1, 0, 0);
    grad(c, 0, 0, 62, h - 28, [[0, '#454e5a'], [1, '#232930']]);
    c.strokeStyle = '#0c0f14'; c.strokeRect(0, 0, 62, h - 28); c.restore();
  } else {
    // keypad + dial on the closed safe
    grad(c, x + 30, y + 30, 92, 108, [[0, '#14181f'], [1, '#0a0c10']]);
    c.strokeStyle = '#c9a24d'; c.lineWidth = 2; c.strokeRect(x + 30, y + 30, 92, 108);
    for (let r = 0; r < 4; r++) for (let col = 0; col < 3; col++) {
      c.fillStyle = '#2a3038'; rr(c, x + 40 + col * 26, y + 58 + r * 20, 20, 15, 3); c.fill();
      c.fillStyle = '#cfe0f2'; c.beginPath();
      c.arc(x + 50 + col * 26, y + 65 + r * 20, 2.2, 0, Math.PI * 2); c.fill();
    }
    grad(c, x + 40, y + 38, 72, 14, [[0, '#9fd8a8'], [1, '#5d9a6a']]);
    const cx = x + 186, cy = y + 84;
    c.fillStyle = '#c9a24d'; c.beginPath(); c.arc(cx, cy, 42, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#8a6420'; c.beginPath(); c.arc(cx, cy, 34, 0, Math.PI * 2); c.fill();
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2;
      c.strokeStyle = '#f2e4c2'; c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(cx + Math.cos(a) * 27, cy + Math.sin(a) * 27);
      c.lineTo(cx + Math.cos(a) * 33, cy + Math.sin(a) * 33); c.stroke();
    }
    c.strokeStyle = '#f2e4c2'; c.lineWidth = 4; c.lineCap = 'round';
    const da = -Math.PI / 2 + Math.sin(t * 0.6) * 0.4;
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(da) * 26, cy + Math.sin(da) * 26); c.stroke();
    text(c, 'MABEL SAFE Co.', x + w / 2, y + h - 16, 13, 'rgba(207,224,242,.7)', 'center', 'Georgia,serif', true);
  }
}
function globe(c, t) {
  const x = 196, y = 452;
  shadow(c, x, 600, 150, 22, 0.4);
  c.strokeStyle = '#402812'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y + 74); c.lineTo(x, 592); c.stroke();
  c.beginPath(); c.moveTo(x - 52, 596); c.lineTo(x + 52, 596); c.stroke();
  glow(c, x, y, 105, '#7fa8d8', 0.2);
  c.save(); c.beginPath(); c.arc(x, y, 76, 0, Math.PI * 2); c.clip();
  grad(c, x - 76, y - 76, 152, 152, [[0, '#2c5d8c'], [1, '#173a5c']]);
  c.fillStyle = '#4c8a5a';
  const off = (t * 6) % 60;
  [[-58, -30, 34], [-6, 6, 42], [44, -42, 26], [30, 42, 30], [-70, 40, 24]].forEach(([dx, dy, r]) => {
    c.beginPath(); c.ellipse(x + dx + off - 30, y + dy, r, r * 0.62, 0.4, 0, Math.PI * 2); c.fill();
  });
  c.restore();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 4;
  c.beginPath(); c.arc(x, y, 80, Math.PI * 0.15, Math.PI * 1.1); c.stroke();
  c.beginPath(); c.arc(x, y, 76, 0, Math.PI * 2); c.strokeStyle = 'rgba(201,162,77,.6)'; c.lineWidth = 2; c.stroke();
}
export function drawStudy(c, s, t) {
  wall(c, '#3d2f4a', '#2a2038');
  door(c, 56, 210, 118, 330, 'WORKSHOP', false, t);
  bookshelf(c, s, t);
  painting(c, t);
  globe(c, t);
  safe(c, s, t);
  // reading rug + fallen book
  c.save(); c.translate(560, 606);
  c.fillStyle = '#27355e'; c.beginPath(); c.ellipse(0, 0, 290, 34, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 2.5;
  c.beginPath(); c.ellipse(0, 0, 264, 26, 0, 0, Math.PI * 2); c.stroke(); c.restore();
  c.save(); c.translate(836, 596); c.rotate(0.22);
  c.fillStyle = '#efe3c2'; c.fillRect(-34, -8, 68, 16);
  c.strokeStyle = 'rgba(90,64,32,.7)'; c.beginPath(); c.moveTo(0, -8); c.lineTo(0, 8); c.stroke();
  c.restore();
  glow(c, 1016, 250, 300, '#ffb84d', 0.13);
  dust(c, t); vignette(c);
}

// ---------- vault ----------
function vaultDoor(c, s, t) {
  const x = 584, y = 378, r = 222;
  const open = s.doorOpen;   // 0..1
  shadow(c, x, y + r + 26, 560, 36, 0.5);
  // stone surround
  c.fillStyle = '#39404d'; c.beginPath(); c.arc(x, y, r + 44, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#171c24'; c.lineWidth = 5; c.stroke();
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2;
    c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x + Math.cos(a) * (r + 8), y + Math.sin(a) * (r + 8));
    c.lineTo(x + Math.cos(a) * (r + 44), y + Math.sin(a) * (r + 44)); c.stroke();
    c.fillStyle = '#c9a24d';
    c.beginPath(); c.arc(x + Math.cos(a + 0.19) * (r + 26), y + Math.sin(a + 0.19) * (r + 26), 6, 0, Math.PI * 2); c.fill();
  }
  // dawn beyond
  c.save(); c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.clip();
  grad(c, x - r, y - r, r * 2, r * 2, [[0, '#2c4a7d'], [0.55, '#c96a4a'], [0.8, '#f0a75e'], [1, '#ffd98a']]);
  glow(c, x, y + 60, 240, '#ffe9b8', 0.35 + open * 0.5);
  c.fillStyle = '#fff3d0'; c.beginPath(); c.arc(x, y + 92, 52, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#3a2c3d';
  c.beginPath(); c.moveTo(x - r, y + r); c.lineTo(x - r, y + 120);
  c.lineTo(x - 90, y + 66); c.lineTo(x + 30, y + 128); c.lineTo(x + 150, y + 84);
  c.lineTo(x + r, y + 140); c.lineTo(x + r, y + r); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(30,20,40,.8)'; c.lineWidth = 3; c.lineCap = 'round';
  [[-120, -90], [-70, -120], [90, -100]].forEach(([dx, dy], i) => {
    const fx = x + dx + Math.sin(t * 0.9 + i * 2) * 14, fy = y + dy;
    c.beginPath(); c.moveTo(fx - 13, fy); c.quadraticCurveTo(fx - 4, fy - 8, fx, fy);
    c.quadraticCurveTo(fx + 4, fy - 8, fx + 13, fy); c.stroke();
  });
  c.restore();
  // the great round door, sliding aside as it opens
  const dx = -open * (r * 1.72);
  c.save(); c.translate(dx, 0);
  const g = c.createRadialGradient(x - 70, y - 90, 40, x, y, r);
  g.addColorStop(0, '#7d8a99'); g.addColorStop(0.55, '#4d5866'); g.addColorStop(1, '#2c333d');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#141920'; c.lineWidth = 6; c.stroke();
  [r - 34, r - 92, 96].forEach((rad, i) => {
    c.strokeStyle = i === 1 ? '#c9a24d' : 'rgba(20,25,32,.65)';
    c.lineWidth = i === 1 ? 5 : 4;
    c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.stroke();
  });
  for (let i = 0; i < 12; i++) {   // locking bolts
    const a = i / 12 * Math.PI * 2 + open * 0.5;
    const bx = x + Math.cos(a) * (r - 58), by = y + Math.sin(a) * (r - 58);
    c.fillStyle = '#c9a24d'; c.beginPath(); c.arc(bx, by, 13, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#8a6420'; c.beginPath(); c.arc(bx, by, 6, 0, Math.PI * 2); c.fill();
  }
  gearShape(c, x, y, 74, 12, '#8a6420', open * 2.4 + (s.flags.crankFitted ? Math.sin(t * 0.8) * 0.03 : 0));
  gearShape(c, x, y, 46, 9, '#c9a24d', -open * 3.4);
  c.fillStyle = '#2c333d'; c.beginPath(); c.arc(x, y, 20, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 3; c.stroke();
  text(c, 'MABEL & SONS', x, y - 150, 21, 'rgba(242,228,194,.85)', 'center', 'Georgia,serif', true);
  text(c, '· VAULT ·', x, y + 152, 19, 'rgba(242,228,194,.7)', 'center', 'Georgia,serif', true);
  c.restore();
  if (open > 0.02) glow(c, x, y, 380, '#ffd98a', open * 0.4);
}
function controlPanel(c, s, t) {
  const x = 948, y = 196, w = 292, h = 392;
  shadow(c, x + w / 2, y + h + 14, w + 20, 22, 0.45);
  grad(c, x, y, w, h, [[0, '#4a3420'], [1, '#2c1c0e']]);
  c.strokeStyle = '#c9a24d'; c.lineWidth = 3; c.strokeRect(x, y, w, h);
  c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 2; c.strokeRect(x + 10, y + 10, w - 20, h - 20);
  text(c, 'VAULT WORKS', x + w / 2, y + 34, 19, '#e8cf96', 'center', 'Georgia,serif', true);
  // gear socket
  c.fillStyle = '#160d05'; c.beginPath(); c.arc(x + 74, y + 104, 46, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#8a6420'; c.lineWidth = 3; c.stroke();
  if (s.flags.gearFitted) gearShape(c, x + 74, y + 104, 42, 10, '#e8c268', t * (s.powered ? 1.4 : 0.12));
  else text(c, 'gear\nsocket', x + 74, y + 104, 14, 'rgba(232,207,150,.55)');
  // fuse socket
  grad(c, x + 168, y + 66, 92, 76, [[0, '#160d05'], [1, '#241708']]);
  c.strokeStyle = '#8a6420'; c.strokeRect(x + 168, y + 66, 92, 76);
  if (s.flags.fuseFitted) {
    glow(c, x + 214, y + 104, 52, s.powered ? '#9fd8a8' : '#ffca6a', 0.4);
    c.fillStyle = '#d8e2ec'; rr(c, x + 186, y + 92, 56, 24, 8); c.fill();
    c.fillStyle = '#e0654f'; c.fillRect(x + 206, y + 92, 16, 24);
  } else text(c, 'fuse', x + 214, y + 104, 15, 'rgba(232,207,150,.55)');
  // power lamp
  const lampCol = s.powered ? '#8fe39a' : '#5a3a30';
  if (s.powered) glow(c, x + w / 2, y + 176, 54, '#8fe39a', 0.5);
  c.fillStyle = lampCol; c.beginPath(); c.arc(x + w / 2, y + 176, 13, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 3; c.stroke();
  text(c, s.powered ? 'POWER ON' : 'NO POWER', x + w / 2, y + 204, 14, s.powered ? '#b8f0c0' : 'rgba(232,207,150,.6)', 'center', 'Georgia,serif', true);
  // three dials
  s.dials.forEach((d, i) => {
    const cx = x + 62 + i * 84, cy = y + 262;
    c.fillStyle = '#160d05'; c.beginPath(); c.arc(cx, cy, 36, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#c9a24d'; c.lineWidth = 3; c.stroke();
    for (let k = 0; k < 10; k++) {
      const a = k / 10 * Math.PI * 2 - Math.PI / 2;
      c.fillStyle = 'rgba(232,207,150,.7)';
      c.beginPath(); c.arc(cx + Math.cos(a) * 29, cy + Math.sin(a) * 29, 2, 0, Math.PI * 2); c.fill();
    }
    text(c, String(d), cx, cy + 2, 34, '#ffe9b8', 'center', 'Georgia,serif', true);
    text(c, '▲', cx, cy - 48, 15, '#e8cf96'); text(c, '▼', cx, cy + 50, 15, '#e8cf96');
  });
  text(c, 'the moons’ count', x + w / 2, y + 330, 15, 'rgba(232,207,150,.75)');
  // crank
  const cx = x + w / 2, cy = y + 362;
  if (s.flags.crankFitted) {
    c.strokeStyle = '#c9a24d'; c.lineWidth = 8; c.lineCap = 'round';
    const a = s.crankAngle;
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * 34, cy + Math.sin(a) * 34); c.stroke();
    c.fillStyle = '#8c3324';
    c.beginPath(); c.arc(cx + Math.cos(a) * 40, cy + Math.sin(a) * 40, 11, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#e8c268'; c.beginPath(); c.arc(cx, cy, 10, 0, Math.PI * 2); c.fill();
  } else {
    c.strokeStyle = 'rgba(201,162,77,.6)'; c.lineWidth = 3;
    c.beginPath(); c.arc(cx, cy, 14, 0, Math.PI * 2); c.stroke();
    text(c, 'crank', cx + 52, cy, 15, 'rgba(232,207,150,.55)', 'left');
  }
}
export function drawVault(c, s, t) {
  wall(c, '#26303e', '#171f29');
  // pipes
  c.strokeStyle = '#4d5866'; c.lineWidth = 16; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, 108); c.lineTo(1280, 108); c.stroke();
  c.strokeStyle = '#39424e'; c.lineWidth = 10;
  c.beginPath(); c.moveTo(0, 140); c.lineTo(1280, 140); c.stroke();
  c.fillStyle = '#c9a24d';
  [180, 520, 900, 1180].forEach(x => c.fillRect(x, 96, 14, 26));
  door(c, 44, 238, 112, 302, 'WORKSHOP', false, t);
  vaultDoor(c, s, t);
  controlPanel(c, s, t);
  // pressure gauge
  const gx = 238, gy = 196;
  c.fillStyle = '#c9a24d'; c.beginPath(); c.arc(gx, gy, 40, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#f2e4c2'; c.beginPath(); c.arc(gx, gy, 33, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#a33b2e'; c.lineWidth = 3.5; c.lineCap = 'round';
  const na = -2.2 + (s.powered ? 2.6 + Math.sin(t * 5) * 0.08 : 0.35);
  c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + Math.cos(na) * 26, gy + Math.sin(na) * 26); c.stroke();
  text(c, 'STEAM', gx, gy + 20, 11, '#4a3319', 'center', 'Georgia,serif', true);
  dust(c, t, 30); vignette(c);
}

// ---------- item icons (inventory) ----------
export function drawItem(c, id, x, y, size) {
  c.save(); c.translate(x, y); const u = size / 48; c.scale(u, u);
  if (id === 'screwdriver') {
    c.rotate(-0.6); c.fillStyle = '#c94f30'; rr(c, -20, -6, 22, 12, 5); c.fill();
    c.fillStyle = '#cfd6de'; c.fillRect(2, -2.5, 22, 5);
  } else if (id === 'brassKey') {
    c.rotate(-0.3); c.strokeStyle = '#e8c268'; c.lineWidth = 5;
    c.beginPath(); c.arc(-12, 0, 9, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(-3, 0); c.lineTo(20, 0); c.stroke();
    c.lineWidth = 4; c.beginPath(); c.moveTo(13, 0); c.lineTo(13, 9); c.moveTo(20, 0); c.lineTo(20, 11); c.stroke();
  } else if (id === 'gear') {
    gearShape(c, 0, 0, 20, 10, '#e8c268', 0.4);
  } else if (id === 'crank') {
    c.strokeStyle = '#c9a24d'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-14, 12); c.lineTo(2, -4); c.lineTo(16, -4); c.stroke();
    c.fillStyle = '#8c3324'; c.beginPath(); c.arc(19, -4, 7, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#e8c268'; c.beginPath(); c.arc(-14, 12, 6, 0, Math.PI * 2); c.fill();
  } else if (id === 'fuse') {
    c.fillStyle = '#d8e2ec'; rr(c, -20, -9, 40, 18, 7); c.fill();
    c.fillStyle = '#e0654f'; c.fillRect(-6, -9, 12, 18);
  }
  c.restore();
}
export const ITEM_NAMES = {
  screwdriver: 'Screwdriver', brassKey: 'Brass key', gear: 'Brass gear',
  crank: 'Crank handle', fuse: 'Fuse',
};
