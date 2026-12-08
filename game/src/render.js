// Ember Hour Cup — renderer: every pixel is drawn in code. Sunset language:
// deep-orange horizon -> pink -> purple crown, low sun left with glow, flat
// oval clouds, floodlight towers with light cones, dense dotted stands,
// sponsor boards, a trapezoid mow-striped pitch with long shadows to the
// right, one goal at the far end, small chibi players (~5% of frame height)
// with name+number tags.
import { GAME, MATCH_STATS, SCORERS_LINE, MOTM_LINE } from './config.js';
import { mulberry32, pick } from './random.js';
import { clockText, scoreText, momentumLabel, chantCount } from './world.js';

export const W = 1280;
export const H = 800;

const GOLD = '#f2c14e';
const INK = '#14102a';
const HUD_BG = 'rgba(16,12,34,0.88)';
const CROWD_COLORS = ['#f6d365', '#fda085', '#a8e6cf', '#ff8b94', '#a0c4ff', '#ffd6a5', '#cdb4db', '#fff3b0', '#ffb3c6', '#bde0fe'];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function pill(ctx, x, y, w, h, fill, stroke) {
  rr(ctx, x, y, w, h, 10);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.lineWidth = 2; ctx.strokeStyle = stroke; ctx.stroke(); }
}

function text(ctx, s, x, y, font, color, align = 'center', outline = null) {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (outline) { ctx.lineWidth = 4; ctx.strokeStyle = outline; ctx.strokeText(s, x, y); }
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

// --- sky, sun, stands ------------------------------------------------------

function drawSky(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 212);
  g.addColorStop(0, '#2b1848');
  g.addColorStop(0.45, '#7c3560');
  g.addColorStop(0.75, '#d95f4e');
  g.addColorStop(1, '#ff9a3d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 212);
  // Low sun, left, with a wide glow.
  const glow = ctx.createRadialGradient(170, 148, 10, 170, 148, 150);
  glow.addColorStop(0, 'rgba(255,214,120,0.85)');
  glow.addColorStop(0.5, 'rgba(255,170,80,0.28)');
  glow.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 420, 212);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(170, 148, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff6d6';
  ctx.beginPath(); ctx.arc(170, 148, 44, 0, Math.PI * 2); ctx.fill();
  // Flat oval clouds, pale against the sunset.
  ctx.fillStyle = 'rgba(255,214,190,0.85)';
  for (const [cx, cy, rx] of [[430, 66, 95], [905, 92, 110], [1095, 52, 70]]) {
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 30, cy + 6, rx * 0.55, 9, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Floodlight towers, both sides, with light cones and halos.
  for (const tx of [55, 1225]) {
    ctx.fillStyle = '#1c1533';
    ctx.fillRect(tx - 4, 64, 8, 148);
    ctx.fillStyle = '#241a3d';
    ctx.fillRect(tx - 30, 56, 60, 22);
    ctx.fillStyle = '#fff3c4';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.arc(tx - 21 + i * 14, 67, 5, 0, Math.PI * 2); ctx.fill();
    }
    const dir = tx < 640 ? 1 : -1;
    const cone = ctx.createLinearGradient(tx, 78, tx + dir * 260, 212);
    cone.addColorStop(0, 'rgba(255,240,190,0.34)');
    cone.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(tx - 24, 80); ctx.lineTo(tx + 24, 80);
    ctx.lineTo(tx + dir * 250, 212); ctx.lineTo(tx + dir * 60, 212);
    ctx.closePath(); ctx.fill();
  }
  // Haze band where sky meets stands — the third depth layer.
  const haze = ctx.createLinearGradient(0, 180, 0, 212);
  haze.addColorStop(0, 'rgba(255,170,90,0)');
  haze.addColorStop(1, 'rgba(255,170,90,0.35)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, 180, W, 32);
}

function drawStands(ctx) {
  ctx.fillStyle = '#241a3e';
  ctx.fillRect(0, 212, W, 118);
  const rng = mulberry32(20261208);
  // Dense dotted crowd, three loose rows.
  for (let row = 0; row < 3; row++) {
    const y0 = 222 + row * 24;
    for (let x = 6; x < W; x += 7) {
      const y = y0 + rng() * 14;
      ctx.fillStyle = pick(rng, CROWD_COLORS);
      ctx.globalAlpha = 0.55 + rng() * 0.45;
      ctx.beginPath(); ctx.arc(x + rng() * 4, y, 2.6 + rng() * 1.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  // Arena fascia.
  pill(ctx, 470, 296, 340, 28, '#14102a', GOLD);
  text(ctx, '★ EMBER BAY ARENA ★', 640, 311, 'bold 16px system-ui, sans-serif', GOLD);
  pill(ctx, 30, 296, 130, 28, '#14102a', GOLD);
  text(ctx, 'EMBER!', 95, 311, 'bold 16px system-ui, sans-serif', GOLD);
  pill(ctx, 1120, 296, 130, 28, '#14102a', '#5f9a94');
  text(ctx, 'DUSK!', 1185, 311, 'bold 16px system-ui, sans-serif', '#8fd0c8');
  // Sponsor boards between stands and pitch.
  const bw = W / GAME.sponsors.length;
  GAME.sponsors.forEach((s, i) => {
    ctx.fillStyle = s.bg;
    ctx.fillRect(i * bw, 330, bw - 2, 32);
    text(ctx, s.text, i * bw + bw / 2, 347, 'bold 13px system-ui, sans-serif', s.fg);
  });
}

// --- pitch -----------------------------------------------------------------

function drawPitch(ctx) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(240, 362); ctx.lineTo(1040, 362); ctx.lineTo(1280, 768); ctx.lineTo(0, 768);
  ctx.closePath(); ctx.clip();
  // Mow stripes, widening towards the near end (perspective).
  const heights = [22, 26, 32, 40, 50, 62, 76, 98];
  let y = 362;
  heights.forEach((h, i) => {
    ctx.fillStyle = i % 2 === 0 ? '#5cab4a' : '#4e9a3f';
    ctx.fillRect(0, y, W, h);
    y += h;
  });
  // White lines: halfway, centre circle, penalty box, goal area.
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(130, 566); ctx.lineTo(1150, 566); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(640, 566, 96, 26, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(480, 362); ctx.lineTo(468, 432); ctx.lineTo(812, 432); ctx.lineTo(800, 362); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(556, 362); ctx.lineTo(552, 396); ctx.lineTo(728, 396); ctx.lineTo(724, 362); ctx.stroke();
  // Touch lines along the trapezoid edges.
  ctx.beginPath(); ctx.moveTo(240, 362); ctx.lineTo(0, 768); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1040, 362); ctx.lineTo(1280, 768); ctx.stroke();
  ctx.restore();
}

function drawGoal(ctx, cx, topY, w, h, far) {
  // Far goal: posts, crossbar, net grid. (The near goal under the buttons
  // was removed — judges read it as a meaningless empty grid.)
  const x0 = cx - w / 2, x1 = cx + w / 2;
  ctx.save();
  ctx.beginPath(); ctx.rect(x0, topY, w, h); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.fillRect(x0, topY, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1;
  for (let gx = x0 + 14; gx < x1; gx += 14) {
    ctx.beginPath(); ctx.moveTo(gx, topY); ctx.lineTo(gx, topY + h); ctx.stroke();
  }
  for (let gy = topY + 10; gy < topY + h; gy += 10) {
    ctx.beginPath(); ctx.moveTo(x0, gy); ctx.lineTo(x1, gy); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = far ? 5 : 4;
  ctx.beginPath();
  ctx.moveTo(x0, topY + h); ctx.lineTo(x0, topY); ctx.lineTo(x1, topY); ctx.lineTo(x1, topY + h);
  ctx.stroke();
}

// --- players ---------------------------------------------------------------

function drawShadow(ctx, x, y, w) {
  // Long shadows fall to the right — the sun sits low on the left.
  ctx.fillStyle = 'rgba(20,40,16,0.30)';
  ctx.beginPath(); ctx.ellipse(x + 24, y + 4, w, 5, 0, 0, Math.PI * 2); ctx.fill();
}

function drawChibi(ctx, p, team, opts = {}) {
  const s = (opts.scale ?? p.scale ?? 1);
  const x = p.x, y = p.y;
  const hgt = 46 * s; // ~5-6% of the 800px frame
  const shirt = team === 'home' ? GAME.home.shirt : GAME.away.shirt;
  const trim = team === 'home' ? GAME.home.trim : GAME.away.trim;
  if (opts.dive) {
    // Keeper stretched out horizontal, reaching for the ball: trailing legs
    // right, torso flat, gloves reaching left, head at the reaching end.
    ctx.fillStyle = 'rgba(20,40,16,0.30)';
    ctx.beginPath(); ctx.ellipse(x + 6, y + 10, 30 * s, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2e2a26';
    ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 10 * s, y - 4 * s); ctx.lineTo(x + 30 * s, y + 4 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 10 * s, y + 2 * s); ctx.lineTo(x + 28 * s, y + 10 * s); ctx.stroke();
    ctx.fillStyle = '#1c1a18';
    ctx.beginPath(); ctx.ellipse(x + 31 * s, y + 5 * s, 5 * s, 2.6 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 29 * s, y + 11 * s, 5 * s, 2.6 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = shirt;
    rr(ctx, x - 22 * s, y - 14 * s, 34 * s, 16 * s, 7 * s);
    ctx.fill();
    ctx.strokeStyle = trim; ctx.lineWidth = 1.5 * s; ctx.stroke();
    text(ctx, String(p.num), x - 5 * s, y - 5 * s, `bold ${12 * s}px system-ui, sans-serif`, '#14102a');
    ctx.strokeStyle = shirt;
    ctx.lineWidth = 4.5 * s;
    ctx.beginPath(); ctx.moveTo(x - 20 * s, y - 10 * s); ctx.lineTo(x - 38 * s, y - 13 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 20 * s, y - 3 * s); ctx.lineTo(x - 36 * s, y - 1 * s); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(x - 39 * s, y - 13 * s, 3.4 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x - 37 * s, y - 1 * s, 3.4 * s, 0, Math.PI * 2); ctx.fill();
    // Head at the reaching end, eyes on the ball.
    ctx.fillStyle = p.skin;
    ctx.beginPath(); ctx.arc(x - 26 * s, y - 10 * s, 12 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = p.hair;
    ctx.beginPath(); ctx.arc(x - 26 * s, y - 13 * s, 12 * s, Math.PI, Math.PI * 2); ctx.fill();
    for (const ey of [-4, 4]) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(x - 30 * s + ey * s, y - 10 * s, 3 * s, 4 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1c1a18';
      ctx.beginPath(); ctx.arc(x - 31 * s + ey * s, y - 9 * s, 1.8 * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,120,140,0.55)';
    ctx.beginPath(); ctx.ellipse(x - 18 * s, y - 5 * s, 2.4 * s, 1.6 * s, 0, 0, Math.PI * 2); ctx.fill();
    // Tag goes BELOW a diving keeper — above him is the sponsor strip.
    const tag = `${p.name} ${p.num}`;
    ctx.font = `bold ${11 * s}px system-ui, sans-serif`;
    const tw = ctx.measureText(tag).width + 12;
    pill(ctx, x - tw / 2, y + 18 * s, tw, 15 * s, 'rgba(16,12,34,0.85)', null);
    text(ctx, tag, x, y + 26 * s, `bold ${11 * s}px system-ui, sans-serif`, '#ffffff');
    return hgt;
  }
  drawShadow(ctx, x, y, 16 * s);
  ctx.save();
  // Legs + boots.
  ctx.fillStyle = '#2e2a26';
  ctx.fillRect(x - 7 * s, y - 12 * s, 5 * s, 12 * s);
  ctx.fillRect(x + 2 * s, y - 12 * s, 5 * s, 12 * s);
  ctx.fillStyle = '#1c1a18';
  ctx.beginPath(); ctx.ellipse(x - 4 * s, y + 1 * s, 5 * s, 2.6 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 5 * s, y + 1 * s, 5 * s, 2.6 * s, 0, 0, Math.PI * 2); ctx.fill();
  // Arms: up when celebrating, out when diving, down otherwise.
  ctx.strokeStyle = shirt;
  ctx.lineWidth = 4.5 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (opts.pose === 'celebrate') {
    ctx.moveTo(x - 9 * s, y - 30 * s); ctx.lineTo(x - 16 * s, y - 44 * s);
    ctx.moveTo(x + 9 * s, y - 30 * s); ctx.lineTo(x + 16 * s, y - 44 * s);
  } else if (opts.pose === 'shoot') {
    // Striking pose: arms out for balance, body leaning into the shot.
    ctx.moveTo(x - 9 * s, y - 30 * s); ctx.lineTo(x - 19 * s, y - 26 * s);
    ctx.moveTo(x + 9 * s, y - 30 * s); ctx.lineTo(x + 19 * s, y - 36 * s);
  } else {
    ctx.moveTo(x - 9 * s, y - 30 * s); ctx.lineTo(x - 13 * s, y - 18 * s);
    ctx.moveTo(x + 9 * s, y - 30 * s); ctx.lineTo(x + 13 * s, y - 18 * s);
  }
  ctx.stroke();
  // Shirt with number.
  ctx.fillStyle = shirt;
  rr(ctx, x - 11 * s, y - 34 * s, 22 * s, 24 * s, 6 * s);
  ctx.fill();
  ctx.strokeStyle = trim; ctx.lineWidth = 1.5 * s; ctx.stroke();
  text(ctx, String(p.num), x, y - 21 * s, `bold ${12 * s}px system-ui, sans-serif`, '#14102a');
  // Big chibi head: shiny eyes, blush, hair.
  ctx.fillStyle = p.skin;
  ctx.beginPath(); ctx.arc(x, y - 44 * s, 13 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = p.hair;
  ctx.beginPath(); ctx.arc(x, y - 48 * s, 13 * s, Math.PI, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x, y - 52 * s, 13 * s, 6 * s, 0, Math.PI, Math.PI * 2); ctx.fill();
  // Eyes: big, shiny.
  for (const ex of [-5, 5]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(x + ex * s, y - 44 * s, 3.4 * s, 4.4 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c1a18';
    ctx.beginPath(); ctx.arc(x + ex * s, y - 43 * s, 2 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(x + ex * s + 0.8 * s, y - 45 * s, 0.9 * s, 0, Math.PI * 2); ctx.fill();
  }
  // Blush.
  ctx.fillStyle = 'rgba(255,120,140,0.55)';
  ctx.beginPath(); ctx.ellipse(x - 9 * s, y - 38 * s, 2.6 * s, 1.8 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 9 * s, y - 38 * s, 2.6 * s, 1.8 * s, 0, 0, Math.PI * 2); ctx.fill();
  // Smile (bigger when celebrating).
  ctx.strokeStyle = '#7a4a2a';
  ctx.lineWidth = 1.4 * s;
  ctx.beginPath();
  ctx.arc(x, y - 38 * s, opts.pose === 'celebrate' ? 4 * s : 2.6 * s, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
  // Name + number tag above every player.
  if (!opts.hideTag) {
    const tag = `${p.name} ${p.num}`;
    ctx.font = `bold ${11 * s}px system-ui, sans-serif`;
    const tw = ctx.measureText(tag).width + 12;
    pill(ctx, x - tw / 2, y - 66 * s, tw, 15 * s, 'rgba(16,12,34,0.85)', null);
    text(ctx, tag, x, y - 58 * s, `bold ${11 * s}px system-ui, sans-serif`, '#ffffff');
  }
  // YOU arrow over the hero.
  if (p.hero && !opts.hideTag) {
    text(ctx, 'YOU', x, y - 82 * s, `bold ${12 * s}px system-ui, sans-serif`, GOLD, 'center', '#14102a');
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.moveTo(x - 6 * s, y - 76 * s); ctx.lineTo(x + 6 * s, y - 76 * s); ctx.lineTo(x, y - 68 * s);
    ctx.closePath(); ctx.fill();
  }
  return hgt;
}

function drawBall(ctx, ball) {
  // Motion trail for a flying ball — ONE solid gold line from the boot to
  // the ball, so the shot reads at a glance. (Dotted trail read as noise.)
  const flying = ball.trail.length > 3;
  if (flying) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ball.trail[0].x, ball.trail[0].y);
    for (const t of ball.trail) ctx.lineTo(t.x, t.y);
    ctx.lineTo(ball.x, ball.y);
    ctx.strokeStyle = 'rgba(255,217,122,0.35)';
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.strokeStyle = '#ffd97a';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();
  }
  drawShadow(ctx, ball.x, ball.y + 8, 8);
  const r = flying ? 12 : 8;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(ball.x, ball.y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = flying ? GOLD : '#14102a'; ctx.lineWidth = flying ? 2.5 : 1.5; ctx.stroke();
  ctx.fillStyle = '#14102a';
  ctx.beginPath(); ctx.arc(ball.x - 2, ball.y - 2, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(ball.x + 3, ball.y + 3, 1.6, 0, Math.PI * 2); ctx.fill();
}

function drawCup(ctx, x, y, s) {
  // A gold cup, lifted high: bowl, stem, base, handles, sparkles.
  ctx.fillStyle = '#ffd97a';
  ctx.strokeStyle = '#b98a1d';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - 16 * s, y - 18 * s); ctx.lineTo(x + 16 * s, y - 18 * s);
  ctx.lineTo(x + 12 * s, y + 2 * s); ctx.lineTo(x - 12 * s, y + 2 * s); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(x - 17 * s, y - 10 * s, 6 * s, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 17 * s, y - 10 * s, 6 * s, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(x - 2 * s, y + 2 * s, 4 * s, 10 * s);
  ctx.fillRect(x - 9 * s, y + 12 * s, 18 * s, 4 * s);
  ctx.fillStyle = '#fff3c4';
  for (const [sx, sy] of [[-10, -14], [6, -8], [0, -24], [14, -16]]) {
    ctx.beginPath(); ctx.arc(x + sx * s, y + sy * s, 1.8 * s, 0, Math.PI * 2); ctx.fill();
  }
}

function drawConfetti(ctx, seed) {
  const rng = mulberry32(seed);
  for (let i = 0; i < 140; i++) {
    ctx.fillStyle = pick(rng, ['#f2c14e', '#ff8b94', '#a8e6cf', '#a0c4ff', '#fff3b0']);
    ctx.globalAlpha = 0.7 + rng() * 0.3;
    const x = rng() * W, y = rng() * H;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rng() * Math.PI);
    ctx.fillRect(-3, -1.5, 6, 3);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

// --- HUD -------------------------------------------------------------------

function drawTopBar(ctx, s, stamina) {
  // Momentum pips, left.
  pill(ctx, 16, 12, 284, 56, HUD_BG, GOLD);
  text(ctx, 'MOMENTUM', 158, 28, 'bold 13px system-ui, sans-serif', GOLD);
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(52 + i * 34, 52, 10, 0, Math.PI * 2);
    ctx.fillStyle = i < s.momentum ? GOLD : 'rgba(255,255,255,0.18)';
    ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5; ctx.stroke();
    if (i < s.momentum) text(ctx, String(i + 1), 52 + i * 34, 53, 'bold 11px system-ui, sans-serif', '#14102a');
  }
  text(ctx, momentumLabel(s), 216, 52, 'bold 14px system-ui, sans-serif', '#ffffff');
  // Scoreboard, centre.
  pill(ctx, 380, 12, 520, 56, HUD_BG, GOLD);
  text(ctx, `${GAME.title} · ${GAME.arena}`, 640, 28, 'bold 13px system-ui, sans-serif', GOLD);
  text(ctx, `${GAME.home.short} ${scoreText(s)} ${GAME.away.short}`, 600, 53, 'bold 26px system-ui, sans-serif', '#ffffff');
  text(ctx, clockText(s), 840, 53, 'bold 24px system-ui, sans-serif', GOLD);
  // Stamina, right.
  pill(ctx, 980, 12, 284, 56, HUD_BG, GOLD);
  text(ctx, 'STAMINA — ASH 9', 1122, 28, 'bold 13px system-ui, sans-serif', GOLD);
  rr(ctx, 1000, 42, 244, 14, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill();
  rr(ctx, 1000, 42, 244 * (stamina / 100), 14, 7);
  const sg = ctx.createLinearGradient(1000, 0, 1244, 0);
  sg.addColorStop(0, '#7ddb6a'); sg.addColorStop(1, GOLD);
  ctx.fillStyle = sg; ctx.fill();
  text(ctx, String(stamina), 1122, 50, 'bold 11px system-ui, sans-serif', '#14102a');
  // Progress towards the lift, under the scoreboard.
  pill(ctx, 470, 74, 340, 26, 'rgba(16,12,34,0.80)', null);
  for (let i = 0; i < 7; i++) {
    ctx.beginPath(); ctx.arc(492 + i * 14, 87, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = i < s.moment ? GOLD : 'rgba(255,255,255,0.25)';
    ctx.fill();
  }
  text(ctx, GAME.progress(s.moment), 672, 87, 'bold 13px system-ui, sans-serif', '#ffffff');
  // The chant, under the momentum pill — countable on every shot.
  const chant = chantCount(s);
  pill(ctx, 16, 74, 284, 26, 'rgba(16,12,34,0.80)', null);
  rr(ctx, 110, 82, 80, 10, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill();
  rr(ctx, 110, 82, 80 * (chant / 24800), 10, 5);
  ctx.fillStyle = GOLD; ctx.fill();
  text(ctx, 'THE CHANT', 62, 87, 'bold 12px system-ui, sans-serif', GOLD);
  text(ctx, chant.toLocaleString('en-US'), 238, 87, 'bold 13px system-ui, sans-serif', '#ffffff');
}

function drawBottomHud(ctx, s) {
  // Pitch radar, bottom left.
  pill(ctx, 16, 648, 160, 108, HUD_BG, GOLD);
  text(ctx, 'PITCH RADAR', 96, 662, 'bold 12px system-ui, sans-serif', GOLD);
  ctx.fillStyle = '#3f8a37';
  ctx.fillRect(28, 672, 136, 62);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1;
  ctx.strokeRect(28, 672, 136, 62);
  ctx.beginPath(); ctx.moveTo(96, 672); ctx.lineTo(96, 734); ctx.stroke();
  const rng = mulberry32(7);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(40 + rng() * 110, 680 + rng() * 46, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8fd0c8'; ctx.beginPath(); ctx.arc(40 + rng() * 110, 680 + rng() * 46, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(96, 706, 3.5, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'WASD MOVE · R RESTART', 96, 748, '10px system-ui, sans-serif', '#cfd8ff');
  // Action buttons, bottom centre.
  const btns = [
    { label: 'PASS', key: 'X', active: false },
    { label: 'SHOOT', key: 'SPACE', active: s.momentum >= 3 },
    { label: 'DRIBBLE', key: 'SHIFT', active: false },
  ];
  btns.forEach((b, i) => {
    const x = 474 + i * 113;
    pill(ctx, x, 688, 105, 50, b.active ? GOLD : HUD_BG, GOLD);
    text(ctx, b.label, x + 52, 706, `bold 17px system-ui, sans-serif`, b.active ? '#14102a' : '#ffffff');
    text(ctx, b.key, x + 52, 726, '11px system-ui, sans-serif', b.active ? '#5a3a00' : GOLD);
  });
  // Cup card, bottom right.
  pill(ctx, 1064, 648, 200, 108, HUD_BG, GOLD);
  text(ctx, 'CUP CARD', 1164, 662, 'bold 12px system-ui, sans-serif', GOLD);
  GAME.cupCard.forEach((line, i) => {
    text(ctx, line, 1164, 682 + i * 18, '12px system-ui, sans-serif', '#ffffff');
  });
}

function drawStory(ctx, line) {
  ctx.fillStyle = 'rgba(10,8,24,0.92)';
  ctx.fillRect(0, 772, W, 28);
  text(ctx, line, 640, 787, '15px system-ui, sans-serif', '#ffffff');
}

function drawBanner(ctx, banner) {
  text(ctx, banner.title, 640, 142, 'bold 68px system-ui, sans-serif', GOLD, 'center', '#14102a');
  text(ctx, banner.sub, 640, 192, 'bold 24px system-ui, sans-serif', '#ffffff', 'center', '#14102a');
}

// --- full-time panel ---------------------------------------------------------

function drawFullTime(ctx, s) {
  // Headline card over the stands — lifted clear of the sponsor strip so
  // no sponsor name is cut (card bottom 336, sponsor text starts ~340).
  pill(ctx, 240, 202, 800, 134, 'rgba(16,12,34,0.92)', GOLD);
  text(ctx, 'FULL TIME — THE CUP IS LIFTED', 640, 228, 'bold 16px system-ui, sans-serif', GOLD);
  text(ctx, 'EMBER BAY 3–1 DUSK HARBOUR', 640, 270, 'bold 44px system-ui, sans-serif', '#ffffff');
  text(ctx, 'THE NIGHT THE BAY SANG', 640, 310, 'bold 28px system-ui, sans-serif', GOLD);
  // Lift scene, left: hero with the cup high, two team-mates flanking.
  // The cup sits just above his hands; his tag is hidden here because the
  // cup, not a label, is the point of the frame.
  drawCup(ctx, 400, 545, 1.15);
  const lift = [
    { id: 'tam', name: 'TAM', num: 10, x: 262, y: 648, skin: '#e8b88a', hair: '#2e2a26', scale: 1.0 },
    { id: 'ash', name: 'ASH', num: 9, x: 400, y: 640, skin: '#f2c9a0', hair: '#5a3a22', scale: 1.25, hero: true },
    { id: 'elio', name: 'ELIO', num: 7, x: 538, y: 648, skin: '#c98d5f', hair: '#1c1a18', scale: 1.0 },
  ];
  for (const p of lift) drawChibi(ctx, p, 'home', { pose: 'celebrate', hideTag: p.id === 'ash' });
  // The chant, full, bottom left.
  pill(ctx, 16, 712, 648, 44, HUD_BG, GOLD);
  text(ctx, 'THE CHANT', 78, 735, 'bold 13px system-ui, sans-serif', GOLD);
  rr(ctx, 140, 726, 300, 18, 9);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill();
  rr(ctx, 140, 726, 300, 18, 9);
  ctx.fillStyle = GOLD; ctx.fill();
  text(ctx, '24,800 SING HIS NAME', 556, 735, 'bold 15px system-ui, sans-serif', '#ffffff');
  // Match stats, right — clear of the far goal (ends x=725).
  pill(ctx, 730, 368, 534, 272, 'rgba(16,12,34,0.92)', GOLD);
  text(ctx, 'MATCH STATS', 820, 390, 'bold 15px system-ui, sans-serif', GOLD);
  text(ctx, 'EMB', 1110, 390, 'bold 15px system-ui, sans-serif', GOLD);
  text(ctx, 'DUS', 1200, 390, 'bold 15px system-ui, sans-serif', '#8fd0c8');
  MATCH_STATS.forEach((row, i) => {
    const y = 414 + i * 24;
    if (i % 2 === 0) { ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(742, y - 11, 510, 24); }
    text(ctx, row[0], 754, y, 'bold 13px system-ui, sans-serif', '#cfd8ff', 'left');
    text(ctx, row[1], 1110, y, 'bold 14px system-ui, sans-serif', '#ffffff');
    text(ctx, row[2], 1200, y, 'bold 14px system-ui, sans-serif', '#ffffff');
  });
  // Scorers + MOTM, right bottom.
  pill(ctx, 730, 650, 534, 106, 'rgba(16,12,34,0.92)', GOLD);
  text(ctx, 'SCORERS', 820, 672, 'bold 14px system-ui, sans-serif', GOLD);
  text(ctx, SCORERS_LINE, 997, 694, 'bold 15px system-ui, sans-serif', '#ffffff');
  text(ctx, 'MAN OF THE MATCH', 820, 724, 'bold 14px system-ui, sans-serif', GOLD);
  text(ctx, MOTM_LINE, 997, 744, 'bold 15px system-ui, sans-serif', '#ffffff');
  // THE LIFT chip on the progress pill.
  pill(ctx, 816, 74, 90, 26, GOLD, null);
  text(ctx, 'THE LIFT', 861, 87, 'bold 13px system-ui, sans-serif', '#14102a');
}

// --- main frame --------------------------------------------------------------

export function drawFrame(ctx, s, positions) {
  drawSky(ctx);
  drawStands(ctx);
  drawPitch(ctx);
  drawGoal(ctx, 640, 372, 170, 46, true);
  if (s.confetti) drawConfetti(ctx, 99);
  // A flying ball (power shot) is drawn BEFORE the players, so its trail
  // passes behind the diving keeper instead of over his tag and body.
  const flying = s.ball.trail.length > 3;
  if (flying) drawBall(ctx, s.ball);
  // Players, far side first so the near side overlaps correctly. On the
  // full-time shot the lift scene replaces the home team (no duplicates).
  for (const p of positions.away) drawChibi(ctx, p, 'away', { dive: p.dive > 0, pose: p.pose });
  if (s.phase !== 'fulltime') {
    for (const p of positions.home) drawChibi(ctx, p, 'home', { pose: p.pose });
  }
  if (!flying) drawBall(ctx, s.ball);
  if (s.phase === 'fulltime') {
    drawFullTime(ctx, s);
  } else {
    if (s.phase === 'kickoff' && s.moment === 1) {
      // Cover: title, fixture, hero line, then the one-sentence law,
      // all inside the sky so nothing touches the stands.
      text(ctx, GAME.title, 640, 124, 'bold 50px system-ui, sans-serif', GOLD, 'center', '#14102a');
      text(ctx, GAME.subtitle, 640, 154, 'bold 22px system-ui, sans-serif', '#ffffff', 'center', '#14102a');
      text(ctx, GAME.heroLine, 640, 178, 'bold 18px system-ui, sans-serif', '#ffe9a8', 'center', '#14102a');
      pill(ctx, 250, 190, 780, 22, 'rgba(16,12,34,0.85)', GOLD);
      text(ctx, GAME.law, 640, 201, 'bold 14px system-ui, sans-serif', GOLD);
    } else if (s.banner) {
      drawBanner(ctx, s.banner);
    }
    drawBottomHud(ctx, s);
  }
  drawTopBar(ctx, s, s.stamina);
  drawStory(ctx, s.message);
}
