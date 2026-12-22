import { h, icon, backHead, arrows, progress, segmented, tile, infoBtn, decimal, stepper, toast } from '../ui.js';
import * as store from '../store.js';
import * as fs from '../nutrition/food-store.js';
import { shoppingList, shoppingTrips, recipeShopping, recipeById, cookMax } from '../nutrition/planner.js';
import { recipeLink } from './recipes.js';
import { noMenu } from './week.js';
import { STORES, storeCost, compareStores, euro, searchUrl } from '../nutrition/prices.js';
import { mondayOf, addDays, shortDate, dayIndex, today } from '../dates.js';

const TRIPS = [['0', 'Weekend'], ['1', 'Di / wo'], ['2', 'Hele week']];
let trip = null; // gekozen boodschappenbeurt (null = vanzelf volgens de dag)

const itemsOf = (list) => [...list.groups.flatMap((g) => g.items), ...list.pantry];

/** Afvinklijst: hoeveel je nog moet kopen, en alles per afdeling in één kaart (voorraad onderaan). row(item) → element. */
function checkList(list, isOn, row) {
  const buy = list.groups.flatMap((g) => g.items), todo = buy.filter((i) => !isOn(i)).length;
  const group = (title, items, sub) => [h('h2', {}, title, sub ? h('span', {}, ` ${sub}`) : null), items.map(row)];
  return [
    buy.length ? h('div', { class: 'buy' },
      h('div', { class: 'en-head' }, h('div', {}, h('b', {}, todo), todo ? ' nog te kopen' : ' te kopen, alles in je kar'), icon('cart')),
      progress(1 - todo / buy.length, 'var(--on-accent)')) : h('div', { class: 'card muted' }, 'Niets te halen voor deze beurt.'),
    itemsOf(list).length ? h('div', { class: 'card shop-list' }, list.groups.map((g) => group(g.label, g.items)),
      list.pantry.length ? group('Check je voorraad', list.pantry, 'meestal al in huis') : null) : null];
}

/** Rij met vinkje, naam (+ hoeveelheid), info-knop en eventueel extra knoppen. */
const shopRow = (item, on, toggle, qty, ...extra) => h('div', { class: `shop-item ${on ? 'on' : ''}` },
  h('button', { class: 'shop-main', onclick: toggle },
    h('span', { class: 'check' }, icon('check')),
    h('span', { class: 'shop-name' }, item.name, qty ? h('span', { class: 'shop-qty' }, qty) : null)),
  item.tip ? infoBtn(item.name, item.tip) : null, ...extra);

export function renderShopping(rerender, mondayParam) {
  // vanaf donderdag is de volgende beurt die van het weekend: voor volgende week (meal prep op zondag)
  const monday = mondayParam || addDays(mondayOf(today()), dayIndex(today()) >= 3 ? 7 : 0);
  const plan = fs.ensurePlan(monday);
  const range = `${shortDate(monday)} – ${shortDate(addDays(monday, 6))}`, nav = arrows(`#/boodschappen/${addDays(monday, -7)}`, `#/boodschappen/${addDays(monday, 7)}`);
  const top = [backHead('Boodschappen', null, `#/week/${monday}`), h('div', { class: 'card-head' }, h('h2', {}, range), h('div', { class: 'head-nav' }, nav))];
  if (!plan) return h('div', { class: 'page' }, top, noMenu());
  const week = shoppingList(plan);
  const t = trip ?? (monday === mondayOf(today()) ? '1' : '0');
  const list = t === '2' ? week : shoppingTrips(plan)[Number(t)];
  const key = (id) => (t === '1' ? `2:${id}` : id);
  const s = store.get();
  const checked = s.shopping[monday] || {};
  const overrides = s.prices || {};
  const shop = s.food?.store || 'delhaize';
  const buy = list.groups.flatMap((g) => g.items);
  const cost = storeCost(itemsOf(list), shop, overrides).lines;
  const ranking = compareStores(buy, overrides);
  const used = storeCost(week.groups.flatMap((g) => g.items), shop, overrides).used;
  const prepWed = plan.prep === 'zo-wo';
  const when = [
    `Zaterdag of zondag: voor maandag t.e.m. woensdag${plan.prep !== 'geen' ? ' + meal prep zondag' : ''}. Houdbare producten koop je meteen voor de hele week.`,
    `Dinsdag of woensdag: verse producten voor donderdag t.e.m. zondag${prepWed ? ' + meal prep woensdag' : ''}.`,
    'Alles voor de hele week in één keer.',
  ][t];

  const editPrice = (item) => {
    const line = cost[item.id];
    const text = prompt(`Prijs per verpakking voor ${item.name} bij ${STORES[shop].label} (leeg = richtprijs)`, line ? String(line.price).replace('.', ',') : '');
    if (text == null) return;
    const value = decimal(text);
    if (text.trim() && !(value >= 0 && value < 1000)) { alert('Geef een geldige prijs in, bv. 3,49.'); return; }
    store.update((st) => {
      st.prices = st.prices || {};
      st.prices[item.id] = { ...st.prices[item.id], [shop]: text.trim() ? value : undefined };
    });
    rerender();
  };
  const row = (item) => {
    const line = cost[item.id];
    return shopRow(item, checked[key(item.id)], () => { fs.toggleShopping(monday, key(item.id)); rerender(); },
      [item.qty, line?.packs > 1 && line.pack > 1 ? ` · ${line.packs} verpakkingen` : ''],
      h('button', { class: `shop-price ${overrides[item.id]?.[shop] != null ? 'own' : ''}`, onclick: () => editPrice(item) },
        line ? euro(line.cost) : `niet bij ${STORES[shop].label}`),
      h('a', { class: 'icon-btn small-btn', href: searchUrl(shop, item.name), target: '_blank', rel: 'noopener', 'aria-label': `Zoek bij ${STORES[shop].label}` }, icon('search')));
  };
  const isOn = (i) => checked[key(i.id)];

  return h('div', { class: 'page' }, top,
    h('div', { class: 'card' },
      segmented(TRIPS, (k) => k === t, (k) => { trip = k; rerender(); }),
      h('p', { class: 'small muted' }, when)),
    checkList(list, isOn, row),
    h('div', { class: 'card' },
      h('div', { class: 'card-head' }, h('h2', {}, 'Kostprijs'), h('span', { class: 'muted small' }, `verbruik ± ${euro(used)} / week · ${euro(used / 7)} / dag`)),
      segmented(Object.entries(STORES).map(([k, v]) => [k, v.label]), (k) => k === shop,
        (k) => { store.update((st) => { st.food = { ...st.food, store: k }; }); rerender(); }),
      h('div', { class: 'stats-row shop-totals' }, ranking.map((r, i) => tile(euro(r.total),
        `${STORES[r.store].label}${i === 0 ? ' · goedkoopst' : ''}${r.missing.length ? ` · ${r.missing.length} niet` : ''}`))),
      h('p', { class: 'small muted' }, 'Aan de kassa voor deze lijst (volle verpakkingen, richtprijzen). Wat overblijft (rijst, havermout, ...) gebruik je later verder. Tik op een prijs om je eigen prijs in te geven, op het vergrootglas om het product in de winkel op te zoeken, op de i voor welk product je best kiest. Voorraadkast telt niet mee.')),
    itemsOf(list).some(isOn) ? h('button', {
      class: 'btn ghost wide',
      onclick: () => { store.update((st) => { for (const i of itemsOf(list)) delete st.shopping[monday]?.[key(i.id)]; }); rerender(); },
    }, 'Alles terug afvinken') : null);
}

/** Kooklijst: zelf gekozen recepten (vrije keuze) → wat je moet kopen, porties = aantal dagen. */
export function renderCookList(rerender) {
  const c = fs.cookList();
  const recipes = c.ids.map(recipeById).filter(Boolean);
  if (!recipes.length) {
    return h('div', { class: 'page' }, backHead('Kooklijst', null, '#/recepten'), h('div', { class: 'card muted' }, 'Tik bij Recepten op + bij wat je wilt klaarmaken.'),
      h('a', { class: 'btn primary wide', href: '#/recepten' }, 'Naar recepten'));
  }
  const change = (fn) => { fs.setCook(fn); rerender(); };
  const days = (r) => fs.cookCount(c, r);
  const drop = (r) => { change((x) => { x.ids = x.ids.filter((id) => id !== r.id); }); toast(`${r.name} staat niet meer op je kooklijst`); };
  const setDays = (r, n) => { if (n < 1) drop(r); else if (n <= cookMax(r)) change((x) => { x.n = { ...x.n, [r.id]: n }; }); };
  const kind = (r) => (r.mealprep ? `porties, max. ${cookMax(r)} dagen` : r.type === 'snack' ? 'porties, tussendoortje' : r.type === 'ontbijt' ? 'porties, ontbijt' : 'vers klaarmaken');
  const row = (item) => shopRow(item, c.checked[item.id], () => change((x) => { x.checked = { ...x.checked, [item.id]: !x.checked[item.id] }; }), null, h('span', { class: 'meal-side' }, item.qty));
  const clear = () => { if (confirm('Kooklijst leegmaken?')) { store.update((st) => { delete st.cook; }); location.hash = '#/recepten'; } };
  return h('div', { class: 'page' }, backHead('Kooklijst', null, '#/recepten', h('button', { class: 'icon-btn', 'aria-label': 'Kooklijst leegmaken', onclick: clear }, icon('trash'))),
    h('div', { class: 'card day' }, h('div', { class: 'day-head' }, h('h2', {}, 'Wat je kookt')),
      recipes.map((r) => h('div', { class: 'shop-item' },
        h('a', { class: 'shop-main', href: recipeLink(r.id, 1, days(r)) }, h('span', { class: 'shop-name' }, r.name, h('span', { class: 'shop-qty' }, kind(r)))),
        stepper(h('b', {}, days(r)), (d) => setDays(r, days(r) + d))))),
    checkList(recipeShopping(recipes.map((r) => [r.id, days(r)])), (i) => c.checked[i.id], row));
}
