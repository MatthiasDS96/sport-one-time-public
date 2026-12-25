import { h, icon, nl, kcalP, toast, titleHead, dayStrip, energyCard, actionTile, statTile, tileGrid, choiceSheet, listRow, sheet, numInput, submit } from '../ui.js';
import * as fs from '../nutrition/food-store.js';
import * as ts from '../training/training-store.js';
import { freeTotals } from '../nutrition/free.js';
import { SLOTS, SLOT_LABELS, recipeById, entryMacros, prepSessions, officeOption, familyOption } from '../nutrition/planner.js';
import { OFFICE_OPTIONS, FAMILY_OPTIONS } from '../data/recipes.js';
import { ACTIVITIES } from '../training/library.js';
import { mondayOf, dayIndex, dayName, shortDate, longDate, addDays, today, holiday } from '../dates.js';
import { recipeLink } from './recipes.js';
import { trainingHero, trainingMark, complaintsCard } from './training.js';
import { repayText, freeFood, foodSheet, editSheet, proteinCard, eatMeal, treatCard } from './free.js';
import { reviewMonday } from './review.js';
import { pelvicTile } from './calm.js';
import { noMenu } from './week.js';
import { breakCard, breakButton } from './breaks.js';
import { vacation } from '../breaks-store.js';
import * as ms from '../measure-store.js';
import * as store from '../store.js';

/** Rij voor een maaltijd of activiteit: [vinkje of icoon] tekst [`action`, verwijderknop of pijltje]. target = href, functie of { remove }; `remove` = ook verwijderknop naast een link */
export function row({ check, slot, name, meta, target, done, remove = target?.remove, action }) {
  const body = [slot ? h('div', { class: 'meal-slot' }, slot) : null, h('div', { class: 'meal-name' }, name), meta ? h('div', { class: 'meal-meta' }, meta) : null];
  return h('div', { class: `meal ${done ? 'done' : ''}` }, check,
    typeof target === 'string' ? h('a', { class: 'meal-body', href: target }, body)
      : typeof target === 'function' ? h('button', { class: 'meal-body', onclick: target }, body)
        : h('div', { class: 'meal-body' }, body),
    action, remove ? h('button', { class: 'icon-btn', 'aria-label': 'Verwijderen', onclick: remove }, icon('x')) : !action && target ? icon('chevronR', 'muted') : null);
}

/** Maaltijd als rij, met kcal en eiwit onder de naam. */
const mealRow = ({ m, about, ...rest }) => row({ ...rest, meta: `${about ? '± ' : ''}${kcalP(m)}` });

export function renderToday(rerender, dateParam) {
  const date = dateParam || today(), free = fs.isFree();
  const redo = (fn) => () => { fn(); rerender(); };
  const pause = breakCard(date, rerender); // cheatday of vakantie: geen eten ingeven

  const page = h('div', { class: 'page' },
    titleHead(`${dayName(dayIndex(date))} ${shortDate(date)}`, holiday(date),
      pause ? null : h('button', { class: 'icon-btn plus', 'aria-label': 'Eten toevoegen', onclick: () => foodSheet(date, rerender, free ? undefined : {}) }, icon('plus'))),
    dayStrip('vandaag', date, trainingMark));
  if (vacation(date)) { page.append(pause); return page; }
  // in de kijker: back-up nodig, weegdag (nog niet gemeten) en weekevaluatie (zondag en maandag)
  const prep = !free && prepToday(date);
  const spot = date === today() && [
    prep && listRow(prepHref(prep), 'Vandaag koken', prepText(prep), icon('box', 'accent')),
    store.backupDue(store.get(), date) && listRow('#/profiel', 'Tijd voor een back-up', 'Je gegevens staan enkel op dit toestel. Profiel → Exporteren', icon('download', 'accent')),
    dayIndex(date) === ms.weighDay() && !ms.weekWeight(mondayOf(date)).measured
      && listRow('#/metingen', 'Weegdag', '\'s Ochtends na het toilet, vóór je eet of drinkt', icon('chart', 'accent')),
    [6, 0].includes(dayIndex(date)) && listRow(`#/evaluatie/${reviewMonday(date)}`, 'Weekevaluatie',
      dayIndex(date) === 0 ? 'Hoe ging vorige week? Wat kan beter?' : 'Hoe ging deze week? Wat kan beter?', icon('chart', 'accent')),
  ].filter(Boolean);
  const reminders = spot?.length ? h('div', { class: 'card list-card' }, spot) : '';

  // --- training ---
  const isToday = date === today();
  const complaints = isToday && complaintsCard(date, ts.dayOn(date), rerender);
  const tiles = tileGrid(date <= today() ? stepsTile(date, rerender) : null, isToday && ts.training().pelvic !== false ? pelvicTile() : null);
  page.append(trainingHero(date, rerender), complaints || '',
    ...ts.activitiesOn(date).map((a) => row({ name: ACTIVITIES[a.type].label, done: true,
      meta: `${a.minutes} min · ± ${nl(a.kcal)} kcal verbrand${a.replaces ? ' · vervangt de training' : ''}`,
      target: { remove: redo(() => ts.removeActivity(a.id)) } })));
  if (pause) { page.append(pause, tiles, reminders); return page; }
  if (free) { page.append(...freeFood(date, rerender, tiles), breakButton(date, rerender), reminders, treatCard(date, rerender) || ''); return page; }
  const plan = fs.ensurePlan(mondayOf(date));
  if (!plan) { page.append(noMenu(), tiles, reminders); return page; }
  const t = fs.dayTargets(date);
  const log = fs.dayLog(date);
  const eaten = freeTotals(fs.eatenItems(date));

  // --- voeding ---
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
      rows.push(mealRow({ check, done: got, slot: 'Avond bij familie', name: opt.name, m, about: true, target: () => chooseFamily(date, rerender) }));
    } else if (entry.office) {
      const opt = officeOption(log.office);
      rows.push(mealRow({ check, done: got, slot: 'Middag op kantoor', name: opt ? opt.name : 'Lunch buiten de deur', m, about: true, target: () => chooseOffice(date, rerender) }));
    } else {
      const r = recipeById(entry.recipe);
      rows.push(mealRow({ check, done: got, name: m.name || r.name, m, target: recipeLink(r.id, entry.factor),
        slot: `${entry.post ? 'Na de training' : SLOT_LABELS[slot]}${entry.batch ? ', meal prep' : ''}` }));
    }
  }

  if (log.food?.length) rows.push(mealRow({ slot: 'Ingegeven in de vrije modus', name: log.food.map((x) => x.name).join(', '), done: true, m: freeTotals(log.food) }));
  (log.extras || []).forEach((x, i) => rows.push(mealRow({ slot: 'Extra', name: x.name, done: true, m: x,
    target: () => editSheet(date, 'extras', i, rerender), remove: redo(() => fs.removeExtra(date, i)) })));
  page.append(energyCard(eaten.kcal, t.kcal, [['Eiwit', eaten.p, t.protein, 'var(--purple)'], ['Koolhydraten', eaten.c, t.carbs, 'var(--blue)'], ['Vet', eaten.f, t.fat, 'var(--orange)']],
    t.repay ? h('div', { class: 'small muted' }, `${repayText(t.repay)} Laat bv. een tussendoortje weg of neem wat minder rijst, pasta of brood.`) : null,
    rows), breakButton(date, rerender), tiles, reminders, proteinCard(date, eaten.p, rerender) || '', treatCard(date, rerender) || '');
  return page;
}

/** Stappen van die dag t.o.v. je doel; tik = ingeven (uit de app Gezondheid). */
function stepsTile(date, rerender) {
  const goal = fs.stepGoal(), steps = fs.dayLog(date).steps;
  return statTile('Stappen', steps == null ? '–' : nl(steps), `/ ${nl(goal)}`, () => stepsSheet(date, steps, goal, rerender));
}

function stepsSheet(date, steps, goal, rerender) {
  const n = numInput(steps ?? '', 'bv. 7500'), g = numInput(goal);
  const int = (el) => (el.value.trim() ? Number(el.value.replace(/[.\s]/g, '')) : null); // 7.500 = 7500
  const err = h('div', { class: 'error' });
  const week = [...Array(7)].map((_, i) => fs.dayLog(addDays(mondayOf(date), i)).steps).filter((x) => x != null);
  const close = sheet('Stappen', h('div', { class: 'form' },
    h('label', {}, `Stappen op ${longDate(date)}`, n), h('label', {}, 'Doel per dag', g),
    week.length > 1 ? h('p', { class: 'small' }, `Gemiddeld deze week: ${nl(week.reduce((a, b) => a + b, 0) / week.length)} stappen per dag.`) : null,
    h('p', { class: 'small muted' }, 'Neem het getal over uit de app Gezondheid (Bladeren → Activiteit → Stappen). Stappen helpen even goed als cardio om af te vallen en passen makkelijk in een kantoordag: trap in plaats van lift, wandeling tijdens de middagpauze, even rond na het eten.'),
    err, submit('Bewaren', err, () => { fs.setSteps(date, int(n), int(g)); close(); rerender(); })));
}

const prepHref = (s) => `#/mealprep/${s.monday}/${s.when}`;
const prepText = (s) => [s.items.length && `${s.items.length} ${s.items.length === 1 ? 'gerecht' : 'gerechten'}`, s.minutes && `${s.minutes} min`].filter(Boolean).join(', ') || 'eieren koken';
/** Tegel naar de werkwijze van een meal-prepbeurt ({ ...beurt, monday }). */
export const prepTile = (s, title) => actionTile('box', title, prepText(s), prepHref(s), 'lime');

/** Meal prep die op `date` gekookt wordt: zondag voor ma–wo van volgende week, woensdag voor wo–za. */
export function prepToday(date) {
  const di = dayIndex(date);
  if (di !== 6 && di !== 2) return null;
  const plan = fs.homePlan(di === 6 ? addDays(date, 1) : mondayOf(date));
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
