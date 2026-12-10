/* Allure — moteur de règles (prototype).
   Pur JS, sans DOM : réutilisable tel quel dans la vraie appli.
   Méthode : VDOT de Jack Daniels (formules de Daniels & Gilbert), répartition 80/20, garde-fous. */
(function (root) {
  'use strict';

  /* ---------- VDOT ---------- */
  const vo2 = v => -4.6 + 0.182258 * v + 0.000104 * v * v;              // v en m/min
  const pctMax = t => 0.8 + 0.1894393 * Math.exp(-0.012778 * t) + 0.2989558 * Math.exp(-0.1932605 * t); // t en min
  const velForVO2 = x => { const a = 0.000104, b = 0.182258, c = -4.6 - x; return (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a); };

  function vdotFromPerf(distM, tMin) { return vo2(distM / tMin) / pctMax(tMin); }

  function predictTime(vdot, distM) {             // minutes
    let lo = distM / 1000 * 2, hi = distM / 1000 * 14;
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2;
      if (vdotFromPerf(distM, mid) > vdot) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }

  const FRACTION = { E_lo: 0.64, E_hi: 0.74, M: 0.815, T: 0.88, I: 0.975, R: 1.06 };
  const paceAt = (vdot, f) => 1000 / velForVO2(vdot * f);    // min/km

  function paces(vdot) {
    return {
      E: [paceAt(vdot, FRACTION.E_hi), paceAt(vdot, FRACTION.E_lo)],
      M: paceAt(vdot, FRACTION.M),
      T: paceAt(vdot, FRACTION.T),
      I: paceAt(vdot, FRACTION.I),
      R: paceAt(vdot, FRACTION.R)
    };
  }

  /* ---------- Formatage ---------- */
  function fmtPace(p) {                               // 4.7 -> "4:42"
    let m = Math.floor(p), s = Math.round((p - m) * 60);
    if (s === 60) { m++; s = 0; }
    return m + ':' + String(s).padStart(2, '0');
  }
  function fmtTime(min) {                             // 47.5 -> "47:30", 95 -> "1:35:00"
    const tot = Math.round(min * 60), h = Math.floor(tot / 3600), m = Math.floor(tot % 3600 / 60), s = tot % 60;
    const ss = String(s).padStart(2, '0');
    return h ? h + ':' + String(m).padStart(2, '0') + ':' + ss : m + ':' + ss;
  }

  /* ---------- Distances ---------- */
  const DIST = {
    '5k':   { m: 5000,     label: '5 km',          weeks: 10, peak: 36, round: 0.25 },
    '10k':  { m: 10000,    label: '10 km',         weeks: 12, peak: 42, round: 0.5 },
    'semi': { m: 21097.5,  label: 'semi-marathon', weeks: 14, peak: 50, round: 1 },
    'marathon': { m: 42195, label: 'marathon',     weeks: 18, peak: 62, round: 1 }
  };

  /* ---------- Objectif ---------- */
  const FREQ_FACTOR = { 3: 0.8, 4: 1, 5: 1.1, 6: 1.15 };

  function gainPerWeek(profile) {
    const base = { debut: 0.32, '1-2': 0.25, '3-5': 0.17, '5+': 0.12 }[profile.experience] || 0.2;
    return base * (FREQ_FACTOR[profile.freq] || 1);
  }

  function proposeGoal(profile, vdotNow, weeks, ambition) {
    const d = DIST[profile.distance];
    weeks = weeks || d.weeks;
    const mult = { prudent: 0.6, propose: 1, ambitieux: 1.35 }[ambition || 'propose'];
    const gain = Math.min(weeks * gainPerWeek(profile) * mult, 7);
    const target = vdotNow + gain;
    const raw = predictTime(target, d.m);
    const step = d.round;                              // arrondi « propre », vers le haut (on reste honnête)
    const time = Math.ceil(raw / step) * step;
    return { distance: profile.distance, weeks, vdotTarget: target, time, now: predictTime(vdotNow, d.m), ambition: ambition || 'propose' };
  }

  /* ---------- Plan ---------- */
  const DAYS = ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'];

  function phasesFor(weeks, distance) {
    const taper = (distance === 'semi' || distance === 'marathon') ? 2 : 1;
    const base = Math.max(2, Math.round((weeks - taper) * 0.45));
    return [
      { id: 'base', label: 'Base', weeks: base },
      { id: 'dev', label: 'Développement', weeks: weeks - taper - base },
      { id: 'taper', label: 'Affûtage', weeks: taper }
    ];
  }

  function phaseOfWeek(phases, w) {
    let acc = 0;
    for (const p of phases) { acc += p.weeks; if (w < acc) return p.id; }
    return 'taper';
  }

  /* Volumes hebdo + garde-fous 1 (≤ +10 % vs dernière semaine de charge) et 2 (allègement toutes les 3–4 sem.) */
  function weeklyVolumes(startKm, weeks, phases, distance) {
    const peak = Math.max(DIST[distance].peak, startKm);
    const vols = []; let load = startKm, sinceRecovery = 0;
    for (let w = 0; w < weeks; w++) {
      const ph = phaseOfWeek(phases, w);
      if (ph === 'taper') {
        const left = weeks - w;                         // 2 -> 0.75, 1 -> 0.55
        vols.push({ km: Math.round(load * (left >= 2 ? 0.75 : 0.55)), recovery: false, taper: true });
        continue;
      }
      if (sinceRecovery === 3 && w < weeks - 2) {
        vols.push({ km: Math.round(load * 0.8), recovery: true });
        sinceRecovery = 0; continue;
      }
      if (w > 0) load = Math.min(load * 1.08, peak);
      vols.push({ km: Math.round(load), recovery: false });
      sinceRecovery++;
    }
    return vols;
  }

  function block(kind, dur, label, pace) { return { kind, dur, label, pace }; }

  /* Structures de séances. p = allures ; idx = n° de la séance de ce type dans le plan (progression). */
  const SESSIONS = {
    easy(p, km) {
      const dur = Math.round(km * (p.E[0] + p.E[1]) / 2 / 5) * 5;
      return { type: 'easy', title: 'Footing facile', short: 'Footing', blocks: [block('E', dur, 'Facile', p.E)] };
    },
    strides(p, km) {
      const dur = Math.round(km * (p.E[0] + p.E[1]) / 2 / 5) * 5;
      return { type: 'easy', title: 'Footing + lignes droites', short: 'Footing + LD',
        blocks: [block('E', dur - 8, 'Facile', p.E), ...reps(6, 20 / 60, 'R', p.R, 1, p.E), block('E', 2, 'Retour au calme', p.E)] };
    },
    tempo(p, idx, phase) {
      const sets = phase === 'base' ? [[3, 6], [3, 7], [4, 6]] : phase === 'taper' ? [[2, 8]] : [[3, 8], [4, 8], [3, 10], [2, 15]];
      const [n, m] = sets[Math.min(idx, sets.length - 1)];
      return { type: 'quality', key: 'T', title: 'Seuil ' + n + '×' + m + '′', short: 'Seuil ' + n + '×' + m + '′',
        blocks: [block('E', 15, 'Échauffement', p.E), ...reps(n, m, 'T', p.T, 2, p.E), block('E', 10, 'Retour au calme', p.E)] };
    },
    intervals(p, idx, phase) {
      const sets = phase === 'taper' ? [[4, 2]] : [[5, 3], [6, 3], [5, 4], [4, 5]];
      const [n, m] = sets[Math.min(idx, sets.length - 1)];
      return { type: 'quality', key: 'I', title: 'Fractionné ' + n + '×' + m + '′', short: 'VMA ' + n + '×' + m + '′',
        blocks: [block('E', 15, 'Échauffement', p.E), ...reps(n, m, 'I', p.I, m >= 4 ? 3 : 2, p.E), block('E', 10, 'Retour au calme', p.E)] };
    },
    long(p, km, phase, distance) {
      const dur = Math.round(km * (p.E[0] + p.E[1]) / 2 / 5) * 5;
      const withM = phase === 'dev' && (distance === 'semi' || distance === 'marathon');
      return { type: 'long', title: 'Sortie longue', short: 'SL ' + Math.round(km) + ' km',
        blocks: withM ? [block('E', dur - 20, 'Facile', p.E), block('M', 20, 'Allure marathon', p.M)] : [block('E', dur, 'Facile', p.E)] };
    },
    race(p, distance, goalTime) {
      return { type: 'race', title: 'Course : ' + DIST[distance].label, short: 'Course',
        blocks: [block('E', 15, 'Échauffement', p.E), block('RACE', goalTime, 'Objectif ' + fmtTime(goalTime), null)] };
    }
  };

  function reps(n, m, kind, pace, rec, eP) {
    const out = [];
    for (let i = 0; i < n; i++) {
      out.push(block(kind, m, (i + 1) + '/' + n, pace));
      if (i < n - 1) out.push(block('REC', rec, 'Récup trot', eP));
    }
    return out;
  }

  function sessionKm(s) {
    return s.blocks.reduce((a, b) => a + (b.pace ? b.dur / (Array.isArray(b.pace) ? (b.pace[0] + b.pace[1]) / 2 : b.pace) : 0), 0);
  }
  function sessionMin(s) { return s.blocks.reduce((a, b) => a + b.dur, 0); }
  function hardMin(s) { return s.blocks.reduce((a, b) => a + (['T', 'I', 'R', 'M', 'RACE'].includes(b.kind) ? b.dur : 0), 0); }
  const isHard = s => s && (s.type === 'quality' || s.type === 'race');

  /* Place les séances dans la semaine : garde-fou 3 (jamais deux séances intenses d'affilée) */
  function placeQuality(days, longDay, nQuality) {
    const order = days.filter(d => d !== longDay);
    const chosen = [];
    // préférence : pas la veille de la sortie longue, puis espacées d'au moins un jour
    const score = d => (d === (longDay + 6) % 7 ? 10 : 0) + (d === (longDay + 1) % 7 ? 3 : 0);
    const cands = order.slice().sort((a, b) => score(a) - score(b) || a - b);
    for (const d of cands) {
      if (chosen.length >= nQuality) break;
      if (chosen.some(c => Math.abs(c - d) === 1 || Math.abs(c - d) === 6)) continue;
      chosen.push(d);
    }
    return chosen;
  }

  function buildPlan(profile, goal, vdotNow, startKm, startDate) {
    const weeks = goal.weeks;
    const phases = phasesFor(weeks, goal.distance);
    const vols = weeklyVolumes(startKm, weeks, phases, goal.distance);
    const counters = {};
    const monday = mondayOf(startDate);
    const out = [];
    for (let w = 0; w < weeks; w++) {
      const ph = phaseOfWeek(phases, w);
      counters[ph] = counters[ph] || { T: 0, I: 0 };
      // allures : on interpole le VDOT vers la cible (réestimé toutes les 4 semaines dans la vraie appli)
      const vd = vdotNow + (goal.vdotTarget - vdotNow) * Math.min(1, Math.floor(w / 4) * 4 / weeks);
      const p = paces(vd);
      const days = profile.days.slice().sort((a, b) => a - b);
      const nQ = ph === 'base' ? 1 : (profile.freq >= 4 && !vols[w].recovery ? 2 : 1);
      const qDays = placeQuality(days, profile.longDay, nQ);
      const sessions = {};
      const lastWeek = w === weeks - 1;
      const raceDay = 6;
      let kmLeft = vols[w].km;
      // sortie longue
      const longKm = Math.min(vols[w].km * 0.3, profile.maxMin / ((p.E[0] + p.E[1]) / 2));
      if (!lastWeek) { sessions[profile.longDay] = SESSIONS.long(p, Math.max(8, longKm), ph, goal.distance); kmLeft -= sessionKm(sessions[profile.longDay]); }
      // séances de qualité : alterner seuil et fractionné
      qDays.forEach((d, i) => {
        if (lastWeek && i > 0) return;
        const useI = ph === 'dev' ? i === 1 || (nQ === 1 && w % 2 === 1) : ph === 'taper' && i === 0 && goal.distance === '5k';
        const s = useI ? SESSIONS.intervals(p, counters[ph].I++, ph) : SESSIONS.tempo(p, counters[ph].T++, ph);
        sessions[d] = s; kmLeft -= sessionKm(s);
      });
      if (lastWeek) sessions[raceDay] = SESSIONS.race(p, goal.distance, goal.time);
      // footings
      const rest = days.filter(d => !(d in sessions) && !(lastWeek && d >= 5));
      rest.forEach((d, i) => {
        const km = Math.max(5, kmLeft / (rest.length - i));
        sessions[d] = (i === 0 && ph !== 'taper') ? SESSIONS.strides(p, km) : SESSIONS.easy(p, km);
        kmLeft -= sessionKm(sessions[d]);
      });
      // garde-fou 80/20 : si l'intensité dépasse 20 %, on retire une répétition
      for (const d of Object.keys(sessions)) enforce8020(sessions, d);
      const list = [];
      for (let d = 0; d < 7; d++) {
        const date = addDays(monday, w * 7 + d);
        list.push(sessions[d] ? Object.assign({ id: 'w' + w + 'd' + d, date: iso(date), day: d }, sessions[d], { km: sessionKm(sessions[d]), min: sessionMin(sessions[d]) })
                              : { id: 'w' + w + 'd' + d, date: iso(date), day: d, type: 'rest', title: 'Repos', short: 'Repos', blocks: [], km: 0, min: 0 });
      }
      out.push({ index: w, phase: ph, km: list.reduce((a, s) => a + s.km, 0), plannedKm: vols[w].km, recovery: vols[w].recovery, taper: !!vols[w].taper, vdot: vd, sessions: list });
    }
    return { phases, weeks: out, goal, createdAt: iso(startDate) };
  }

  function enforce8020(sessions, d) {
    const all = Object.values(sessions);
    const tot = all.reduce((a, s) => a + sessionMin(s), 0);
    let hard = all.reduce((a, s) => a + hardMin(s), 0);
    const s = sessions[d];
    while (s.type === 'quality' && hard / tot > 0.2 && s.blocks.filter(b => b.kind === 'T' || b.kind === 'I').length > 2) {
      const i = s.blocks.map(b => b.kind).lastIndexOf(s.key);
      hard -= s.blocks[i].dur;
      s.blocks.splice(i - 1, 2);
      const n = s.blocks.filter(b => b.kind === s.key).length, m = s.blocks.find(b => b.kind === s.key).dur;
      s.blocks.filter(b => b.kind === s.key).forEach((b, k) => b.label = (k + 1) + '/' + n);
      s.title = (s.key === 'T' ? 'Seuil ' : 'Fractionné ') + n + '×' + m + '′';
      s.short = (s.key === 'T' ? 'Seuil ' : 'VMA ') + n + '×' + m + '′';
    }
  }

  /* ---------- Forme du jour (garde-fou 5) ---------- */
  function readiness(days, idx) {
    const today = days[idx];
    const win = days.slice(Math.max(0, idx - 28), idx);
    const mean = win.reduce((a, d) => a + d.hrv, 0) / win.length;
    const sd = Math.sqrt(win.reduce((a, d) => a + (d.hrv - mean) ** 2, 0) / win.length) || 1;
    const sleep7 = days.slice(Math.max(0, idx - 7), idx).reduce((a, d) => a + d.sleep, 0) / 7;
    const atl = days.slice(Math.max(0, idx - 7), idx).reduce((a, d) => a + (d.load || 0), 0) / 7;
    const ctl = win.reduce((a, d) => a + (d.load || 0), 0) / Math.max(1, win.length);
    const ratio = ctl ? atl / ctl : 1;
    const z = (today.hrv - mean) / sd;
    let verdict = 'pret', reason = 'HRV, sommeil et charge dans ta normale.';
    if (today.pain) { verdict = 'repos'; reason = 'Douleur signalée : pas d’intensité tant qu’elle persiste.'; }
    else if (z < -2 || today.sleep < 5) { verdict = 'repos'; reason = (today.sleep < 5 ? 'Nuit de ' + fmtH(today.sleep) : 'HRV très basse (' + Math.round(today.hrv) + ' ms pour ' + Math.round(mean) + ')') + ' : récupération aujourd’hui.'; }
    else if (z < -1 || today.sleep < 6.3 || ratio > 1.3) {
      verdict = 'prudence';
      reason = z < -1 ? 'HRV sous ta normale (' + Math.round(today.hrv) + ' ms pour ' + Math.round(mean) + ') : intensité retirée.'
             : today.sleep < 6.3 ? 'Nuit courte (' + fmtH(today.sleep) + ') : intensité retirée.'
             : 'Charge des 7 derniers jours élevée (×' + ratio.toFixed(2) + ') : intensité retirée.';
    }
    return { verdict, reason, hrv: today.hrv, hrvMean: mean, hrvZ: z, sleep: today.sleep, sleep7, ratio, rhr: today.rhr };
  }
  const fmtH = h => Math.floor(h) + ' h ' + String(Math.round((h % 1) * 60)).padStart(2, '0');

  /* Adapte la séance du jour selon le verdict (garde-fous 4 et 5) */
  function adaptSession(s, r, p) {
    if (!s || s.type === 'rest' || s.type === 'race') return null;
    if (r.verdict === 'pret') return null;
    if (r.verdict === 'repos') {
      const after = { type: 'rest', title: 'Repos', short: 'Repos', blocks: [], km: 0, min: 0, key: undefined };
      return { before: s, after: Object.assign({}, s, after, { adapted: true }), reason: r.reason + (/Douleur/.test(r.reason) ? '' : ' Si tu as envie de bouger : 20 à 30 min de marche ou de vélo tranquille.') };
    }
    if (s.type === 'quality') {
      const e = SESSIONS.easy(p, s.km * 0.85);
      return { before: s, after: Object.assign({}, s, e, { km: sessionKm(e), min: sessionMin(e), adapted: true }), reason: r.reason };
    }
    if (s.type === 'long') {
      const l = SESSIONS.long(p, s.km * 0.75, 'base');
      return { before: s, after: Object.assign({}, s, l, { km: sessionKm(l), min: sessionMin(l), adapted: true }), reason: r.reason + ' Sortie longue raccourcie de 25 %.' };
    }
    return null;
  }

  /* Garde-fou 3 appliqué à un déplacement de séance */
  function canMove(week, fromDay, toDay) {
    const s = week.sessions[fromDay];
    if (week.sessions[toDay].type !== 'rest') return { ok: false, why: 'Il y a déjà « ' + week.sessions[toDay].title + ' » ce jour-là.' };
    if (isHard(s)) {
      for (const n of [toDay - 1, toDay + 1]) {
        if (n < 0 || n > 6 || n === fromDay) continue;
        if (isHard(week.sessions[n])) return { ok: false, why: 'Deux séances intenses d’affilée : ' + s.title + ' collerait à ' + week.sessions[n].title + '.' };
      }
    }
    return { ok: true };
  }

  /* ---------- Bilan de séance ---------- */
  const ZONE_NAMES = ['Z1', 'Z2', 'Z3', 'Z4', 'Z5'];
  function review(planned, actual) {
    const rows = planned.blocks.map((b, i) => {
      const a = actual.blocks[i];
      const target = Array.isArray(b.pace) ? (b.pace[0] + b.pace[1]) / 2 : b.pace;
      const lo = Array.isArray(b.pace) ? b.pace[0] : b.pace - 4 / 60, hi = Array.isArray(b.pace) ? b.pace[1] : b.pace + 4 / 60;
      const status = !b.pace ? 'ok' : a.pace < lo ? 'fast' : a.pace > hi ? 'slow' : 'ok';
      return { plan: b, act: a, target, status, diff: b.pace ? Math.round((a.pace - target) * 60) : 0 };
    });
    const work = rows.filter(r => ['T', 'I', 'M', 'R'].includes(r.plan.kind));
    const easy = rows.filter(r => r.plan.kind === 'E' || r.plan.kind === 'REC');
    const lines = [];
    if (work.length) {
      const avg = work.reduce((a, r) => a + r.act.pace, 0) / work.length;
      const tgt = work[0].target, d = Math.round((avg - tgt) * 60);
      lines.push(work[0].plan.kind === 'T' ? 'Seuil' : 'Fractions');
      lines[0] = lines[0] + ' à ' + fmtPace(avg) + ' de moyenne pour ' + fmtPace(tgt) + ' visé : ' + (Math.abs(d) <= 4 ? 'dans la fourchette.' : Math.abs(d) + ' s/km trop ' + (d < 0 ? 'vite. Vise la régularité, pas la vitesse.' : 'lent. À surveiller sur la prochaine.'));
      const drift = work[work.length - 1].act.hr - work[0].act.hr;
      lines.push('Dérive cardiaque de ' + drift + ' bpm entre la première et la dernière répétition' + (drift > 8 ? ' : fatigue en fin de séance.' : ' : effort tenu.'));
    }
    const fastEasy = easy.filter(r => r.status === 'fast').length;
    lines.push(fastEasy ? fastEasy + ' bloc' + (fastEasy > 1 ? 's' : '') + ' facile' + (fastEasy > 1 ? 's' : '') + ' trop rapide' + (fastEasy > 1 ? 's' : '') + '. Le facile doit rester facile : c’est 80 % du plan.' : 'Parties faciles dans la zone visée.');
    if (!work.length) lines.unshift('Footing tenu à ' + fmtPace(actual.avgPace) + ' /km, FC moyenne ' + actual.avgHr + ' bpm.');
    const impact = rows.some(r => r.status === 'slow' && ['T', 'I'].includes(r.plan.kind)) ? 'La prochaine séance de qualité garde les mêmes allures.' : 'Aucun changement sur le plan.';
    return { rows, lines: lines.slice(0, 3), impact, zones: actual.zones };
  }

  /* ---------- Dates ---------- */
  function mondayOf(d) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
  function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function parseIso(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }

  root.Engine = { vdotFromPerf, predictTime, paces, fmtPace, fmtTime, fmtH, DIST, DAYS, proposeGoal, buildPlan, phasesFor, readiness, adaptSession, canMove, review, sessionKm, sessionMin, isHard, mondayOf, addDays, iso, parseIso, SESSIONS };
})(typeof window !== 'undefined' ? window : globalThis);
