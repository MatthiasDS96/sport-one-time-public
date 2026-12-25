// Koppeling tussen cheatdays/vakantie en de opslag: `log[datum].cheat` en `vacations` [{ from, to, weeks? (al opgeschoven) }].
import * as store from './store.js';
import { vacationOn } from './breaks.js';
import { addDays, today } from './dates.js';

export const vacations = () => store.get().vacations || [];
export const vacation = (date) => vacationOn(vacations(), date);
export const isCheat = (date) => !!store.get().log[date]?.cheat && !vacation(date);

/** Cheatday aan of uit voor `n` dagen vanaf `date`; wat je al ingaf, blijft bewaard. */
export function setCheat(date, on, n = 1) {
  store.update((s) => {
    for (let i = 0; i < n; i++) {
      const d = addDays(date, i), l = s.log[d] || {};
      if (on) l.cheat = true; else delete l.cheat;
      s.log[d] = l;
    }
  });
}

/** Vakantie bewaren; `old` = de vakantie die je aanpast. */
export function saveVacation(from, to, old) {
  if (!from || !to) throw new Error('Geef twee geldige datums in (dd/mm/jjjj).');
  if (to < from) throw new Error('De laatste dag moet na de eerste dag vallen.');
  const rest = vacations().filter((v) => v.from !== old?.from);
  if (rest.some((v) => v.from <= to && from <= v.to)) throw new Error('In die periode staat al een vakantie.');
  store.update((s) => { s.vacations = [...rest, { ...old, from, to }].sort((a, b) => (a.from < b.from ? -1 : 1)); });
}

export const removeVacation = (v) => store.update((s) => { s.vacations = s.vacations.filter((x) => x.from !== v.from); });

/** "Ik ben terug": vandaag telt weer gewoon mee. */
export const endVacation = (v) => (v.from < today() ? saveVacation(v.from, addDays(today(), -1), v) : removeVacation(v));
