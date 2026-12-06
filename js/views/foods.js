// Mijn producten: wat je eerder ingaf of online vond (Recent, Snel toevoegen) aanpassen, verwijderen of toevoegen.
import { h, icon, nl, toast, back, pageHead, sheet, segmented, numInput } from '../ui.js';
import * as fs from '../nutrition/food-store.js';
import { row } from './today.js';

export function renderMyFoods(rerender) {
  const list = fs.recentFoods();
  return h('div', { class: 'page' }, back(), pageHead('Profiel', 'Mijn producten'),
    h('p', { class: 'small muted' }, 'Wat je eerder ingaf of online vond. Deze lijst verschijnt bij Recent en Snel toevoegen. Tik om aan te passen.'),
    h('button', { class: 'btn primary wide', onclick: () => editor(null, rerender) }, icon('plus'), 'Nieuw product'),
    list.length ? list.map((x, i) => row({ name: x.name,
      meta: `${nl(x.k)} kcal${x.p ? ` · ${x.p} g eiwit` : ''} ${x.per ? 'per 100 g' : 'per portie'}`,
      target: () => editor(i, rerender),
      remove: () => { if (confirm(`"${x.name}" verwijderen uit je producten? Wat je al at, blijft staan.`)) { fs.removeMyFood(i); rerender(); } } }))
      : h('p', { class: 'muted' }, 'Nog geen eigen producten. Ze komen er vanzelf bij als je eten ingeeft.'));
}

/** Onderblad om een product aan te passen (`index`) of toe te voegen (null). */
function editor(index, rerender) {
  const x = index == null ? {} : fs.recentFoods()[index];
  let per = !!x.per;
  const name = h('input', { type: 'text', placeholder: 'bv. proteïnepudding', value: x.name || '' });
  const kcal = numInput(x.k ?? '', 'kcal'), p = numInput(x.p || '', 'optioneel');
  const err = h('div', { class: 'error' });
  const close = sheet(index == null ? 'Nieuw product' : 'Product aanpassen', h('div', { class: 'form' },
    h('label', {}, 'Naam', name),
    h('div', { class: 'label' }, 'Waarden', segmented([[false, 'per portie'], [true, 'per 100 g']], (v) => per === v, (v) => { per = v; })),
    h('div', { class: 'two' }, h('label', {}, 'Kcal', kcal), h('label', {}, 'Eiwit (g)', p)), err,
    h('button', { class: 'btn primary wide', onclick: () => {
      try { fs.saveMyFood(index, { name: name.value, k: kcal.value, p: p.value, per }); close(); toast('Bewaard'); rerender(); } catch (e) { err.textContent = e.message; }
    } }, 'Bewaren')));
}
