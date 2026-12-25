import { h, icon, nl, kcalP, kindArt, toast, titleHead, weekName, dayStrip, SWIPE_HINT, actionTile, tileGrid, choiceSheet } from '../ui.js';
import * as fs from '../nutrition/food-store.js';
import * as store from '../store.js';
import { SLOTS, SLOT_LABELS, recipeById, dayTotals, prepSessions, entryMacros, freeCount, familyOption, officeOption, shoppingTrips, FREE_KCAL } from '../nutrition/planner.js';
import { mondayOf, addDays, dayName, dayIndex, shortDate, today } from '../dates.js';
import { recipeLink, kindOf } from './recipes.js';
import { RECIPES } from '../data/recipes.js';
import { row, prepTile, prepToday } from './today.js';
import { renderFreeWeek, recipeSheet } from './free.js';
import { breakCard } from './breaks.js';

/** Voorbije week waarvoor nooit een menu gemaakt werd. */
export const noMenu = () => h('div', { class: 'card muted' }, 'Geen weekmenu voor deze week.');

/** Eten: één dag van het weekmenu met wisselknoppen, koken en boodschappen; `dateParam` = maandag of een dag. */
export function renderWeek(rerender, dateParam) {
  if (fs.isFree()) return renderFreeWeek(rerender, dateParam);
  const thisMonday = mondayOf(today());
  const date = dateParam || today(), monday = mondayOf(date);
  const plan = fs.homePlan(monday); // zonder vakantiedagen
  const page = h('div', { class: 'page' },
    titleHead(weekName(monday, thisMonday), null,
      plan ? h('button', { class: 'icon-btn', 'aria-label': 'Ander menu', onclick: () => menuSheet(monday, rerender) }, icon('swap')) : null,
      h('a', { class: 'icon-btn', href: '#/recepten', 'aria-label': 'Recepten' }, icon('book'))));
  if (!plan) { page.append(dayStrip('week', date, () => ''), noMenu()); return page; }
  const sessions = prepSessions(plan);
  const cookDate = (s) => addDays(monday, s.when === 'zondag' ? -1 : 2);
  const cookDays = [...sessions.map(cookDate), addDays(monday, 6)]; // zondag: koken voor de week erna
  const tot = dayTotals(plan, date, fs.dayLog(date)).planned;
  // de kookbeurt van die dag, anders de eerstvolgende (of laatste) van deze week
  const week = sessions.find((s) => cookDate(s) >= date) || sessions.at(-1);
  const prep = prepToday(date) || (week && { ...week, monday });
  const cooksToday = prep && (prep.when === 'zondag' ? addDays(prep.monday, -1) : addDays(prep.monday, 2)) === today();
  const checked = store.get().shopping[monday] || {};
  const todo = shoppingTrips(plan).flatMap((list, i) => list.groups.flatMap((g) => g.items.filter((x) => !checked[`${i ? '2:' : ''}${x.id}`]))).length;
  page.append(
    dayStrip('week', date, (d) => (plan.prep !== 'geen' && cookDays.includes(d) ? 'st-planned' : '')),
    breakCard(date, rerender) || h('div', { class: 'card day' },
      h('a', { class: 'day-head', href: `#/vandaag/${date}` }, h('h2', {}, `${dayName(dayIndex(date))} ${shortDate(date)}`),
        h('span', { class: 'muted small' }, `${nl(tot.kcal)} kcal`)),
      SLOTS.filter((slot) => plan.days[date][slot]).map((slot) => mealLine(plan, date, slot, rerender))),
    tileGrid(prep && prepTile(prep, cooksToday ? 'Vandaag koken' : `Koken ${prep.when}`),
      actionTile('cart', 'Boodschappen', todo ? `nog ${todo} producten` : 'alles in huis', `#/boodschappen/${monday}`, 'blue')),
    h('p', { class: 'hint' }, `${SWIPE_HINT} Een bolletje is een kookdag.`));
  return page;
}

function menuSheet(monday, rerender) {
  const act = (rest, msg) => () => { fs.regeneratePlan(monday, rest); toast(msg); rerender(); };
  choiceSheet('Ander menu', [
    { title: 'Enkel donderdag – zondag', sub: 'Maandag–woensdag, de meal prep van zondag en je eerste boodschappen blijven. Nieuw: meal prep woensdag, do–zo en de boodschappen "Di / wo".', onClick: act(true, 'Do–zo vernieuwd') },
    { title: 'Hele week', sub: 'Alles nieuw, ook de boodschappenlijst. Afgevinkte maaltijden blijven bewaard.', onClick: act(false, 'Nieuw weekmenu gemaakt') },
    fs.canUndo(monday) ? { title: 'Vorige versie terugzetten', sub: 'Maakt de laatste wijziging (ander menu of ander gerecht) ongedaan, ook de boodschappenlijst.',
      onClick: () => { fs.undoPlan(monday); toast('Vorige versie teruggezet'); rerender(); } } : null,
  ]);
}

function mealLine(plan, date, slot, rerender) {
  const e = plan.days[date][slot], log = fs.dayLog(date);
  const r = !e.free && recipeById(e.recipe), out = e.office || e.free || e.family;
  const base = { check: out ? kindArt('buiten', e.office ? 'office' : 'heart') : kindArt(kindOf(r)), meta: `${out ? '± ' : ''}${kcalP(e.free ? { kcal: FREE_KCAL } : entryMacros(plan, e, log))}`, done: !!log.eaten?.[slot], target: `#/vandaag/${date}` };
  if (e.family) return row({ ...base, slot: 'Avond bij familie', name: familyOption(log.family).name });
  if (e.office) return row({ ...base, slot: 'Middag op kantoor', name: officeOption(log.office)?.name || 'Lunch buiten de deur' });
  const light = slot.startsWith('snack') || slot === 'ontbijt';
  const action = h('button', { class: 'icon-btn small-btn', 'aria-label': `${SLOT_LABELS[slot]} wisselen`,
    onclick: () => (light ? recipeSheet : mealSheet)(plan, date, slot, rerender) }, icon('swap'));
  if (e.free) return row({ ...base, slot: SLOT_LABELS[slot], name: 'Vrije maaltijd', action });
  return row({ ...base, slot: `${e.post ? 'Na de training' : SLOT_LABELS[slot]}${e.batch ? ', meal prep' : ''}`, name: r.name, target: recipeLink(r.id, e.factor), action });
}

/** Keuze bij een hoofdmaaltijd: ander gerecht, vrije maaltijd of terug in het menu. */
function mealSheet(plan, date, slot, rerender) {
  const e = plan.days[date][slot];
  const act = (fn, msg) => () => { fn(); toast(msg); rerender(); };
  const free = freeCount(plan);
  choiceSheet(`${dayName(dayIndex(date))} ${SLOT_LABELS[slot].toLowerCase()}`, e.free ? [
    { title: 'Terug in het menu', sub: 'Je eet hier toch het geplande gerecht.', onClick: act(() => fs.toggleFree(plan.monday, date, slot, false), 'Terug in het menu') },
  ] : [
    { title: 'Ander gerecht', sub: e.batch ? 'Alle porties van deze meal prep wisselen mee.' : 'Een ander recept voor deze maaltijd.',
      onClick: act(() => fs.swap(plan.monday, date, slot), e.batch ? 'Meal prep gewisseld (alle porties)' : 'Gewisseld') },
    { title: 'Zelf kiezen', sub: e.batch ? 'Kies welk gerecht je kookt; alle porties en de boodschappen passen zich aan.' : 'Kies zelf welk gerecht je hier eet.',
      onClick: () => pickSheet(plan, date, slot, rerender) },
    { title: 'Vrije maaltijd', sub: `Pizza, restaurant, friet, ... Deze week al ${free} vrij${e.batch ? '; je kookt één portie minder' : ''}.`,
      onClick: act(() => fs.toggleFree(plan.monday, date, slot, true), 'Vrije maaltijd gepland') },
  ]);
}

/** Zelf een gerecht kiezen (bij meal prep enkel gerechten die zich lenen tot voorkoken). */
function pickSheet(plan, date, slot, rerender) {
  const e = plan.days[date][slot];
  const list = RECIPES.filter((r) => r.type === 'hoofd' && r.id !== e.recipe && (!e.batch || r.mealprep))
    .sort((a, b) => a.name.localeCompare(b.name, 'nl'));
  choiceSheet(e.batch ? 'Meal prep: kies gerecht' : 'Kies gerecht', list.map((r) => ({
    title: r.name, sub: r.minutes ? `± ${r.minutes} min` : '',
    onClick: () => { fs.swap(plan.monday, date, slot, r.id); toast(e.batch ? 'Meal prep aangepast (alle porties)' : 'Gerecht aangepast'); rerender(); },
  })));
}
