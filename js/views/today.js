import { h, icon, nl, toast, titleHead, dayStrip, energyCard, actionTile, tileGrid, choiceSheet, listRow, sheet, numInput, submit } from '../ui.js';
import * as fs from '../nutrition/food-store.js';
import * as ts from '../training/training-store.js';
import { freeTotals } from '../nutrition/free.js';
import { SLOTS, SLOT_LABELS, recipeById, entryMacros, prepSessions, officeOption, familyOption } from '../nutrition/planner.js';
import { OFFICE_OPTIONS, FAMILY_OPTIONS } from '../data/recipes.js';
import { ACTIVITIES } from '../training/library.js';
import { mondayOf, dayIndex, dayName, shortDate, longDate, addDays, today, holiday } from '../dates.js';
import { recipeLink } from './recipes.js';
import { trainingHero, activitySheet, complaintsCard, complaintSheet } from './training.js';
import { freeFood, foodSheet, editSheet, proteinCard, eatMeal, treatCard } from './free.js';
import { reviewMonday } from './review.js';
import { pelvicTile } from './calm.js';
import { noMenu } from './week.js';
import * as ms from '../measure-store.js';
import * as store from '../store.js';

/** Rij voor een maaltijd of activiteit: [vinkje] tekst [kcal (`side`), pijltje of verwijderknop]. target = href, functie of { remove }; `remove` = ook verwijderknop naast een link */
export function row({ check, slot, name, meta, side, target, done, remove = target?.remove, action }) {
  const body = [slot ? h('div', { class: 'meal-slot' }, slot) : null, h('div', { class: 'meal-name' }, name), meta ? h('div', { class: 'meal-meta' }, meta) : null];
  return h('div', { class: `meal ${done ? 'done' : ''}` }, check,
    typeof target === 'string' ? h('a', { class: 'meal-body', href: target }, body)
      : typeof target === 'function' ? h('button', { class: 'meal-body', onclick: target }, body)
        : h('div', { class: 'meal-body' }, body),
    side != null ? h('span', { class: 'meal-side' }, side) : null, action, remove ? h('button', { class: 'icon-btn', 'aria-label': 'Verwijderen', onclick: remove }, icon('x')) : side == null && target ? icon('chevronR', 'muted') : null);
}

/** Maaltijd als rij: naam, eiwit bij het tijdstip en kcal rechts. */
const mealRow = ({ slot = [], m, about, ...rest }) => row({ ...rest, slot: [slot, m.p ? `${slot.length ? ' · ' : ''}${m.p} g eiwit` : null], side: `${about ? '± ' : ''}${nl(m.kcal)}` });

export function renderToday(rerender, dateParam) {
  const date = dateParam || today(), free = fs.isFree();
  const redo = (fn) => () => { fn(); rerender(); };

  const page = h('div', { class: 'page' },
    titleHead(`${dayName(dayIndex(date))} ${shortDate(date)}`, holiday(date),
      h('button', { class: 'icon-btn plus', 'aria-label': 'Eten toevoegen', onclick: () => foodSheet(date, rerender, free ? undefined : {}) }, icon('plus'))),
    dayStrip('vandaag', date, (d) => { const st = ts.statusOn(d); return st ? `st-${st}` : ''; }));
  // in de kijker: back-up nodig, weegdag (nog niet gemeten) en weekevaluatie (zondag en maandag)
  const spot = date === today() && [
    store.backupDue(store.get(), date) && listRow('#/profiel', 'Tijd voor een back-up', 'Je gegevens staan enkel op dit toestel. Profiel → Exporteren', icon('download', 'accent')),
    dayIndex(date) === ms.weighDay() && !ms.weekWeight(mondayOf(date)).measured
      && listRow('#/metingen', 'Weegdag', '\'s Ochtends na het toilet, vóór je eet of drinkt', icon('chart', 'accent')),
    [6, 0].includes(dayIndex(date)) && listRow(`#/evaluatie/${reviewMonday(date)}`, 'Weekevaluatie',
      dayIndex(date) === 0 ? 'Hoe ging vorige week? Wat kan beter?' : 'Hoe ging deze week? Wat kan beter?', icon('chart', 'accent')),
  ].filter(Boolean);
  if (spot?.length) page.append(h('div', { class: 'card list-card' }, spot));

  // --- training ---
  const isToday = date === today();
  const complaints = isToday && complaintsCard(date, ts.dayOn(date), rerender);
  const tiles = tileGrid(
    date <= today() ? stepsTile(date, rerender) : null,
    isToday && ts.training().pelvic !== false ? pelvicTile() : null,
    actionTile('dumbbell', 'Sport gedaan', 'Telt mee in je week', () => activitySheet(date, rerender)),
    isToday && !complaints ? actionTile('info', 'Last van iets?', 'Pas training aan', () => complaintSheet(rerender)) : null);
  page.append(trainingHero(date, rerender), complaints || '',
    ...ts.activitiesOn(date).map((a) => row({ name: ACTIVITIES[a.type].label, done: true,
      meta: `${a.minutes} min · ± ${nl(a.kcal)} kcal verbrand${a.replaces ? ' · vervangt de training' : ''}`,
      target: { remove: redo(() => ts.removeActivity(a.id)) } })));
  if (free) { page.append(tiles, ...freeFood(date, rerender), treatCard(date, rerender) || ''); return page; }
  const plan = fs.ensurePlan(mondayOf(date));
  if (!plan) { page.append(noMenu(), tiles); return page; }
  const t = fs.currentTargets();
  const log = fs.dayLog(date);
  const eaten = freeTotals(fs.eatenItems(date));

  // --- voeding ---
  const prep = prepToday(date);
  if (prep) tiles.prepend(prepTile(prep, prep.monday, date === today() ? 'Vandaag koken' : 'Koken', 'lime'));
  const rows = [];
  const day = plan.days[date] || {};
  for (const slot of SLOTS) {
    const entry = day[slot];
    if (!entry) continue;
    const got = !!log.eaten?.[slot];
    const m = typeof log.eaten?.[slot] === 'object' ? log.eaten[slot] : entryMacros(plan, entry, log); // eigen hoeveelheid (wraps)
    const check = h('button', {
      class: `check ${got ? 'on' : ''}`, 'aria-label': got ? 'Niet gegeten' : 'Gegeten',
      onclick: () => (entry.office && !log.office && !got ? chooseOffice(date, rerender) : entry.family && !log.family && !got ? chooseFamily(date, rerender) : !got && eatMeal(date, slot, entry, rerender) ? null : redo(() => fs.toggleEaten(date, slot))()),
    }, icon('check'));
    if (entry.free) {
      const ate = (log.extras || []).filter((x) => x.slot === slot);
      rows.push(row({ check, done: got, slot: [SLOT_LABELS[slot], h('span', { class: 'tag' }, 'vrij')], name: ate.length ? ate.map((x) => x.name).join(', ') : 'Vrije maaltijd',
        meta: ate.length ? `${nl(ate.reduce((s, x) => s + x.kcal, 0))} kcal` : 'Pizza, restaurant, ... Tik om in te vullen wat je at', target: () => foodSheet(date, rerender, { slot }) }));
    } else if (entry.family) {
      const opt = familyOption(log.family);
      rows.push(mealRow({ check, done: got, slot: [icon('heart', 'tiny'), ' Avond bij familie'], name: opt.name, m, about: true, target: () => chooseFamily(date, rerender) }));
    } else if (entry.office) {
      const opt = officeOption(log.office);
      rows.push(mealRow({ check, done: got, slot: [icon('office', 'tiny'), ' Middag op kantoor'], name: opt ? opt.name : 'Lunch buiten de deur', m, about: true, target: () => chooseOffice(date, rerender) }));
    } else {
      const r = recipeById(entry.recipe);
      rows.push(mealRow({ check, done: got, name: m.name || r.name, m, target: recipeLink(r.id, entry.factor),
        slot: [`${entry.post ? 'Na de training' : SLOT_LABELS[slot]}${entry.batch ? ', meal prep' : ''}`] }));
    }
  }

  if (log.food?.length) rows.push(mealRow({ slot: ['Ingegeven in de vrije modus'], name: log.food.map((x) => x.name).join(', '), done: true, m: freeTotals(log.food) }));
  (log.extras || []).forEach((x, i) => rows.push(mealRow({ slot: ['Extra'], name: x.name, done: true, m: x,
    target: () => editSheet(date, 'extras', i, rerender), remove: redo(() => fs.removeExtra(date, i)) })));
  page.append(energyCard(eaten.kcal, t.kcal, [['Eiwit', eaten.p, t.protein, 'var(--accent)'], ['Koolhydraten', eaten.c, t.carbs, 'var(--blue)'], ['Vet', eaten.f, t.fat, 'var(--orange)']],
    rows, h('button', { class: 'add-row', onclick: () => foodSheet(date, rerender, {}) }, icon('plus'), 'Iets anders gegeten')),
  proteinCard(date, eaten.p, rerender) || '', tiles, treatCard(date, rerender) || '');
  return page;
}

/** Stappen van die dag t.o.v. je doel, met het weekgemiddelde; tik = ingeven (uit de app Gezondheid). */
function stepsTile(date, rerender) {
  const goal = fs.stepGoal(), steps = fs.dayLog(date).steps;
  const week = [...Array(7)].map((_, i) => fs.dayLog(addDays(mondayOf(date), i)).steps).filter((n) => n != null);
  const avg = week.length > 1 ? `gemiddeld ${nl(week.reduce((a, b) => a + b, 0) / week.length)}` : '';
  return actionTile(steps >= goal ? 'check' : 'chart', steps == null ? 'Stappen' : `${nl(steps)} stappen`, avg || `doel ${nl(goal)}`, () => stepsSheet(date, steps, goal, rerender));
}

function stepsSheet(date, steps, goal, rerender) {
  const n = numInput(steps ?? '', 'bv. 7500'), g = numInput(goal);
  const int = (el) => (el.value.trim() ? Number(el.value.replace(/[.\s]/g, '')) : null); // 7.500 = 7500
  const err = h('div', { class: 'error' });
  const close = sheet('Stappen', h('div', { class: 'form' },
    h('label', {}, `Stappen op ${longDate(date)}`, n), h('label', {}, 'Doel per dag', g),
    h('p', { class: 'small muted' }, 'Neem het getal over uit de app Gezondheid (Bladeren → Activiteit → Stappen). Stappen helpen even goed als cardio om af te vallen en passen makkelijk in een kantoordag: trap in plaats van lift, wandeling tijdens de middagpauze, even rond na het eten.'),
    err, submit('Bewaren', err, () => { fs.setSteps(date, int(n), int(g)); close(); rerender(); })));
}

/** Tegel naar de werkwijze van een meal-prepbeurt. */
export const prepTile = (s, monday, title, cls) => actionTile('box', title,
  [s.items.length && `${s.items.length} ${s.items.length === 1 ? 'gerecht' : 'gerechten'}`, s.minutes && `${s.minutes} min`].filter(Boolean).join(', ') || 'eieren koken', `#/mealprep/${monday}/${s.when}`, cls);

/** Meal prep die vandaag gekookt moet worden: zondag voor ma–wo van volgende week, woensdag voor wo–za. */
function prepToday(date) {
  const di = dayIndex(date);
  if (di !== 6 && di !== 2) return null;
  const plan = fs.ensurePlan(di === 6 ? addDays(date, 1) : mondayOf(date));
  const session = plan && prepSessions(plan).find((s) => s.when === (di === 6 ? 'zondag' : 'woensdag'));
  return session && { ...session, monday: plan.monday };
}

function chooseOffice(date, rerender) {
  const current = fs.dayLog(date).office;
  choiceSheet('Wat at je op kantoor?', OFFICE_OPTIONS.map((o) => ({
    title: o.k ? `${o.name} · ± ${nl(o.k)} kcal` : o.name, sub: o.tip, on: current === o.id,
    onClick: () => { fs.setOffice(date, o.id); rerender(); toast('Kantoorlunch genoteerd'); },
  })));
}

function chooseFamily(date, rerender) {
  const current = familyOption(fs.dayLog(date).family).id;
  choiceSheet('Wat at je bij familie?', FAMILY_OPTIONS.map((o) => ({
    title: `${o.name} · ± ${nl(o.k)} kcal`, sub: o.tip, on: current === o.id,
    onClick: () => { fs.setFamily(date, o.id); rerender(); toast('Genoteerd'); },
  })));
}
