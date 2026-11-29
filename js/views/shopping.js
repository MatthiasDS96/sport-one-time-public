import { h, icon, pageHead, progress, segmented, tile, infoBtn } from '../ui.js';
import * as store from '../store.js';
import * as fs from '../nutrition/food-store.js';
import { shoppingList, shoppingTrips } from '../nutrition/planner.js';
import { STORES, storeCost, compareStores, euro, searchUrl } from '../nutrition/prices.js';
import { mondayOf, addDays, shortDate, dayIndex, today } from '../dates.js';

const TRIPS = [['0', 'Weekend'], ['1', 'Di / wo'], ['2', 'Hele week']];
let trip = null; // gekozen boodschappenbeurt (null = vanzelf volgens de dag)

export function renderShopping(rerender, mondayParam) {
  // in het weekend shop je voor volgende week (meal prep op zondag)
  const monday = mondayParam || addDays(mondayOf(today()), dayIndex(today()) >= 5 ? 7 : 0);
  const plan = fs.ensurePlan(monday);
  const week = shoppingList(plan);
  const t = trip ?? (monday === mondayOf(today()) && dayIndex(today()) <= 2 ? '1' : '0');
  const list = t === '2' ? week : shoppingTrips(plan)[Number(t)];
  const key = (id) => (t === '1' ? `2:${id}` : id);
  const s = store.get();
  const checked = s.shopping[monday] || {};
  const overrides = s.prices || {};
  const shop = s.food?.store || 'delhaize';
  const buy = list.groups.flatMap((g) => g.items);
  const all = [...buy, ...list.pantry];
  const cost = storeCost(all, shop, overrides).lines;
  const ranking = compareStores(buy, overrides);
  const used = storeCost(week.groups.flatMap((g) => g.items), shop, overrides).used;
  const done = all.filter((i) => checked[key(i.id)]).length;
  const prepWed = plan.prep === 'zo-wo';
  const when = [
    `Zaterdag of zondag: voor maandag t.e.m. woensdag${plan.prep ? ' + meal prep zondag' : ''}. Houdbare producten koop je meteen voor de hele week.`,
    `Dinsdag of woensdag: verse producten voor donderdag t.e.m. zondag${prepWed ? ' + meal prep woensdag' : ''}.`,
    'Alles voor de hele week in één keer.',
  ][t];

  const editPrice = (item) => {
    const line = cost[item.id];
    const text = prompt(`Prijs per verpakking voor ${item.name} bij ${STORES[shop].label} (leeg = richtprijs)`, line ? String(line.price).replace('.', ',') : '');
    if (text == null) return;
    const value = Number(text.replace(',', '.'));
    if (text.trim() && !(value >= 0 && value < 1000)) { alert('Geef een geldige prijs in, bv. 3,49.'); return; }
    store.update((st) => {
      st.prices = st.prices || {};
      st.prices[item.id] = { ...st.prices[item.id], [shop]: text.trim() ? value : undefined };
    });
    rerender();
  };
  const row = (item) => {
    const line = cost[item.id];
    return h('div', { class: `shop-item ${checked[key(item.id)] ? 'on' : ''}` },
      h('button', { class: 'shop-main', onclick: () => { fs.toggleShopping(monday, key(item.id)); rerender(); } },
        h('span', { class: 'check' }, icon('check')),
        h('span', { class: 'shop-name' }, item.name, h('span', { class: 'shop-qty' }, item.qty, line?.packs > 1 && line.pack > 1 ? ` · ${line.packs} verpakkingen` : ''))),
      item.tip ? infoBtn(item.name, item.tip) : null,
      h('button', { class: `shop-price ${overrides[item.id]?.[shop] != null ? 'own' : ''}`, onclick: () => editPrice(item) },
        line ? euro(line.cost) : `niet bij ${STORES[shop].label}`),
      h('a', { class: 'icon-btn small-btn', href: searchUrl(shop, item.name), target: '_blank', rel: 'noopener', 'aria-label': `Zoek bij ${STORES[shop].label}` }, icon('search')));
  };
  const group = (title, items, sub) => h('div', { class: 'card shop-group' }, h('h2', {}, title), sub ? h('div', { class: 'small muted' }, sub) : null, items.map(row));

  return h('div', { class: 'page' },
    pageHead(`Week ${shortDate(monday)} – ${shortDate(addDays(monday, 6))}`, 'Boodschappen',
      `#/boodschappen/${addDays(monday, -7)}`, `#/boodschappen/${addDays(monday, 7)}`),
    h('div', { class: 'card' },
      segmented(TRIPS, (k) => k === t, (k) => { trip = k; rerender(); }),
      h('p', { class: 'small muted' }, when)),
    h('div', { class: 'card' },
      h('div', { class: 'card-head' }, h('h2', {}, 'Kostprijs'), h('span', { class: 'muted small' }, `verbruik ± ${euro(used)} / week · ${euro(used / 7)} / dag`)),
      segmented(Object.entries(STORES).map(([k, v]) => [k, v.label]), (k) => k === shop,
        (k) => { store.update((st) => { st.food = { ...st.food, store: k }; }); rerender(); }),
      h('div', { class: 'stats-row shop-totals' }, ranking.map((r, i) => tile(euro(r.total),
        `${STORES[r.store].label}${i === 0 ? ' · goedkoopst' : ''}${r.missing.length ? ` · ${r.missing.length} niet` : ''}`))),
      h('p', { class: 'small muted' }, 'Aan de kassa voor deze lijst (volle verpakkingen, richtprijzen). Wat overblijft (rijst, havermout, ...) gebruik je later verder. Tik op een prijs om je eigen prijs in te geven, op het vergrootglas om het product in de winkel op te zoeken, op de i voor welk product je best kiest. Voorraadkast telt niet mee.')),
    all.length ? h('div', { class: 'card progress-card' },
      h('div', {}, h('b', {}, `${done} / ${all.length}`), h('span', { class: 'muted' }, ' in je kar')),
      progress(done / all.length)) : h('div', { class: 'card muted' }, 'Niets te halen voor deze beurt.'),
    list.groups.map((g) => group(g.label, g.items)),
    list.pantry.length ? group('Check je voorraad', list.pantry, 'Meestal heb je dit al in huis.') : null,
    done ? h('button', {
      class: 'btn ghost wide',
      onclick: () => { store.update((st) => { for (const i of all) delete st.shopping[monday]?.[key(i.id)]; }); rerender(); },
    }, 'Alles terug afvinken') : null);
}
