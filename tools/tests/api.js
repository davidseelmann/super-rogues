// API handlers against the in-memory store (no network). Usage: node tools/tests/api.js
global.__BAL_MEM = true; process.env.ADMIN_KEY = 'test-key';
const { Readable } = require('stream');
const elo = require('../../api/elo');
const B = globalThis.B;
let fails = 0, oks = 0;
const ok = (c, msg) => { if (c) oks++; else { fails++; console.log('FAIL ' + msg); } };

async function call(h, method, data, hdr = {}) {
  const req = Readable.from(data ? [JSON.stringify(data)] : []);
  req.method = method; req.headers = Object.assign({ host: 'balance.test', 'x-real-ip': '1.2.3.4' }, hdr);
  let out = { code: 0, body: '' , headers: {} };
  const res = { statusCode: 200, setHeader(k, v) { out.headers[k.toLowerCase()] = v; }, end(b) { out.code = this.statusCode; out.body = b; } };
  await h(req, res);
  return { code: out.code, json: JSON.parse(out.body || '{}'), headers: out.headers };
}

(async () => {
  ok(!require('fs').existsSync(require('path').join(__dirname, '../../api/suggest.js')), 'suggest endpoint is removed');
  ok(require('fs').existsSync(require('path').join(__dirname, '../../api/review.js')) === false, 'old timed review endpoint is gone');
  ok(!require('fs').existsSync(require('path').join(__dirname, '../../api/scores.js')), 'Onslaught scores endpoint is gone');
  let r = await call(elo, 'GET');
  ok(r.headers['cache-control'] === 'no-store', 'no caching of API responses');
  // ---- Elo + gauntlet (reviews #3 #4)
  {
    const A = 'a'.repeat(32), Bp = 'b'.repeat(32), Cp = 'c'.repeat(32);
    const team = k => [{ key: k, lvl: 3, specs: [B.HEROES[k].specs[0][0].id, B.HEROES[k].specs[1][1].id], items: ['longsword', 'nope'], bonus: { atk: 999 }, pos: { c: 3, r: 5 } }];
    let e = await call(elo, 'POST', { op: 'hello', pid: 'xyz' });
    ok(e.code === 400, 'Elo: bad player id rejected');
    e = await call(elo, 'POST', { op: 'fail', pid: A, name: 'Ann', team: team('pyra'), relics: ['idol', 'drum', 'crest', 'fake'] });
    ok(e.code === 200 && e.json.elo === 1000 && e.json.delta === undefined, 'review #24: losing a run before the gauntlet no longer moves the player Elo');
    const rt = () => require('../../api/_store')().listRatings();  // v27: the public GET is locked (Content Elo unlock)
    let R = await rt(); const rOf = (k, id) => R.find(x => x.kind === k && x.id === id);
    ok(rOf('hero', 'pyra') && rOf('hero', 'pyra').elo === 992 && rOf('hero', 'pyra').games === 1 && rOf('hero', 'pyra').wins === 0, 'review #14: the lost fight rates its hero (loss vs 1000, K 16: 992)');
    ok(rOf('item', 'longsword') && !rOf('item', 'nope') && rOf('relic', 'drum') && !rOf('relic', 'idol') && !rOf('relic', 'crest') && !rOf('relic', 'fake'),
      'only pieces that acted are rated: equipped items, combat relics (not gold relics, not the Crest without a 4th hero, not fake ids)');
    e = await call(elo, 'POST', { op: 'enter', pid: A, name: 'Ann', team: [{ key: 'notahero' }] });
    ok(e.code === 400, 'gauntlet: invalid team rejected');
    e = await call(elo, 'POST', { op: 'enter', pid: A, name: 'Ann', team: team('pyra'), relics: ['idol', 'fake'], reached: { team: team('rook'), relics: ['standard'] } });
    ok(e.json.champion && e.json.over && !e.json.opponent && e.json.fallback && e.json.wins === 1, 'review #10 + v62 #84: the very first ghost has nobody to fight: a fallback Gauntlet Champion, an immediate 1-0 win, champion');
    ok(e.json.reach === undefined && e.json.elo === 1000, 'review #24: reaching the gauntlet no longer moves the player Elo');
    R = await rt();
    ok(rOf('hero', 'rook') && rOf('hero', 'rook').wins === 1 && rOf('relic', 'standard') && rOf('hero', 'pyra').games === 1, 'reaching rates the pieces of the fight that got there (the last boss fight), not the team after the last shop');
    e = await call(elo, 'POST', { op: 'enter', pid: Bp, name: 'Bob', team: team('vex'), relics: [] });
    const bobTeam = e.json.teamId;
    ok(e.json.opponent && e.json.opponent.name === 'Ann' && !e.json.opponent.own && e.json.opponent.team[0].items.length === 1 && e.json.opponent.team[0].bonus.atk === 200, "round 1 vs Ann's ghost (cleaned team: a made-up bonus is capped)");
    e = await call(elo, 'POST', { op: 'result', pid: Cp, teamId: bobTeam, win: true });
    ok(e.code === 404, "can't report someone else's duel");
    R = await rt(); const vex0 = rOf('hero', 'vex').elo, py0 = rOf('hero', 'pyra').elo;
    e = await call(elo, 'POST', { op: 'result', pid: Bp, teamId: bobTeam, win: false, team: [{ key: 'vex', lvl: 3, specs: [], items: ['longsword', 'coin'], pos: { c: 3, r: 5 } }], relics: [] });
    ok(e.json.over && e.json.delta < 0 && e.json.wins === 0, 'Bob loses: Elo down, his ghost went 0-1');
    ok(e.json.ghost && e.json.ghost.name === 'Ann' && e.json.ghost.delta > 0 && e.json.ghost.ownerDelta === undefined && typeof e.json.peak === 'number' && global.__BAL_MEMDATA.players[A].elo === 1000,
      `review #16/#24: the duel moves the ghost's own Elo (+${e.json.ghost && e.json.ghost.delta}) but not its player's`);
    { const annTeam = (global.__BAL_MEMDATA.teams || []).find(t => t.name === 'Ann'); ok(annTeam && annTeam.def_w === 1 && annTeam.def_l === 0 && annTeam.elo_at > 1000, "the ghost keeps a defense record and its Elo moved"); }
    R = await rt();
    ok(rOf('hero', 'vex').elo < vex0 && rOf('hero', 'pyra').elo > py0 && rOf('hero', 'pyra').wins === 1, 'a duel rates both teams: the loser\'s hero down, the winner\'s ghost hero up');
    ok(rOf('item', 'longsword').games === 3 && !rOf('item', 'coin'), 'an item on both sides of a duel is left out (a mirror says nothing); no-combat items never count');
    e = await call(elo, 'POST', { op: 'result', pid: Bp, teamId: bobTeam, win: false });
    ok(e.code === 409, 'a finished gauntlet run cannot report again');
    e = await call(elo, 'POST', { op: 'enter', pid: Cp, name: 'Cid', team: team('brakk'), relics: [] });
    const cid = e.json.teamId;
    ok(e.json.opponent && ['Ann', 'Bob'].includes(e.json.opponent.name) && e.json.round === 0, 'floor 1 with no ghost that won a duel yet: one of the first ghosts (0 wins)');
    ok('defW' in e.json.opponent && 'defL' in e.json.opponent && e.json.peak === 0, 'the opponent card gets its defense record; peak = best ghost so far (0 wins)');
    e = await call(elo, 'POST', { op: 'result', pid: Cp, teamId: cid, win: true });
    ok(e.json.champion && e.json.wins === 1 && e.json.delta > 0, 'nobody went further -> Cid crowned');
    ok(e.json.lg && e.json.lg.delta === 0, 'v64: the old Gauntlet duel no longer moves league points (only the end of a run does)');
    e = await call(elo, 'POST', { op: 'enter', pid: Cp, name: 'Cid', team: team('glacia'), relics: [] });
    const cid2 = e.json.teamId;
    ok(e.json.opponent && ['Ann', 'Bob'].includes(e.json.opponent.name) && e.json.opponent.wins === 0, "review #27: floor 1 = a ghost that lost on floor 1 (0 wins); the champion Cid sits on floor 2");
    ok(global.__BAL_MEMDATA.teams.filter(t => t.status === 'champion').length === 1 && global.__BAL_MEMDATA.teams.find(t => t.name === 'Ann').status === 'lost', 'only one champion: Ann was dethroned when Cid took the crown');
    e = await call(elo, 'POST', { op: 'result', pid: Cp, teamId: cid2, win: false });
    ok(e.json.over && !e.json.champion, 'losing to your own ghost ends the run');
    ok(e.json.ghost && e.json.ghost.delta > 0 && e.json.ghost.ownerDelta === undefined, "your own ghost's Elo moves, your player Elo only once");
    ok((await call(Object.assign((q, s) => elo(Object.assign(q, { url: '/api/elo?peak=1' }), s)), 'GET')).json.peak === 1, 'GET ?peak=1: the most duels a finished ghost won (tower height)');
    e = await call(elo, 'POST', { op: 'hello', pid: A });
    ok(e.json && (await call(elo, 'GET')).json.top.some(p => p.name === 'Ann'), 'a call without a name keeps the name on record');
    e = await call(elo, 'GET');
    ok(e.json.top.length === 3 && e.json.top[0].elo >= e.json.top[1].elo && !('pid' in e.json.top[0]), 'ladder sorted by Elo, no player ids leaked');
    // review #14: a flood of rated fights from one IP stops counting for the balance data (the player's own Elo still moves)
    const D = 'd'.repeat(32), hdr = { 'x-real-ip': '9.9.9.9' };
    for (let i = 0; i < 45; i++) await call(elo, 'POST', { op: 'fail', pid: D, team: team('seraph'), relics: [] }, hdr);
    R = await rt();
    ok(rOf('hero', 'seraph').games === 40 && (await call(elo, 'POST', { op: 'hello', pid: D }, hdr)).json.runs === 45, 'content rating capped at 40 fights per IP per hour');
    // review #20: bosses have their own Elo; the player's Elo never moves for it
    { const E = 'e'.repeat(32), h2 = { 'x-real-ip': '7.7.7.7' };
      const p0 = (await call(elo, 'POST', { op: 'hello', pid: E, name: 'Eve' }, h2)).json.elo;
      let x = await call(elo, 'POST', { op: 'boss', pid: E, boss: 'gorewarden', win: false }, h2);
      ok(x.code === 200 && x.json.boss && x.json.boss.key === 'gorewarden' && x.json.boss.delta > 0 && x.json.elo === p0, `a boss that beats a player gains Elo (+${x.json.boss && x.json.boss.delta}); the player's Elo does not move`);
      x = await call(elo, 'POST', { op: 'boss', pid: E, boss: 'gorewarden', win: true }, h2);
      ok(x.json.boss.delta < 0 && x.json.elo === p0, 'a boss that loses drops Elo');
      ok((await call(elo, 'POST', { op: 'boss', pid: E, boss: 'nobody', win: true }, h2)).code === 400, 'unknown boss rejected');
      R = await rt(); const gw = R.find(q => q.kind === 'boss' && q.id === 'gorewarden');
      ok(gw && gw.games === 2 && gw.wins === 1, 'the boss is in the ratings list (2 fights, 1 win)'); }
    // review #21: leagues
    { const lp = (l, p, d) => elo.leaguePoints({ league: l, lp: p }, d);
      let x = lp(0, 95, 10); ok(x.league === 1 && x.lp === 5 && x.promoted, 'v64 (review #125): 100 LP in Bronze move you up to Silver, the rest carries over');
      x = lp(1, 1, -12); ok(x.league === 0 && x.lp === B.LEAGUE_RULES.demoteTo && x.demoted, 'below 0 LP: down a league');
      x = lp(0, 4, -20); ok(x.league === 0 && x.lp === 0 && !x.demoted, 'Bronze has a floor');
      x = lp(4, 99, 1); ok(x.league === 5 && x.lp === 0, 'Diamond -> Celestial');
      x = lp(5, 37, 1); ok(x.league === 5 && x.lp === 38, 'Celestial has no ceiling');
      ok(B.LEAGUES.map(l => l.name).join(',') === 'Bronze,Silver,Gold,Platinum,Diamond,Master', 'the 6 leagues in order'); }
    { const F = 'f'.repeat(32), h3 = { 'x-real-ip': '6.6.6.6' };
      let x = await call(elo, 'POST', { op: 'hello', pid: F, name: 'Fay' }, h3);
      ok(x.json.league === 0 && x.json.lp === 0 && x.json.streak === 1 && x.json.bstreak === 1, 'everyone starts in Bronze with 0 points and a win streak of 1 (review #133)');
      global.__BAL_MEMDATA.players[F].lp = 5;
      x = await call(elo, 'POST', { op: 'fail', pid: F, game: { fights: 5, duels: 0, lost: 1 } }, h3);
      ok(x.json.lg && x.json.lg.delta === 0 && x.json.lp === 5 && x.json.streak === 0 && x.json.lg.streak.from === 1 && x.json.lg.streak.to === 0, 'v65 (review #129): a run out of lives in Bronze: PvE fights move no LP, Bronze never loses LP, the streak goes to 0');
      ok((await call(elo, 'GET')).json.top.every(p => 'league' in p && 'lp' in p), 'the ranking carries the league of every player'); }
    // review #81 (David): the hidden dashboard; a finished run reports its fights, the numbers come back overall
    { const stats = require('../../api/stats'), G = 'e'.repeat(32), h4 = { 'x-real-ip': '7.7.7.7' };
      await call(elo, 'POST', { op: 'fail', pid: G, name: 'Gus', flog: [[1, 'easy', 1], [2, 'hard', 1], [3, 'medium', 0], [99, 'easy', 1], [2, 'bogus', 1], 'x'] }, h4);
      let s = await call(stats, 'GET');
      const f = (n, d) => s.json.fights.find(x => x.n === n && x.diff === d);
      ok(s.code === 200 && f(1, 'easy').played === 1 && f(1, 'easy').won === 1 && f(3, 'medium').played === 1 && f(3, 'medium').won === 0 && s.json.fights.length === 3, 'v62 stats: a lost run reports its fights (made-up ones are left out)');
      ok(s.json.heroes.length === Object.keys(B.HEROES).length && s.json.relics.length === B.RELICS.length && s.json.items.length === B.ITEMS.length && s.json.bosses.length === Object.keys(B.BOSSES).length, 'v62 stats: every hero, item, power and boss is listed, even the unplayed');
      ok(!/"pid"|Gus|[a-f0-9]{32}/.test(JSON.stringify(s.json)), 'v62 stats: nothing about any player');
      ok((await call(stats, 'POST', {})).code === 405, 'v62 stats: read-only'); }
    // review #27 (PC boy): floor s = the ghosts that lost on floor s (ended with s wins); the one champion on top
    { const st = require('../../api/_store')(), T = global.__BAL_MEMDATA.teams, now = Date.now();
      const keep = T.splice(0, T.length);   // a clean tower
      const mk = (pid, wins, status, t) => { const x = { id: 90000 + T.length, pid, name: 'G' + T.length, elo_at: 1000, team: '[]', relics: '[]', wins, status, opp: null, def_w: 0, def_l: 0, created: t || 1, updated: t || null }; T.push(x); return x; };
      const me = '9'.repeat(32);
      const z1 = mk('1'.repeat(32), 0, 'lost'), a1 = mk('1'.repeat(32), 3, 'lost'), a2 = mk(me, 3, 'lost'), b = mk('2'.repeat(32), 4, 'lost'), c = mk('3'.repeat(32), 6, 'champion');
      const old = mk('6'.repeat(32), 2, 'champion');
      const act = mk('4'.repeat(32), 5, 'running', now), aban = mk('5'.repeat(32), 5, 'running', now - 7 * 3600e3), self = mk(me, 2, 'running', now);
      ok((await elo.nextOpponent(st, 0, me, self.id, [])).id === z1.id && old.status === 'lost', 'floor 1 meets the ghosts that lost on floor 1; an older second champion is demoted (one champion)');
      const seen = new Set(); for (let i = 0; i < 40; i++) seen.add((await elo.nextOpponent(st, 3, me, self.id, [])).id);
      ok(seen.has(a1.id) && seen.has(a2.id) && seen.size === 2, 'floor 4 (after 3 wins) meets only ghosts that lost there (3 wins), yours included');
      ok((await elo.nextOpponent(st, 1, me, self.id, [])).id === old.id, 'the dethroned champion (2 wins) is now an ordinary ghost of floor 3... reached from floor 2 as the closest record above');
      ok((await elo.nextOpponent(st, 5, me, self.id, [])).id === aban.id, 'floor 6 (just under the champion): a gauntlet abandoned for 6 h counts as ended; one still being played does not');
      ok((await elo.nextOpponent(st, 6, me, self.id, [])).id === c.id, 'the top floor holds the one champion (6-0)');
      ok(!(await elo.nextOpponent(st, 7, me, self.id, [])), 'past the champion: a floor nobody reached, you are crowned');
      ok((await elo.nextOpponent(st, 3, me, self.id, [a1.id])).id === a2.id, 'a ghost this run already faced is skipped while another is left');
      ok((await elo.nextOpponent(st, 3, me, self.id, [a1.id, a2.id])).id === b.id, 'both floor-4 ghosts already faced: the closest record above (4 wins)');
      ok([a1.id, a2.id].includes((await elo.nextOpponent(st, 3, me, self.id, [a1.id, a2.id, b.id, aban.id, act.id, old.id])).id), 'with no one else left, a faced ghost can come back');
      const loser = mk('7'.repeat(32), 6, 'lost');
      const seen5 = new Set(); for (let i = 0; i < 40; i++) seen5.add((await elo.nextOpponent(st, 5, me, self.id, [])).id);
      ok(seen5.has(loser.id) && seen5.has(aban.id) && !seen5.has(c.id), 'a team that fell to the champion (6 wins) joins the floor under the champion');
      ok(await (async () => { const s2 = require('../../api/_store')(); const ch = await s2.getChampion(0); return ch && ch.id === c.id; })(), 'the tower is as tall as the champion (6 wins)');
      T.splice(0, T.length, ...keep); }
    // review #27: while the champion still has 0 wins, floor 1 is a random pick among it and the 0-win ghosts
    { const st = require('../../api/_store')(), T = global.__BAL_MEMDATA.teams;
      const keep = T.splice(0, T.length);
      const mk = (wins, status) => { const x = { id: 91000 + T.length, pid: 'x'.repeat(32), name: 'Z' + T.length, elo_at: 1000, team: '[]', relics: '[]', wins, status, opp: null, def_w: 0, def_l: 0, created: 1, updated: null }; T.push(x); return x; };
      const ch = mk(0, 'champion'), l1 = mk(0, 'lost'), l2 = mk(0, 'lost'), me = mk(0, 'running');
      const seen = new Set(); for (let i = 0; i < 60; i++) seen.add((await elo.nextOpponent(st, 0, 'y'.repeat(32), me.id, [])).id);
      ok(seen.has(ch.id) && seen.has(l1.id) && seen.has(l2.id), 'floor 1 with a 0-win champion: either the champion or any 0-win ghost, at random');
      ok(!(await elo.nextOpponent(st, 1, 'y'.repeat(32), me.id, [])), 'winning there reaches a floor nobody reached: crowned');
      T.splice(0, T.length, ...keep); }
    const ct = elo.cleanTeam([{ key: 'rook', lvl: 5, items: ['longsword', 'bloodthirster', 'chainmail', 'fake', 'warmog'] }]);
    ok(ct[0].items.join() === 'longsword,chainmail', 'itemization v16: a stored ghost wears one item per type');
    const used = elo.usedIn([{ key: 'rook', lvl: 2, items: ['longsword', 'warmog'] }, { key: 'vex', lvl: 2, items: [] }, { key: 'pyra', lvl: 2, items: [] }, { key: 'lumen', lvl: 2, items: [] }], ['crest', 'backpack', 'lens']).map(u => u.kind + ':' + u.id);
    ok(used.includes('relic:crest') && used.includes('relic:backpack') && !used.includes('relic:lens') && used.length === 8, "Crest counts with a 4th hero, the Pack when a hero uses its extra slot");
  }
  // ---- v27 (owner + review #25 by David): seasons, Crowns, the Crown Shop, referrals, profiles
  {
    const player = require('../../api/player'), P = require('../../api/_player'), M = global.__BAL_MEMDATA.players, cur = B.seasonOf(Date.now());
    const G = '1a'.repeat(16), H = '2b'.repeat(16), I = '3c'.repeat(16), J = '4d'.repeat(16), hh = { 'x-real-ip': '8.8.4.4' };
    const team = k => [{ key: k, lvl: 2, specs: [], items: [], pos: { c: 3, r: 5 } }];
    let x = await call(elo, 'POST', { op: 'fail', pid: G, name: 'Gus', team: team('rook') }, hh);
    ok(x.json.crowns === 0 && x.json.season === cur && /^[a-f0-9]{12}$/.test(x.json.code) && x.json.name === 'Gus', 'a new account: 0 crowns, in the current season, a public code');
    const gcode = x.json.code;
    ok(gcode !== G.slice(0, 12) && !JSON.stringify(x.json).includes(G), 'the public code is not the secret player id');
    x = await call(elo, 'POST', { op: 'boss', pid: H, name: 'Hal', boss: 'gorewarden', win: true, ref: gcode }, hh);
    ok(M[H].ref === G, 'a brand-new player who arrives with an invite code is linked to the friend who invited them');
    await call(elo, 'POST', { op: 'fail', pid: G, ref: x.json.code }, hh);
    ok(M[G].ref == null, 'a player who already played a run cannot be linked afterwards');
    await call(elo, 'POST', { op: 'boss', pid: J, boss: 'gorewarden', win: true, ref: P.codeOf(J) }, hh);
    ok(M[J].ref == null, 'nobody can refer themselves');
    // a promotion pays crowns the first time in the season, and the referrer gets 1% (at least 1)
    x = await call(elo, 'POST', { op: 'enter', pid: H, name: 'Hal', team: team('vex'), relics: [] }, hh);
    const hTeam = x.json.teamId; M[H].lp = 9;
    x = await call(elo, 'POST', { op: 'result', pid: H, teamId: hTeam, win: true, team: team('vex'), relics: [] }, hh);
    M[H].lp = 99; x = await call(elo, 'POST', { op: 'fail', pid: H, game: { fights: 10, duels: 1 } }, hh);   // v64: league points move at the end of a run (-24 + 30 + 5 = +11)
    ok(x.json.lg && x.json.lg.promoted && x.json.lg.crowns === B.CROWNS.league[1] && x.json.crowns === B.CROWNS.league[1] && x.json.league === 1, `reaching Silver pays ${B.CROWNS.league[1]} crowns`);
    ok(M[G].gems === 1 && M[G].ref_gems === 1, 'the referrer earns 1% of it, at least 1 crown');
    ok(!(await P.payLeagues(require('../../api/_store')(), Object.assign({}, M[H]))), 'a league is paid only once per season');
    // a player from before Crowns keeps their league and is paid for it once
    await call(elo, 'POST', { op: 'hello', pid: I, name: 'Ivy' }, hh);
    Object.assign(M[I], { season: 0, league: 2, sreach: 0, gems: 0 });
    x = await call(player, 'POST', { op: 'me', pid: I }, hh);
    ok(x.json.crowns === B.CROWNS.league[1] + B.CROWNS.league[2] && x.json.league === 2 && x.json.season === cur && x.json.sreach === 2, 'an older player keeps their league and is paid for the leagues already reached (Silver + Gold)');
    x = await call(player, 'POST', { op: 'me', pid: I }, hh);
    ok(x.json.crowns === 30, '...only once');
    { const q = { season: cur, league: 3, lp: 4, sreach: 3, peak_league: 3 }; P.rollSeason(q, B.seasonEnds(cur) + 1000);
      ok(q.season === cur + 1 && q.league === 0 && q.lp === 0 && q.sreach === 0 && q.last_league === 3 && q.peak_league === 3, 'a new season: back to Bronze, the last league and the best one are kept'); }
    ok(B.seasonOf(B.SEASON.epoch) === 1 && B.seasonOf(B.seasonEnds(1)) === 2, 'seasons of 28 days from the launch');
    // the Crown Shop
    x = await call(player, 'POST', { op: 'buy', pid: I, item: 'king' }, hh);
    ok(x.code === 400 && M[I].gems === 30, 'not enough crowns: nothing is charged');
    x = await call(player, 'POST', { op: 'buy', pid: I, item: 'speed4' }, hh);
    ok(x.code === 200 && x.json.crowns === 30 - B.SHOP_ITEM.speed4.price && x.json.perks.includes('speed4'), '4x speed bought');
    ok((await call(player, 'POST', { op: 'buy', pid: I, item: 'speed4' }, hh)).code === 409, 'an unlock cannot be bought twice');
    ok((await call(player, 'POST', { op: 'buy', pid: I, item: 'elo' }, hh)).code === 400, 'v64 (review #122): Content Elo is no longer sold');
    ok((await call(player, 'POST', { op: 'buy', pid: I, item: 'rename' }, hh)).code === 400 && (await call(player, 'POST', { op: 'buy', pid: I, item: 'gold' }, hh)).code === 400, 'the name change is not an unlock; unknown items rejected');
    ok((await call(player, 'POST', { op: 'ratings', pid: I }, hh)).code === 403, 'v64: the content ratings are only in the Balance lab');
    ok((await call(Object.assign((q, s) => elo(Object.assign(q, { url: '/api/elo?ratings=1' }), s)), 'GET')).code === 403, 'the old public ratings list is locked too');
    // names: the first one is free, then a name change costs crowns
    await call(elo, 'POST', { op: 'hello', pid: H, name: 'Impostor' }, hh);
    ok(M[H].name === 'Hal', 'a name cannot be changed for free once set');
    x = await call(player, 'POST', { op: 'rename', pid: H, name: '  Hank   the  Tank ' }, hh);
    ok(x.code === 200 && x.json.name === 'Hank the Tank' && x.json.crowns === B.CROWNS.league[1] - B.SHOP_ITEM.rename.price && global.__BAL_MEMDATA.teams.filter(t => t.pid === H).every(t => t.name === 'Hank the Tank'), 'a name change costs crowns and renames the ghosts too');
    ok((await call(player, 'POST', { op: 'rename', pid: H, name: 'Hanky' }, hh)).code === 400, 'no crowns left for another one');
    // profiles
    const hcode = P.codeOf(H);
    x = await call(player, 'POST', { op: 'profile', pid: I, code: hcode }, hh);
    ok(x.code === 200 && x.json.profile.name === 'Hank the Tank' && x.json.profile.league === 1 && x.json.profile.trophies && x.json.profile.trophies.n === 0 && x.json.profile.h2h && x.json.profile.h2h.w === 0 && !x.json.profile.more && !x.json.viewerKing, 'a public profile: name, league, trophies, your duels against them; no King details for a normal viewer');
    ok(!JSON.stringify(x.json).includes(H) && !('gems' in x.json.profile) && !('crowns' in x.json.profile), "a profile never shows the player's id or wallet");
    M[I].gems += B.SHOP_ITEM.king.price;
    x = await call(player, 'POST', { op: 'buy', pid: I, item: 'king' }, hh);
    ok(x.code === 200 && x.json.perks.includes('king') && B.hasPerk(x.json.perks, 'speed4'), 'the King Tier (includes 4x speed)');
    ok((await call(player, 'POST', { op: 'buy', pid: I, item: 'speed4' }, hh)).code === 409, 'a King already has 4x speed');
    x = await call(player, 'POST', { op: 'profile', pid: I, code: hcode }, hh);
    const mo = x.json.profile.more;
    ok(x.json.viewerKing && mo && mo.most[0].hero === 'vex' && mo.most[0].games === 2 && mo.most[0].wins === 2 && mo.ghosts.n === 1, 'a King sees most played heroes and the ghost record');
    for (let i = 0; i < 3; i++) await call(elo, 'POST', { op: 'fail', pid: H, team: team('pyra') }, hh);
    x = await call(player, 'POST', { op: 'profile', code: hcode }, hh);
    ok(x.code === 200 && !x.json.profile.more, 'anyone (even without an account) can open a profile');
    x = await call(player, 'POST', { op: 'profile', pid: I, code: hcode }, hh);
    ok(x.json.profile.more.best.length === 1 && x.json.profile.more.best[0].hero === 'pyra' && x.json.profile.more.most[0].hero === 'pyra', 'best win rate counts heroes with 3+ games');
    ok((await call(player, 'POST', { op: 'profile', code: 'ffffffffffff' }, hh)).code === 404, 'unknown profile: 404');
    x = await call(player, 'POST', { op: 'me', pid: '5e'.repeat(16) }, hh);
    ok(x.code === 200 && x.json.account === false && x.json.crowns === 0 && !M['5e'.repeat(16)], "'me' never creates a player");
    x = await call(player, 'POST', { op: 'me', pid: G }, hh);
    ok(x.json.refs === 1 && x.json.refCrowns === 1, 'your friends and the crowns they earned you');
    { const Z = 'c0'.repeat(16); await call(elo, 'POST', { op: 'hello', pid: Z, name: 'Zed' }, hh);
      ok(M[Z] && M[Z].runs === 0 && !(await call(elo, 'GET')).json.top.some(p => p.name === 'Zed'), 'v62 (review #85): an account that has not finished a first run is not on the public ranking'); }
    M[I].runs = Math.max(1, M[I].runs);
    x = await call(elo, 'GET');
    ok(x.json.top.every(p => /^[a-f0-9]{12}$/.test(p.code) && 'titles' in p && !('pid' in p)) && x.json.top.find(p => p.name === 'Ivy').king, 'the ranking links every player to a profile and marks the Kings');
    ok((await call(player, 'POST', { op: 'buy', pid: I, item: 'elo' }, { origin: 'https://evil.example' })).code === 403, 'shop: foreign Origin rejected');
  }
  // ---- v30 (review #28, PC boy): account XP and level
  {
    const player = require('../../api/player'), M = global.__BAL_MEMDATA.players, hk = { 'x-real-ip': '4.4.4.4' };
    const K = '6f'.repeat(16), L = '7e'.repeat(16);
    const team = ks => ks.map((k, i) => ({ key: k, lvl: 2, specs: [], items: [], pos: { c: 2 + i, r: 5 } }));
    // v46 (review #57): XP per game by how it went, each level costs more (80, 100, 120...), the firsts x10
    const G = B.GAME_XP, A = B.ACCOUNT, sum = l => l.reduce((t, g) => t + g.xp, 0);
    ok(B.xpForLevel(2) === 80 && B.xpForLevel(3) === 180 && B.levelOf(79) === 1 && B.levelOf(80) === 2 && B.levelOf(180) === 3 && B.levelProgress(254).into === 74 && B.levelProgress(254).need === 120, 'v46: each level costs 20 XP more than the last (80, 100, 120...)');
    let x = await call(elo, 'POST', { op: 'boss', pid: K, boss: 'gorewarden', win: true }, hk);
    ok(x.json.xp.length === 1 && x.json.xp[0].xp === A.boss && x.json.xp[0].k === 'first' && x.json.axp === A.boss && x.json.bosses === 1, 'the first win over a boss: +' + A.boss + ' account XP');
    x = await call(elo, 'POST', { op: 'boss', pid: K, boss: 'gorewarden', win: true }, hk);
    ok(x.json.xp.length === 0 && x.json.axp === A.boss, '...only the first time');
    x = await call(elo, 'POST', { op: 'enter', pid: K, name: 'Kip', team: team(['rook', 'vex']), relics: [], game: { fights: 8 } }, hk);
    const gameK = G.played + 8 * G.fight + 2 * G.boss + G.reached;
    const k1 = A.boss + gameK + 2 * A.heroClear + A.floor;
    ok(x.json.axp === k1 && x.json.level === B.levelOf(k1) && x.json.level >= 2 && x.json.cleared === 2 && x.json.pfloor === 1 && x.json.xp.some(g => g.up)
      && ['game', 'fight', 'boss', 'reach'].every(k => x.json.xp.some(g => g.k === k)), `reaching the Gauntlet: the game (${gameK} XP: played, 8 fights, 2 bosses, reached) + ${A.heroClear} per hero clearing PvE the first time + ${A.floor} for floor 1 = level ${B.levelOf(A.boss + gameK + 2 * A.heroClear + A.floor)}`);
    x = await call(elo, 'POST', { op: 'enter', pid: K, team: team(['rook', 'vex']), relics: [], game: { fights: 99 } }, hk);
    ok(sum(x.json.xp) === G.played + G.maxFights * G.fight + 2 * G.boss + G.reached && M[K].axp === k1 + sum(x.json.xp), 'the same heroes and floor again: only the game XP, and fights won are capped at ' + G.maxFights);
    const k0 = M[K].axp; M[K].gems = 200;
    x = await call(player, 'POST', { op: 'buy', pid: K, item: 'xp2' }, hk);
    ok(x.code === 200 && x.json.perks.includes('xp2') && x.json.xp[0].xp === 2 * 50 * A.crownXp && x.json.xp[0].k === 'crowns' && x.json.axp === k0 + 200, 'Double XP bought (2 XP per crown spent, already doubled)');
    x = await call(elo, 'POST', { op: 'enter', pid: K, team: team(['pyra']), relics: [] }, hk);
    ok(sum(x.json.xp) === 2 * (G.played + 2 * G.boss + G.reached + A.heroClear) && x.json.xp.every(g => g.xp % 2 === 0), 'with Double XP every gain counts twice');
    x = await call(player, 'POST', { op: 'buy', pid: K, item: 'skip' }, hk);
    ok(x.code === 200 && x.json.perks.includes('skip') && B.SHOP_ITEM.skip.price === 100, 'the Skip fights perk (100 crowns)');
    x = await call(player, 'POST', { op: 'profile', code: require('../../api/_player').codeOf(K) }, hk);
    ok(x.json.profile.level === B.levelOf(M[K].axp), 'the profile shows the account level');
    // a lost game pays by how far it went; the numbers are clamped and only a few games an hour pay
    const Q = '5d'.repeat(16), R = '4c'.repeat(16);
    x = await call(elo, 'POST', { op: 'fail', pid: Q, team: team(['rook']), game: { fights: 3, bosses: 1 } }, hk);
    ok(sum(x.json.xp) === G.played + 3 * G.fight + G.boss && x.json.xp.map(g => g.k).join() === 'game,fight,boss' && x.json.axp === G.played + 3 * G.fight + G.boss, `a lost game: +${G.played} for playing, +${G.fight} per fight won, +${G.boss} for the boss beaten`);
    x = await call(elo, 'POST', { op: 'fail', pid: Q, team: team(['rook']), game: { fights: 99, bosses: 9 } }, hk);
    ok(sum(x.json.xp) === G.played + G.maxFights * G.fight + G.boss, 'a lost game: fights and bosses are capped (a lost game has at most 1 boss beaten)');
    x = await call(elo, 'POST', { op: 'fail', pid: Q, team: team(['rook']), game: { fights: -5, bosses: 'x' } }, hk);
    ok(sum(x.json.xp) === G.played, 'a lost game: bad numbers count as 0');
    for (let i = 0; i < G.perHour; i++) await call(elo, 'POST', { op: 'fail', pid: R, game: { fights: 1 } }, hk);
    ok(M[R].axp === G.perHour * (G.played + G.fight), G.perHour + ' games an hour pay XP');
    x = await call(elo, 'POST', { op: 'fail', pid: R, game: { fights: 5 } }, hk);
    ok(x.code === 200 && x.json.xp.length === 0 && M[R].axp === G.perHour * (G.played + G.fight), '...the next one that hour pays nothing (and still counts the game)');
    // a duel won pays; the crown pays more
    const S2 = '3b'.repeat(16);
    x = await call(elo, 'POST', { op: 'enter', pid: S2, name: 'Sol', team: team(['kestrel']), relics: [] }, hk);
    if (x.json.teamId && !x.json.over) {
      const y = await call(elo, 'POST', { op: 'result', pid: S2, teamId: x.json.teamId, win: true, team: team(['kestrel']), relics: [] }, hk);
      ok(y.json.xp.some(g => g.k === 'duel' && g.xp === G.duel) && (!y.json.champion || y.json.xp.some(g => g.k === 'champ' && g.xp === G.champion)), 'a Gauntlet duel won: +20 XP' + (y.json.champion ? ', and the crown +50' : ''));
    } else ok(false, 'a Gauntlet duel won: +20 XP (no opponent to test with)');
    // an older player (from before levels) gets the XP their saved teams earned, once
    await call(elo, 'POST', { op: 'hello', pid: L, name: 'Lia' }, hk);
    global.__BAL_MEMDATA.teams.push({ id: 99901, pid: L, name: 'Lia', elo_at: 1000, team: JSON.stringify(team(['kestrel', 'lumen', 'brakk'])), relics: '[]', wins: 2, status: 'lost', opp: null, def_w: 0, def_l: 0, created: 1 });
    Object.assign(M[L], { xpv: 0, axp: 0, cleared: '[]', pfloor: 0 });
    x = await call(player, 'POST', { op: 'me', pid: L }, hk);
    ok(x.json.axp === 3 * A.heroClear + 3 * A.floor && x.json.cleared === 3 && x.json.pfloor === 3, 'an older player: 3 heroes cleared PvE and floor 3 reached = ' + (3 * A.heroClear + 3 * A.floor) + ' XP');
    x = await call(player, 'POST', { op: 'me', pid: L }, hk);
    ok(x.json.axp === 3 * A.heroClear + 3 * A.floor, '...counted only once');
    // v46: a player on the old curve (10 XP a level) keeps their level and the share of it they had, in the new numbers
    Object.assign(M[L], { xpv: 1, axp: 55 });   // old: level 6 and half of it
    x = await call(player, 'POST', { op: 'me', pid: L }, hk);
    ok(x.json.axp === B.xpForLevel(6) + 90 && x.json.level === 6, 'v46: an old level 6 (55 XP) stays level 6, half way (690 XP)');
    x = await call(player, 'POST', { op: 'me', pid: L }, hk);
    ok(x.json.axp === 690, '...converted only once');
    ok(B.lockedFor(1).length === 51 && B.lockedFor(4).includes('seraph') && !B.lockedFor(4).includes('morrow') && B.lockedFor(35).length === 0, 'v1.23: levels 2 to 33 unlock the 36 other heroes, items and powers spread to 34');
  }
  // review #82 (David): runs counted once, a given-up game counts, PvP rating per hero
  { const stats = require('../../api/stats'), H = 'd'.repeat(32), h5 = { 'x-real-ip': '5.5.5.5' };
    const T = [{ key: 'bastion', lvl: 3, specs: [], items: [], bonus: {}, pos: { c: 2, r: 6 } }, { key: 'vex', lvl: 3, specs: [], items: [], bonus: {}, pos: { c: 4, r: 6 } }];
    const fl = [[1, 'easy', 1], [2, 'medium', 0]], cnt = async () => { const f = (await call(stats, 'GET')).json.fights.find(x => x.n === 2 && x.diff === 'medium'); return f ? f.played : 0; };
    const c0 = await cnt();
    await call(elo, 'POST', { op: 'flog', pid: H, runId: 4242, flog: fl }, h5);
    ok((await cnt()) === c0 + 1, 'v62: a game given up reports the fights it played');
    await call(elo, 'POST', { op: 'flog', pid: H, runId: 4242, flog: fl }, h5);
    await call(elo, 'POST', { op: 'fail', pid: H, runId: 4242, flog: fl, team: T, relics: [] }, h5);
    ok((await cnt()) === c0 + 1, 'v62: the same run is counted once (a retry, or a defeat after a report)');
    await call(elo, 'POST', { op: 'fail', pid: H, runId: 4243, flog: fl, team: T, relics: [] }, h5);
    ok((await cnt()) === c0 + 2, 'v62: another run counts');
    const e = await call(elo, 'POST', { op: 'enter', pid: H, name: 'Hal', team: T, relics: [] }, h5);
    const r = e.json.opponent ? await call(elo, 'POST', { op: 'result', pid: H, teamId: e.json.teamId, win: true, team: T, relics: [] }, h5) : null;
    const pv = (await call(stats, 'GET')).json.pvp;
    ok(!r || (r.code === 200 && pv.some(x => x.games > 0 && x.id === 'bastion') && pv.length === Object.keys(B.HEROES).length), 'v62: a Gauntlet duel rates each hero on its own (PvP section), every hero listed'); }
  // ---- v63 (reviews #117 #118): PvP days (snapshots of other players' teams from about the same day) and the final fight (teams that won theirs)
  {
    const D1 = '1'.repeat(32), E1 = '2'.repeat(32), F1 = '3'.repeat(32);
    const team = k => [{ key: k, lvl: 3, specs: [B.HEROES[k].specs[0][0].id, B.HEROES[k].specs[1][1].id], items: ['longsword'], bonus: {}, pos: { c: 3, r: 6 } }];
    let e = await call(elo, 'POST', { op: 'snap', pid: D1, name: 'Dan', day: 3, team: team('pyra'), relics: ['drum'] });
    ok(e.code === 200 && e.json.snapId && e.json.opponent === null, 'snap: the first player of a day finds nobody (the browser makes a ghost up) and the team is stored');
    e = await call(elo, 'POST', { op: 'snap', pid: E1, name: 'Eve', day: 4, team: team('vex'), relics: [] });
    ok(e.json.opponent && e.json.opponent.name === 'Dan' && e.json.opponent.team[0].key === 'pyra' && e.json.opponent.relics.includes('drum') && e.json.opponent.teamId, 'snap: the next player from about the same day (one day either way) meets that team');
    const danId = e.json.opponent.teamId;
    e = await call(elo, 'POST', { op: 'snap', pid: F1, name: 'Fay', day: 7, team: team('rook'), relics: [] });
    ok(e.json.opponent === null, 'snap: nobody from days far away');
    e = await call(elo, 'POST', { op: 'snap', pid: D1, day: 3, team: team('pyra'), relics: [], faced: [danId] });
    ok(e.json.opponent && e.json.opponent.name === 'Eve', 'snap: your own team is never your opponent, others are');
    e = await call(elo, 'POST', { op: 'snap', pid: D1, day: 3, team: [{ key: 'notahero' }], relics: [] });
    ok(e.code === 400, 'snap: a made-up team is rejected');
    const crowns0 = global.__BAL_MEMDATA.players[E1].gems;
    e = await call(elo, 'POST', { op: 'duel', pid: E1, oppId: danId, win: true, team: team('vex'), relics: [] });
    ok(e.code === 200 && e.json.win && e.json.trophy && e.json.trophy.name === 'Dan' && e.json.trophy.code && e.json.crowns === crowns0 + 1 && e.json.delta === undefined, 'v64 (review #125): a duel won is a trophy with the name beaten and 1 crown, no Elo');
    e = await call(elo, 'POST', { op: 'duel', pid: E1, oppId: 0, oppName: 'Mira', win: true, team: team('vex'), relics: [] });
    ok(e.code === 200 && e.json.trophy && e.json.trophy.name === 'Mira' && !e.json.trophy.code, 'a duel won against a made-up team: a trophy with its name');
    e = await call(elo, 'POST', { op: 'duel', pid: D1, oppId: 0, win: false, team: team('pyra'), relics: [] });
    ok(e.code === 200 && !e.json.trophy, 'a lost duel: no trophy');
    { const pr = require('../../api/player');
      let v = await call(pr, 'POST', { op: 'profile', pid: D1, code: require('../../api/_player').codeOf(E1) });
      ok(v.json.profile.trophies.n === 2 && v.json.profile.trophies.list[0].name === 'Mira' && v.json.profile.h2h.w === 0 && v.json.profile.h2h.l === 1, 'v64 (review #127): a profile shows its trophies and your duels against that player (Dan lost to Eve once)');
      v = await call(pr, 'POST', { op: 'profile', pid: E1, code: require('../../api/_player').codeOf(D1) });
      ok(v.json.profile.h2h.w === 1 && v.json.profile.h2h.l === 0, '...and from the other side, 1-0'); }
    e = await call(elo, 'POST', { op: 'final', pid: E1, name: 'Eve' });
    ok(e.code === 200 && e.json.opponent === null, 'final: nobody has completed a run yet');
    e = await call(elo, 'POST', { op: 'complete', pid: D1, name: 'Dan', team: team('pyra'), relics: ['drum'], runId: 5, flog: [[1, 'easy', 1]], game: { fights: 6, duels: 1, lives: 2 } });
    ok(e.code === 200 && e.json.teamId && e.json.xp.some(x => /final fight/.test(x.why)), 'complete: a finished run stores its team as a finalist and pays XP');
    ok(e.json.lg && e.json.lg.streak.to === e.json.lg.streak.from + 1 && e.json.lg.delta === B.runLp({ done: true, duels: 1, lost: 0, streak: e.json.lg.streak.to }, 0) && e.json.lp === e.json.lg.delta && e.json.league === 0 && e.json.streak === e.json.lg.streak.to && e.json.bstreak >= e.json.streak, 'v65 (reviews #129 #133): a completed run with a duel won: +10 +20 and +1 LP per run of the streak (v84: x the Bronze gain), which grows by one');
    { const M = global.__BAL_MEMDATA.players; M[D1].lp = 3;
      e = await call(elo, 'POST', { op: 'fail', pid: D1, game: { fights: 1, duels: 0, lost: 2 } });
      ok(e.json.lg.delta === 0 && e.json.league === 0 && e.json.lp === 3 && e.json.streak === 0, 'v65 (review #129): Bronze never loses LP (two PvP fights lost)');
      M[D1].league = 2; M[D1].lp = 5;
      e = await call(elo, 'POST', { op: 'fail', pid: D1, game: { fights: 2, duels: 0, lost: 1 } });
      ok(e.json.lg.delta === -B.LP.loss - B.lpFail(2) && e.json.lg.demoted && e.json.league === 1 && e.json.lp === B.LEAGUE_RULES.demoteTo, 'below 0 LP: down a league, at 75 LP (v107: the lost run costs 10 more in Gold)');
      M[D1].league = 1; M[D1].lp = 90;
      e = await call(elo, 'POST', { op: 'complete', pid: D1, team: team('pyra'), relics: [], game: { fights: 8, duels: 0, lost: 0, lives: 3 } });
      ok(e.json.lg.promoted && e.json.league === 2 && e.json.lp === 90 + B.runLp({ done: true, streak: 1 }, 1) - 100 && e.json.streak === 1, 'a completed run over 100 LP: up a league, the rest carries over (the streak starts again at 1)'); }
    // v65 (reviews #131 #132 #133 #134): portraits, follows, the Friends ladder, streaks on the ladder, giving up
    { const pr = require('../../api/player'), cE = require('../../api/_player').codeOf(E1), cD = require('../../api/_player').codeOf(D1);
      let v = await call(pr, 'POST', { op: 'follow', pid: D1, code: cE, on: true });
      ok(v.code === 200 && v.json.followed && v.json.followers === 1, 'v65 (review #132): follow a player');
      ok((await call(pr, 'POST', { op: 'follow', pid: D1, code: cD, on: true })).code === 400 && (await call(pr, 'POST', { op: 'follow', pid: D1, code: 'abcabcabcabc', on: true })).code === 404, '...never yourself or a player who does not exist');
      v = await call(pr, 'POST', { op: 'profile', pid: D1, code: cE });
      ok(v.json.profile.followed === true && v.json.profile.followers === 1 && 'streak' in v.json.profile && 'bstreak' in v.json.profile, 'a profile says you follow that player, and shows the streaks');
      v = await call(pr, 'POST', { op: 'friends', pid: D1 });
      ok(v.json.top.length === 2 && v.json.top.some(p => p.code === cE) && v.json.top.every(p => 'streak' in p && 'bstreak' in p), 'the Friends ladder: you and the players you follow, with their streaks');
      await call(pr, 'POST', { op: 'follow', pid: D1, code: cE, on: false });
      ok((await call(pr, 'POST', { op: 'friends', pid: D1 })).json.top.length === 1 && (await call(pr, 'POST', { op: 'friends', pid: '7'.repeat(32) })).json.top.length === 0, 'unfollow; no account = an empty Friends ladder');
      v = await call(pr, 'POST', { op: 'avatar', pid: D1, hero: 'bastion' });
      ok(v.code === 200 && v.json.avatar === 'bastion', 'v65 (review #131): pick a free portrait');
      ok((await call(pr, 'POST', { op: 'avatar', pid: D1, hero: B.PORTRAIT_UNLOCKS[41] })).code === 400 && (await call(pr, 'POST', { op: 'avatar', pid: D1, hero: 'nope' })).code === 400, 'a locked or unknown portrait is refused');
      ok((await call(elo, 'GET')).json.top.some(p => p.avatar === 'bastion' && 'streak' in p && 'bstreak' in p), 'v65 (review #134): the ladder shows the portrait, the streak and the best streak');
      await call(elo, 'POST', { op: 'flog', pid: D1, flog: [], gaveUp: true });
      ok(global.__BAL_MEMDATA.players[D1].streak === 0, 'v65 (review #133): giving a run up ends the streak');
      // v66 (review #136): taunts, VS entrances and portraits bought with crowns
      ok((await call(pr, 'POST', { op: 'style', pid: D1, taunt: 'tn_gl', vsfx: null })).code === 400, 'v66 (review #136): a taunt you did not buy cannot be shown');
      global.__BAL_MEMDATA.players[D1].gems = 200;
      v = await call(pr, 'POST', { op: 'buy', pid: D1, item: 'tn_gl' }); ok(v.code === 200 && v.json.perks.includes('tn_gl'), 'buy a taunt');
      await call(pr, 'POST', { op: 'buy', pid: D1, item: 'vx_fire' }); await call(pr, 'POST', { op: 'buy', pid: D1, item: 'pt_' + B.PORTRAIT_UNLOCKS[41] });
      v = await call(pr, 'POST', { op: 'style', pid: D1, taunt: 'tn_gl', vsfx: 'vx_fire' });
      ok(v.code === 200 && v.json.taunt === B.TAUNTS[0].text && v.json.tauntId === 'tn_gl' && v.json.vsfx === 'vx_fire', 'show the taunt and the VS entrance you bought');
      ok((await call(pr, 'POST', { op: 'avatar', pid: D1, hero: B.PORTRAIT_UNLOCKS[41] })).code === 200, 'a bought portrait can be your picture before its level');
      v = await call(pr, 'POST', { op: 'profile', pid: E1, code: cD }); ok(v.json.profile.taunt === B.TAUNTS[0].text, 'the profile says the taunt (comic bubble)');
      ok((await call(pr, 'POST', { op: 'style', pid: D1, taunt: null, vsfx: null })).json.taunt === null, 'and it can be hidden again');
      // v73 (reviews #150 #151): achievements and titles
      v = await call(elo, 'POST', { op: 'complete', pid: D1, team: team('pyra'), relics: [], achs: ['perfect', 'bogus', 'golden'], game: { fights: 6, duels: 0, lost: 0, lives: 3 } });
      ok(v.json.achs.includes('perfect') && !v.json.achs.includes('bogus') && ['first', 'golden', 'perfect'].every(id => global.__BAL_MEMDATA.players[D1].achs.includes(id)) && !global.__BAL_MEMDATA.players[D1].achs.includes('bogus'), 'v73: the end of a run grants the achievements the game saw and the account ones the server checks (never a made-up or server-only one sent by the browser)');
      ok((await call(elo, 'POST', { op: 'complete', pid: D1, team: team('pyra'), relics: [], achs: ['perfect'], game: { fights: 6, lives: 3 } })).json.achs.length === 0, '...each one only once');
      ok((await call(pr, 'POST', { op: 'title', pid: D1, title: 'blitz' })).code === 400, 'a title needs its achievement');
      // v76 (review #154): redeem codes
      { const g0 = global.__BAL_MEMDATA.players[D1].gems | 0;
        v = await call(pr, 'POST', { op: 'redeem', pid: D1, code: ' Thanks ' }); ok(v.code === 200 && v.json.redeemed === 1000 && v.json.crowns === g0 + 1000, 'v76: the code "thanks" gives 1000 crowns (any case, spaces trimmed)');
        ok((await call(pr, 'POST', { op: 'redeem', pid: D1, code: 'thanks' })).code === 409 && global.__BAL_MEMDATA.players[D1].gems === g0 + 1000, '...only once per player');
        ok((await call(pr, 'POST', { op: 'redeem', pid: D1, code: 'nope' })).code === 400, 'a wrong code gives nothing');
        ok(!require('fs').readFileSync(require('path').join(__dirname, '..', '..', 'js', 'data.js'), 'utf8').includes('thanks') && !require('fs').readFileSync(require('path').join(__dirname, '..', '..', 'js', 'ui.js'), 'utf8').includes("'thanks'"), 'the codes never reach the game files'); }
      { const g0 = global.__BAL_MEMDATA.players[D1].gems | 0, x0 = global.__BAL_MEMDATA.players[D1].axp | 0, qd = '2026-12-25', qw = B.DAILY_QUEST_MAP.win_fights;
        v = await call(pr, 'POST', { op: 'quest-claim', pid: D1, day: qd, qid: 'win_fights' });
        ok(v.code === 200 && v.json.crowns === g0 + qw.crowns && global.__BAL_MEMDATA.players[D1].axp === x0 + qw.xp, 'v1.23: quest-claim awards crowns and XP');
        ok((await call(pr, 'POST', { op: 'quest-claim', pid: D1, day: qd, qid: 'win_fights' })).code === 409, '...and deduplicates duplicate claims (409)');
        ok((await call(pr, 'POST', { op: 'quest-claim', pid: D1, day: qd, qid: 'bogus_quest' })).code === 400, '...and rejects invalid quest ids (400)'); }
      v = await call(pr, 'POST', { op: 'title', pid: D1, title: 'perfect' }); ok(v.code === 200 && v.json.title === 'Flawless' && v.json.titleId === 'perfect', 'show an earned achievement as your title');
      v = await call(pr, 'POST', { op: 'profile', pid: E1, code: cD }); ok(v.json.profile.title === 'Flawless' && v.json.profile.achs.includes('perfect'), 'the profile shows the title under the name and the achievements');
      ok((await call(elo, 'GET')).json.top.some(p => p.title === 'Flawless'), 'the ladder shows the title');
      // v75 (review #153): a team that reaches the final fight joins the final pool at once
      const R1 = '4'.repeat(32); await call(elo, 'POST', { op: 'final', pid: R1, name: 'Reacher', team: team('medic'), relics: [] });
      ok(global.__BAL_MEMDATA.teams.some(t => t.pid === R1 && t.status === 'reached'), 'v75 (review #153): reaching the final fight leaves your team in the final pool');
      let seen = false; for (let k = 0; k < 30 && !seen; k++) { const x = await call(elo, 'POST', { op: 'final', pid: E1 }); seen = !!(x.json.opponent && x.json.opponent.name === 'Reacher'); }
      ok(seen, '...so other players can meet it in their final fight, won or not'); }
    e = await call(elo, 'POST', { op: 'final', pid: E1 });
    ok(e.json.opponent && ((e.json.opponent.name === 'Dan' && e.json.opponent.status === 'final') || (e.json.opponent.name === 'Reacher' && e.json.opponent.status === 'reached')), 'final: the opponent is a team that reached the final fight (v75: won it or not)');
    const fin = e.json.opponent.teamId;
    e = await call(elo, 'POST', { op: 'final', pid: D1 });
    ok(!e.json.opponent || !e.json.opponent.own, 'final: you never face your own team');
    e = await call(elo, 'POST', { op: 'final', pid: E1, faced: [fin] });
    ok(!e.json.opponent || e.json.opponent.teamId !== fin, 'final: a team already faced this run is not offered again');
    e = await call(elo, 'POST', { op: 'duel', pid: E1, oppId: fin, final: true, win: true, team: team('vex'), relics: [] });
    ok(e.json.win && e.json.trophy && e.json.trophy.final && e.json.xp.some(x => /won the final fight/.test(x.why)), 'duel: winning the final fight is a trophy and earns its XP');
  }
  {
    // v81 (review #159): the offers and picks of a run reach the picks table once, with the run's result, real ids only
    { const tele = { o: { 'hero:pyra': 2, 'hero:lumen': 1, 'item:nope': 3, 'event:training#0': 1, 'relic:drum': 1 }, p: { 'hero:pyra': 1, 'event:training#0': 1 } };
      await call(elo, 'POST', { op: 'complete', pid: 'abcdefabcdefabcdefabcdefabcdef12', name: 'Tele', runId: 'tele1', team: [{ key: 'pyra', lvl: 2, specs: [], items: [], pos: { c: 3, r: 5 } }], relics: [], tele, game: { fights: 6, lives: 3 } });
      await call(elo, 'POST', { op: 'complete', pid: 'abcdefabcdefabcdefabcdefabcdef12', name: 'Tele', runId: 'tele1', team: [{ key: 'pyra', lvl: 2, specs: [], items: [], pos: { c: 3, r: 5 } }], relics: [], tele, game: { fights: 6, lives: 3 } });
      const P = global.__BAL_MEMDATA.picks || {};
      ok(P['hero:pyra'] && P['hero:pyra'].offered === 2 && P['hero:pyra'].picked === 1 && P['hero:pyra'].pruns === 1 && P['hero:pyra'].pwins === 1 && P['hero:lumen'].picked === 0 && P['event:training#0'].pwins === 1 && !P['item:nope'], 'v81: the offers and picks of a run are counted once per run, with its result, and only real ids'); }
  }
  // v85 (review #163): the global ladder = the top 10, plus your own place when you are below it; Friends = everyone you follow and you
  { const M = global.__BAL_MEMDATA.players, hex = n => n.toString(16).padStart(32, '0');
    for (let i = 0; i < 14; i++) { const id = hex(0xabc000 + i); M[id] = Object.assign({}, Object.values(M)[0], { pid: id, code: 'L' + i, name: 'Lad' + i, runs: 3, league: 5, lp: 500 - i, streak: 1 }); }
    const low = hex(0xabcfff); M[low] = Object.assign({}, Object.values(M)[0], { pid: low, code: 'LOW', name: 'Low', runs: 1, league: 0, lp: 0 });
    const pl = require('../../api/player.js');
    let v = await call(pl, 'POST', { op: 'ladder', pid: low }); const n = Object.values(M).filter(p => p.runs > 0).length;
    ok(v.code === 200 && v.json.top.length === 10 && v.json.me && v.json.me.code === 'LOW' && v.json.rank >= 15 && v.json.rank <= n, 'v85: Global shows the top 10 and, below it, your own row with your place (' + v.json.rank + ' of ' + n + ')');
    v = await call(pl, 'POST', { op: 'ladder', pid: hex(0xabc000) }); ok(v.json.rank === 1 && !v.json.me, 'v85: inside the top 10 there is no extra row'); }
  // v90 (review #171): the Gauntlet after a completed run: a finalist is the first champion, a floor won pays its number in LP, a loss costs nothing
  { const elo2 = require('../../api/elo.js'), Mx = global.__BAL_MEMDATA, hex = n => n.toString(16).padStart(32, '0'), tm = k => [{ key: k, lvl: 5, specs: [], items: [], pos: { c: 3, r: 5 } }];
    Mx.teams = (Mx.teams || []).filter(t => !['champion', 'lost', 'running', 'final', 'reached'].includes(t.status));
    const A = hex(0xdd0001), Bp = hex(0xdd0002), C = hex(0xdd0003);
    await call(elo2, 'POST', { op: 'complete', pid: A, name: 'Fina', team: tm('pyra'), relics: [] });
    ok(Mx.teams.some(t => t.status === 'final' && t.name === 'Fina' && t.gelo !== undefined), 'v106 (review #192): a completed run joins the ghosts (seeded hidden Elo)');
    let v = await call(elo2, 'POST', { op: 'tower', pid: Bp, name: 'Climb', team: tm('vex'), relics: [] });
    ok(v.code === 200 && v.json.opponent && v.json.opponent.name === 'Fina' && v.json.floor === 1 && v.json.peak === 2 && v.json.best === 1 && Mx.teams.some(t => t.status === 'champion' && t.name === 'Fina'), 'v90, v106: an empty tower crowns a finalist as its first champion; floor 1 holds a ghost; v106b: the tower is the champion wins + 1 floors (2 here)');
    const t1 = v.json.teamId, lp0 = Mx.players[Bp].lp | 0, elo0 = Mx.players[Bp].elo;
    v = await call(elo2, 'POST', { op: 'towerResult', pid: Bp, teamId: t1, win: true, team: tm('vex'), relics: [] });
    ok(v.json.win && v.json.floor === 2 && v.json.opponent && v.json.opponent.status === 'champion' && (Mx.players[Bp].lp | 0) === lp0 + 1 && Mx.players[Bp].elo > elo0, 'v106: a floor won pays its number in LP and raises the hidden player Elo; with no other ghost left the champion waits');
    v = await call(elo2, 'POST', { op: 'towerResult', pid: Bp, teamId: t1, win: true, team: tm('vex'), relics: [] });
    ok(v.json.champion && v.json.over && Mx.teams.find(t => t.id === t1).status === 'champion' && Mx.teams.filter(t => t.status === 'champion').length === 1, 'v90: beating the champion crowns you (one champion)');
    v = await call(elo2, 'POST', { op: 'towerResult', pid: Bp, teamId: t1, win: true }); ok(v.code === 409, 'v90: a finished climb cannot be played again');
    v = await call(elo2, 'POST', { op: 'tower', pid: C, name: 'Next', team: tm('rook'), relics: [] });
    ok(v.json.opponent && v.json.opponent.status !== 'champion' && v.json.opponent.name === 'Fina', 'v106: the dethroned champion is back in the pool');
    const lpC = Mx.players[C].lp | 0, lgC = Mx.players[C].league | 0;
    v = await call(elo2, 'POST', { op: 'towerResult', pid: C, teamId: v.json.teamId, win: false, team: tm('rook'), relics: [] });
    ok(v.json.over && !v.json.champion && (Mx.players[C].lp | 0) === lpC && (Mx.players[C].league | 0) === lgC && Mx.teams.some(t => t.pid === C && t.status === 'lost'), 'v90: a loss costs no LP and leaves the team as a ghost');
    // v106: the floors by percentile of hidden Elo: floor 1 = the lowest 10%, floor x = the x-th of N-1 equal ranges, floor N = the champion
    { const GE = require('../../api/_ghostelo'), st = require('../../api/_store')();
      for (const t of Mx.teams) if (t.status === 'lost' || t.status === 'final') t.status = 'gone';
      { const ch = Mx.teams.find(t => t.status === 'champion'); ch.wins = 4; }   // a champion that climbed 4 floors: the tower has 5
      for (let i = 0; i < 20; i++) Mx.teams.push({ id: ++Mx.id, pid: hex(0xee0000 + i), name: 'E' + i, elo_at: 1000, team: '[]', relics: '[]', wins: 0, status: 'lost', gelo: 600 + i * 50, created: Date.now() });
      const pick = async f => { const s2 = new Set(); for (let k = 0; k < 80; k++) { const o = await GE.towerOpp(st, f, hex(1), 0, [], 0); s2.add(o.status === 'champion' ? 'C' : +o.name.slice(1)); } return [...s2]; };
      const f1 = await pick(1), f2 = await pick(2), f4 = await pick(4), f5 = await pick(5);
      ok(f1.every(i => i <= 1) && f2.every(i => i >= 5 && i <= 9) && f4.every(i => i >= 15) && f5.join() === 'C', `v106 (review #192): floor 1 = lowest 10% (${f1}), floor 2 = 25-50% (${f2}), floor 4 = 75-100% (${f4}), floor 5 = the champion (a 5-floor tower)`);
      ok(await GE.floors(st, 0) === 5, 'v106b (review #193): the tower is as tall as the champion climb + 1');
      // v112 (review #199): your own ghosts are in the draw too (E0 and E1, the weakest, belong to the climber)
      for (const t of Mx.teams) if (t.name === 'E0' || t.name === 'E1') t.pid = hex(1);
      { const own = await pick(1); ok(own.every(i => i <= 1) && own.length >= 1, 'v112 (review #199): a player may meet their own ghosts in the Gauntlet (floor 1 drew ' + own + ')'); }
      for (const t of Mx.teams) if (/^E\d+$/.test(t.name)) t.status = 'gone'; }
    ok(B.towerLp(1) === 1 && B.towerLp(4) === 4, 'v90: floor N pays N LP'); }
  // v102 (review #188): the new ghost of a floor fights others for a hidden Elo; a floor's opponent comes from the middle half of that Elo
  { const GE = require('../../api/_ghostelo'), st = require('../../api/_store')(), Mx = global.__BAL_MEMDATA;
    const fell = Mx.teams.find(t => t.name === 'Next' && t.pid !== t.name);
    ok(fell && typeof fell.gelo === 'number' && fell.gelo !== 1000, 'v102 (review #188): a team that falls in the Gauntlet gets a hidden Elo from fights against other ghosts (' + (fell && fell.gelo) + ')');
    const mk = (g, nm) => { const id = ++Mx.id; Mx.teams.push({ id, pid: 'x'.repeat(32), name: nm, elo_at: 1000, team: '[]', relics: '[]', wins: 5, status: 'lost', gelo: g, created: Date.now() }); return id; };
    [600, 950, 1000, 1050, 1100, 1900].forEach((g, i) => mk(g, 'G' + i));
    const got = new Set(); for (let i = 0; i < 60; i++) { const t = await GE.pickBalanced(st, 5, 5, [], 0); got.add(t.name); }
    ok(!got.has('G0') && !got.has('G5') && got.size >= 2, 'v102: a floor never sends its weakest or strongest ghost (p25..p75 of the hidden Elo): ' + [...got].join(','));
    for (const t of Mx.teams) if (/^G[0-5]$/.test(t.name)) t.status = 'gone'; }
  console.log(`api: ${oks} ok, ${fails} fail`);
  process.exit(fails ? 1 : 0);
})();
