// Koppeling tussen de planner (pure logica) en de opslag.
import * as store from '../store.js';
import { targets } from './calc.js';
import { generateWeek, recipeIds, swapMeal, setFree, recipeById, officeBreakfasts, DEFAULT_FOOD_SETTINGS, PLAN_VERSION } from './planner.js';
import { addDays, mondayOf, today } from '../dates.js';
import { trainingDatesBetween } from '../training/training-store.js';

function trainingDates(monday) {
  return trainingDatesBetween(monday, addDays(monday, 6));
}

export function foodSettings() {
  return { ...DEFAULT_FOOD_SETTINGS, ...store.get().food };
}

export function currentTargets() {
  const p = store.get().profile;
  return p ? targets(p, today()) : null;
}

export function planFor(monday) {
  return store.get().plans[monday] || null;
}

/** Recepten van de twee vorige weken (komen minder snel terug). */
const recent = (monday) => [-7, -14].flatMap((d) => { const p = planFor(addDays(monday, d)); return p ? recipeIds(p) : []; });

/** Verwijst het plan enkel naar recepten die nog bestaan? */
const valid = (plan) => Object.values(plan.days).every((d) => Object.values(d).every((e) => e.office || e.free || recipeById(e.recipe)));

/**
 * Geeft het plan van die week; maakt het aan als het nog niet bestaat. Plannen van deze en volgende weken
 * van een oudere plannerversie (of met verwijderde recepten) worden opnieuw gemaakt; afgevinkte maaltijden blijven.
 */
export function ensurePlan(monday) {
  const existing = planFor(monday);
  if (existing && valid(existing) && monday < mondayOf(today())) return existing;
  if (existing && valid(existing) && existing.v === PLAN_VERSION) {
    if (existing.lunchbox) return existing;
    // kantoordagen kregen boterhammen om mee te nemen: enkel het ontbijt aanpassen, de rest blijft
    const plan = officeBreakfasts(existing, foodSettings());
    store.update((s) => { s.plans[monday] = plan; });
    return plan;
  }
  const t = currentTargets();
  if (!t) return null;
  const avoid = recent(monday);
  const plan = generateWeek(monday, foodSettings(), t, { avoid, trainingDates: trainingDates(monday) });
  store.update((s) => {
    s.plans[monday] = plan;
    if (existing) delete s.shopping[monday];
  });
  return plan;
}

/** Maakt een nieuw plan voor die week (andere recepten). Afgevinkte maaltijden blijven gelogd. */
export function regeneratePlan(monday) {
  const t = currentTargets();
  const old = planFor(monday);
  const avoid = [...recent(monday), ...(old ? recipeIds(old) : [])];
  const plan = generateWeek(monday, foodSettings(), t, { seed: (old?.seed ?? 0) + 1, avoid, trainingDates: trainingDates(monday) });
  store.update((s) => {
    s.plans[monday] = plan;
    delete s.shopping[monday];
  });
  return plan;
}

/** Maaltijd vrij maken of terug in het menu zetten. */
export function toggleFree(monday, date, slot, free) {
  store.update((s) => { s.plans[monday] = setFree(planFor(monday), date, slot, free, foodSettings()); });
}

export function swap(monday, date, slot) {
  const plan = planFor(monday);
  const next = swapMeal(plan, date, slot, foodSettings(), currentTargets());
  store.update((s) => { s.plans[monday] = next; });
  return next;
}

export function dayLog(date) {
  return store.get().log[date] || {};
}

function withLog(date, fn) {
  store.update((s) => {
    const l = s.log[date] || {};
    fn(l);
    s.log[date] = l;
  });
}

export function toggleEaten(date, slot) {
  withLog(date, (l) => {
    l.eaten = l.eaten || {};
    if (l.eaten[slot]) delete l.eaten[slot]; else l.eaten[slot] = true;
  });
}

export function setOffice(date, optionId) {
  withLog(date, (l) => {
    l.office = optionId;
    l.eaten = { ...(l.eaten || {}), middag: true };
  });
}

/** Iets anders gegeten; met `slot` hoort het bij een vrije maaltijd (die dan afgevinkt wordt). */
export function addExtra(date, extra, slot) {
  const kcal = Number(String(extra.kcal).replace(',', '.'));
  if (!extra.name?.trim()) throw new Error('Geef een naam in.');
  if (!(kcal > 0 && kcal < 5000)) throw new Error('Geef een geldig aantal kcal in.');
  const num = (v) => Math.round(Number(String(v || 0).replace(',', '.')) || 0);
  const x = { name: extra.name.trim(), kcal: Math.round(kcal), p: num(extra.p), c: num(extra.c), f: num(extra.f) };
  withLog(date, (l) => {
    l.extras = [...(l.extras || []), slot ? { ...x, slot } : x];
    if (slot) l.eaten = { ...(l.eaten || {}), [slot]: true };
  });
}

export function removeExtra(date, index) {
  withLog(date, (l) => {
    const { slot } = l.extras?.[index] || {};
    l.extras = (l.extras || []).filter((_, i) => i !== index);
    if (slot && !l.extras.some((x) => x.slot === slot)) delete l.eaten?.[slot];
  });
}

export function toggleShopping(monday, key) {
  store.update((s) => {
    const m = s.shopping[monday] || {};
    if (m[key]) delete m[key]; else m[key] = true;
    s.shopping[monday] = m;
  });
}

/** Plannen vanaf deze week opnieuw maken (na het wijzigen van profiel of voorkeuren). */
export function replanFromThisWeek(monday) {
  store.update((s) => {
    for (const key of Object.keys(s.plans)) if (key >= monday) delete s.plans[key];
  });
  ensurePlan(monday);
}
