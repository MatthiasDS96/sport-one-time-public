import { h, icon, ring, bar, nl, toast, pageHead, choiceSheet, listRow } from '../ui.js';
import * as fs from '../nutrition/food-store.js';
import * as ts from '../training/training-store.js';
import { SLOTS, SLOT_LABELS, recipeById, entryMacros, dayTotals, prepSessions, officeOption, familyOption } from '../nutrition/planner.js';
import { OFFICE_OPTIONS, FAMILY_OPTIONS } from '../data/recipes.js';
import { ACTIVITIES, workoutName } from '../training/library.js';
import { mondayOf, dayIndex, longDate, addDays, today } from '../dates.js';
import { recipeLink, prepLines } from './recipes.js';
import { dayCard, activitySheet, complaintsCard } from './training.js';
import { freeFood, foodSheet, editSheet, proteinParts, eatMeal } from './free.js';
import { reviewMonday } from './review.js';
import { pelvicRow } from './calm.js';
import * as ms from '../measure-store.js';
import * as store from '../store.js';

/** Rij voor een maaltijd of activiteit: [vinkje] tekst [pijltje of verwijderknop]. target = href, functie of { remove }; `remove` = ook verwijderknop naast een link */
export function row({ check, slot, name, meta, target, done, remove = target?.remove, action }) {
  const body = [slot ? h('div', { class: 'meal-slot' }, slot) : null, h('div', { class: 'meal-name' }, name), h('div', { class: 'meal-meta' }, meta)];
  return h('div', { class: `meal ${done ? 'done' : ''}` }, check,
    typeof target === 'string' ? h('a', { class: 'meal-body', href: target }, body)
      : typeof target === 'function' ? h('button', { class: 'meal-body', onclick: target }, body)
        : h('div', { class: 'meal-body' }, body),
    action, remove ? h('button', { class: 'icon-btn', 'aria-label': 'Verwijderen', onclick: remove }, icon('x')) : icon('chevronR', 'muted'));
}

export function renderToday(rerender, dateParam) {
  const date = dateParam || today();
  const redo = (fn) => () => { fn(); rerender(); };

  const page = h('div', { class: 'page' },
    pageHead(date === today() ? 'Vandaag' : 'Dag', longDate(date), `#/vandaag/${addDays(date, -1)}`, `#/vandaag/${addDays(date, 1)}`));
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
  const tday = ts.dayOn(date);
  const next = ts.training().plan.days.find((d) => d.date > date);
  page.append(h('h2', { class: 'section first' }, 'Training'),
    tday ? dayCard(tday, true, rerender) : h('div', { class: 'card' }, h('div', { class: 'tc-title' }, 'Rustdag'),
      h('div', { class: 'meal-meta' }, next ? `Volgende training: ${longDate(next.date)} · ${workoutName(next.workout)}` : 'Herstel is ook training.')),
    date === today() ? complaintsCard(date, tday, rerender) : null,
    ...ts.activitiesOn(date).map((a) => row({ name: ACTIVITIES[a.type].label, done: true,
      meta: `${a.minutes} min · ± ${nl(a.kcal)} kcal verbrand${a.replaces ? ' · vervangt de training' : ''}`,
      target: { remove: redo(() => ts.removeActivity(a.id)) } })),
    h('button', { class: 'btn ghost wide', onclick: () => activitySheet(date, rerender) }, icon('heart'), 'Wandeling of sport gedaan'));
  if (date === today() && ts.training().pelvic !== false) page.append(h('div', { class: 'card list-card' }, pelvicRow()));
  if (fs.isFree()) { page.append(...freeFood(date, rerender)); return page; }
  const plan = fs.ensurePlan(mondayOf(date));
  const t = fs.currentTargets();
  const log = fs.dayLog(date);
  const tot = dayTotals(plan, date, log);
  const left = t.kcal - tot.eaten.kcal;
  const [proteinBar, proteinCard] = proteinParts(date, tot.eaten.p, rerender);

  // --- voeding ---
  page.append(h('h2', { class: 'section' }, 'Voeding'),
    h('div', { class: 'card summary' },
      ring(tot.eaten.kcal, t.kcal, { label: nl(tot.eaten.kcal), sub: `van ${nl(t.kcal)} kcal` }),
      h('div', { class: 'summary-side' },
        h('div', { class: 'big-note' }, left >= 0 ? h('span', {}, h('b', {}, nl(left)), ' kcal te gaan')
          : h('span', { class: 'warn' }, h('b', {}, nl(-left)), ' kcal boven je doel')),
        proteinBar,
        bar('Koolhydraten', tot.eaten.c, t.carbs, 'var(--blue)'),
        bar('Vet', tot.eaten.f, t.fat, 'var(--orange)'))));
  if (proteinCard) page.append(proteinCard);

  const prep = prepToday(date);
  if (prep) {
    page.append(h('div', { class: 'card prep-card' },
      h('div', { class: 'row-title' }, icon('box', 'accent'), h('b', {}, 'Vandaag meal prep')),
      h('div', { class: 'muted small' }, `${prep.note}${prep.minutes ? ` Kooktijd ± ${prep.minutes} min.` : ''}`), prepLines(prep, prep.monday)));
  }

  page.append(h('h2', { class: 'section' }, 'Maaltijden'));
  const day = plan.days[date] || {};
  for (const slot of SLOTS) {
    const entry = day[slot];
    if (!entry) continue;
    const eaten = !!log.eaten?.[slot];
    const m = typeof log.eaten?.[slot] === 'object' ? log.eaten[slot] : entryMacros(plan, entry, log); // eigen hoeveelheid (wraps)
    const check = h('button', {
      class: `check ${eaten ? 'on' : ''}`, 'aria-label': eaten ? 'Niet gegeten' : 'Gegeten',
      onclick: () => (entry.office && !log.office && !eaten ? chooseOffice(date, rerender) : entry.family && !log.family && !eaten ? chooseFamily(date, rerender) : !eaten && eatMeal(date, slot, entry, rerender) ? null : redo(() => fs.toggleEaten(date, slot))()),
    }, icon('check'));
    if (entry.free) {
      const ate = (log.extras || []).filter((x) => x.slot === slot);
      page.append(row({ check, done: eaten, slot: [SLOT_LABELS[slot], h('span', { class: 'tag' }, 'vrij')], name: ate.length ? ate.map((x) => x.name).join(', ') : 'Vrije maaltijd',
        meta: ate.length ? `${nl(ate.reduce((s, x) => s + x.kcal, 0))} kcal` : 'Pizza, restaurant, ... Tik om in te vullen wat je at', target: () => foodSheet(date, rerender, { slot }) }));
    } else if (entry.family) {
      const opt = familyOption(log.family);
      page.append(row({ check, done: eaten, slot: [icon('heart', 'tiny'), ' Avond · bij familie'], name: opt.name,
        meta: `± ${nl(m.kcal)} kcal · ${m.p} g eiwit · tik om te wijzigen`, target: () => chooseFamily(date, rerender) }));
    } else if (entry.office) {
      const opt = officeOption(log.office);
      page.append(row({ check, done: eaten, slot: [icon('office', 'tiny'), ' Middag · kantoor'], name: opt ? opt.name : 'Lunch buiten de deur',
        meta: opt ? `± ${nl(m.kcal)} kcal · ${m.p} g eiwit` : 'Tik om te kiezen wat je at', target: () => chooseOffice(date, rerender) }));
    } else {
      const r = recipeById(entry.recipe);
      page.append(row({ check, done: eaten, name: m.name || r.name, meta: `${nl(m.kcal)} kcal · ${m.p} g eiwit`, target: recipeLink(r.id, entry.factor),
        slot: [entry.post ? 'Na de training' : SLOT_LABELS[slot], entry.batch ? h('span', { class: 'tag' }, 'meal prep') : null] }));
    }
  }

  const extras = log.extras || [];
  if (extras.length) {
    page.append(h('h2', { class: 'section' }, 'Extra gegeten'), ...extras.map((x, i) => row({ name: x.name, done: true,
      meta: `${nl(x.kcal)} kcal${x.p ? ` · ${x.p} g eiwit` : ''}`, target: () => editSheet(date, 'extras', i, rerender), remove: redo(() => fs.removeExtra(date, i)) })));
  }
  page.append(h('button', { class: 'btn ghost wide', onclick: () => foodSheet(date, rerender, {}) }, icon('plus'), 'Iets anders gegeten'),
    h('p', { class: 'hint' }, 'Vink een maaltijd af als je ze gegeten hebt. Tik op de naam voor het recept.'));
  return page;
}

/** Meal prep die vandaag gekookt moet worden: zondag voor ma–wo van volgende week, woensdag voor wo–za. */
function prepToday(date) {
  const di = dayIndex(date);
  if (di !== 6 && di !== 2) return null;
  const plan = fs.ensurePlan(di === 6 ? addDays(date, 1) : mondayOf(date));
  const session = prepSessions(plan).find((s) => s.when === (di === 6 ? 'zondag' : 'woensdag'));
  return session && {
    note: di === 6 ? 'Voor maandag tot woensdag. Laat afkoelen en zet in de koelkast.' : 'Voor woensdagavond tot zaterdagmiddag.',
    ...session, monday: plan.monday,
  };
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
