export const DEFAULTS = {
  duration: 180000, bombDelay: 2000, radius: 1, maxBombs: 1,
  maxRadius: 4, maxBombsCap: 4, maxPerTeam: 3,
  respawn: 3000, invincible: 3000, bonusDuration: 10000,
  moveDelay: 200, dropChance: 0.3, rng: Math.random, 
};
const DIRS = [[0, -1], [0, 1], [-1, 0], [1, 0]];
const CELLS = { '#': 'wall', x: 'block', '.': 'floor', 0: 'base', 1: 'base' };
const at = (g, x, y) => g.map[y]?.[x];
const key = (x, y) => x + ',' + y;

export function seededRng(a) { 
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Carte : '#' mur, 'x' bloc cassable, '.' sol, '0' / '1' base de l'équipe. players : [{ id, team }]
export function createGame(rows, players = [], cfg = {}) {
  const c = { ...DEFAULTS, ...cfg };
  if (cfg.seed !== undefined && !cfg.rng) c.rng = seededRng(cfg.seed);
  if (!Array.isArray(rows) || !rows.length || rows.some(r => typeof r !== 'string' || r.length !== rows[0].length))
    throw new Error('carte invalide : lignes de même longueur attendues');
  const bases = [[], []];
  const map = rows.map((r, y) => [...r].map((ch, x) => {
    const t = CELLS[ch];
    if (!t) throw new Error(`carte invalide : caractère "${ch}" en (${x},${y})`);
    if (t === 'base') bases[+ch].push({ x, y });
    return t;
  }));
  if (!bases[0].length || !bases[1].length) throw new Error('carte invalide : chaque équipe doit avoir une base');
  const g = {
    c, map, bases, color: rows.map(r => [...r].map(() => null)), players: {},
    bombs: [], bonuses: new Map(), time: 0, over: false, winner: null,
  };
  players.forEach(p => addPlayer(g, p));
  return g;
}

export function addPlayer(g, { id, team }) {
  if (g.players[id] || (team !== 0 && team !== 1)) return [];
  const n = Object.values(g.players).filter(p => p.team === team).length;
  if (n >= g.c.maxPerTeam) return [];
  const s = g.bases[team][n % g.bases[team].length];
  g.players[id] = {
    id, team, x: s.x, y: s.y, spawn: s, alive: true, dir: [0, 1],
    radius: g.c.radius, maxBombs: g.c.maxBombs,
    nextMove: 0, respawnAt: 0, invincibleUntil: 0, speedUntil: 0,
  };
  return [{ type: 'join', id, team, x: s.x, y: s.y }];
}

export function removePlayer(g, id) { // ses bombes déjà posées explosent quand même
  if (!g.players[id]) return [];
  delete g.players[id];
  return [{ type: 'leave', id }];
}

// Déplacement : seule une case sol est accessible (mur, bloc, base, hors map : aucun déplacement).
export function move(g, id, dx, dy) {
  const p = g.players[id];
  if (!p || g.over || !p.alive || g.time < p.nextMove) return [];
  if (!DIRS.some(([a, b]) => a === dx && b === dy)) return [];
  p.dir = [dx, dy];
  const x = p.x + dx, y = p.y + dy;
  if (at(g, x, y) !== 'floor') return [];
  p.x = x; p.y = y;
  const ev = [{ type: 'move', id, x, y }];
  const b = g.bonuses.get(key(x, y));
  if (b) { g.bonuses.delete(key(x, y)); pickup(g, p, b, ev); }
  p.nextMove = g.time + g.c.moveDelay / (g.time < p.speedUntil ? 2 : 1);
  return ev;
}

function pickup(g, p, type, ev) {
  const { c, time } = g;
  if (type === 1) p.radius = Math.min(p.radius + 1, c.maxRadius);
  else if (type === 2) p.invincibleUntil = Math.max(p.invincibleUntil, time + c.bonusDuration);
  else if (type === 3) p.speedUntil = time + c.bonusDuration;
  else p.maxBombs = Math.min(p.maxBombs + 1, c.maxBombsCap);
  ev.push({ type: 'pickup', id: p.id, bonus: type, x: p.x, y: p.y });
}

export function placeBomb(g, id) {
  const p = g.players[id];
  if (!p || g.over || !p.alive || at(g, p.x, p.y) === 'base') return [];
  if (g.bombs.some(b => b.x === p.x && b.y === p.y)) return [];
  if (g.bombs.filter(b => b.owner === id).length >= p.maxBombs) return [];
  g.bombs.push({ x: p.x, y: p.y, team: p.team, owner: id, radius: p.radius, at: g.time + g.c.bombDelay });
  return [{ type: 'bomb', id, x: p.x, y: p.y, radius: p.radius, team: p.team }];
}

function zone(g, b) {
  const cells = [[b.x, b.y]];
  for (const [dx, dy] of DIRS)
    for (let i = 1; i <= b.radius; i++) {
      const x = b.x + dx * i, y = b.y + dy * i, t = at(g, x, y);
      if (t === undefined || t === 'wall' || t === 'base') break;
      cells.push([x, y]);
      if (t === 'block') break;
    }
  return cells;
}

function explode(g, b, cells, ev) {
  ev.push({ type: 'explosion', x: b.x, y: b.y, team: b.team, cells });
  for (const [x, y] of cells) {
    if (g.map[y][x] === 'block') {
      g.map[y][x] = 'floor';
      ev.push({ type: 'blockDestroyed', x, y });
      if (g.c.rng() < g.c.dropChance) {
        const bonus = 1 + Math.floor(g.c.rng() * 4);
        g.bonuses.set(key(x, y), bonus);
        ev.push({ type: 'bonusSpawn', x, y, bonus });
      }
    }
    g.color[y][x] = b.team;
    for (const p of Object.values(g.players))
      if (p.alive && p.x === x && p.y === y && g.time >= p.invincibleUntil) {
        p.alive = false;
        p.respawnAt = g.time + g.c.respawn;
        p.speedUntil = 0; 
        ev.push({ type: 'death', id: p.id, x, y, by: b.owner });
      }
  }
}

export function tick(g, dt) {
  const ev = [];
  if (g.over) return ev;
  g.time += dt;
  const due = g.bombs.filter(b => b.at <= g.time).sort((a, b) => a.at - b.at);
  g.bombs = g.bombs.filter(b => b.at > g.time);
  const zones = due.map(b => zone(g, b));
  due.forEach((b, i) => explode(g, b, zones[i], ev));
  for (const p of Object.values(g.players))
    if (!p.alive && g.time >= p.respawnAt) {
      Object.assign(p, { alive: true, x: p.spawn.x, y: p.spawn.y, invincibleUntil: g.time + g.c.invincible });
      ev.push({ type: 'respawn', id: p.id, x: p.x, y: p.y });
    }
  if (g.time >= g.c.duration) {
    const [a, b] = score(g);
    g.over = true;
    g.winner = a === b ? 'draw' : a > b ? 0 : 1;
    ev.push({ type: 'end', winner: g.winner, score: [a, b] });
  }
  return ev;
}

export function score(g) {
  const s = [0, 0];
  for (const t of g.color.flat()) if (t !== null) s[t]++;
  return s;
}

export const timeLeft = g => Math.max(0, g.c.duration - g.time);


export function getState(g) {
  return {
    time: g.time, timeLeft: timeLeft(g), over: g.over, winner: g.winner, score: score(g),
    map: g.map, color: g.color,
    players: Object.values(g.players).map(p => ({
      id: p.id, team: p.team, x: p.x, y: p.y, alive: p.alive, dir: p.dir,
      radius: p.radius, maxBombs: p.maxBombs,
      invincible: g.time < p.invincibleUntil, fast: g.time < p.speedUntil,
    })),
    bombs: g.bombs.map(b => ({ ...b })),
    bonuses: [...g.bonuses].map(([k, type]) => { const [x, y] = k.split(',').map(Number); return { x, y, type }; }),
  };
}
