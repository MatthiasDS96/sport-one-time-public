// Cheatdays (eten niet bijhouden, ruime schatting) en vakantie (niets bijhouden, daarna fris starten): pure logica.
import { addDays, parse } from './dates.js';

/** Ruime schatting van een cheatday: hapjes, groot hoofdgerecht, dessert en alcohol. */
export const CHEAT = { name: 'Cheatday (ruime schatting)', cheat: true, kcal: 4000, p: 80, c: 380, f: 160 };
export const REPAY = 200;      // hoogstens zoveel kcal per dag minder na een cheatday
export const REPAY_DAYS = 14;  // zoveel dagen na de laatste cheatday, de rest laat je los

/** Vakantie ({ from, to }) waar `date` in valt, of undefined. */
export const vacationOn = (list = [], date) => list.find((v) => v.from <= date && date <= v.to);

/** Weken dat het trainingsschema opschuift door een vakantie (3 dagen of minder: niet). */
export const pausedWeeks = (v) => Math.round((Math.round((parse(v.to) - parse(v.from)) / 86400000) + 1) / 7);

/**
 * Kcal die er op `date` van het dagdoel afgaan door eerdere cheatdays. Meerdere cheatdays tellen op; een vakantie wist alles.
 * @param isCheat, isAway (datum) → bool  @param kcal gewoon dagdoel  @param step hoogstens zoveel per dag
 */
export function repayOn(date, isCheat, isAway, kcal, step = REPAY) {
  if (isCheat(date) || isAway(date)) return 0;
  let debt = 0, left = 0;
  for (let d = addDays(date, -60); d < date; d = addDays(d, 1)) {
    if (isAway(d)) debt = 0;
    else if (isCheat(d)) { debt += Math.max(0, CHEAT.kcal - kcal); left = REPAY_DAYS; }
    else if (debt) { left--; debt = left ? Math.max(0, debt - step) : 0; }
  }
  return Math.min(step, debt);
}
