// Veelgegeten dingen voor de vrije modus (zelf ingeven), per portie: k = kcal, p/c/f = gram eiwit/koolhydraten/vet.
// ok = goed tussendoortje (eiwit, fruit, noten): telt niet als snoepen. Schattingen; online zoeken (Open Food Facts) of zelf invullen voor iets anders.
import { EXTRA_FOODS } from './recipes.js';

const OWN = [
  // ontbijt en brood
  { name: '3 boterhammen met choco', k: 500, p: 13, c: 75, f: 17 },
  { name: '2 boterhammen met choco', k: 335, p: 9, c: 50, f: 11 },
  { name: 'Boterham met choco', k: 170, p: 4, c: 25, f: 6 },
  { name: 'Boterham met confituur', k: 135, p: 3, c: 28, f: 1 },
  { name: 'Boterham met hesp', k: 120, p: 9, c: 14, f: 3 },
  { name: 'Boterham met pindakaas', k: 180, p: 7, c: 15, f: 10 },
  { name: 'Sneetje wit brood', k: 90, p: 3, c: 17, f: 1 },
  { name: 'Sneetje bruin brood', k: 85, p: 4, c: 14, f: 1 },
  { name: 'Boter op brood (per boterham)', k: 35, p: 0, c: 0, f: 4 },
  { name: 'Granola met chocolade en melk (kom)', k: 310, p: 12, c: 42, f: 11 },
  { name: 'Cornflakes met melk (kom)', k: 240, p: 10, c: 42, f: 4 },
  { name: 'Yoghurt met fruit', k: 180, p: 8, c: 28, f: 4, ok: true },
  { name: 'Skyr natuur 0% vet (potje 150 g)', k: 95, p: 17, c: 6, f: 0, ok: true, top: true },
  { name: 'Skyr 0% met fruit (banaan, appel of 2 mandarijnen)', k: 175, p: 18, c: 27, f: 0, ok: true, top: true },
  { name: 'Griekse yoghurt 0% vet (150 g)', k: 85, p: 15, c: 6, f: 0, ok: true },
  { name: 'Roerei (2 eieren)', k: 200, p: 14, c: 1, f: 15 },
  { name: 'Croissant', k: 230, p: 5, c: 26, f: 12 },
  { name: 'Pistolet met choco', k: 280, p: 7, c: 42, f: 9 },
  // middag
  { name: 'Belegd broodje kaas-hesp', k: 480, p: 26, c: 55, f: 17 },
  { name: 'Belegd broodje gezond', k: 450, p: 22, c: 55, f: 15 },
  { name: 'Broodje martino', k: 520, p: 25, c: 55, f: 22 },
  { name: 'Broodje kip curry', k: 550, p: 24, c: 55, f: 26 },
  { name: 'Wrap (broodjeszaak)', k: 450, p: 22, c: 45, f: 19 },
  { name: 'Kom soep', k: 120, p: 4, c: 15, f: 4 },
  { name: 'Soep met balletjes', k: 180, p: 9, c: 15, f: 9 },
  { name: 'Salade met dressing (bistro)', k: 450, p: 25, c: 20, f: 30 },
  // avond
  { name: 'Bord pasta met saus', k: 650, p: 25, c: 90, f: 18 },
  { name: 'Aardappelen, groenten en vlees', k: 650, p: 35, c: 60, f: 28 },
  { name: 'Rijst met kip en groenten', k: 600, p: 40, c: 75, f: 12 },
  { name: 'Wok met noedels', k: 650, p: 28, c: 80, f: 22 },
  { name: 'Lasagne (portie)', k: 600, p: 30, c: 45, f: 32 },
  { name: 'Stoemp met worst', k: 750, p: 25, c: 65, f: 42 },
  { name: 'Vol-au-vent (zonder friet)', k: 450, p: 30, c: 15, f: 30 },
  { name: 'Pannenkoek met suiker', k: 200, p: 6, c: 30, f: 6 },
  { name: 'Fastfoodmenu (burger, friet, frisdrank)', k: 1100, p: 35, c: 140, f: 45 },
  { name: 'Fried chicken (3 stukken)', k: 750, p: 55, c: 30, f: 45 },
  // tussendoor
  { name: 'Banaan', k: 105, p: 1, c: 27, f: 0, ok: true, top: true },
  { name: 'Appel', k: 80, p: 0, c: 21, f: 0, ok: true },
  { name: 'Mandarijn', k: 35, p: 1, c: 9, f: 0, ok: true, top: true },
  { name: '2 mandarijnen', k: 70, p: 1, c: 18, f: 0, ok: true, top: true },
  { name: 'Handje noten (25 g)', k: 160, p: 5, c: 4, f: 14, ok: true },
  { name: 'Rijstwafel', k: 30, p: 1, c: 7, f: 0, ok: true, top: true },
  { name: '2 rijstwafels met fruit (banaan, appel of 2 mandarijnen)', k: 140, p: 2, c: 32, f: 1, ok: true, top: true },
  { name: 'Hardgekookt ei', k: 75, p: 7, c: 0, f: 5, ok: true },
  { name: '2 hardgekookte eieren', k: 150, p: 13, c: 1, f: 10, ok: true },
  { name: 'Glas melk (25 cl)', k: 115, p: 8, c: 12, f: 4, ok: true },
  { name: 'Koekje', k: 60, p: 1, c: 8, f: 3 },
  { name: '2 speculoosjes', k: 70, p: 1, c: 11, f: 3 },
  { name: 'Ijsje', k: 250, p: 4, c: 30, f: 13 },
  { name: 'Zakje snoep (100 g)', k: 350, p: 5, c: 80, f: 0 },
  { name: 'Proteïnereep', k: 200, p: 20, c: 20, f: 7, ok: true },
  // drank
  { name: 'Cola (33 cl)', k: 140, p: 0, c: 35, f: 0 },
  { name: 'Cola zero (33 cl)', k: 1, p: 0, c: 0, f: 0 },
  { name: 'Fruitsap (glas)', k: 90, p: 1, c: 21, f: 0 },
  { name: 'Koffie met melk', k: 20, p: 1, c: 2, f: 1 },
  { name: 'Cappuccino', k: 90, p: 5, c: 8, f: 4 },
  { name: 'Latte macchiato', k: 150, p: 8, c: 12, f: 7 },
  { name: 'Chocomelk (25 cl)', k: 200, p: 8, c: 28, f: 6, ok: true },
  { name: 'Zwaar bier (33 cl)', k: 280, p: 2, c: 22, f: 0 },
  // sauzen en smeersels per 100 g; u = voorgestelde eenheid (soeplepel ± 15 g, koffielepel ± 5 g)
  ...[['Mayonaise', 680, 1, 2, 75], ['Ketchup', 110, 1, 25, 0], ['Curryketchup', 120, 1, 27, 0], ['Andalousesaus', 450, 1, 12, 44],
    ['Cocktailsaus', 460, 1, 12, 45], ['Samuraisaus', 520, 1, 8, 53], ['Vinaigrette', 400, 0, 8, 40], ['Pesto', 450, 5, 6, 45],
    ['Sojasaus', 60, 8, 6, 0], ['Honing', 330, 0, 82, 0]].map(([name, k, p, c, f]) => ({ name, k, p, c, f, per: 100, g: 15, u: 'soeplepel' })),
  ...[['Choco (smeerpasta)', 540, 6, 55, 32], ['Pindakaas', 600, 25, 15, 50], ['Confituur', 250, 0, 60, 0], ['Boter', 740, 1, 1, 82]]
    .map(([name, k, p, c, f]) => ({ name, k, p, c, f, per: 100, g: 10, u: 'koffielepel' })),
];

export const QUICK_FOODS = [...OWN, ...EXTRA_FOODS];
