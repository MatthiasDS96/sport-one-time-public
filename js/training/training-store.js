// Koppeling tussen de trainingslogica en de opslag.
//
// state.training = {
//   level: 'BEGINNER' | 'INTERMEDIATE', equipment: [...], days: [0, 2, 4], cardio: [1, 3, 5] (cardiodagen),
//   plan: { start, created, days: [{ date, week, phase, type, workout, finisher }] },
//   levels: { CHAIN: { code, band?, steps? } },
//   replace: { code: andere code } (oefeningen die je altijd vervangt), gear: 2 = rugzak, flessen en lusbanden toegevoegd
//   sessions: { datum: { workout, title, status, started, ended, durationMin, rpe, notes, sets: [...], skipped?: [...], kcal? (cardio) } },
//   activities: [{ id, date, type, intensity, minutes, kcal, replaces }],
//   complaints: [{ id, kind, area?, date, until }] (spierpijn, verrekt, ziek; zie complaints.js)
// }
import * as store from '../store.js';
import { initialLevels, byCode, hasEquipment } from './catalog.js';
import {
  createPlan, replanFrom, keepSwaps, continueFrom, swapUpperLower, planEnd, LAYOUT, resolve, SWAP, plannedMainSets, doneMainSets, cardioBurn, evaluate, applySuggestion, workoutName, activityKcal,
} from './library.js';
import { today, addDays, mondayOf } from '../dates.js';
import { activeComplaints, adviceFor, lighter, newComplaint, REST_REASONS, EXCUSED } from './complaints.js';
import { pelvicStatus } from '../calm/calm.js';

const CARDIO_GEAR = ['CROSSTRAINER', 'TREADMILL', 'TRAMPOLINE'];
const HOME_GEAR = ['MINI_BAND', 'BACKPACK', 'BOTTLES'];

export const DEFAULT_TRAINING = {
  level: 'BEGINNER',
  equipment: ['BAND', 'DOOR_ANCHOR', 'PUNCHING_BAG', 'BENCH', ...HOME_GEAR, ...CARDIO_GEAR],
  days: [0, 2, 4],
  cardio: [1, 3, 5],
  gear: 2,
};

const DAYS_FOR_COUNT = { 1: [2], 2: [1, 4], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 3, 4, 5] };

export function training() {
  return store.get().training || null;
}

/** Zorgt dat er een trainingsplan is (ook voor wie al een profiel had van vóór het trainingsgedeelte). */
export function ensureTraining() {
  const s = store.get();
  if (!s.profile) return null;
  const t = s.training;
  const todayIso = today();
  if (t?.plan && planEnd(t.plan) >= todayIso) {
    if (!t.gear) { // rugzak, flessen en lusbanden (13/12/2026); uit te zetten in Profiel → Materiaal
      store.update((st) => { st.training.equipment = [...new Set([...st.training.equipment, ...HOME_GEAR])]; st.training.gear = 2; });
    }
    if (t.plan.layout !== LAYOUT) {
      store.update((st) => {
        const tr = st.training;
        if (!tr.cardio) { tr.cardio = DEFAULT_TRAINING.cardio; tr.equipment = [...new Set([...tr.equipment, ...CARDIO_GEAR])]; } // van vóór de cardio
        tr.plan = continueFrom(replanFrom(tr.plan, todayIso, tr.days, tr.cardio), tr.sessions, todayIso, tr.days.length);
      });
    }
    return store.get().training;
  }
  store.update((st) => {
    const base = st.training || {
      ...DEFAULT_TRAINING,
      days: DAYS_FOR_COUNT[st.profile.trainingDays] || DEFAULT_TRAINING.days,
      sessions: {}, activities: [],
    };
    base.levels = initialLevels(base.level, base.equipment, base.levels || {});
    base.cardio ??= DEFAULT_TRAINING.cardio;
    base.plan = createPlan(todayIso, base.days, base.cardio);
    st.training = base;
  });
  return store.get().training;
}

/** Instellingen wijzigen (dagen, niveau, materiaal). Dagen gewijzigd → vanaf vandaag opnieuw plannen. */
export function updateTrainingSettings({ days, level, equipment, cardio, pelvic }) {
  store.update((st) => {
    const t = st.training;
    const daysChanged = days && JSON.stringify([...days].sort()) !== JSON.stringify([...t.days].sort());
    if (days) {
      if (!days.length || days.length > 6) throw new Error('Kies 1 tot 6 trainingsdagen.');
      t.days = [...days].sort((a, b) => a - b);
      st.profile.trainingDays = t.days.length;
    }
    if (level) t.level = level;
    if (equipment) t.equipment = equipment;
    t.levels = initialLevels(t.level, t.equipment, level ? {} : t.levels);
    if (pelvic != null) t.pelvic = pelvic;
    if (cardio) t.cardio = [...cardio].sort((a, b) => a - b);
    if (daysChanged || cardio) {
      const plan = replanFrom(t.plan, today(), t.days, t.cardio);
      t.plan = daysChanged ? plan : keepSwaps(plan, t.plan, today());
    }
  });
}

/** Nieuw schema van 13 weken vanaf nu (geschiedenis blijft bewaard). */
export function restartPlan() {
  store.update((st) => { st.training.plan = createPlan(today(), st.training.days, st.training.cardio); });
}

export function dayOn(date) {
  return training()?.plan.days.find((d) => d.date === date) || null;
}

export function weekDays(monday) {
  const end = addDays(monday, 6);
  return (training()?.plan.days || []).filter((d) => d.date >= monday && d.date <= end);
}

export function trainingDatesBetween(from, to) {
  return (training()?.plan.days || []).filter((d) => d.date >= from && d.date <= to && d.type !== 'CARDIO').map((d) => d.date);
}

/** Boven-/onderdagen wisselen af tussen A en B (andere oefeningen), geteld over het hele schema. */
export function variantOf(plan, day) {
  if (!SWAP[day.workout]) return null;
  return plan.days.filter((d) => d.workout === day.workout && d.date < day.date).length % 2 ? 'B' : 'A';
}

export function resolveDay(day) {
  const t = training();
  return resolve({ ...day, variant: variantOf(t.plan, day) }, t.levels, t.equipment, t.replace);
}

/** Oefening altijd vervangen door een andere (null = terug naar de oorspronkelijke). */
export const setReplace = (code, other) => store.update((st) => {
  const r = { ...st.training.replace };
  if (other) r[code] = other; else delete r[code];
  st.training.replace = r;
});

export function sessionOn(date) {
  return training()?.sessions?.[date] || null;
}

export function activityReplacing(date) {
  return (training()?.activities || []).find((a) => a.replaces === date) || null;
}

/**
 * 'done' | 'partial' | 'skipped' | 'substituted' | 'missed' | 'planned' | null (geen training)
 * | 'optional' (cardio gemist of overgeslagen: cardio is optioneel en telt dan niet mee)
 * | 'rested' (overgeslagen door ziekte of een klacht: telt niet als gemist)
 */
export function statusOn(date) {
  const day = dayOn(date);
  if (!day) return null;
  if (activityReplacing(date)) return 'substituted';
  const s = sessionOn(date);
  if (s?.status === 'SKIPPED' && REST_REASONS.includes(s.notes)) return 'rested';
  const st = s ? { COMPLETED: 'done', PARTIAL: 'partial', SKIPPED: 'skipped' }[s.status] || 'done' : date < today() ? 'missed' : 'planned';
  return day.type === 'CARDIO' && (st === 'missed' || st === 'skipped') ? 'optional' : st;
}

/** Training nog te doen (gepland, gemist, overgeslagen of optioneel)? */
export const isOpen = (status) => ['planned', 'missed', 'skipped', 'optional', 'rested'].includes(status);
/** Telt als gedaan (ook deels of vervangen door een andere sport)? */
export const isDone = (status) => status === 'done' || status === 'partial' || status === 'substituted';
/** Telt niet als gemist: cardio niet gedaan, of rust door ziekte of een klacht. */
export const isExcused = (status) => EXCUSED.includes(status);
/** Telt mee in "x/y deze week": krachttrainingen (niet bij rust door een klacht), cardio enkel als je ze deed. */
export const counts = (day) => { const st = statusOn(day.date); return day.type === 'CARDIO' ? isDone(st) : st !== 'rested'; };

/**
 * Bewaart een uitgevoerde training.
 * @param r { date, workout, started, ended, rpe, notes, sets: [{ code, block, set, value, targetMax, band, steps }],
 *   skipped?: [{ code, block, reason, sets }] }  (reason = sleutel uit SKIP_REASONS)
 */
export function saveSession(r) {
  if (r.rpe != null && (r.rpe < 1 || r.rpe > 10)) throw new Error('Zwaarte moet tussen 1 en 10 liggen.');
  const day = dayOn(r.date);
  const w = day ? resolveDay(day) : null;
  const main = w ? doneMainSets(w, r.sets) : 0;
  const planned = w ? plannedMainSets(w) : 0;
  const durationMin = r.started && r.ended ? Math.max(1, Math.round((new Date(r.ended) - new Date(r.started)) / 60000)) : 0;
  store.update((st) => {
    st.training.sessions[r.date] = {
      workout: r.workout, title: workoutName(r.workout), status: main >= planned ? 'COMPLETED' : 'PARTIAL',
      started: r.started, ended: r.ended, durationMin, rpe: r.rpe ?? null, notes: r.notes?.trim() || null, sets: r.sets,
      ...(r.skipped?.length ? { skipped: r.skipped } : {}), ...burn(day, w, r.sets),
    };
  });
  const t = training();
  return evaluate(r.date, t.sessions, t.levels, t.equipment);
}

/** Records van die training (vergeleken met de trainingen ervoor). */
export function recordsOn(date) {
  const t = training();
  if (!t.sessions[date]?.sets?.length) return [];
  const before = Object.fromEntries(Object.entries(t.sessions).filter(([d]) => d <= date));
  return evaluate(date, before, t.levels, t.equipment).records;
}

/** Training afsluiten zonder sets: afgevinkt of overgeslagen. */
function closeDay(date, status, notes) {
  const day = dayOn(date);
  const extra = status === 'COMPLETED' ? burn(day, resolveDay(day), null) : {};
  store.update((st) => { st.training.sessions[date] = { workout: day.workout, title: workoutName(day.workout), status, notes, sets: [], ...extra }; });
}
export const markDone = (date) => closeDay(date, 'COMPLETED', 'Afgevinkt zonder details');
export const skip = (date, reason) => closeDay(date, 'SKIPPED', reason || null);

export function undo(date) {
  store.update((st) => {
    delete st.training.sessions[date];
    st.training.activities = st.training.activities.map((a) => (a.replaces === date ? { ...a, replaces: null } : a));
  });
}

/** Verplaatst een training naar een vrije dag in dezelfde week (vandaag of later). */
export function freeDaysToMove(date) {
  const monday = mondayOf(date);
  const taken = new Set(weekDays(monday).map((d) => d.date));
  const out = [];
  for (let i = 0; i < 7; i++) {
    const d = addDays(monday, i);
    if (d >= today() && !taken.has(d)) out.push(d);
  }
  return out;
}

export function moveDay(date, target) {
  if (!freeDaysToMove(date).includes(target)) {
    throw new Error('Je kan een training enkel verplaatsen naar een vrije dag van dezelfde week, vandaag of later.');
  }
  store.update((st) => {
    const d = st.training.plan.days.find((x) => x.date === date);
    d.date = target;
    st.training.plan.days.sort((a, b) => (a.date < b.date ? -1 : 1));
  });
}

/** Boven- en onderlichaam wisselen (vandaag of later, nog niet gedaan); de trainingen erna schuiven mee. */
export function swapDay(date) {
  if (date < today() || !isOpen(statusOn(date))) throw new Error('Enkel een geplande training van vandaag of later kan je wisselen.');
  store.update((st) => { st.training.plan = swapUpperLower(st.training.plan, date, st.training.days.length); });
}

export function applyProgress(suggestion) {
  store.update((st) => { st.training.levels = applySuggestion(st.training.levels, suggestion); });
}

export function setLevel(code) {
  const ex = byCode(code);
  const t = training();
  if (!ex.chain) throw new Error(`${ex.name} hoort niet bij een progressieketen.`);
  if (!hasEquipment(ex, t.equipment)) throw new Error(`Je hebt niet het nodige materiaal voor ${ex.name}.`);
  store.update((st) => {
    const cur = st.training.levels[ex.chain] || {};
    st.training.levels[ex.chain] = ex.band ? { code, band: cur.band || 'LIGHT', steps: cur.steps ?? 1 } : { code };
  });
}

export function setBand(chain, band, steps) {
  if (steps < 0 || steps > 10) throw new Error('Aantal stappen van de deur moet tussen 0 en 10 liggen.');
  store.update((st) => { st.training.levels[chain] = { ...st.training.levels[chain], band, steps }; });
}

/** Andere sport. Op een geplande trainingsdag (nog niet gedaan) vervangt ze de training. */
export function addActivity({ date, type, intensity, minutes, replace = true }) {
  const min = Number(minutes);
  if (!(min > 0 && min <= 600)) throw new Error('Geef een duur tussen 1 en 600 minuten in.');
  const weight = store.get().profile.weight;
  const kcal = activityKcal(type, intensity, min, weight);
  const replaces = replace && isOpen(statusOn(date)) ? date : null;
  store.update((st) => {
    if (replaces) delete st.training.sessions[date];
    st.training.activities.push({ id: Date.now(), date, type, intensity, minutes: min, kcal, replaces });
  });
  return { kcal, replaced: !!replaces };
}

export function activitiesOn(date) {
  return (training()?.activities || []).filter((a) => a.date === date);
}

export function removeActivity(id) {
  store.update((st) => { st.training.activities = st.training.activities.filter((a) => a.id !== id); });
}

/** Reeks: aantal opeenvolgende geplande trainingen (tot vandaag) die gedaan of vervangen zijn. */
export function streak() {
  const t = training();
  if (!t) return 0;
  const past = t.plan.days.filter((d) => d.date <= today()).reverse();
  let n = 0;
  for (const d of past) {
    const s = statusOn(d.date);
    if (isDone(s)) n++;
    else if (s === 'planned' || isExcused(s)) continue; // vandaag nog niet gedaan, cardio niet gedaan of rust door klacht
    else break;
  }
  return n;
}

/** Verbranding van een cardiodag ({ kcal } om in de sessie te bewaren); sets = null → volledig gedaan. */
const burn = (day, w, sets) => (day?.type === 'CARDIO' ? { kcal: cardioBurn(w, sets, store.get().profile.weight).kcal } : {});

/** Extra beweging voor je eetbudget: andere sporten + cardiotrainingen. */
export function movementOn(date) {
  const kcal = sessionOn(date)?.kcal;
  return [...activitiesOn(date), ...(kcal ? [{ kcal, replaces: null }] : [])];
}

// ---------------------------------------------------------------- klachten
/** Klachten die op `date` gelden, ook de bekkenbodem (rustdagen of rustig heropbouwen). */
export function complaintsOn(date = today()) {
  const s = store.get();
  return activeComplaints(s.training?.complaints, date, pelvicStatus(s.calm || [], date, s.pelvicRest));
}

/** Klacht aanduiden (zelfde soort + plek vervangt de vorige). */
export function addComplaint(kind, area = null, date = today()) {
  const c = newComplaint(kind, area, date);
  store.update((st) => { st.training.complaints = [...(st.training.complaints || []).filter((x) => x.id !== c.id && x.until >= date), c]; });
}

/** "Weer goed": de klacht geldt niet meer vanaf vandaag. */
export const endComplaint = (id) => store.update((st) => {
  st.training.complaints = (st.training.complaints || []).filter((x) => x.id !== id);
});

/** Training met advies per oefening (item.advice); lichter = 1 set minder (enkel oefeningen met sets). */
export function withAdvice(w, date) {
  const cs = complaintsOn(date);
  if (!cs.length) return w;
  return { ...w, items: w.items.map((it) => {
    const advice = adviceFor(it.exercise, cs);
    if (!advice) return it;
    const light = advice.effect === 'light' && it.work == null && it.sets > 1;
    return { ...(light ? lighter(it) : it), advice };
  }) };
}
