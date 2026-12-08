// Rust: ademhalingsoefeningen en begeleide oefeningen (pure logica, geen DOM/opslag).
import { addDays, mondayOf } from '../dates.js';

// fase: [tekst, seconden, soort, uitleg?] — soort bepaalt de cirkel: in = groot, out = klein, hold = blijft.
export const BREATHS = [
  { id: 'doos', name: 'Doosademhaling', sub: '4 in · 4 vast · 4 uit · 4 vast', minutes: [2, 5, 10],
    why: 'Rustig en gelijkmatig. Goed om je hoofd leeg te maken voor je iets moeilijks doet.',
    pattern: [['Adem in', 4, 'in'], ['Vasthouden', 4, 'hold'], ['Adem uit', 4, 'out'], ['Vasthouden', 4, 'hold']] },
  { id: 'kalm', name: 'Lange uitademing', sub: '4 in · 6 uit', minutes: [2, 5, 10],
    why: 'Een langere uitademing remt je hartslag af. De snelste manier om tot rust te komen bij stress.',
    pattern: [['Adem in door je neus', 4, 'in'], ['Adem langzaam uit', 6, 'out']] },
  { id: 'coherent', name: 'Rustige ademhaling', sub: '5,5 in · 5,5 uit', minutes: [5, 10, 15],
    why: 'Ongeveer 5,5 ademhalingen per minuut: brengt hart en ademhaling in een rustig ritme.',
    pattern: [['Adem in', 5.5, 'in'], ['Adem uit', 5.5, 'out']] },
  { id: 'zucht', name: 'Dubbele zucht', sub: '2× in · lang uit', minutes: [1, 2, 5],
    why: 'Twee keer kort inademen, dan lang uitademen. Werkt al na één of twee keer bij acute stress.',
    pattern: [['Adem in door je neus', 3, 'in'], ['Nog een beetje erbij', 1, 'top'], ['Lang uit door je mond', 7, 'out'], ['Even niets', 2, 'rest']] },
  { id: 'slaap', name: '4-7-8 om te slapen', sub: '4 in · 7 vast · 8 uit', minutes: [2, 4, 6],
    why: 'In bed, lichten uit. Begin met een paar rondes; voel je je licht in het hoofd, adem dan gewoon verder.',
    pattern: [['Adem in door je neus', 4, 'in'], ['Vasthouden', 7, 'hold'], ['Uit door je mond', 8, 'out']] },
];

const scan = (part, extra = '') => [`Breng je aandacht naar ${part}. ${extra}Merk op wat je voelt, zonder iets te veranderen.`, 40];

// stappen: [tekst, seconden]
export const GUIDED = [
  { id: 'adem', name: 'Aandacht bij je adem', sub: 'Stille meditatie met af en toe een herinnering', minutes: [5, 10, 15],
    intro: [
      ['Ga rechtop zitten, voeten op de grond. Sluit je ogen of kijk zacht naar de grond.', 15],
      ['Adem drie keer diep in en langzaam uit.', 20],
      ['Laat je ademhaling nu gewoon gaan, zoals ze vanzelf gaat.', 15],
      ['Voel waar je de adem het duidelijkst voelt: je neus, je borst of je buik. Blijf daar met je aandacht.', 30],
    ],
    reminders: [
      'Dwaal je af? Dat is normaal. Merk het op en ga vriendelijk terug naar je adem.',
      'Voel de adem binnenkomen en weer naar buiten gaan.',
      'Gedachten mogen er zijn. Laat ze voorbijdrijven als wolken.',
      'Tel eventueel je ademhalingen, van één tot tien, en begin dan opnieuw.',
    ],
    outro: [['Verdiep je ademhaling. Beweeg je vingers en tenen.', 15], ['Open langzaam je ogen. Neem deze rust mee.', 10]] },
  { id: 'bodyscan', name: 'Bodyscan', sub: 'Lichaam van voeten tot hoofd ontspannen',
    steps: [
      ['Ga liggen of zit gemakkelijk. Sluit je ogen en adem een paar keer rustig uit.', 20],
      ['Voel het gewicht van je lichaam op de ondergrond. Je hoeft niets te doen.', 20],
      scan('je voeten', 'Tenen, voetzolen, hielen. '),
      scan('je onderbenen en knieën'),
      scan('je bovenbenen en heupen'),
      scan('je buik', 'Voel hoe hij op en neer gaat met je adem. '),
      scan('je rug', 'Laat je rug zwaar worden. '),
      scan('je borst'),
      scan('je handen en armen'),
      scan('je schouders en nek', 'Laat je schouders zakken bij elke uitademing. '),
      scan('je gezicht', 'Ontspan je kaak, je ogen en je voorhoofd. '),
      ['Voel nu je hele lichaam tegelijk, als één geheel. Adem in en uit.', 45],
      ['Verdiep je ademhaling, beweeg rustig en open je ogen wanneer je klaar bent.', 15],
    ] },
  { id: 'spieren', name: 'Spierontspanning', sub: 'Aanspannen en loslaten, spiergroep per spiergroep',
    steps: [
      ['Ga gemakkelijk zitten of liggen. Je spant telkens een spiergroep 5 seconden aan en laat dan los.', 15],
      ...[['je handen: maak vuisten', 'je handen'], ['je armen: buig ze en span je biceps', 'je armen'],
        ['je schouders: trek ze op naar je oren', 'je schouders'], ['je gezicht: knijp je ogen dicht en klem je kaak', 'je gezicht'],
        ['je buik: trek hem stevig in', 'je buik'], ['je benen: strek ze en span je dijen', 'je benen'],
        ['je voeten: krul je tenen', 'je voeten']]
        .flatMap(([tense, part]) => [[`Span ${tense}. Houd vast...`, 6], [`En los. Voel het verschil in ${part}. Laat ze zwaar en warm worden.`, 24]]),
      ['Voel je hele lichaam. Alles is los en zwaar. Adem rustig verder.', 40],
      ['Beweeg je vingers en tenen en kom rustig terug.', 15],
    ] },
  { id: 'zintuigen', name: '5-4-3-2-1', sub: 'Terug naar het hier en nu bij piekeren of onrust',
    steps: [
      ['Adem rustig in en uit. Je gaat je zintuigen een voor een gebruiken.', 15],
      ['Kijk rond en benoem vijf dingen die je ziet.', 40],
      ['Merk vier dingen op die je voelt: je kleren, de stoel, de lucht op je huid.', 40],
      ['Luister naar drie geluiden, dichtbij en veraf.', 35],
      ['Zoek twee dingen die je ruikt.', 30],
      ['Merk één ding op dat je proeft.', 20],
      ['Adem nog drie keer diep in en uit. Je bent hier, nu.', 25],
    ] },
  { id: 'pauze', name: 'Even resetten', sub: 'Korte pauze aan je bureau',
    steps: [
      ['Leg je gsm even neer en zet je voeten plat op de grond.', 10],
      ['Rol je schouders vijf keer naar achteren.', 20],
      ['Draai je hoofd langzaam naar links en naar rechts.', 20],
      ['Adem vier tellen in en zes tellen uit. Doe dat een paar keer.', 50],
      ['Kijk uit het raam of naar iets ver weg. Laat je ogen rusten.', 30],
      ['Wat heb je nu nodig? Water, beweging, een pauze? Neem het.', 20],
      ['Adem nog één keer diep uit. Klaar.', 10],
    ] },
];

// ---------------------------------------------------------------- nek, schouders en rug (aan het bureau)
/** Veiligheid vóór je begint (startscherm van elke bureauroutine). */
export const DESK_START = 'Zit rechtop of sta, voeten plat op de grond, schouders laag. Beweeg traag en blijf rustig ademen. Een lichte rek is genoeg, nooit forceren. Tintelingen, uitstraling in je arm of duizelig? Stop dan.';
// oefening: { name, text, sec (geschatte duur per kant), hold: seconden aanhouden (klok; zonder = herhalingen in eigen tempo),
//   sides: 2 = links en rechts, video: YouTube-zoekterm }
const D = {
  chin: { name: 'Kin intrekken', text: 'Schuif je kin recht naar achter (dubbele kin), hou 3 tellen vast en los. Blijf recht vooruit kijken. 8 keer.', sec: 40, video: 'chin tuck exercise neck posture' },
  side: { name: 'Nek zijwaarts rekken', text: 'Laat je oor rustig zakken naar je schouder. De andere schouder blijft laag. Hou 20 seconden en adem door.', sec: 25, hold: 20, sides: 2, video: 'seated upper trapezius neck side stretch' },
  roll: { name: 'Schouders rollen', text: 'Rol je schouders traag naar achteren: omhoog, naar achter en naar beneden. 10 keer, groot en rustig.', sec: 30, video: 'shoulder rolls exercise' },
  squeeze: { name: 'Schouderbladen samenknijpen', text: 'Ellebogen gebogen naast je lichaam. Knijp je schouderbladen naar achter en naar beneden, hou 5 tellen en los. 8 keer.', sec: 50, video: 'seated scapular squeeze exercise' },
};
export const DESK = [
  { id: 'nek', name: 'Nek', sub: 'Stijve nek na lang zitten of schermwerk', items: [D.chin, D.side,
    { name: 'Hoofd draaien', text: 'Draai je hoofd traag naar links en naar rechts, telkens zo ver als comfortabel. 5 keer per kant.', sec: 35, video: 'seated neck rotation stretch' },
    { name: 'Schouderbladheffer', text: 'Draai je neus naar je oksel en laat je hoofd zakken. Leg eventueel je hand zacht op je achterhoofd, zonder te trekken. Hou 20 seconden.', sec: 25, hold: 20, sides: 2, video: 'levator scapulae stretch seated' }] },
  { id: 'schouders', name: 'Schouders', sub: 'Spanning uit je schouders en borst', items: [D.roll,
    { name: 'Optrekken en loslaten', text: 'Trek je schouders op naar je oren en adem in, hou 3 tellen... en laat ze met een zucht vallen. 5 keer.', sec: 35, video: 'shoulder shrug and release relaxation' },
    D.squeeze,
    { name: 'W-armen', text: 'Ellebogen gebogen, handen op schouderhoogte. Duw je ellebogen naar achter en naar beneden, borst open. 10 keer.', sec: 40, video: 'W exercise shoulder blades posture' },
    { name: 'Borst openen in de deuropening', text: 'Sta in een deuropening, onderarm tegen de deurpost, elleboog op schouderhoogte. Stap een klein beetje vooruit tot je een rek voelt in je borst. Hou 30 seconden, gewoon staan, niet hangen. Geen deur bij de hand? Handen achter je hoofd en ellebogen wijd open.', sec: 35, hold: 30, sides: 2, video: 'doorway chest stretch' },
    { name: 'Pull-apart', text: 'Hou het elastiek voor je op schouderhoogte met gestrekte armen en trek het open tot tegen je borst. 12 keer. Zonder elastiek: dezelfde beweging met lege handen.', sec: 45, video: 'resistance band pull apart proper form' }] },
  { id: 'rug', name: 'Bovenrug', sub: 'Volledige pauze voor nek, schouders en rug', items: [
    { name: 'Buikademhaling', text: 'Leg een hand op je buik. Adem drie keer diep in door je neus en lang uit.', sec: 25 },
    { name: 'Kat-koe zittend', text: 'Handen op je knieën. Adem in: borst vooruit, rug hol. Adem uit: rug bol, kin naar je borst. Traag, 8 keer.', sec: 50, video: 'seated cat cow stretch' },
    D.chin, D.roll,
    { name: 'Bovenlichaam draaien', text: 'Armen gekruist op je borst, heupen blijven recht vooruit. Draai je bovenlichaam weg terwijl je uitademt, en terug. 8 keer.', sec: 35, sides: 2, video: 'seated thoracic rotation stretch' },
    { name: 'Zijwaarts buigen', text: 'Eén arm boven je hoofd, buig rustig naar de andere kant tot je een rek voelt in je flank. Hou 20 seconden.', sec: 25, hold: 20, sides: 2, video: 'seated side bend stretch' },
    D.squeeze, D.side,
    { name: 'Bovenrug rond', text: 'Sla je armen om je heen alsof je jezelf een knuffel geeft. Maak je bovenrug rond en adem in tussen je schouderbladen. 20 seconden.', sec: 30, hold: 20, video: 'self hug upper back stretch' },
    { name: 'Borst open tegen de rugleuning', text: 'Handen achter je hoofd, ellebogen wijd. Leun rustig achterover tegen de rugleuning en kijk licht omhoog. 5 keer.', sec: 30, video: 'seated thoracic extension chair' },
    { name: 'Staand achterover', text: 'Sta op. Handen in je onderrug, duw je heupen zacht naar voren en kijk licht omhoog. 5 keer.', sec: 30, video: 'standing back extension stretch' }] },
];

export const exerciseById = (id) => [...BREATHS, ...GUIDED, ...DESK].find((e) => e.id === id);

/** Volledige reeks fasen of stappen ({ text, sec, kind }) voor een oefening en gekozen aantal minuten. */
export function timeline(ex, minutes) {
  if (ex.pattern) {
    const cycle = ex.pattern.reduce((s, p) => s + p[1], 0);
    const rounds = Math.max(1, Math.round((minutes * 60) / cycle));
    return [...Array(rounds)].flatMap(() => ex.pattern.map(([text, sec, kind]) => ({ text, sec, kind })));
  }
  if (ex.steps) return ex.steps.map(([text, sec, kind, say]) => ({ text, sec, kind, say }));
  if (ex.items) return ex.items.map((s) => ({ text: s.text, sec: s.sec * (s.sides || 1) })); // bureauroutine (stap per stap)
  // stille meditatie: intro, dan stilte met om de ± 90 s een herinnering, dan afsluiten
  const step = ([text, sec]) => ({ text, sec });
  const fixed = [...ex.intro, ...ex.outro].reduce((s, p) => s + p[1], 0);
  const quiet = Math.max(60, minutes * 60 - fixed);
  const n = Math.max(1, Math.round(quiet / 90));
  const middle = [...Array(n)].map((_, i) => ({ text: ex.reminders[i % ex.reminders.length], sec: Math.round(quiet / n) }));
  return [...ex.intro.map(step), ...middle, ...ex.outro.map(step)];
}

export const totalSeconds = (tl) => tl.reduce((s, p) => s + p.sec, 0);

/** Waar zit je na `elapsed` seconden? → { i, left } (i = tl.length als het gedaan is). */
export function positionAt(tl, elapsed) {
  let t = elapsed;
  for (let i = 0; i < tl.length; i++) {
    if (t < tl[i].sec) return { i, left: tl[i].sec - t };
    t -= tl[i].sec;
  }
  return { i: tl.length, left: 0 };
}

/** Statistiek uit de log [{ date, id, min }]: minuten deze week, dagen op rij (tot vandaag of gisteren), totaal. */
export function calmStats(log, todayIso) {
  const days = new Set(log.map((l) => l.date));
  const monday = mondayOf(todayIso);
  let d = days.has(todayIso) ? todayIso : addDays(todayIso, -1);
  let streak = 0;
  while (days.has(d)) { streak++; d = addDays(d, -1); }
  return {
    week: log.filter((l) => l.date >= monday && l.date <= todayIso).reduce((s, l) => s + l.min, 0),
    streak,
    total: log.reduce((s, l) => s + l.min, 0),
  };
}

// ---------------------------------------------------------------- bekkenbodem
export const PELVIC = 'bekkenbodem';
/** Opbouw volgens het aantal dagen dat je de oefening deed: houding en hoe lang je vasthoudt. */
const PELVIC_LEVELS = [
  { from: 0, pose: 'Liggend', hold: 5, start: 'Lig op je rug, knieën gebogen en voeten plat op de grond.' },
  { from: 14, pose: 'Zittend', hold: 7, start: 'Zit rechtop op een stoel, voeten plat op de grond.' },
  { from: 28, pose: 'Staand', hold: 10, start: 'Sta rechtop, voeten op heupbreedte, knieën niet op slot.' },
];
const FIND = {
  m: 'Span aan alsof je je plas ophoudt en je penis een beetje naar binnen trekt: je balzak gaat licht omhoog.',
  v: 'Span aan alsof je je plas ophoudt en je vagina naar binnen en omhoog trekt.',
};
export const pelvicLevel = (days) => PELVIC_LEVELS.findLast((l) => days >= l.from);

/** Stand van zaken: { done (vandaag), streak, days, level } */
export function pelvicStatus(log, todayIso) {
  const own = log.filter((l) => l.id === PELVIC);
  const days = new Set(own.map((l) => l.date)).size;
  return { done: own.some((l) => l.date === todayIso), streak: calmStats(own, todayIso).streak, days, level: pelvicLevel(days) };
}

/** Oefening op maat (man/vrouw, niveau): 10× lang knijpen, 10× kort, volledig loslaten. Kleiner = aanspannen. */
export function pelvicExercise(sex, days) {
  const l = pelvicLevel(days);
  const times = (n, f) => [...Array(n)].flatMap((_, i) => f(`${i + 1}/${n}`));
  return {
    id: PELVIC, name: 'Bekkenbodem', sub: `${l.pose} · ${l.hold} s vasthouden`,
    why: 'Sterke bekkenbodemspieren helpen tegen druppelverlies, geven meer controle en steunen je romp bij springen, tillen en hoesten. Resultaat na 6 à 12 weken.',
    steps: [
      ['Klaarzetten', 15, 'rest', l.start],
      ['Zoek de spieren', 15, 'rest', `${FIND[sex] || FIND.m} Billen, buik en dijen blijven los.`],
      ...times(10, (n) => [['Knijp', l.hold, 'out', `Adem uit en hou vast · ${n}`], ['Los', l.hold, 'in', 'Laat volledig los en adem in']]),
      ['Rust', 10, 'rest', 'Adem rustig. Nu kort en krachtig.'],
      ...times(10, (n) => [['Knijp', 1, 'out', `Kort · ${n}`], ['Los', 1, 'in', `Kort · ${n}`]]),
      ['Ontspan', 20, 'in', 'Laat alles los en adem diep in je buik. Loslaten is even belangrijk als aanspannen.'],
    ],
  };
}

/** Rust-statistiek zonder de bekkenbodem (die heeft een eigen reeks). */
export const calmOnly = (log) => log.filter((l) => l.id !== PELVIC);
