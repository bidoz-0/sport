/* Allure — prototype. Données simulées d'un coureur fictif ; le moteur de règles (engine.js) est le vrai. */
{
const E = window.Engine;
const KEY = 'allure.proto.v1';
const app = document.getElementById('app');
const toastEl = document.getElementById('toast');
const demoDlg = document.getElementById('demo');

/* ---------- Utilitaires ---------- */
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (id, cls) => '<svg' + (cls ? ' class="' + cls + '"' : '') + ' aria-hidden="true"><use href="#i-' + id + '"/></svg>';
const km1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('.', ',');
const todayIso = () => E.iso(new Date());
const frDate = (iso, opts) => E.parseIso(iso).toLocaleDateString('fr-FR', opts || { weekday: 'long', day: 'numeric', month: 'long' });
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const hhmm = d => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
const paceTxt = p => Array.isArray(p) ? E.fmtPace(p[0]) + '–' + E.fmtPace(p[1]) : E.fmtPace(p);
const DAYS_FULL = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const DAY_LETTER = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const KIND_LABEL = { E: 'facile', T: 'seuil', I: 'VMA', R: 'vite', M: 'allure marathon', REC: 'récup', RACE: 'course' };
const HARD = ['T', 'I', 'R', 'M', 'RACE'];

function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- Coureur fictif ---------- */
const DEMO_PROFILE = { distance: '10k', raceDate: '', freq: 4, days: [1, 3, 5, 6], longDay: 6, maxMin: 100, experience: '1-2', record: '5k', recordTime: '23:40', injuries: ['Périostite (2025)'], injuryNote: '', otherSports: 'Escalade 1×/sem.', job: 'assis', track: true, hills: true };

function demoHistory() {
  const r = rng(42), today = E.parseIso(todayIso()), days = [], runs = [];
  for (let i = 56; i >= 0; i--) {
    const d = E.addDays(today, -i), wd = (d.getDay() + 6) % 7, week = Math.floor((56 - i) / 7);
    const day = { date: E.iso(d), sleep: 6.6 + r() * 1.5, hrv: 56 + (r() - 0.5) * 12 + week * 0.4, rhr: Math.round(53 - week * 0.2 + (r() - 0.5) * 4), load: 0 };
    if (i > 0 && [1, 3, 5, 6].includes(wd)) {
      const base = 22 + week * 0.8, test = i === 19;
      const km = test ? 7.2 : wd === 6 ? base * 0.32 : wd === 1 ? base * 0.24 : base * 0.22;
      const pace = test ? 4.92 : wd === 1 ? 5.25 : 6.05 - week * 0.02 + (r() - 0.5) * 0.15;
      const run = { date: day.date, km, min: km * pace, avgPace: pace, avgHr: test ? 176 : wd === 1 ? 162 : 142 + Math.round(r() * 6), title: test ? 'Test 5 km (parkrun)' : wd === 6 ? 'Sortie longue' : wd === 1 ? 'Seuil' : 'Footing' };
      if (test) run.best5k = 23 + 40 / 60;
      runs.push(run); day.load = run.min * (test ? 1.8 : wd === 1 ? 1.5 : 1);
    }
    days.push(day);
  }
  return { days, runs };
}

/* ---------- État ---------- */
let S;
function fresh() {
  return { profile: JSON.parse(JSON.stringify(DEMO_PROFILE)), step: 1, view: 'onboard', history: demoHistory(), goal: null, plan: null, vdotNow: null,
    done: {}, chat: [], lastSync: null, syncFail: false, ackChange: '', reviewId: null, selDay: null, ambition: 'propose', weeks: null };
}
function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.history && s.history.days.at(-1).date === todayIso()) return s; } catch (e) {} return fresh(); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
S = load();

/* ---------- Données dérivées ---------- */
function vdotNow() {
  const best = S.history.runs.find(r => r.best5k);
  return E.vdotFromPerf(5000, best.best5k);
}
function recentKm() {
  const t = E.parseIso(todayIso()), from = E.iso(E.addDays(t, -21));
  return Math.round(S.history.runs.filter(r => r.date >= from).reduce((a, r) => a + r.km, 0) / 3);
}
function allSessions() { return S.plan ? S.plan.weeks.flatMap(w => w.sessions) : []; }
function sessionById(id) { return allSessions().find(s => s.id === id); }
function weekOf(iso) { return S.plan && S.plan.weeks.find(w => w.sessions.some(s => s.date === iso)); }
function plannedOn(iso) { const w = weekOf(iso); return w ? w.sessions.find(s => s.date === iso) : null; }
function readinessToday() { return E.readiness(S.history.days, S.history.days.length - 1); }
function pacesNow() { const w = weekOf(todayIso()); return E.paces(w ? w.vdot : S.vdotNow); }
function todayInfo() {
  const planned = plannedOn(todayIso()), r = readinessToday();
  const change = planned && !S.done[planned.id] ? E.adaptSession(planned, r, pacesNow()) : null;
  return { planned, r, change, session: change ? change.after : planned };
}

function groupBlocks(blocks) {
  const out = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (['T', 'I', 'R'].includes(b.kind)) {
      let n = 1, j = i;
      while (blocks[j + 1] && blocks[j + 1].kind === 'REC' && blocks[j + 2] && blocks[j + 2].kind === b.kind) { n++; j += 2; }
      const rec = blocks[i + 1] && blocks[i + 1].kind === 'REC' ? blocks[i + 1].dur : 0;
      out.push({ kind: b.kind, reps: n, dur: b.dur, pace: b.pace, rec, label: b.kind });
      i = j; continue;
    }
    out.push(Object.assign({ reps: 1 }, b));
  }
  return out;
}
const durTxt = m => m < 1 ? Math.round(m * 60) + '″' : Math.round(m) + '′';
function groupLabel(g) {
  if (g.reps > 1) return g.reps + '×' + durTxt(g.dur) + ' ' + KIND_LABEL[g.kind] + (g.pace ? ' à ' + E.fmtPace(g.pace) : '') + (g.rec ? ', récup ' + durTxt(g.rec) : '');
  if (g.kind === 'RACE') return 'Course';
  return durTxt(g.dur) + ' ' + (g.label === 'Échauffement' ? 'échauffement' : g.label === 'Retour au calme' ? 'retour au calme' : KIND_LABEL[g.kind]);
}
function keyPace(s) {
  const b = s.blocks.find(b => ['T', 'I', 'M'].includes(b.kind));
  if (b) return { text: E.fmtPace(b.pace), hard: true, kind: b.kind };
  if (s.type === 'race') return { text: E.fmtPace(S.goal.time / (E.DIST[S.goal.distance].m / 1000)), hard: true, kind: 'RACE' };
  const e = s.blocks.find(b => b.kind === 'E');
  return e ? { text: paceTxt(e.pace), hard: false, kind: 'E' } : null;
}

/* ---------- Simulation d'une course réalisée ---------- */
function simulateActual(s, seed) {
  const r = rng(seed);
  const hrFor = k => ({ E: 140, REC: 150, T: 168, M: 160, I: 178, R: 172, RACE: 180 }[k]);
  let rep = 0, fastE = r() < 0.5;
  const blocks = s.blocks.map((b, i) => {
    let pace;
    if (!b.pace) pace = S.goal.time / (E.DIST[S.goal.distance].m / 1000) + (r() - 0.6) * 0.05;
    else if (Array.isArray(b.pace)) pace = (fastE && i === 0) ? b.pace[0] - 0.12 : b.pace[0] + (b.pace[1] - b.pace[0]) * (0.25 + r() * 0.5);
    else pace = b.pace + (-4 + r() * 6) / 60;
    if (HARD.includes(b.kind)) rep++;
    return { pace, hr: Math.round(hrFor(b.kind) + (HARD.includes(b.kind) ? rep * 1.6 : 0) + (r() - 0.5) * 4) };
  });
  const min = E.sessionMin(s), km = s.blocks.reduce((a, b, i) => a + b.dur / blocks[i].pace, 0);
  const zones = [0, 0, 0, 0, 0];
  s.blocks.forEach((b, i) => { const h = blocks[i].hr; zones[h < 132 ? 0 : h < 150 ? 1 : h < 163 ? 2 : h < 175 ? 3 : 4] += b.dur; });
  return { blocks, min, km, avgPace: min / km, avgHr: Math.round(s.blocks.reduce((a, b, i) => a + b.dur * blocks[i].hr, 0) / min), zones: zones.map(z => z / min) };
}
function complete(s, iso, feel) {
  const actual = simulateActual(s, s.id.length * 97 + s.km * 13);
  S.done[s.id] = { actual, session: JSON.parse(JSON.stringify(s)), at: iso, feel: feel || null, comment: '' };
}

/* ---------- Rendu : composants ---------- */
function track(s, lane, opts) {
  opts = opts || {};
  if (!s || !s.blocks.length) return '<div class="track rest' + (opts.small ? ' small' : '') + '" data-lane="' + (lane || 1) + '">Repos</div>';
  return '<div class="track' + (opts.small ? ' small' : '') + (opts.draw ? ' draw' : '') + '" data-lane="' + (lane || 1) + '" role="img" aria-label="' + esc(s.blocks.length + ' blocs : ' + groupBlocks(s.blocks).map(groupLabel).join(', ')) + '">' +
    s.blocks.map(b => '<span class="b ' + b.kind + '" style="--g:' + b.dur + '"></span>').join('') + '</div>';
}
function legend(s) {
  return '<div class="legend">' + groupBlocks(s.blocks).map(g => {
    const hard = HARD.includes(g.kind);
    return '<span><i class="' + (hard ? 'hard' : '') + '"></i>' + esc(groupLabel(g)) + (hard && g.pace && g.reps === 1 ? ' à ' + E.fmtPace(g.pace) : '') + '</span>';
  }).join('') + '</div>';
}
function topbar(title) {
  const t = S.lastSync ? hhmm(new Date(S.lastSync)) : '—';
  return '<header class="topbar"><div class="brand">Allure<small>données simulées</small></div>' +
    '<button class="sync' + (S.syncing ? ' busy' : '') + (S.syncErr ? ' err' : '') + '" data-act="sync" aria-label="Synchroniser, dernière synchro ' + t + '">' + ico('sync') + (S.syncing ? 'Synchro…' : S.syncErr ? 'Réessayer' : 'Sync <b class="num">' + t + '</b>') + '</button>' +
    '<button class="icon-btn" data-act="demo" aria-label="Panneau démo">' + ico('flask') + '</button></header>' + (title ? '<h1 class="large">' + title + '</h1>' : '');
}
function tabbar() {
  const tabs = [['today', 'Aujourd’hui', 'today'], ['plan', 'Plan', 'plan'], ['coach', 'Coach', 'coach'], ['prog', 'Progression', 'prog']];
  return '<nav class="tabbar" aria-label="Navigation">' + tabs.map(([v, l, i]) => '<button data-go="' + v + '"' + (S.view === v ? ' aria-current="page"' : '') + '>' + ico(i) + l + '</button>').join('') + '</nav>';
}
const fact = (label, val, unit, cls) => '<div' + (cls ? ' class="' + cls + '"' : '') + '><span>' + label + '</span><b class="num">' + val + (unit ? '<small> ' + unit + '</small>' : '') + '</b></div>';
const LANEKEY = '<div class="lanekey"><span><i class="k-easy"></i>facile</span><span><i class="k-long"></i>sortie longue</span><span><i class="k-hard"></i>intense</span><span><i class="k-done"></i>faite</span></div>';
const VERDICT = { pret: 'Prêt', prudence: 'Prudence', repos: 'Repos' };

/* ---------- Écran : Aujourd'hui ---------- */
function vToday() {
  const { planned, r, change, session } = todayInfo();
  const w = weekOf(todayIso()), iso = todayIso();
  const phase = w ? S.plan.phases.find(p => p.id === w.phase).label : '';
  const doneToday = planned && S.done[planned.id];
  let h = topbar('Aujourd’hui');
  if (doneToday) {
    h += '<button class="arrived" data-review="' + planned.id + '">' + ico('run') + '<span><b>Course reçue · ' + esc(doneToday.session.title) + '</b><small>' + (doneToday.feel ? 'Bilan lu, ressenti ' + doneToday.feel + '/10' : 'Bilan prêt · donne ton ressenti') + '</small></span>' + ico('arrow') + '</button>';
  }
  if (change) {
    h += '<div class="changed"><h3>Séance modifiée ce matin</h3><div class="swap"><s>' + esc(change.before.title) + '</s>' + ico('arrow') + '<span>' + esc(change.after.title) + '</span></div>' + (change.reason.replace(r.reason, '').trim() ? '<p>' + esc(change.reason.replace(r.reason, '').trim()) + '</p>' : '') + '</div>';
  }
  const when = '<p class="today-head">' + esc(cap(frDate(iso))) + (w ? ' · ' + esc(phase) + ', semaine ' + (w.index + 1) + ' sur ' + S.plan.weeks.length : '') + '</p>';
  const s = session;
  h += '<section class="card" aria-label="Séance du jour">' + when;
  if (!s || s.type === 'rest') {
    h += '<h2 class="session-title">Repos</h2><p class="pace-caption">' + (change ? 'Récupération : c’est là que la forme revient. ' : 'Pas de course prévue. ') + esc(nextSessionText()) + '</p>';
  } else {
    const kp = keyPace(s);
    h += '<h2 class="session-title">' + esc(s.title) + '</h2>';
    h += '<div class="pace-hero' + (kp.hard ? ' intense' : '') + '"><span class="num">' + kp.text + '</span><span class="unit">/km</span></div>';
    h += '<p class="pace-caption">' + (kp.hard ? 'Allure <b>' + KIND_LABEL[kp.kind] + '</b> pour les blocs orange, le reste en facile ' + paceTxt(pacesNow().E) : 'Allure facile : tu dois pouvoir parler en courant') + '</p>';
    h += track(s, 1, { draw: true }) + legend(s);
    h += '<div class="facts">' + fact('Distance', km1(s.km), 'km') + fact('Durée', Math.round(s.min), 'min') + (doneToday ? fact('Statut', 'Faite', '', 'ok') : '') + '</div>';
    if (!doneToday) h += '<button class="btn block cta" data-act="runmode">' + ico('play') + 'Démarrer la séance</button>';
  }
  h += '</section>';
  const dH = r.hrv - r.hrvMean, normSleep = S.history.days.slice(-29, -1).reduce((a, d) => a + d.sleep, 0) / 28, dS = r.sleep - normSleep;
  h += '<section class="card" aria-label="Forme du jour"><div class="verdict v-' + r.verdict + '"><span class="dot"></span><b>' + VERDICT[r.verdict] + '</b></div><p class="verdict-reason">' + esc(r.reason) + '</p><dl class="readiness">' +
    '<div><dt>Sommeil</dt><dd>' + E.fmtH(r.sleep).replace(' h ', '<small> h </small>') + '</dd><span class="delta' + (dS < -0.7 ? ' bad' : '') + '">' + (dS >= 0 ? '+' : '−') + E.fmtH(Math.abs(dS)).replace(/^0 h /, '') + (Math.abs(dS) < 1 ? ' min' : '') + ' vs normale</span></div>' +
    '<div><dt>HRV</dt><dd>' + Math.round(r.hrv) + '<small> ms</small></dd><span class="delta' + (r.hrvZ < -1 ? ' bad' : '') + '">' + (dH >= 0 ? '+' : '−') + Math.abs(Math.round(dH)) + ' vs normale</span></div>' +
    '<div><dt>Charge 7 j</dt><dd>×' + r.ratio.toFixed(2).replace('.', ',') + '</dd><span class="delta' + (r.ratio > 1.3 ? ' bad' : '') + '">' + (r.ratio > 1.3 ? 'élevée' : r.ratio < 0.8 ? 'basse' : 'normale') + '</span></div></dl></section>';
  if (w) {
    const doneKm = w.sessions.filter(x => S.done[x.id]).reduce((a, x) => a + S.done[x.id].actual.km, 0);
    h += '<section class="section"><h2>Cette semaine</h2>' + lanes([w], w.index, true) + LANEKEY + '<p class="here">' + km1(doneKm) + ' km faits sur ' + Math.round(w.km) + ' prévus' + (w.recovery ? ' · semaine allégée' : '') + '</p></section>';
  }
  return h;
}
function nextSessionText() {
  const n = allSessions().find(s => s.date > todayIso() && s.type !== 'rest');
  return n ? 'Prochaine séance ' + frDate(n.date, { weekday: 'long' }) + ' : ' + n.title + '.' : '';
}

/* ---------- Couloirs ---------- */
const CODE = s => s.type === 'rest' ? '' : s.absent ? 'Abs' : s.type === 'race' ? 'C' : s.type === 'long' ? 'SL' : s.type === 'quality' ? (s.key === 'I' ? 'V' : 'S') : /LD/.test(s.short) ? 'LD' : 'F';
function lanes(weeks, todayWeek, compact) {
  const ti = todayIso(), td = (E.parseIso(ti).getDay() + 6) % 7;
  let h = '<div class="days" aria-hidden="true"><span></span>' + DAY_LETTER.map((l, i) => '<span' + (weeks[0].index === todayWeek && i === td ? ' class="today"' : '') + '>' + l + '</span>').join('') + '</div><div class="lanes">';
  weeks.forEach(w => {
    h += '<div class="lane"><span class="no" aria-label="Semaine ' + (w.index + 1) + '">' + (w.index - weeks[0].index + 1) + '</span>';
    const maxMin = Math.max(...w.sessions.map(x => x.min), 1);
    w.sessions.forEach(s0 => {
      const ch = s0.date === ti && !S.done[s0.id] ? todayInfo().change : null, adapted = !!ch;
      const s = ch ? Object.assign({}, ch.after, { id: s0.id, date: s0.date }) : s0;
      const cls = ['slot', s.absent ? 'rest' : s.type, s.date === ti ? 'is-today' : '', S.done[s.id] ? 'done' : '', S.selDay === s.id && !compact ? 'sel' : '', adapted ? 'adapted' : ''].join(' ');
      const label = cap(frDate(s.date, { weekday: 'long', day: 'numeric' })) + ' : ' + s.title + (S.done[s.id] ? ', faite' : '');
      h += '<button class="' + cls + '" data-slot="' + s.id + '" aria-label="' + esc(label) + '"><span class="slotbar" style="width:' + (s.min ? Math.max(30, Math.round(s.min / maxMin * 100)) : 0) + '%"></span><b>' + (CODE(s) || (adapted ? 'R' : '')) + '</b><small>' + (s.km ? Math.round(s.km) : '') + '</small></button>';
    });
    h += '</div>';
  });
  return h + '</div>';
}

/* ---------- Écran : Plan ---------- */
function vPlan() {
  const g = S.goal, wNow = weekOf(todayIso()), wi = wNow ? wNow.index : 0;
  const end = S.plan.weeks.at(-1).sessions.find(s => s.type === 'race') || S.plan.weeks.at(-1).sessions[6];
  let h = topbar('Plan');
  h += '<section class="card"><div class="goalline"><span class="num">' + E.fmtTime(g.time) + '</span> <span class="muted">sur ' + E.DIST[g.distance].label + ', ' + esc(frDate(end.date, { weekday: 'long', day: 'numeric', month: 'short' })) + '</span></div>';
  let acc = 0;
  h += '<div class="phases">' + S.plan.phases.map(p => { const st = wi >= acc + p.weeks ? 'done' : wi >= acc ? 'on' : ''; acc += p.weeks; return '<div class="' + st + '" style="--w:' + p.weeks + '"><div class="bar"></div><span>' + p.label + ' · ' + p.weeks + '</span></div>'; }).join('') + '</div>';
  h += '<p class="here">Tu es en semaine ' + (wi + 1) + ' sur ' + S.plan.weeks.length + '. Prochaine replanification lundi.</p></section>';
  const two = S.plan.weeks.slice(wi, wi + 2);
  h += '<section class="section"><h2>Les deux semaines à venir</h2>' + lanes(two, wi) +
    '<div class="lanecodes"><span><b>F</b> footing</span><span><b>LD</b> + lignes droites</span><span><b>S</b> seuil</span><span><b>V</b> VMA</span><span><b>SL</b> sortie longue</span><span><b>C</b> course</span></div>' + LANEKEY;
  const sel = S.selDay && sessionById(S.selDay);
  if (sel) h += detail(sel);
  else h += '<p class="here">Touche une séance pour voir son détail.</p>';
  h += '</section>';
  const rest = S.plan.weeks.slice(wi + 2), max = Math.max(...S.plan.weeks.map(w => w.km));
  if (rest.length) {
    h += '<section class="section"><h2>Ensuite</h2><p class="muted small">Détaillées deux semaines à l’avance, selon ta forme du moment.</p><div class="future">' + rest.map(w => {
      const race = w.sessions.some(s => s.type === 'race');
      return '<div class="fweek"><span class="n">' + (w.index + 1) + '</span><span><span class="vol ' + (race ? 'race' : w.recovery ? 'rec' : w.taper ? 'tap' : '') + '" style="display:block;width:' + Math.round(w.km / max * 100) + '%"></span></span><span class="km">' + Math.round(w.km) + ' <small>km' + (w.recovery ? ' · allégée' : race ? ' · course' : '') + '</small></span></div>';
    }).join('') + '</div></section>';
  }
  return h;
}
function detail(s) {
  const d = S.done[s.id];
  let h = '<div class="detail"><h3 class="detail-title">' + esc(s.title) + '</h3><p class="muted small">' + esc(cap(frDate(s.date))) + '</p>';
  if (!s.blocks.length) return h + '<p class="muted" style="margin-top:6px">' + (s.absent ? 'Absence signalée au coach.' : 'Récupération : c’est là que tu progresses.') + '</p></div>';
  h += track(s, 1, { small: true }) + legend(s);
  h += '<div class="facts">' + fact('Distance', km1(s.km), 'km') + fact('Durée', Math.round(s.min), 'min') + '</div><div class="row">';
  if (d) h += '<button class="btn quiet" data-review="' + s.id + '">Voir le bilan</button>';
  else if (s.date >= todayIso() && s.type !== 'race') h += '<button class="btn quiet" data-act="move" data-id="' + s.id + '">Décaler</button>';
  return h + '</div></div>';
}

/* ---------- Écran : Bilan ---------- */
function vReview() {
  const d = S.done[S.reviewId]; if (!d) { S.view = 'today'; return vToday(); }
  const s = d.session, rv = E.review(s, d.actual);
  let h = '<div class="subbar"><button class="icon-btn" data-act="back" aria-label="Retour">' + ico('back') + '</button><h1>Bilan</h1></div>';
  h += '<h2 class="review-title">' + esc(s.title) + '</h2><p class="muted">' + esc(cap(frDate(d.at))) + '</p>';
  h += '<dl class="stats"><div><dt>Distance</dt><dd>' + km1(d.actual.km) + '<small> km</small></dd></div><div><dt>Durée</dt><dd>' + Math.round(d.actual.min) + '<small> min</small></dd></div><div><dt>Allure</dt><dd>' + E.fmtPace(d.actual.avgPace) + '<small> /km</small></dd></div><div><dt>FC moy.</dt><dd>' + d.actual.avgHr + '<small> bpm</small></dd></div></dl>';
  const grp = rv.rows.filter(r => r.plan.kind !== 'REC');
  h += '<section class="section"><h2>Prévu et réalisé</h2>' + (grp.length > 1 ? track(s, 1, { small: true }) + '<table style="margin-top:14px">' : '<table>') + '<thead><tr><th>Bloc</th><th class="r">Visé</th><th class="r">Réalisé</th></tr></thead><tbody>' +
    grp.map(r => '<tr><td>' + esc(r.plan.kind === 'E' ? r.plan.label : KIND_LABEL[r.plan.kind] + ' ' + r.plan.label) + '</td><td class="r">' + (r.plan.pace ? paceTxt(r.plan.pace) : '—') + '</td><td class="r st-' + r.status + '">' + E.fmtPace(r.act.pace) + (r.status !== 'ok' ? '<small>' + (r.status === 'fast' ? 'trop vite' : 'trop lent') + '</small>' : '') + '</td></tr>').join('') + '</tbody></table>' +
    '<div class="keyline"><span class="st-ok">vert : dans la fourchette</span><span>ambre : hors fourchette, l’écart est écrit dessous</span></div></section>';
  h += '<section class="section"><h2>Zones cardio</h2><div class="zones">' + rv.zones.map((z, i) => '<div class="zone' + (i >= 3 ? ' hi' : '') + '"><span class="z">Z' + (i + 1) + '</span><span class="bar"><i style="--w:' + Math.round(z * 100) + '%"></i></span><span class="p">' + Math.round(z * 100) + ' %</span></div>').join('') + '</div></section>';
  h += '<section class="section"><h2>Le coach</h2><ul class="coachsays">' + rv.lines.map(l => '<li>' + esc(l) + '</li>').join('') + '<li><b>' + esc(rv.impact) + '</b></li></ul><p class="simnote">' + ico('flask') + 'Texte simulé : rédigé par Gemini dans la vraie appli.</p></section>';
  h += '<section class="section"><h2>Ton ressenti</h2><p class="muted small feel-hint">Effort perçu sur toute la séance.</p><div class="feel" role="group" aria-label="Effort de 1 à 10">' +
    Array.from({ length: 10 }, (_, i) => '<button data-feel="' + (i + 1) + '" aria-pressed="' + (d.feel === i + 1) + '">' + (i + 1) + '</button>').join('') + '</div><div class="feel-scale"><span>1 · très facile</span><span>10 · maximal</span></div>' +
    '<textarea id="comment" placeholder="Jambes lourdes, point de côté, météo…">' + esc(d.comment || '') + '</textarea>' +
    '<button class="btn block save-feel" data-act="savefeel"' + (d.feel ? '' : ' disabled') + '>Enregistrer le ressenti</button>' +
    (d.feelSaved ? '<p class="saved">' + ico('check') + esc(d.feelSaved) + '</p>' : '') + '</section>';
  return h;
}

/* ---------- Écran : Coach ---------- */
function vCoach() {
  if (!S.chat.length) S.chat.push({ who: 'coach', text: 'Plan en place : ' + S.plan.weeks.length + ' semaines vers ' + E.fmtTime(S.goal.time) + ' sur ' + E.DIST[S.goal.distance].label + '. Dis-moi ce qui change dans ta vie, j’adapte en respectant les garde-fous.', sim: true });
  let h = topbar('Coach') + '<div class="thread">' + S.chat.map(m => {
    if (m.form) return formHtml(m.form);
    return '<div class="msg ' + m.who + '">' + esc(m.text) + (m.change ? '<span class="change">' + esc(m.change) + '</span>' : '') + (m.sim ? '<span class="sim-tag">Réponse simulée</span>' : '') + '</div>';
  }).join('') + '</div><div class="coach-pad"></div>';
  h += '<div class="composer"><div class="inner"><div class="chips">' +
    '<button class="chip" data-chip="pain">J’ai mal</button><button class="chip" data-chip="away">Je pars quelques jours</button><button class="chip" data-chip="move">Décaler une séance</button></div>' +
    '<form class="sendrow" data-form="send"><input type="text" id="msg" placeholder="Écris au coach…" autocomplete="off" aria-label="Message au coach"><button class="icon-btn" aria-label="Envoyer">' + ico('send') + '</button></form></div></div>';
  return h;
}
function formHtml(f) {
  if (f.closed) return '';
  if (f.type === 'pain') return '<div class="inlineform" data-f="pain"><b>Où as-tu mal ?</b>' + seg('where', ['Mollet', 'Genou', 'Tibia', 'Pied', 'Hanche', 'Autre'], f.where) +
    '<b>À quel point ?</b>' + seg('lvl', ['Gêne légère', 'Gêne en courant', 'Je boite'], f.lvl, null, 'list') + '<button class="btn" data-act="pain-ok"' + (f.where && f.lvl ? '' : ' disabled') + '>Prévenir le coach</button></div>';
  if (f.type === 'away') return '<div class="inlineform" data-f="away"><b>Combien de jours sans courir, à partir de demain ?</b>' + seg('n', ['3', '5', '7', '10', '14'], f.n, null, 'seg') + '<button class="btn" data-act="away-ok"' + (f.n ? '' : ' disabled') + '>Adapter le plan</button></div>';
  if (f.type === 'move') {
    const up = upcoming();
    const s = f.id && sessionById(f.id), w = s && weekOf(s.date);
    const free = w ? w.sessions.filter(x => x.type === 'rest' && !x.absent && x.date > todayIso()) : [];
    return '<div class="inlineform" data-f="move"><b>Quelle séance ?</b>' + seg('id', up.map(x => x.id), f.id, up.map(x => [x.short, cap(frDate(x.date, { weekday: 'long', day: 'numeric' }))]), 'list') +
      (s ? '<b>Vers quel jour ?</b>' + (free.length ? seg('to', free.map(x => x.id), f.to, free.map(x => cap(frDate(x.date, { weekday: 'long', day: 'numeric' }))), 'list') : '<p class="muted">Aucun jour libre cette semaine.</p>') : '') +
      '<button class="btn" data-act="move-ok"' + (f.id && f.to ? '' : ' disabled') + '>Décaler</button></div>';
  }
  return '';
}
function seg(name, values, cur, labels, kind) {
  const lab = i => { const l = labels ? labels[i] : values[i]; return Array.isArray(l) ? '<span>' + esc(l[0]) + '</span><small>' + esc(l[1]) + '</small>' : '<span>' + esc(l) + '</span>'; };
  const cls = kind === 'seg' ? 'segmented' : kind === 'list' ? 'checklist' : 'choices';
  return '<div class="' + cls + '"' + (kind === 'seg' ? ' style="--n:' + values.length + '"' : '') + ' role="group">' + values.map((v, i) => '<button type="button" data-seg="' + name + '" data-v="' + esc(v) + '" aria-pressed="' + (cur === v) + '">' + lab(i) + (kind === 'list' ? ico('check', 'tick') : '') + '</button>').join('') + '</div>';
}
function upcoming() { return allSessions().filter(s => s.date >= todayIso() && s.type !== 'rest' && s.type !== 'race' && !S.done[s.id]).slice(0, 5); }
function openForm(type, extra) { S.chat.forEach(m => { if (m.form) m.form.closed = true; }); S.chat.push({ form: Object.assign({ type }, extra || {}) }); }
function liveForm() { const m = S.chat.slice().reverse().find(m => m.form && !m.form.closed); return m && m.form; }

/* Règles du coach (garde-fou 4 : douleur) */
function applyPain(f) {
  const lvl = ['Gêne légère', 'Gêne en courant', 'Je boite'].indexOf(f.lvl);
  S.chat.push({ who: 'me', text: f.where + ' : ' + f.lvl.toLowerCase() + '.' });
  const p = pacesNow(), changes = [];
  const next7 = allSessions().filter(s => s.date >= todayIso() && s.date <= E.iso(E.addDays(new Date(), 6)) && !S.done[s.id] && s.type !== 'rest');
  next7.forEach((s, i) => {
    if (lvl === 2 || (lvl === 1 && i < 2)) { changes.push(s.short + ' → repos'); toRest(s); }
    else if (s.type === 'quality' || s.type === 'long') { const e = E.SESSIONS.easy(p, Math.min(s.km, 6)); changes.push(s.short + ' → footing ' + Math.round(E.sessionMin(e)) + '′'); Object.assign(s, e, { km: E.sessionKm(e), min: E.sessionMin(e), key: undefined, adapted: true }); }
  });
  if (lvl >= 1) S.history.days.at(-1).pain = true;
  const advice = lvl === 2 ? 'Tu boites : arrêt de la course. Si ça ne passe pas en 2 à 3 jours, consulte un médecin ou un kiné.' : lvl === 1 ? 'Gêne en courant : 2 jours sans course, puis reprise en footing si la douleur a disparu. Si elle persiste plus de 3 jours, consulte.' : 'Gêne légère : pas d’intensité cette semaine, footings courts seulement. Signale-moi si ça empire.';
  S.chat.push({ who: 'coach', text: advice, change: changes.length ? 'Plan modifié : ' + changes.join(' · ') : 'Pas de séance à modifier.', sim: false });
}
function toRest(s) { Object.assign(s, { type: 'rest', title: 'Repos', short: 'Repos', blocks: [], km: 0, min: 0, key: undefined }); }
function applyAway(f) {
  const n = +f.n, from = E.iso(E.addDays(new Date(), 1)), to = E.iso(E.addDays(new Date(), n));
  S.chat.push({ who: 'me', text: 'Je pars ' + n + ' jours à partir de demain.' });
  let count = 0;
  allSessions().forEach(s => { if (s.date >= from && s.date <= to && s.type !== 'rest') { toRest(s); s.absent = true; s.title = 'Absent'; s.short = 'Absent'; count++; } });
  let change = count + ' séance' + (count > 1 ? 's' : '') + ' retirée' + (count > 1 ? 's' : '') + '.';
  if (n >= 5) {
    const q = allSessions().find(s => s.date > to && s.type === 'quality');
    if (q) { const e = E.SESSIONS.easy(pacesNow(), q.km * 0.8); change += ' Retour : ' + q.short + ' → footing.'; Object.assign(q, e, { km: E.sessionKm(e), min: E.sessionMin(e), key: undefined, adapted: true }); }
  }
  S.chat.push({ who: 'coach', text: n >= 5 ? 'Noté. Après ' + n + ' jours, reprise en douceur : pas d’intensité sur la première séance au retour, le volume repart à son niveau d’avant.' : 'Noté. ' + n + ' jours n’ont pas d’effet sur ta forme, on reprend le plan tel quel au retour.', change, sim: false });
}
function applyMove(f) {
  const s = sessionById(f.id), t = sessionById(f.to), w = weekOf(s.date);
  const res = E.canMove(w, s.day, t.day);
  S.chat.push({ who: 'me', text: 'Je voudrais décaler ' + s.title + ' à ' + frDate(t.date, { weekday: 'long' }) + '.' });
  if (!res.ok) { S.chat.push({ who: 'coach', text: 'Impossible : ' + res.why + ' Choisis un autre jour.', sim: false }); return; }
  const keep = ['id', 'date', 'day'], a = {}, b = {};
  Object.keys(s).forEach(k => { if (!keep.includes(k)) a[k] = s[k]; }); Object.keys(t).forEach(k => { if (!keep.includes(k)) b[k] = t[k]; });
  Object.keys(a).forEach(k => delete s[k]); Object.keys(b).forEach(k => delete t[k]);
  Object.assign(s, b); Object.assign(t, a);
  S.chat.push({ who: 'coach', text: 'C’est fait. Aucune séance intense ne se retrouve collée à une autre.', change: a.title + ' : ' + frDate(s.date, { weekday: 'long' }) + ' → ' + frDate(t.date, { weekday: 'long' }), sim: false });
}
function freeReply(txt) {
  const t = txt.toLowerCase(), p = pacesNow();
  if (/mal|douleur|bless|genou|mollet|tibia/.test(t)) { S.chat.push({ who: 'coach', text: 'Dis-moi où et à quel point, j’adapte la semaine.', sim: true }); openForm('pain'); return; }
  if (/vacances|pars|voyage|absent|déplacement/.test(t)) { S.chat.push({ who: 'coach', text: 'Combien de jours ?', sim: true }); openForm('away'); return; }
  if (/décal|bouger|changer de jour|déplacer/.test(t)) { openForm('move'); return; }
  if (/allure|vite|lent|rythme/.test(t)) { S.chat.push({ who: 'coach', text: 'Tes allures actuelles : facile ' + paceTxt(p.E) + ', marathon ' + E.fmtPace(p.M) + ', seuil ' + E.fmtPace(p.T) + ', VMA ' + E.fmtPace(p.I) + ' /km. Recalculées toutes les 4 semaines.', sim: true }); return; }
  if (/objectif|chrono|temps/.test(t)) { S.chat.push({ who: 'coach', text: 'Objectif : ' + E.fmtTime(S.goal.time) + ' sur ' + E.DIST[S.goal.distance].label + '. Projection actuelle : ' + E.fmtTime(E.predictTime(S.vdotNow, E.DIST[S.goal.distance].m)) + '. Je réévalue toutes les 4 semaines.', sim: true }); return; }
  S.chat.push({ who: 'coach', text: 'Noté. Dans la vraie appli, Gemini lit ton plan et tes données pour répondre ; ici la réponse est générique.', sim: true });
}

/* ---------- Écran : Progression ---------- */
function vProg() {
  const g = S.goal, d = E.DIST[g.distance], now = E.predictTime(S.vdotNow, d.m);
  const wks = 8, hist = [];
  for (let i = wks; i >= 1; i--) hist.push(S.vdotNow - (i * 0.17) + Math.sin(i) * 0.12);
  let h = topbar('Progression');
  h += '<section class="card"><div class="finding"><span class="num">' + E.fmtTime(now) + '</span><span class="arrow">' + ico('arrow') + '</span><span class="num goal">' + E.fmtTime(g.time) + '</span></div>';
  h += '<p class="finding-note">Temps projeté aujourd’hui sur ' + d.label + ', et ta cible. Écart : ' + E.fmtTime(now - g.time) + ' à gagner en ' + g.weeks + ' semaines.</p></section>';
  h += '<section class="section"><h2>VDOT</h2><p class="muted small">Ton niveau aérobie estimé, d’où découlent toutes tes allures.</p><div class="fig" id="vdotfig" data-hist="' + hist.map(x => x.toFixed(2)).join(',') + '"><svg></svg></div>' +
    '<div class="keyline"><span><i></i>8 dernières semaines</span><span><i class="dash"></i>trajectoire vers la cible</span></div></section>';
  const pastKm = []; const t = E.parseIso(todayIso());
  for (let i = 8; i >= 1; i--) { const a = E.iso(E.addDays(t, -i * 7)), b = E.iso(E.addDays(t, -(i - 1) * 7)); pastKm.push(S.history.runs.filter(r => r.date >= a && r.date < b).reduce((x, r) => x + r.km, 0)); }
  const wi = (weekOf(todayIso()) || { index: 0 }).index, planKm = S.plan.weeks.slice(wi, wi + 6).map(w => w.km), all = pastKm.concat(planKm), max = Math.max(...all);
  const lastRace = S.plan.weeks.at(-1).index - wi + pastKm.length;
  h += '<section class="section"><h2>Volume hebdo</h2><div class="vols" style="--n:' + all.length + '" role="img" aria-label="Volume des 8 dernières semaines puis des 6 prochaines">' + all.map((k, i) => '<div class="' + (i >= pastKm.length ? (i === pastKm.length ? 'now' : 'plan') : '') + '" style="--h:' + Math.round(k / max * 100) + '%">' + (i === pastKm.length || i === lastRace ? '<span class="vk">' + Math.round(k) + '</span>' : '') + '</div>').join('') + '</div>' +
    '<div class="vols-x" style="--n:' + all.length + '"><span style="grid-column:1/5">−8 sem.</span><span style="grid-column:' + (pastKm.length + 1) + '/span 3">cette sem.</span><span style="grid-column:' + (all.length - 2) + '/span 3;text-align:right">+5 sem.</span></div><div class="keyline"><span><i class="box"></i>réalisé</span><span><i class="boxd"></i>prévu (km)</span></div></section>';
  const p = E.paces(S.vdotNow);
  h += '<section class="section"><h2>Tes allures</h2><table><thead><tr><th>Allure</th><th>Sert à</th><th class="r">min/km</th></tr></thead><tbody>' +
    [['Facile', 'footings, sortie longue', paceTxt(p.E)], ['Marathon', 'fin de sortie longue', E.fmtPace(p.M)], ['Seuil', 'blocs de 6 à 20 min', E.fmtPace(p.T)], ['VMA', 'fractions de 2 à 5 min', E.fmtPace(p.I)], ['Vite', 'lignes droites', E.fmtPace(p.R)]]
      .map(r => '<tr><td><b>' + r[0] + '</b></td><td class="muted">' + r[1] + '</td><td class="r">' + r[2] + '</td></tr>').join('') + '</tbody></table></section>';
  return h;
}
function drawVdot() {
  const fig = document.getElementById('vdotfig'); if (!fig) return;
  const svg = fig.querySelector('svg'), W = fig.clientWidth, H = fig.clientHeight;
  const hist = fig.dataset.hist.split(',').map(Number), cur = S.vdotNow, tgt = S.goal.vdotTarget, n = hist.length, total = n + S.goal.weeks;
  const lo = Math.floor(Math.min(...hist) - 0.5), hi = Math.ceil(tgt + 0.5), padL = 30, padB = 22, padT = 10;
  const x = i => padL + (W - padL - 8) * i / total, y = v => padT + (H - padT - padB) * (1 - (v - lo) / (hi - lo));
  let s = '';
  for (let v = lo; v <= hi; v++) s += '<line x1="' + padL + '" x2="' + W + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="rgba(84,84,88,.55)"/>' + (v % 2 === 0 ? '<text x="0" y="' + (y(v) + 4) + '" fill="#98989f" font-size="13" font-family="-apple-system, Helvetica Neue, Arial">' + v + '</text>' : '');
  const pts = hist.concat([cur]).map((v, i) => x(i) + ',' + y(v)).join(' ');
  s += '<polyline points="' + pts + '" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linejoin="round"/>';
  s += '<line x1="' + x(n) + '" y1="' + y(cur) + '" x2="' + x(total) + '" y2="' + y(tgt) + '" stroke="#98989f" stroke-width="2" stroke-dasharray="5 4"/>';
  s += '<circle cx="' + x(n) + '" cy="' + y(cur) + '" r="4.5" fill="#ffffff"/><circle cx="' + x(total) + '" cy="' + y(tgt) + '" r="5" fill="#1c1c1e" stroke="#ffffff" stroke-width="2"/>';
  s += '<text x="' + x(n) + '" y="' + (y(cur) - 10) + '" fill="#ffffff" font-size="15" font-weight="700" font-family="-apple-system, Helvetica Neue, Arial" text-anchor="middle">' + cur.toFixed(1).replace('.', ',') + '</text>';
  s += '<text x="' + (x(total) - 2) + '" y="' + (y(tgt) - 10) + '" fill="#ffffff" font-size="15" font-weight="700" font-family="-apple-system, Helvetica Neue, Arial" text-anchor="end">' + tgt.toFixed(1).replace('.', ',') + '</text>';
  s += '<text x="' + x(n) + '" y="' + (H - 4) + '" fill="#98989f" font-size="13" font-family="-apple-system, Helvetica Neue, Arial" text-anchor="middle">aujourd’hui</text><text x="' + (W - 8) + '" y="' + (H - 4) + '" fill="#98989f" font-size="13" font-family="-apple-system, Helvetica Neue, Arial" text-anchor="end">objectif</text>';
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.innerHTML = s;
}
const ro = new ResizeObserver(drawVdot);

/* ---------- Questionnaire ---------- */
function vOnboard() {
  const p = S.profile, st = S.step;
  let h = '<header class="topbar"><div class="brand">Allure</div><button class="icon-btn" data-act="demo" aria-label="Panneau démo">' + ico('flask') + '</button></header>';
  h += '<div class="steps" aria-label="Étape ' + st + ' sur 4">' + [1, 2, 3, 4].map(i => '<i class="' + (i <= st ? 'on' : '') + '"></i>').join('') + '</div>';
  if (st === 1) {
    h += '<h1>Ton objectif</h1><p class="prefill">' + ico('flask') + 'Pré-rempli avec le coureur fictif. Change ce que tu veux.</p>';
    h += q('Sur quelle distance veux-tu progresser ?', seg('distance', ['5k', '10k', 'semi', 'marathon'], p.distance, ['5 km', '10 km', 'Semi', 'Marathon'], 'seg'));
    h += q('Une course précise en vue ?', '<input type="date" data-field="raceDate" value="' + esc(p.raceDate) + '" aria-label="Date de la course">', 'Laisse vide : l’appli te proposera une date.');
  } else if (st === 2) {
    h += '<h1>Ton rythme</h1>';
    h += q('Combien de séances par semaine ?', seg('freq', ['3', '4', '5', '6'], String(p.freq), null, 'seg'));
    h += q('Quels jours peux-tu courir ?', '<div class="week7" role="group" aria-label="Jours de course">' + E.DAYS.map((d, i) => '<button type="button" data-day="' + i + '" aria-pressed="' + p.days.includes(i) + '" aria-label="' + DAYS_FULL[i] + '">' + DAY_LETTER[i] + '</button>').join('') + '</div>', p.days.length !== p.freq ? 'Choisis ' + p.freq + ' jours (' + p.days.length + ' sélectionnés).' : '');
    h += q('Jour de la sortie longue', seg('longDay', p.days.map(String), String(p.longDay), p.days.map(d => cap(E.DAYS[d])), 'seg'));
    h += q('Temps max par séance', seg('maxMin', ['60', '75', '100', '130'], String(p.maxMin), ['1 h', '1 h 15', '1 h 40', '2 h 10'], 'seg'));
  } else if (st === 3) {
    h += '<h1>Ton historique</h1>';
    h += q('Depuis quand cours-tu régulièrement ?', seg('experience', ['debut', '1-2', '3-5', '5+'], p.experience, ['< 1 an', '1–2 ans', '3–5 ans', '5 ans +'], 'seg'));
    h += q('Ta meilleure perf récente', '<div class="twocol"><select data-field="record" aria-label="Distance"><option value="5k"' + (p.record === '5k' ? ' selected' : '') + '>5 km</option><option value="10k"' + (p.record === '10k' ? ' selected' : '') + '>10 km</option></select><input type="text" inputmode="numeric" data-field="recordTime" value="' + esc(p.recordTime) + '" aria-label="Temps (min:s)"></div>', 'Elle sert à estimer ton niveau, avec tes données de montre.');
  } else {
    h += '<h1>Santé et contexte</h1>';
    h += q('Blessures passées ou actuelles', seg('injury', ['Aucune', 'Périostite (2025)', 'Genou', 'Tendon d’Achille'], p.injuries[0] || 'Aucune', null, 'list'));
    h += q('Autres sports', '<input type="text" data-field="otherSports" value="' + esc(p.otherSports) + '" aria-label="Autres sports">');
    h += q('Au travail, tu es plutôt…', seg('job', ['assis', 'debout', 'physique'], p.job, ['Assis', 'Debout', 'Physique'], 'seg'));
    h += '<div class="q toggles"><label class="toggle"><span>Accès à une piste</span><input type="checkbox" data-check="track"' + (p.track ? ' checked' : '') + '></label><label class="toggle"><span>Des côtes près de chez toi</span><input type="checkbox" data-check="hills"' + (p.hills ? ' checked' : '') + '></label></div>';
  }
  const ok = st !== 2 || p.days.length === p.freq;
  h += '<div class="flow-foot">' + (st > 1 ? '<button class="btn ghost" data-act="prev">Retour</button>' : '') + '<button class="btn" data-act="next"' + (ok ? '' : ' disabled') + '>' + (st === 4 ? 'Analyser' : 'Continuer') + '</button></div>';
  return h;
}
function q(label, ctl, hint) { return '<div class="q"><span class="ql">' + label + '</span>' + (hint ? '<span class="qh">' + esc(hint) + '</span>' : '') + ctl + '</div>'; }

/* ---------- Objectif proposé ---------- */
function vGoal() {
  const p = S.profile, d = E.DIST[p.distance], v = S.vdotNow;
  let weeks = S.weeks;
  if (!weeks && p.raceDate) weeks = Math.max(6, Math.min(26, Math.round((E.parseIso(p.raceDate) - E.mondayOf(new Date())) / 6048e5)));
  weeks = weeks || d.weeks; S.weeks = weeks;
  const opts = ['prudent', 'propose', 'ambitieux'].map(a => E.proposeGoal(p, v, weeks, a)), g = opts.find(o => o.ambition === S.ambition);
  const end = E.addDays(E.mondayOf(new Date()), weeks * 7 - 1);
  const best = S.history.runs.find(r => r.best5k);
  let h = '<header class="topbar"><div class="brand">Allure</div><button class="icon-btn" data-act="demo" aria-label="Panneau démo">' + ico('flask') + '</button></header>';
  h += '<h1>Ton niveau aujourd’hui</h1><dl class="level"><div><dt>VDOT</dt><dd>' + v.toFixed(1).replace('.', ',') + '</dd></div><div><dt>' + cap(d.label) + ' estimé</dt><dd>' + E.fmtTime(g.now) + '</dd></div></dl>';
  h += '<p class="basis">D’après ton 5 km du ' + esc(frDate(best.date, { day: 'numeric', month: 'long' })) + ' en ' + E.fmtTime(best.best5k) + ' et ' + Math.round(recentKm()) + ' km/semaine sur les 3 dernières semaines (données simulées).</p>';
  h += '<div class="goalbig"><span class="num">' + E.fmtTime(g.time) + '</span><p class="what">Objectif proposé sur ' + d.label + ', ' + esc(frDate(E.iso(end), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })) + '</p></div>';
  h += '<p class="basis">Soit ' + E.fmtTime(g.now - g.time) + ' de mieux en ' + weeks + ' semaines, à ' + p.freq + ' séances par semaine. ' + (S.ambition === 'ambitieux' ? 'Ambitieux : demande une progression sans accroc.' : S.ambition === 'prudent' ? 'Prudent : marge confortable.' : 'Réaliste pour ton ancienneté.') + '</p>';
  h += q('Niveau d’ambition', seg('ambition', ['prudent', 'propose', 'ambitieux'], S.ambition, opts.map(o => [o.ambition === 'propose' ? 'Proposé' : cap(o.ambition), E.fmtTime(o.time)]), 'seg'));
  h += q('Durée de préparation', '<div class="stepper"><button class="icon-btn" data-act="wk-" aria-label="Une semaine de moins">' + ico('minus') + '</button><output>' + weeks + ' semaines</output><button class="icon-btn" data-act="wk+" aria-label="Une semaine de plus">' + ico('plus') + '</button></div>');
  const ph = E.phasesFor(weeks, p.distance);
  h += '<div class="phases" style="margin-top:22px">' + ph.map(x => '<div style="--w:' + x.weeks + '"><div class="bar" style="background:var(--text-3)"></div><span>' + x.label + ' · ' + x.weeks + '</span></div>').join('') + '</div>';
  h += '<div class="flow-foot"><button class="btn ghost" data-act="prev">Retour</button><button class="btn" data-act="accept">Créer le plan</button></div>';
  return h;
}

/* ---------- Mode séance ---------- */
function runmode() {
  const { session: s } = todayInfo();
  if (!s || !s.blocks.length) return;
  const el = document.createElement('div');
  el.className = 'runmode'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Mode séance');
  el.innerHTML = '<div class="inner"><div class="top"><h1>' + esc(s.title) + '</h1><button class="icon-btn" data-act="closerun" aria-label="Fermer">' + ico('close') + '</button></div>' +
    track(s, 1) + '<div class="rm-list">' + groupBlocks(s.blocks).map(g => {
      const hard = HARD.includes(g.kind);
      const what = g.reps > 1 ? cap(KIND_LABEL[g.kind]) + ' · récup ' + durTxt(g.rec) + ' trot entre chaque' : g.label === 'Échauffement' || g.label === 'Retour au calme' ? g.label : cap(KIND_LABEL[g.kind]);
      return '<div class="rm-row' + (hard ? ' hard' : '') + '"><span class="what">' + esc(what) + '</span><span class="dur num">' + (g.reps > 1 ? g.reps + '×' : '') + durTxt(g.dur) + '</span><span class="pace">' + (g.pace ? paceTxt(g.pace) : E.fmtPace(S.goal.time / (E.DIST[S.goal.distance].m / 1000))) + '<small> /km</small></span></div>';
    }).join('') + '</div><p class="muted small" style="margin-top:14px">La séance est aussi sur ta montre (envoyée par intervals.icu dans la vraie appli).</p></div>';
  document.body.appendChild(el);
  el.querySelector('[data-act=closerun]').focus();
}

/* ---------- Rendu principal ---------- */
function render(opts) {
  ro.disconnect();
  let h;
  if (S.view === 'onboard') h = '<main class="screen flow">' + vOnboard() + '</main>';
  else if (S.view === 'goal') h = '<main class="screen flow">' + vGoal() + '</main>';
  else {
    const body = S.view === 'plan' ? vPlan() : S.view === 'coach' ? vCoach() : S.view === 'prog' ? vProg() : S.view === 'review' ? vReview() : vToday();
    h = '<main class="screen">' + body + '</main>' + tabbar();
  }
  app.innerHTML = h;
  const fig = document.getElementById('vdotfig'); if (fig) ro.observe(fig);
  if (S.view === 'coach' && !(opts && opts.keepScroll)) window.scrollTo(0, document.body.scrollHeight);
  else if (!(opts && opts.keepScroll)) window.scrollTo(0, 0);
  save();
}
let toastTimer;
function toast(title, text) {
  toastEl.innerHTML = '<b>' + esc(title) + '</b>' + esc(text);
  toastEl.hidden = false; clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.hidden = true; }, 4200);
}
function go(v) { S.view = v; if (v !== 'plan') S.selDay = null; history.replaceState(null, '', v === 'today' ? location.pathname : '#' + ({ plan: 'plan', coach: 'coach', prog: 'progression' }[v] || '')); render(); }

function sync(auto) {
  if (S.syncing) return;
  S.syncing = true; S.syncErr = false; render({ keepScroll: true });
  setTimeout(() => {
    S.syncing = false;
    if (S.syncFail) { S.syncErr = true; S.syncFail = false; toast('Synchro impossible', 'intervals.icu ne répond pas. Réessaie dans quelques minutes, tes données ne sont pas perdues.'); }
    else { S.lastSync = Date.now(); if (!auto) toast('Synchronisé', 'Rien de nouveau depuis la dernière synchro.'); }
    render({ keepScroll: true });
    if (auto) morningNotice();
  }, auto ? 700 : 1300);
}
function morningNotice() {
  const c = S.plan && todayInfo().change;
  if (c && S.ackChange !== todayIso() + c.after.title) { S.ackChange = todayIso() + c.after.title; save(); toast('Allure · notification', 'Ta séance du jour a changé : ' + c.after.title + '.'); }
}

function startPlan() {
  const p = S.profile;
  S.goal = E.proposeGoal(p, S.vdotNow, S.weeks, S.ambition);
  S.plan = E.buildPlan(p, S.goal, S.vdotNow, recentKm(), new Date());
  S.done = {}; S.chat = [];
  // séances déjà passées cette semaine : simulées comme faites
  S.plan.weeks[0].sessions.filter(s => s.date < todayIso() && s.type !== 'rest').forEach((s, i) => complete(s, s.date, 4 + i));
  S.lastSync = Date.now();
  go('today');
}

/* ---------- Événements ---------- */
app.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  const d = t.dataset, p = S.profile;
  if (d.go) return go(d.go);
  if (d.review) { S.prevView = S.view; S.reviewId = d.review; S.view = 'review'; return render(); }
  if (d.slot) { S.selDay = S.selDay === d.slot ? null : d.slot; if (S.view !== 'plan') { S.view = 'plan'; S.selDay = d.slot; } return render({ keepScroll: S.view === 'plan' }); }
  if (d.feel) { S.done[S.reviewId].feel = +d.feel; S.done[S.reviewId].feelSaved = null; return render({ keepScroll: true }); }
  if (d.day) { const i = +d.day, k = p.days.indexOf(i); if (k >= 0) p.days.splice(k, 1); else p.days.push(i); p.days.sort((a, b) => a - b); if (!p.days.includes(p.longDay)) p.longDay = p.days.at(-1); return render({ keepScroll: true }); }
  if (d.seg) {
    const f = liveForm();
    if (S.view === 'coach' && f) { f[d.seg] = d.v; if (d.seg === 'id') f.to = null; return render(); }
    if (d.seg === 'ambition') { S.ambition = d.v; return render({ keepScroll: true }); }
    if (d.seg === 'freq') { p.freq = +d.v; return render({ keepScroll: true }); }
    if (d.seg === 'longDay' || d.seg === 'maxMin') { p[d.seg] = +d.v; return render({ keepScroll: true }); }
    if (d.seg === 'injury') { p.injuries = d.v === 'Aucune' ? [] : [d.v]; return render({ keepScroll: true }); }
    p[d.seg] = d.v; if (d.seg === 'distance') S.weeks = null; return render({ keepScroll: true });
  }
  if (d.chip) { openForm(d.chip); return render(); }
  switch (d.act) {
    case 'demo': return demoDlg.showModal();
    case 'sync': return sync(false);
    case 'next':
      if (S.step < 4) { S.step++; return render(); }
      { const best = S.history.runs.find(r => r.best5k); const [m, s] = (p.recordTime || '').split(':').map(Number);
        if (p.record === '5k' && m) best.best5k = m + (s || 0) / 60;
        S.vdotNow = p.record === '10k' && m ? E.vdotFromPerf(10000, m + (s || 0) / 60) : vdotNow(); }
      S.view = 'goal'; return render();
    case 'prev': if (S.view === 'goal') { S.view = 'onboard'; S.step = 4; } else S.step--; return render();
    case 'wk-': S.weeks = Math.max(6, S.weeks - 1); return render({ keepScroll: true });
    case 'wk+': S.weeks = Math.min(26, S.weeks + 1); return render({ keepScroll: true });
    case 'accept': return startPlan();
    case 'runmode': return runmode();
    case 'back': return go(S.prevView || 'today');
    case 'move': openForm('move', { id: d.id }); return go('coach');
    case 'savefeel': {
      const r = S.done[S.reviewId]; r.comment = (document.getElementById('comment') || {}).value || '';
      const hardEasy = r.feel >= 8 && r.session.type !== 'quality' && r.session.type !== 'race';
      r.feelSaved = hardEasy ? 'Noté : ' + r.feel + '/10 sur une séance facile, c’est élevé. Si ça se répète 2 fois cette semaine, le coach allège la suivante.' : 'Ressenti enregistré : ' + r.feel + '/10. Il compte dans l’adaptation de la semaine.';
      return render({ keepScroll: true });
    }
    case 'pain-ok': { const f = liveForm(); f.closed = true; applyPain(f); return render(); }
    case 'away-ok': { const f = liveForm(); f.closed = true; applyAway(f); return render(); }
    case 'move-ok': { const f = liveForm(); f.closed = true; applyMove(f); return render(); }
  }
});
app.addEventListener('input', e => {
  const f = e.target.dataset.field; if (f) S.profile[f] = e.target.value;
  const c = e.target.dataset.check; if (c) S.profile[c] = e.target.checked;
  if (f === 'raceDate') S.weeks = null;
  save();
});
app.addEventListener('submit', e => {
  e.preventDefault();
  const inp = document.getElementById('msg'), txt = inp.value.trim(); if (!txt) return;
  S.chat.push({ who: 'me', text: txt }); freeReply(txt); render();
});
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act=closerun]');
  if (t) t.closest('.runmode').remove();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { const r = document.querySelector('.runmode'); if (r) r.remove(); } });

demoDlg.addEventListener('click', e => {
  const b = e.target.closest('[data-demo]'); if (!b) { if (e.target === demoDlg) demoDlg.close(); return; }
  demoDlg.close();
  const a = b.dataset.demo;
  if (a === 'reset') { try { localStorage.removeItem(KEY); } catch (x) {} S = fresh(); return render(); }
  if (!S.plan) return toast('Démo', 'Termine d’abord le questionnaire pour créer le plan.');
  if (a === 'run') {
    let s = todayInfo().session, iso = todayIso();
    const planned = plannedOn(iso);
    if (!s || s.type === 'rest' || S.done[planned && planned.id]) {
      s = allSessions().find(x => x.date > iso && x.type !== 'rest' && x.type !== 'race' && !S.done[x.id]);
      if (!s) return toast('Démo', 'Plus de séance à simuler.');
    }
    const target = planned && planned.date === iso && !S.done[planned.id] ? planned : s;
    complete(Object.assign({}, s, { id: target.id }), iso);
    S.done[target.id].session = JSON.parse(JSON.stringify(s));
    toast('Allure · notification', 'Course reçue : ' + s.title + '. Ton bilan est prêt.');
    S.reviewId = target.id; S.prevView = 'today'; S.view = 'review'; return render();
  }
  if (a === 'night') {
    const day = S.history.days.at(-1), win = S.history.days.slice(-29, -1), m = win.reduce((x, d) => x + d.hrv, 0) / win.length;
    day.sleep = 4.67; day.hrv = m * 0.72; S.ackChange = '';
    S.view = 'today'; render(); return morningNotice();
  }
  if (a === 'pain') { openForm('pain'); return go('coach'); }
  if (a === 'syncfail') { S.syncFail = true; save(); return toast('Démo', 'La prochaine synchro va échouer. Touche le bouton de synchro.'); }
});

/* ---------- Démarrage ---------- */
{
  const h = location.hash.slice(1), map = { plan: 'plan', coach: 'coach', progression: 'prog' };
  if (S.plan && map[h]) S.view = map[h];
  if (S.view === 'review') S.view = 'today';
  render();
  if (S.plan) sync(true);
}
}
