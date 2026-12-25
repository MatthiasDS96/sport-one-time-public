// Cheatday en vakantie: kaart op Vandaag en Eten, knop om ze aan te duiden, vakanties in Profiel.
import { h, icon, nl, sheet, choiceSheet, submit, toast, dateInput, fact } from '../ui.js';
import * as bs from '../breaks-store.js';
import { CHEAT, REPAY, REPAY_DAYS } from '../breaks.js';
import { addDays, fromBelgian, toBelgian, longDate, shortDate, today } from '../dates.js';

/** Kaart op een cheatday of vakantiedag (i.p.v. het eten van die dag), anders null. */
export function breakCard(date, rerender) {
  const v = bs.vacation(date);
  if (v) {
    const now = v.from <= today() && today() <= v.to;
    return h('div', { class: 'card tip' }, h('h2', {}, 'Vakantie'),
      h('p', {}, `Tot en met ${longDate(v.to)}. Je hoeft niets in te geven, geen eten en geen sport.`),
      h('p', { class: 'small muted' }, 'Daarna start je fris: er wordt niets verrekend, trainingen tellen niet als gemist en je schema gaat verder waar je zat.'),
      h('div', { class: 'btn-row' },
        now ? h('button', { class: 'btn ghost', onclick: () => { bs.endVacation(v); toast('Welkom terug'); rerender(); } }, icon('check'), 'Ik ben terug') : null,
        h('button', { class: 'btn ghost', onclick: () => vacationSheet(date, rerender, v) }, 'Aanpassen')));
  }
  if (!bs.isCheat(date)) return null;
  return h('div', { class: 'card tip' }, h('h2', {}, 'Cheatday'),
    h('p', {}, `Geniet ervan, je hoeft geen eten in te geven. Deze dag telt als ± ${nl(CHEAT.kcal)} kcal en ${CHEAT.p} g eiwit (ruime schatting).`),
    h('p', { class: 'small muted' }, `Daarna ligt je dagdoel tot ${REPAY} kcal lager, hoogstens ${REPAY_DAYS} dagen. Wat dan nog overblijft, laat je los. Gewoon blijven trainen.`),
    h('button', { class: 'btn ghost wide', onclick: () => { bs.setCheat(date, false); toast('Je kan weer eten ingeven'); rerender(); } }, 'Toch eten ingeven'));
}

/** Knop bij het eten van een gewone dag. */
export const breakButton = (date, rerender) => h('button', { class: 'btn ghost wide', onclick: () => breakSheet(date, rerender) }, icon('leaf'), 'Cheatday of vakantie');

function breakSheet(date, rerender) {
  const cheat = (n) => ({ title: n === 1 ? 'Cheatday' : `${n} cheatdays na elkaar`,
    sub: n === 1 ? `Enkel ${longDate(date)}` : `${shortDate(date)} t.e.m. ${shortDate(addDays(date, n - 1))}`,
    onClick: () => { bs.setCheat(date, true, n); toast(n === 1 ? 'Cheatday, geniet ervan' : `${n} cheatdays aangeduid`); rerender(); } });
  choiceSheet('Eten niet bijhouden', [...[1, 2, 3, 4, 5].map(cheat),
    { title: 'Vakantie', sub: 'Geen eten en geen trainingen, daarna fris starten', onClick: () => setTimeout(() => vacationSheet(date, rerender), 300) }]);
}

/** Vakantie plannen of aanpassen (`v`). */
function vacationSheet(date, rerender, v) {
  const from = dateInput(toBelgian(v?.from || date)), to = dateInput(toBelgian(v?.to));
  const err = h('div', { class: 'error' });
  const done = (msg) => { close(); toast(msg); rerender(); };
  const close = sheet('Vakantie', h('div', { class: 'form' },
    h('label', {}, 'Eerste dag', from), h('label', {}, 'Laatste dag', to),
    h('p', { class: 'small muted' }, 'Ben je vroeger terug? Tik dan op Vandaag op "Ik ben terug".'),
    err, submit('Bewaren', err, () => { bs.saveVacation(fromBelgian(from.value), fromBelgian(to.value), v); done('Vakantie bewaard'); }),
    v ? h('button', { class: 'btn ghost wide', onclick: () => { bs.removeVacation(v); done('Vakantie verwijderd'); } }, 'Verwijderen') : null));
}

/** Profiel: vakanties van nu en later. */
export function vacationCard(rerender) {
  const list = bs.vacations().filter((v) => v.to >= today());
  return h('div', { class: 'card' }, h('h2', {}, 'Vakantie'),
    h('p', { class: 'small muted' }, 'Tijdens je vakantie geef je niets in. Daarna start je fris en gaat je trainingsschema verder waar je zat.'),
    list.map((v) => fact(`${toBelgian(v.from)} – ${toBelgian(v.to)}`, h('button', { class: 'btn ghost small', onclick: () => vacationSheet(v.from, rerender, v) }, 'Aanpassen'))),
    h('button', { class: 'btn ghost wide', onclick: () => vacationSheet(today(), rerender) }, icon('plus'), 'Vakantie plannen'));
}
