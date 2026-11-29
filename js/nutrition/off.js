// Online zoeken in Open Food Facts (gratis, open databank met supermarktproducten). Enkel de zoekterm wordt verstuurd.
import { fromProduct } from './free.js';

const URL = 'https://search.openfoodfacts.org/search';

export async function searchProducts(query) {
  const q = query.trim();
  if (q.length < 2) throw new Error('Typ minstens 2 letters om online te zoeken.');
  const params = new URLSearchParams({ q, page_size: '30', langs: 'nl,fr,en', fields: 'product_name,brands,nutriments,serving_quantity' });
  let res;
  try {
    res = await fetch(`${URL}?${params}`, { signal: AbortSignal.timeout(15000) });
  } catch {
    throw new Error('Online zoeken lukt niet. Heb je internet?');
  }
  if (!res.ok) throw new Error('De voedingsdatabank antwoordt even niet. Probeer later opnieuw of vul zelf in.');
  const seen = new Set();
  return ((await res.json()).hits || []).map(fromProduct)
    .filter((x) => x && !seen.has(x.name.toLowerCase()) && seen.add(x.name.toLowerCase())).slice(0, 15);
}
