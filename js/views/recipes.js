import { h, icon, chip, nl, toast, foodTabs, back, pageHead, macroTiles, toggleIn, infoBtn, stepper, listRow } from '../ui.js';
import * as store from '../store.js';
import { FOODS } from '../data/foods.js';
import { RECIPES } from '../data/recipes.js';
import { recipeById, recipeMacros, scaledIngredients, displayAmount, prepSessions, prepPlan } from '../nutrition/planner.js';
import * as fs from '../nutrition/food-store.js';
import { matchFoods } from '../nutrition/free.js';

export function recipeLink(id, factor = 1, portions = 1) {
  const q = [factor !== 1 && `f=${factor}`, portions !== 1 && `n=${portions}`].filter(Boolean);
  return `#/recept/${id}${q.length ? `?${q.join('&')}` : ''}`;
}

/** Lijnen "recept · aantal porties" voor een meal-prepbeurt (Vandaag en Week). */
export const prepLines = (s, monday) => [...s.items.map((it) => h('a', { class: 'prep-line', href: recipeLink(it.recipe.id, it.batch.factor, it.portions) },
  h('span', {}, it.recipe.name), h('span', { class: 'pill' }, `${it.portions} porties`), icon('chevronR', 'muted'))),
  s.eggs ? h('div', { class: 'prep-line' }, h('span', {}, 'Eieren hard koken (8 min, laten schrikken)'), h('span', { class: 'pill' }, `${s.eggs} stuks`)) : null,
  h('a', { class: 'btn ghost prep-go', href: `#/mealprep/${monday}/${s.when}` }, icon('play', 'accent'), 'Werkwijze in één keer')];

const FILTERS = [
  ['alles', 'Alles', () => true],
  ['ontbijt', 'Ontbijt', (r) => r.type === 'ontbijt'],
  ['mealprep', 'Meal prep', (r) => r.type === 'hoofd' && r.mealprep],
  ['vers', 'Vers & weekend', (r) => r.type === 'hoofd' && r.fresh],
  ['snack', 'Tussendoor', (r) => r.type === 'snack'],
  ['kantoor', 'Meeneembaar', (r) => r.office],
];
let activeFilter = 'alles';
let search = ''; // zoekterm (blijft staan bij terugkeren)
const recipeText = (r) => `${r.name} ${r.ingredients.map(([id]) => FOODS[id].name).join(' ')}`;
const toggleCook = (id) => fs.setCook((c) => { c.ids = toggleIn(c.ids, id); });
const excludedIds = () => store.get().food?.excluded || [];

export function renderRecipes(rerender) {
  const excluded = excludedIds();
  const picked = fs.cookList().ids;
  const fn = FILTERS.find((f) => f[0] === activeFilter)[2];
  const card = (r) => {
    const m = recipeMacros(r);
    const off = excluded.includes(r.id);
    const on = picked.includes(r.id);
    return h('div', { class: `recipe-card ${off ? 'off' : ''}` },
      h('a', { class: 'recipe-link', href: recipeLink(r.id) },
        h('div', { class: `recipe-art t-${r.type}` }, icon(r.type === 'snack' ? 'heart' : r.mealprep ? 'box' : r.type === 'ontbijt' ? 'today' : 'flame')),
        h('div', {},
          h('div', { class: 'recipe-name' }, r.name),
          h('div', { class: 'meal-meta' }, `${nl(m.kcal)} kcal · ${m.p} g eiwit`, r.minutes ? ` · ${r.totalMinutes || r.minutes} min` : ''),
          off ? h('div', { class: 'small warn' }, 'Wordt niet voorgesteld') : null)),
      h('button', { class: `check ${on ? 'on' : ''}`, 'aria-label': on ? 'Van kooklijst halen' : 'Op kooklijst zetten',
        onclick: () => { toggleCook(r.id); rerender(); } }, icon('check')));
  };
  // zoekveld blijft staan (anders sluit iOS bij elke letter het toetsenbord), enkel de lijst wisselt
  const grid = h('div', { class: 'grid' });
  const clear = h('button', { class: 'icon-btn small-btn search-clear', 'aria-label': 'Zoekterm wissen', hidden: !search,
    onclick: () => { search = ''; input.value = ''; draw(); input.focus(); } }, icon('x'));
  const input = h('input', { type: 'search', autocomplete: 'off', placeholder: 'Zoek: scampi, pasta, rijst, ...', enterkeyhint: 'search', value: search,
    oninput: () => { search = input.value; draw(); } });
  const draw = () => {
    clear.hidden = !search;
    const found = matchFoods(search, RECIPES.filter(fn), recipeText);
    grid.replaceChildren(...(found.length ? found.map(card) : [h('p', { class: 'muted' }, 'Geen recepten gevonden.')]));
  };
  draw();
  return h('div', { class: 'page' },
    foodTabs('#/recepten'),
    pageHead(`${RECIPES.length} recepten`, 'Recepten'),
    h('div', { class: 'search' }, input, clear),
    h('div', { class: 'chips scroll' }, FILTERS.map(([key, label]) => h('button', {
      class: `chip-btn ${key === activeFilter ? 'on' : ''}`, onclick: () => { activeFilter = key; rerender(); },
    }, label))),
    picked.length ? h('div', { class: 'card' }, listRow('#/kooklijst', `${picked.length} ${picked.length === 1 ? 'recept' : 'recepten'} gekozen`,
      'Bekijk wat je moet kopen', icon('cart', 'accent')))
      : h('p', { class: 'small muted' }, 'Vink recepten aan om er een boodschappenlijst van te maken.'),
    grid);
}

export function renderRecipe(rerender, id, query) {
  const r = recipeById(id);
  if (!r) return h('div', { class: 'page' }, back(), h('p', {}, 'Recept niet gevonden.'));
  const factor = Number(query.get('f')) || 1;
  let portions = Number(query.get('n')) || 1;
  const off = excludedIds().includes(r.id);
  const picked = fs.cookList().ids.includes(r.id);

  const ingWrap = h('div');
  const portionLabel = h('b', {});
  const draw = () => {
    portionLabel.textContent = `${portions} ${portions === 1 ? 'portie' : 'porties'}`;
    ingWrap.replaceChildren(h('ul', { class: 'ingredients' }, scaledIngredients(r, factor, portions).map((ing) => {
      const d = displayAmount(ing.id, ing.amount);
      const tip = FOODS[ing.id].tip;
      const opt = r.optional?.includes(ing.id) ? h('span', { class: 'muted small' }, ' (mag minder of weg)') : null;
      return h('li', {}, h('span', { class: 'qty' }, d.free ? 'naar smaak' : d.qty), h('span', { class: 'ing-name' }, d.name, opt), tip ? infoBtn(d.name, tip) : null);
    })));
  };
  const setPortions = (n) => { if (n >= 1 && n <= 8) { portions = n; draw(); } };
  draw();

  return h('div', { class: 'page recipe' }, back(),
    h('div', { class: `recipe-hero t-${r.type}` },
      h('div', { class: 'eyebrow' }, { ontbijt: 'Ontbijt', hoofd: 'Hoofdgerecht', snack: 'Tussendoortje' }[r.type]),
      h('h1', {}, r.name),
      h('div', { class: 'chips' },
        r.minutes ? chip([icon('clock', 'tiny'), ` ${r.minutes} min${r.totalMinutes ? ` (totaal ${r.totalMinutes})` : ''}`]) : null,
        r.mealprep ? chip([icon('box', 'tiny'), ` meal prep · ${r.keeps} dagen koelkast`], 'accent') : null,
        r.freezes ? chip([icon('snow', 'tiny'), ' kan in de vriezer']) : null,
        r.office ? chip([icon('office', 'tiny'), ' meeneembaar']) : null,
        r.airfryer ? chip([icon('flame', 'tiny'), ' airfryer']) : null,
        r.fresh ? chip('vers koken') : null)),
    h('div', { class: 'small muted' }, factor !== 1 ? `Per portie, aangepast aan jouw doel (× ${nl(factor, 2)})` : 'Per portie'),
    macroTiles(recipeMacros(r, factor)),
    h('div', { class: 'card' },
      h('div', { class: 'card-head' }, h('h2', {}, 'Ingrediënten'),
        stepper(portionLabel, (d) => setPortions(portions + d))),
      ingWrap),
    h('div', { class: 'card' }, h('h2', {}, 'Bereiding'), h('ol', { class: 'steps' }, r.steps.map((s) => h('li', {}, s)))),
    r.tip ? h('div', { class: 'card tip' }, h('b', {}, 'Tip '), r.tip) : null,
    r.stomachTip && fs.foodSettings().stomach ? h('div', { class: 'card tip' }, r.stomachTip) : null,
    h('button', { class: 'btn wide', onclick: () => { toggleCook(r.id); rerender(); } },
      icon(picked ? 'x' : 'cart'), picked ? 'Van kooklijst halen' : 'Op kooklijst zetten'),
    h('button', {
      class: 'btn ghost wide',
      onclick: () => {
        store.update((s) => { s.food = { ...s.food, excluded: toggleIn(s.food?.excluded || [], r.id) }; });
        toast(off ? 'Wordt terug voorgesteld' : 'Wordt niet meer voorgesteld in nieuwe weekmenu\'s');
        rerender();
      },
    }, off ? 'Terug voorstellen in weekmenu' : 'Niet meer voorstellen'));
}

/** Werkwijze voor een meal-prepbeurt: alle gerechten in één keer (#/mealprep/<maandag>/<zondag|woensdag>). */
export function renderPrep(monday, when) {
  const session = prepSessions(fs.ensurePlan(monday)).find((s) => s.when === when);
  if (!session) return h('div', { class: 'page' }, back(), h('p', {}, 'Geen meal prep gevonden.'));
  const { shared, steps } = prepPlan(session);
  return h('div', { class: 'page recipe' }, back(),
    h('h1', {}, `Meal prep ${when}`),
    h('p', { class: 'muted' }, `${session.items.map((i) => i.recipe.name).join(' + ')}${session.minutes ? ` · ± ${session.minutes} min` : ''}`),
    shared.length ? h('div', { class: 'card' }, h('h2', {}, 'In één keer'), h('ul', { class: 'shared' }, shared.map((s) =>
      h('li', {}, h('b', {}, s.name), ` ${s.parts.join(' + ')}. `, h('span', { class: 'muted' }, s.hint))))) : null,
    h('div', { class: 'card' }, h('h2', {}, 'Werkwijze'), h('ol', { class: 'steps' }, steps.map((s) =>
      h('li', {}, h('div', { class: 'small muted' }, s.recipe), s.text)))));
}
