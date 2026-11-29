// Vrije modus (zelf ingeven wat je at): pure logica, zonder DOM of opslag.

export const MEALS = [['ontbijt', 'Ontbijt'], ['middag', 'Middag'], ['avond', 'Avond'], ['tussendoor', 'Tussendoor']];
export const SNACK_MAX = 1; // richtlijn: hoogstens 1 snoepje (snoep, chips, koek) per dag; goede tussendoortjes (ok) tellen niet

/** Aantal tussendoortjes die geen goed tussendoortje zijn (snoep, chips, koeken, zelf ingevuld, ...). */
export const treats = (items = []) => items.filter((x) => x.meal === 'tussendoor' && !x.ok).length;

/** Maaltijd die past bij het uur (voorkeuze bij het ingeven). */
export const mealAt = (hour) => (hour < 10.5 ? 'ontbijt' : hour < 14.5 ? 'middag' : hour < 17.5 ? 'tussendoor' : 'avond');

/**
 * Dagbudget: dagdoel + de helft van extra beweging (activiteiten die geen training vervangen; die zit al in het dagdoel).
 * De helft omdat verbranding vaak overschat wordt en het meeste naar het afvallen mag gaan.
 */
export function freeBudget(t, activities = []) {
  const extra = activities.filter((a) => !a.replaces).reduce((s, a) => s + a.kcal, 0);
  return { kcal: t.kcal + Math.round(extra / 2), bonus: Math.round(extra / 2), burned: extra };
}

/** Totaal van wat ingegeven werd. */
export const freeTotals = (items = []) => items.reduce((s, x) => ({ kcal: s.kcal + x.kcal, p: s.p + (x.p || 0), c: s.c + (x.c || 0), f: s.f + (x.f || 0) }),
  { kcal: 0, p: 0, c: 0, f: 0 });

const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/** Voedingsmiddelen waarvan alle woorden van de zoekterm in de naam staan (lege zoekterm: alles). */
export function matchFoods(query, list) {
  const words = norm(query).split(/\s+/).filter(Boolean);
  return list.filter((x) => words.every((w) => norm(x.name).includes(w)));
}

/** Product van Open Food Facts → { name, k, p, c, f per 100 g, g: voorgestelde portie in gram } of null zonder kcal. */
export function fromProduct(hit) {
  const n = hit.nutriments || {};
  const k = n['energy-kcal_100g'];
  // zonder kcal, in een ander schrift (bv. cyrillisch) of onmogelijke waarden (macro's samen veel meer dan de kcal): overslaan
  if (!(k >= 0) || !hit.product_name || /[^\u0000-ɏ -⁯]/.test(hit.product_name)) return null;
  if (4 * (n.proteins_100g || 0) + 4 * (n.carbohydrates_100g || 0) + 9 * (n.fat_100g || 0) > k * 1.3 + 20) return null;
  const brand = (hit.brands || []).map((b) => b.replace(/^xx:/, '')).filter(Boolean)[0];
  const r = (v) => Math.round((v || 0) * 10) / 10;
  return { name: brand && !norm(hit.product_name).includes(norm(brand)) ? `${hit.product_name} (${brand})` : hit.product_name,
    k: Math.round(k), p: r(n.proteins_100g), c: r(n.carbohydrates_100g), f: r(n.fat_100g), per: 100, g: Math.round(hit.serving_quantity) || 100 };
}

/** Wat je at: portie × voedingsmiddel. Met `per` (100 g) is `amount` het aantal gram, anders het aantal porties. */
export function portion(food, amount) {
  const x = food.per ? amount / food.per : amount;
  const label = food.per ? `${food.name} · ${amount} g` : amount === 1 ? food.name : `${food.name} × ${String(amount).replace('.', ',')}`;
  return { name: label, kcal: Math.round(food.k * x), p: Math.round(food.p * x), c: Math.round(food.c * x), f: Math.round(food.f * x) };
}

/**
 * Weekoverzicht: per dag gegeten en budget; tekort t.o.v. wat je echt verbrandt (onderhoud + alle extra beweging)
 * voor de dagen waarop je iets ingaf. 7 700 kcal ≈ 1 kg vet.
 * @param days [{ date, items, activities }]
 */
export function freeWeek(t, days) {
  const rows = days.map((d) => {
    const eaten = freeTotals(d.items).kcal;
    const b = freeBudget(t, d.activities);
    return { date: d.date, eaten, budget: b.kcal, logged: d.items.length > 0, deficit: t.maintenance + b.burned - eaten };
  });
  const logged = rows.filter((r) => r.logged);
  const deficit = logged.reduce((s, r) => s + r.deficit, 0);
  return { rows, avg: logged.length ? Math.round(logged.reduce((s, r) => s + r.eaten, 0) / logged.length) : 0,
    avgBudget: logged.length ? Math.round(logged.reduce((s, r) => s + r.budget, 0) / logged.length) : t.kcal,
    deficit, fatGrams: Math.round((deficit / 7700) * 1000) };
}
