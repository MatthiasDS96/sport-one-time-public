// Recepten op basis van wat de gebruiker graag eet (vragenlijst 8/11/2026).
// Niet gebruiken: platte kaas, witte pens, aubergine, rauwe tomaat, geitenkaas, plakjes kaas, olijven,
// mosselen, stoofvlees, zalm, tonijn, peterselie, gember, look, ui. Meal prep: max. 1 uur koken per beurt, geen lang stoofwerk.
//
// Hoeveelheden zijn voor 1 portie; de planner schaalt ze naar het kcal-doel.
// ingredients: [foodId, hoeveelheid] (gram/ml, of aantal stuks bij 'stuk'-voeding)
// type: 'ontbijt' | 'hoofd' | 'snack'
// mealprep: geschikt om op voorhand te koken; keeps: dagen houdbaar in de koelkast
// fresh: liefst vers maken (weekend); office: makkelijk mee te nemen
// lunchbox: boterhammen om mee te nemen (ontbijt op kantoordagen); fixed: ingrediënten die niet geschaald worden
// boiledEggs: hardgekookte eieren, die worden mee gekookt bij de meal prep
// phases: fase per stap voor de meal-prepwerkwijze (O oven/airfryer, W water, S snijden, B bakken, P pan, A afwerken)
// favorite: vaste keuze als ontbijt op dagen zonder kantoor (boterhammen enkel op kantoordagen)
// optional: mag minder of weg (bv. room als je niet de juiste hoeveelheid hebt); airfryer: gemaakt in de airfryer
// orAirfryer: pan met olie of airfryer zonder olie; kiezen bij het afvinken (olie telt dan niet mee)
// months: enkel voorstellen in deze maanden (seizoen); ook ingrediënten kunnen months hebben (foods.js)
// heavy: kan maagzuur uitlokken (tomaat, pikant, room/vettig): bij "gevoelige maag" minder vaak; stomachTip: mildere aanpak

export const RECIPES = [
  // =========================== ONTBIJT ===========================
  {
    id: 'granola-choco', name: 'Chocoladegranola met melk', type: 'ontbijt',
    minutes: 2, quick: true, favorite: true,
    ingredients: [['chocogranola', 60], ['melk', 200]],
    steps: ['Doe de granola in een kom en giet er de koude melk over.'],
    tip: 'Je vertrouwde granola met chocolade (bv. Bamboo). Weeg eens af: een kom is snel 80–100 g in plaats van 60 g.',
  },
  {
    id: 'proteine-havermout', name: 'Proteïne-havermout met banaan', type: 'ontbijt',
    minutes: 7, quick: true,
    ingredients: [['havermout', 60], ['melk', 250], ['skyr', 100], ['banaan', 0.5], ['kaneel', 0]],
    steps: [
      'Doe havermout en melk in een kom of pannetje.',
      'Verwarm 2 minuten in de microgolf (of 4 minuten in een pannetje), roer halverwege.',
      'Roer de skyr erdoor als het iets afgekoeld is (anders schift hij).',
      'Werk af met schijfjes banaan en kaneel.',
    ],
    tip: 'Skyr pas op het einde toevoegen: zo blijft het romig en krijg je extra eiwit.',
  },
  {
    id: 'overnight-oats', name: 'Overnight oats met blauwe bessen', type: 'ontbijt',
    minutes: 5, quick: true, mealprep: true, keeps: 3, office: true,
    ingredients: [['havermout', 50], ['melk', 150], ['skyr', 150], ['bessen', 80], ['noten', 10]],
    steps: [
      'Meng havermout, melk en skyr in een potje of doosje.',
      'Leg de (bevroren) blauwe bessen erop; ze ontdooien vanzelf.',
      'Sluit af en zet minstens 6 uur (of een nacht) in de koelkast.',
      'Strooi de noten erover net voor je eet.',
    ],
    tip: 'Maak er meteen 3 potjes van: ideaal voor je kantoordagen.',
  },
  {
    id: 'roerei-boterhammen', name: 'Roerei met ham en komkommer', type: 'ontbijt',
    minutes: 10,
    ingredients: [['ei', 3], ['hambeleg', 60], ['komkommer', 80], ['olie', 5], ['peperzout', 0]],
    steps: [
      'Klop de eieren los met peper en zout.',
      'Verwarm de olie in een antikleefpan op middelhoog vuur.',
      'Giet de eieren in de pan en roer rustig met een spatel tot ze net gestold zijn.',
      'Serveer met de ham en schijfjes komkommer.',
    ],
    tip: 'Haal de pan van het vuur als het ei nog licht glanst: het garen gaat nog even door.',
  },
  {
    id: 'yoghurt-bowl', name: 'Skyr-bowl met granola en fruit', type: 'ontbijt',
    minutes: 3, quick: true,
    ingredients: [['skyr', 250], ['granola', 35], ['aardbeien', 100], ['noten', 10]],
    steps: [
      'Schep de skyr in een kom.',
      'Werk af met granola, fruit en noten.',
    ],
    tip: 'Geen aardbeien? Gebruik blauwe bessen of een halve banaan.',
  },
  {
    id: 'boterhammen-beleg', name: 'Boterhammen met kip, ham en een ei', type: 'ontbijt',
    minutes: 5, quick: true, office: true, lunchbox: true, boiledEggs: true, fixed: ['brood'],
    ingredients: [['brood', 3], ['kipbeleg', 60], ['hambeleg', 40], ['ei', 1], ['komkommer', 50], ['mosterd', 5]],
    steps: [
      'Neem een ei dat je bij de meal prep kookte en pel het.',
      'Beleg de boterhammen met kipfilet en ham, eventueel een dun laagje mosterd.',
      'Eet er het ei en schijfjes komkommer bij. Op kantoordagen: inpakken en meenemen.',
    ],
    tip: 'Geen meal prep? Kook het ei 8 minuten en laat het schrikken onder koud water.',
  },
  {
    id: 'boterhammen-ham-ei', name: 'Boterhammen met ham en ei', type: 'ontbijt',
    minutes: 5, quick: true, office: true, lunchbox: true, boiledEggs: true, fixed: ['brood'],
    ingredients: [['brood', 3], ['hambeleg', 60], ['ei', 2], ['komkommer', 50], ['mosterd', 5]],
    steps: [
      'Neem de eieren die je bij de meal prep kookte en pel ze.',
      'Beleg 3 boterhammen met ham, een dun laagje mosterd en de eieren in schijfjes.',
      'Pak ze in met de komkommer in een doosje: eet ze onderweg of als je op kantoor toekomt.',
    ],
    tip: 'Klaarmaken de avond voordien: dan heb je \'s ochtends geen werk.',
  },
  {
    id: 'omelet-champignons', name: 'Omelet met champignons en ham', type: 'ontbijt',
    minutes: 12,
    ingredients: [['ei', 3], ['champignons', 80], ['hambeleg', 50], ['olie', 5], ['peperzout', 0]],
    steps: [
      'Snijd de champignons in plakjes en de ham in reepjes.',
      'Bak de champignons 4 minuten in de olie tot ze goudbruin zijn.',
      'Klop de eieren los met peper en zout, giet over de champignons en leg de ham erop.',
      'Laat op laag vuur stollen met een deksel op de pan (± 4 minuten).',
    ],
  },

  // =========================== HOOFDGERECHTEN (meal prep) ===========================
  {
    id: 'kip-teriyaki', name: 'Kip teriyaki met rijst en broccoli', type: 'hoofd',
    minutes: 30, mealprep: true, phases: 'WSBPPA', keeps: 4, office: true,
    ingredients: [['kipfilet', 160], ['rijst', 75], ['broccoli', 150], ['wortel', 60], ['sojasaus', 15],
      ['honing', 10], ['maizena', 5], ['olie', 5], ['sesam', 3]],
    steps: [
      'Kook de rijst volgens de verpakking.',
      'Meng sojasaus, honing, maizena en 3 el water: dat is je teriyakisaus.',
      'Snijd de kip in blokjes en bak ze 6–7 minuten in de olie tot ze rondom bruin en gaar zijn.',
      'Kook of stoom intussen de broccoliroosjes en wortelschijfjes 5 minuten (beetgaar).',
      'Giet de saus over de kip en laat 1–2 minuten indikken tot hij glanst.',
      'Verdeel rijst, groenten en kip over de doosjes en strooi sesamzaad erover.',
    ],
    tip: 'Laat de doosjes eerst afkoelen voor je ze sluit en in de koelkast zet.',
  },
  {
    id: 'pasta-bolognese', name: 'Pasta bolognese vol groenten', type: 'hoofd',
    heavy: true, stomachTip: 'Gevoelige maag: neem wat minder passata en meer geraspte wortel (zachter), mager gehakt en laat de saus lang genoeg pruttelen.',
    minutes: 35, mealprep: true, phases: 'SBPPW', keeps: 4, freezes: true,
    ingredients: [['rundgehakt', 125], ['pasta', 80], ['passata', 150], ['wortel', 60], ['courgette', 80],
      ['champignons', 60], ['olie', 5], ['oregano', 0], ['peperzout', 0]],
    steps: [
      'Snijd wortel, courgette en champignons heel fijn (of rasp de wortel).',
      'Bak het gehakt rul in de olie en kruid met peper en zout.',
      'Voeg de groenten toe en bak 5 minuten mee.',
      'Giet de passata erbij met de Italiaanse kruiden en laat minstens 15 minuten zachtjes pruttelen.',
      'Kook intussen de pasta beetgaar en meng of verdeel over de doosjes.',
    ],
    tip: 'De saus vriest perfect in: maak gerust een dubbele portie.',
  },
  {
    id: 'kip-curry', name: 'Kippencurry met bloemkool en erwtjes', type: 'hoofd',
    heavy: true, stomachTip: 'Gevoelige maag: neem de helft van de currypasta (gele is het mildst) of vervang ze door een theelepel kerrie.',
    minutes: 30, mealprep: true, phases: 'WBBPA', keeps: 4, freezes: true,
    ingredients: [['kipfilet', 150], ['rijst', 70], ['bloemkool', 150], ['erwten', 60], ['kokosmelk', 80],
      ['currypasta', 15], ['olie', 5]],
    steps: [
      'Kook de rijst volgens de verpakking.',
      'Bak de currypasta 1 minuut in de olie.',
      'Voeg de kip in blokjes toe en bak 4 minuten.',
      'Voeg de bloemkoolroosjes, de kokosmelk en een scheutje water toe; laat 10 minuten sudderen met deksel.',
      'Doe de erwtjes erbij voor de laatste 3 minuten. Serveer met de rijst.',
    ],
  },
  {
    id: 'balletjes-tomatensaus', name: 'Kipballetjes in tomatensaus met pasta', type: 'hoofd',
    heavy: true, stomachTip: 'Gevoelige maag: meng een scheutje kookroom of wat geraspte wortel door de saus, dat maakt de tomaat zachter.',
    minutes: 35, mealprep: true, phases: 'SBPPW', keeps: 4, freezes: true,
    ingredients: [['kipgehakt', 150], ['pasta', 80], ['passata', 200], ['courgette', 100],
      ['olie', 5], ['oregano', 0], ['peperzout', 0]],
    steps: [
      'Kruid het gehakt met peper, zout en wat Italiaanse kruiden en draai er kleine balletjes van.',
      'Bak de balletjes rondom bruin in de olie (± 5 minuten) en haal ze uit de pan.',
      'Bak de courgette in blokjes 3 minuten in dezelfde pan.',
      'Giet de passata erbij, leg de balletjes terug en laat 12 minuten zachtjes garen.',
      'Kook intussen de pasta beetgaar.',
    ],
  },
  {
    id: 'hachis-parmentier', name: 'Hachis parmentier met bloemkoolpuree', type: 'hoofd',
    minutes: 45, mealprep: true, phases: 'WBAAO', keeps: 4, freezes: true,
    ingredients: [['rundgehakt', 130], ['aardappel', 250], ['bloemkool', 150], ['wortel', 80],
      ['melk', 50], ['passata', 50], ['olie', 5], ['nootmuskaat', 0], ['peperzout', 0]],
    steps: [
      'Kook aardappelen en bloemkool samen gaar in gezouten water (± 20 minuten).',
      'Bak intussen het gehakt rul met de fijngesneden wortel; voeg de passata toe en laat 10 minuten stoven.',
      'Giet aardappelen en bloemkool af en stamp fijn met de warme melk, peper, zout en nootmuskaat.',
      'Doe het gehakt in een ovenschaal (of in de doosjes) en schep de puree erover.',
      'Bak 15 minuten in de oven op 200 °C tot de bovenkant goudbruin is.',
    ],
    tip: 'De bloemkool in de puree spaart kcal zonder dat je het proeft.',
  },
  {
    id: 'wok-varken-noedels', name: 'Wok met varkensreepjes en noedels', type: 'hoofd',
    minutes: 25, mealprep: true, phases: 'WSBPA', keeps: 3,
    ingredients: [['varkensreepjes', 150], ['mie', 70], ['courgette', 100], ['wortel', 80], ['champignons', 80],
      ['sojasaus', 20], ['olie', 7]],
    steps: [
      'Kook de noedels volgens de verpakking, spoel af met koud water en laat uitlekken.',
      'Snijd courgette en wortel in dunne reepjes en de champignons in plakjes.',
      'Bak het vlees 3 minuten op hoog vuur in een wok met de helft van de olie; haal eruit.',
      'Wok de groenten 4 minuten in de rest van de olie.',
      'Doe vlees en noedels terug, voeg de sojasaus toe en wok nog 1 minuut.',
    ],
  },
  {
    id: 'nasi-goreng', name: 'Milde nasi goreng met varkensreepjes en ei', type: 'hoofd',
    minutes: 25, mealprep: true, phases: 'WSBPA', keeps: 3,
    ingredients: [['varkensreepjes', 130], ['rijst', 70], ['ei', 1], ['wortel', 80], ['erwten', 60],
      ['sojasaus', 15], ['kerrie', 0], ['olie', 7]],
    steps: [
      'Kook de rijst en laat hem uitdampen (rijst van de dag ervoor is nog beter).',
      'Rasp de wortel.',
      'Bak het vlees 3 minuten op hoog vuur in de helft van de olie; haal eruit. Bak het ei als roerei en haal het eruit.',
      'Wok wortel en erwtjes 3 minuten in de rest van de olie, voeg de rijst, een snuifje kerrie en de sojasaus toe.',
      'Doe vlees en ei terug en roer goed om.',
    ],
    tip: 'Mild Aziatisch zonder look, ui of sambal. Wie wil, zet sambal apart op tafel.',
  },
  {
    id: 'burrito-bowl', name: 'Milde burritobowl met rijst, bonen en maïs', type: 'hoofd',
    minutes: 25, mealprep: true, phases: 'WBPA', keeps: 3, office: true,
    ingredients: [['varkensreepjes', 120], ['rijst', 65], ['kidneybonen', 70], ['mais', 50], ['komkommer', 60],
      ['yoghurt', 50], ['olie', 5], ['paprikapoeder', 0], ['peperzout', 0]],
    steps: [
      'Kook de rijst volgens de verpakking.',
      'Bak het vlees 4 minuten in de olie met (zoet) paprikapoeder, peper en zout.',
      'Warm de uitgelekte bonen en de maïs 2 minuten mee op.',
      'Schep alles op de rijst met blokjes komkommer en een lepel yoghurt met een snuifje zout en paprikapoeder.',
    ],
    tip: 'Mexicaanse smaak zonder pikant: de yoghurt vervangt zure room.',
  },
  {
    id: 'poke-bowl', name: 'Pokébowl met kip (zelfgemaakt)', type: 'hoofd',
    stomachTip: 'Gevoelige maag: laat de sriracha weg en meng de yoghurt met een beetje sojasaus en honing.',
    minutes: 25, mealprep: true, phases: 'WBWSA', keeps: 3, office: true,
    ingredients: [['kipfilet', 150], ['rijst', 75], ['komkommer', 100], ['wortel', 60], ['erwten', 60],
      ['sojasaus', 15], ['honing', 5], ['rijstazijn', 10], ['sesam', 5], ['yoghurt', 40], ['sriracha', 5]],
    steps: [
      'Kook de rijst en meng hem nog warm met de rijstazijn; laat afkoelen.',
      'Snijd de kip in reepjes, marineer 10 minuten in sojasaus en honing en bak 6 minuten gaar.',
      'Kook de erwtjes 3 minuten en spoel ze koud.',
      'Snijd komkommer in blokjes en rasp de wortel.',
      'Meng yoghurt met sriracha als saus. Schik alles op de rijst en strooi sesamzaad erover.',
    ],
    tip: 'Hou de saus apart in een klein potje tot je eet: zo blijft alles fris.',
  },
  {
    id: 'kip-traybake', name: 'Kip uit de oven met aardappeltjes en groenten', type: 'hoofd',
    minutes: 15, totalMinutes: 50, mealprep: true, phases: 'OSSO', keeps: 4, office: true,
    ingredients: [['kippendij', 170], ['aardappel', 250], ['wortel', 100], ['courgette', 100], ['olie', 10],
      ['paprikapoeder', 0], ['peperzout', 0]],
    steps: [
      'Verwarm de oven voor op 210 °C.',
      'Snijd de aardappelen in partjes, de wortel in staafjes en de courgette in halve maantjes.',
      'Meng alles op een bakplaat met de olie, paprikapoeder, peper en zout.',
      'Leg de kippendijen ertussen en bak 35–40 minuten tot de aardappelen krokant zijn.',
    ],
    tip: 'Alles op één plaat: 15 minuten werk en nauwelijks afwas.',
  },
  {
    id: 'butternut-kip', name: 'Romige kip met butternut en champignons', type: 'hoofd',
    heavy: true, stomachTip: 'Gevoelige maag: gebruik de helft van de room (aanlengen met wat bouillon of melk), dan is het minder vet.',
    minutes: 20, totalMinutes: 45, mealprep: true, phases: 'OOWBPPA', keeps: 4,
    optional: ['kookroom'],
    ingredients: [['kipfilet', 150], ['butternut', 250], ['champignons', 60], ['kookroom', 40], ['broccoli', 100],
      ['rijst', 60], ['olie', 5], ['peperzout', 0], ['nootmuskaat', 0]],
    steps: [
      'Verwarm de oven op 200 °C. Halveer de butternut in de lengte, schep de pitten eruit en snijd hem met schil in schijven van 2–3 cm.',
      'Leg de schijven op een bakplaat met een scheutje olie, peper en zout en bak 25–30 minuten tot ze zacht zijn.',
      'Kook de rijst volgens de verpakking.',
      'Bak de kip in blokjes 5 minuten in de olie en haal uit de pan.',
      'Bak de champignons 5 minuten. Kook of stoom de broccoli 4 minuten.',
      'Laat de butternut 5 minuten afkoelen, trek of snijd de schil eraf en snijd in blokjes.',
      'Doe kip, butternut, broccoli en kookroom bij de champignons en laat 3–4 minuten zachtjes warm worden. Kruid met peper, zout en nootmuskaat en serveer met de rijst.',
    ],
    tip: 'Te hard om te snijden? Prik er een paar gaatjes in en zet hem eerst 3–4 minuten in de microgolf. De gebakken schil mag je ook meeëten.',
  },
  {
    id: 'kip-wraps', name: 'Wraps met kip, komkommer en yoghurtsaus', type: 'hoofd',
    minutes: 20, mealprep: true, phases: 'BSSA', keeps: 3, office: true, fixed: ['wrap'], orAirfryer: true,
    ingredients: [['wrap', 2], ['kipfilet', 120], ['komkommer', 60], ['wortel', 50], ['yoghurt', 50],
      ['olie', 5], ['paprikapoeder', 0], ['peperzout', 0]],
    steps: [
      'Snijd de kip in reepjes, kruid met paprikapoeder, peper en zout en bak 6 minuten in 1 koffielepel olijfolie in de pan, of 10–12 minuten zonder olie in de airfryer (200 °C). Op de dag zelf: wraps even in de microgolf.',
      'Meng de yoghurt met wat paprikapoeder en zout: dat is je saus.',
      'Snijd de komkommer in reepjes en rasp de wortel.',
      'Besmeer de wraps met saus, beleg met kip en groenten en rol strak op.',
    ],
    tip: 'Voor meal prep: kip en groenten apart bewaren en de wrap pas vullen op de dag zelf. Een portie is 2 wraps; at je er meer of minder, kies dat bij het afvinken.',
  },
  {
    id: 'pasta-kip-champignons', name: 'Pasta met kip in champignonroomsaus', type: 'hoofd',
    heavy: true, stomachTip: 'Gevoelige maag: gebruik de helft van de room (aanlengen met wat bouillon of melk), dan is het minder vet.',
    minutes: 25, mealprep: true, phases: 'WBPPA', keeps: 3,
    optional: ['kookroom'],
    ingredients: [['kipfilet', 140], ['pasta', 80], ['champignons', 120], ['kookroom', 60], ['broccoli', 100],
      ['olie', 5], ['peperzout', 0]],
    steps: [
      'Kook de pasta beetgaar; kook de broccoli de laatste 4 minuten mee.',
      'Bak de kip in reepjes 5 minuten in de olie en haal uit de pan.',
      'Bak de champignons 5 minuten tot het vocht verdampt is.',
      'Voeg de kookroom en de kip toe, laat 2 minuten indikken en kruid met peper en zout.',
      'Meng met de pasta en de broccoli.',
    ],
  },
  {
    id: 'chili-con-carne', name: 'Chili con carne met rijst', type: 'hoofd',
    heavy: true, stomachTip: 'Gevoelige maag: gewoon (zoet) paprikapoeder, geen chili of cayenne; mager gehakt.',
    minutes: 30, mealprep: true, phases: 'WBPA', keeps: 4, freezes: true,
    ingredients: [['rundgehakt', 120], ['rijst', 65], ['kidneybonen', 80], ['mais', 50], ['passata', 150],
      ['wortel', 60], ['olie', 5], ['paprikapoeder', 0], ['peperzout', 0]],
    steps: [
      'Kook de rijst volgens de verpakking.',
      'Bak het gehakt rul in de olie met de geraspte wortel, paprikapoeder (gerookt is lekker), peper en zout.',
      'Voeg de passata, de uitgelekte kidneybonen en de maïs toe.',
      'Laat 15 minuten zachtjes pruttelen en verdeel met de rijst over de doosjes.',
    ],
  },
  {
    id: 'frittata', name: 'Frittata met aardappel, courgette en ham', type: 'hoofd',
    minutes: 30, mealprep: true, phases: 'WPSO', keeps: 3, office: true,
    ingredients: [['ei', 4], ['aardappel', 200], ['courgette', 100], ['hambeleg', 40], ['olie', 5],
      ['oregano', 0], ['peperzout', 0]],
    steps: [
      'Snijd de aardappelen in dunne schijfjes en kook ze 6 minuten; giet af.',
      'Bak aardappel en courgetteblokjes 5 minuten in de olie in een ovenvaste pan.',
      'Klop de eieren los met de ham in reepjes, kruiden, peper en zout en giet over de groenten.',
      'Laat 3 minuten stollen op het vuur en bak 12 minuten verder in de oven op 190 °C.',
    ],
    tip: 'Ook koud lekker: snijd in punten en neem mee.',
  },

  // =========================== HOOFDGERECHTEN (vers, weekend) ===========================
  {
    id: 'kabeljauw-spinazie', name: 'Kabeljauw uit de oven met spinazie en krieltjes', type: 'hoofd',
    minutes: 30, fresh: true,
    optional: ['kookroom'],
    ingredients: [['kabeljauw', 180], ['krieltjes', 250], ['spinazie', 200], ['olie', 10], ['citroen', 0.5],
      ['mosterd', 10], ['kookroom', 30], ['nootmuskaat', 0], ['peperzout', 0]],
    steps: [
      'Verwarm de oven voor op 200 °C. Halveer de krieltjes, meng met de helft van de olie en rooster 25 minuten.',
      'Leg de kabeljauw in een ovenschaaltje, besprenkel met citroensap en de rest van de olie, kruid en bak 12 minuten.',
      'Laat intussen de spinazie slinken in een pan (diepvries: 5 minuten met deksel) en kruid met nootmuskaat, peper en zout.',
      'Warm de kookroom op met de mosterd: dat is je saus.',
      'Serveer de vis met de spinazie, de krieltjes en de mosterdsaus.',
    ],
  },
  {
    id: 'pasta-scampi', name: 'Pasta met scampi en courgette in roomsaus', type: 'hoofd',
    heavy: true, stomachTip: 'Gevoelige maag: gebruik de helft van de room (aanlengen met wat bouillon of melk), dan is het minder vet.',
    minutes: 20, fresh: true,
    optional: ['kookroom'],
    ingredients: [['scampi', 180], ['pasta', 80], ['courgette', 150], ['kookroom', 50], ['citroen', 0.25],
      ['olie', 5], ['paprikapoeder', 0], ['peperzout', 0]],
    steps: [
      'Kook de pasta beetgaar.',
      'Bak de courgette in blokjes 4 minuten in de olie.',
      'Voeg de (ontdooide) scampi toe met paprikapoeder en bak 2–3 minuten tot ze roze zijn.',
      'Giet de kookroom en een scheutje citroensap erbij, kruid en meng met de pasta.',
    ],
    tip: 'Diepvriesscampi ontdooi je snel in een kom koud water (10 minuten).',
  },
  {
    id: 'scampi-wok', name: 'Scampi-wok met rijst en groenten', type: 'hoofd',
    minutes: 20, fresh: true,
    ingredients: [['scampi', 180], ['rijst', 70], ['broccoli', 150], ['wortel', 80], ['sojasaus', 15],
      ['honing', 5], ['olie', 7], ['sesam', 3]],
    steps: [
      'Kook de rijst volgens de verpakking.',
      'Wok broccoliroosjes en wortelreepjes 4 minuten op hoog vuur in de olie.',
      'Voeg de scampi toe en wok 2–3 minuten tot ze roze zijn.',
      'Blus met sojasaus en honing, laat 1 minuut indikken en strooi sesamzaad erover.',
    ],
  },
  {
    id: 'varkenshaas-champignons', name: 'Varkenshaasje met champignonsaus en wortelen', type: 'hoofd',
    minutes: 30, fresh: true,
    optional: ['kookroom'],
    ingredients: [['varkenshaas', 160], ['champignons', 150], ['kookroom', 50], ['aardappel', 250], ['wortel', 120],
      ['olie', 5], ['peperzout', 0]],
    steps: [
      'Kook de aardappelen en wortelen gaar (± 20 minuten).',
      'Kruid het varkenshaasje en bak het rondom bruin in de olie; gaar verder 12–15 minuten op middelhoog vuur.',
      'Laat het vlees 5 minuten rusten onder aluminiumfolie.',
      'Bak de champignons in dezelfde pan, voeg de kookroom toe en laat 2 minuten indikken.',
      'Snijd het vlees in medaillons en serveer met de saus.',
    ],
    tip: 'Licht roze vanbinnen is perfect: zo blijft varkenshaas mals.',
  },
  {
    id: 'biefstuk-frietjes', name: 'Biefstuk met ovenfrietjes en erwtjes', type: 'hoofd',
    minutes: 35, fresh: true,
    ingredients: [['biefstuk', 160], ['aardappel', 250], ['olie', 10], ['erwten', 120], ['mosterd', 10], ['peperzout', 0]],
    steps: [
      'Snijd de aardappelen in frietjes, meng met 2/3 van de olie en bak 30 minuten op 220 °C.',
      'Kook de erwtjes 4 minuten.',
      'Haal de biefstuk 20 minuten op voorhand uit de koelkast. Bak 2–3 minuten per kant in de rest van de olie op hoog vuur.',
      'Laat 3 minuten rusten, kruid met peper en zout en eet met mosterd.',
    ],
    tip: 'Belgische klassieker, zonder friteuse. Airfryer: frietjes 18–20 minuten op 200 °C, halverwege schudden.',
  },
  {
    id: 'asperges-vlaamse-wijze', name: 'Asperges op Vlaamse wijze met ham en krieltjes', type: 'hoofd',
    minutes: 30, fresh: true, months: [4, 5, 6],
    ingredients: [['witteasperges', 300], ['ei', 2], ['hambeleg', 60], ['krieltjes', 200], ['boter', 10],
      ['nootmuskaat', 0], ['peperzout', 0]],
    steps: [
      'Kook de krieltjes gaar (± 15 minuten). Kook de eieren hard (10 minuten).',
      'Schil de asperges van onder het kopje naar beneden en snijd het houtige uiteinde eraf.',
      'Kook de asperges 10–12 minuten in gezouten water.',
      'Smelt de boter, voeg de fijngeprakte eieren, nootmuskaat, peper en zout toe.',
      'Schik asperges met ham en krieltjes en schep de eiersaus erover.',
    ],
    tip: 'Enkel in het aspergeseizoen (april – juni).',
  },


  // =========================== AIRFRYER ===========================
  {
    id: 'airfryer-kip-krieltjes', name: 'Kippendij met krieltjes en broccoli uit de airfryer', type: 'hoofd',
    minutes: 10, totalMinutes: 30, airfryer: true, mealprep: true, phases: 'OSOO', keeps: 4, office: true,
    ingredients: [['kippendij', 170], ['krieltjes', 250], ['broccoli', 150], ['olie', 10], ['paprikapoeder', 0], ['peperzout', 0]],
    steps: [
      'Halveer de krieltjes, meng met de helft van de olie, peper en zout en bak 10 minuten op 200 °C.',
      'Wrijf de kippendijen in met de rest van de olie, paprikapoeder, peper en zout.',
      'Schud de krieltjes, leg de kip erbovenop en bak 12 minuten verder.',
      'Doe de broccoliroosjes erbij en bak nog 6–8 minuten tot de kip gaar is (geen roze meer vanbinnen).',
    ],
    tip: 'Niet te vol stapelen: is je mand klein, bak dan in 2 keer voor meal prep.',
  },
  {
    id: 'airfryer-kipballetjes', name: 'Kipballetjes uit de airfryer met rijst en honing-soja', type: 'hoofd',
    minutes: 15, totalMinutes: 25, airfryer: true, mealprep: true, phases: 'WSOPA', keeps: 4, freezes: true, office: true,
    ingredients: [['kipgehakt', 150], ['rijst', 70], ['broccoli', 150], ['sojasaus', 15], ['honing', 10], ['olie', 3], ['sesam', 3]],
    steps: [
      'Kook de rijst volgens de verpakking.',
      'Kruid het gehakt met peper en draai er balletjes van (± 3 cm). Bestrijk ze licht met de olie.',
      'Bak de balletjes 12 minuten op 190 °C, halverwege schudden.',
      'Kook of stoom intussen de broccoli 5 minuten. Meng sojasaus en honing.',
      'Hussel de warme balletjes door de saus en strooi sesamzaad erover.',
    ],
  },
  {
    id: 'airfryer-scampi-frietjes', name: 'Scampi met frietjes en courgette uit de airfryer', type: 'hoofd',
    minutes: 15, totalMinutes: 30, airfryer: true, fresh: true,
    ingredients: [['scampi', 180], ['aardappel', 250], ['courgette', 150], ['olie', 10], ['yoghurt', 50], ['sriracha', 5],
      ['paprikapoeder', 0], ['peperzout', 0]],
    steps: [
      'Snijd de aardappelen in frietjes, dep ze droog, meng met 2/3 van de olie en bak 18 minuten op 200 °C (halverwege schudden).',
      'Meng de (ontdooide, drooggedepte) scampi en de courgette in blokjes met de rest van de olie, paprikapoeder, peper en zout.',
      'Doe ze bij de frietjes en bak nog 6–7 minuten tot de scampi roze zijn.',
      'Meng de yoghurt met sriracha als dipsaus.',
    ],
  },
  {
    id: 'airfryer-kabeljauw', name: 'Kabeljauw uit de airfryer met spinazie en krieltjes', type: 'hoofd',
    minutes: 15, totalMinutes: 30, airfryer: true, fresh: true,
    ingredients: [['kabeljauw', 180], ['krieltjes', 250], ['spinazie', 200], ['olie', 10], ['citroen', 0.5], ['mosterd', 10],
      ['nootmuskaat', 0], ['peperzout', 0]],
    steps: [
      'Halveer de krieltjes, meng met de helft van de olie en bak 15 minuten op 200 °C.',
      'Leg de kabeljauw op een stukje bakpapier, besprenkel met citroensap en de rest van de olie, kruid met peper en zout.',
      'Schuif de krieltjes opzij, leg de vis erbij en bak 8–10 minuten op 190 °C.',
      'Laat intussen de spinazie slinken in een pan en kruid met nootmuskaat, peper en zout. Eet met een beetje mosterd.',
    ],
    tip: 'Bakpapier onder de vis: zo valt hij niet uit elkaar en blijft de mand proper.',
  },
  // =========================== TUSSENDOORTJES ===========================
  {
    id: 'snack-na-training', name: 'Skyr met banaan en honing (na de training)', type: 'snack', protein: true,
    postWorkout: true, minutes: 2,
    ingredients: [['skyr', 200], ['banaan', 1], ['honing', 5]],
    steps: ['Snijd de banaan in schijfjes over de skyr en doe er een beetje honing op.'],
    tip: 'Eiwit + koolhydraten binnen een paar uur na je training helpt herstel en spieropbouw. Een proteïnepudding met een banaan kan ook.',
  },
  {
    id: 'herstel-chocomelk', name: 'Glas chocomelk (na de training)', type: 'snack', protein: true,
    postWorkout: true, minutes: 0,
    ingredients: [['chocomelk', 300]],
    steps: ['Een groot glas (300 ml) kant-en-klare halfvolle chocomelk (koeling of brik, bv. Cécémel of huismerk).', 'Geen in huis? 300 ml halfvolle melk + 2 volle koffielepels cacaopoeder (bv. Nesquik) komt op hetzelfde neer.'],
    tip: 'Klassieke hersteldrank: eiwit + koolhydraten, en geen skyr nodig.',
  },
  {
    id: 'snack-pudding', name: 'Proteïnepudding', type: 'snack', protein: true, office: true, minutes: 0,
    ingredients: [['pudding', 1]],
    steps: ['Pot open, lepel erin.'],
    tip: 'Delhaize heeft ze bij de yoghurts (bv. Ehrmann High Protein of het eigen merk).',
  },
  {
    id: 'snack-skyr-bessen', name: 'Skyr met blauwe bessen', type: 'snack', protein: true, minutes: 2,
    ingredients: [['skyr', 150], ['bessen', 80]],
    steps: ['Schep de skyr in een kom en doe de bessen erover.'],
  },
  {
    id: 'snack-eieren', name: 'Twee gekookte eieren met komkommer', type: 'snack', protein: true, office: true, boiledEggs: true, minutes: 2,
    ingredients: [['ei', 2], ['komkommer', 100], ['peperzout', 0]],
    steps: ['Pel de eieren die je bij de meal prep kookte. Eet met komkommer, peper en zout.'],
    tip: 'Geen meal prep? Kook de eieren 8 minuten en laat ze schrikken onder koud water.',
  },
  {
    id: 'snack-eiwitreep', name: 'Proteïnereep', type: 'snack', protein: true, office: true, minutes: 0,
    ingredients: [['eiwitreep', 1]],
    steps: ['Steek er eentje in je rugzak voor op kantoor.'],
  },
  {
    id: 'snack-appel-noten', name: 'Appel met een handje noten', type: 'snack', office: true, minutes: 0,
    ingredients: [['appel', 1], ['noten', 20]],
    steps: ['Een appel en een klein handje (20 g) ongezouten noten.'],
  },
  {
    id: 'snack-banaan-pindakaas', name: 'Banaan met pindakaas', type: 'snack', office: true, minutes: 1,
    ingredients: [['banaan', 1], ['pindakaas', 15]],
    steps: ['Snijd de banaan in schijfjes en doe er een lepel pindakaas op (of dip).'],
  },
  // prefer: vaste favorieten, krijgen voorrang in het weekmenu
  {
    id: 'snack-skyr-fruit', name: 'Skyr 0% met fruit naar keuze', type: 'snack', protein: true, prefer: true, minutes: 2,
    ingredients: [['skyr', 150], ['fruit', 1]],
    steps: ['Schep de skyr in een kom en snijd het fruit erover: een banaan, een appel of 2 mandarijnen, wat je in huis hebt.'],
  },
  {
    id: 'snack-rijstwafels-fruit', name: 'Rijstwafels met fruit naar keuze', type: 'snack', office: true, prefer: true, minutes: 0,
    ingredients: [['rijstwafel', 2], ['fruit', 1]],
    steps: ['2 rijstwafels en een stuk fruit: een banaan, een appel of 2 mandarijnen. Mag gemengd, naargelang wat je in huis hebt.'],
  },
  {
    id: 'snack-rijstwafels', name: 'Rijstwafels met pindakaas', type: 'snack', office: true, minutes: 1,
    ingredients: [['rijstwafel', 3], ['pindakaas', 15]],
    steps: ['Besmeer 3 rijstwafels dun met pindakaas.'],
  },
];

/** Opties voor de lunch op kantoor (buiten de deur), met een realistische schatting. */
export const OFFICE_OPTIONS = [
  { id: 'broodje-kip', name: 'Broodje kip (zonder mayo)', k: 450, p: 30, tip: 'Vraag volkoren en saus apart.' },
  { id: 'broodje-smos', name: 'Broodje smos / martino met saus', k: 650, p: 25, tip: 'Saus maakt het verschil: vraag weinig of light.' },
  { id: 'poke', name: 'Pokébowl met kip', k: 650, p: 35, tip: 'Neem extra eiwit en saus apart; laat tempura en extra mayo weg.' },
  { id: 'wrap', name: 'Wrap met kip', k: 550, p: 30, tip: 'Gegrilde kip i.p.v. krokant.' },
  { id: 'kfc', name: 'Korean Fried Chicken met rijst', k: 1000, p: 45, tip: 'Deel een portie of neem 4 stuks; eet die avond lichter.' },
  { id: 'mealprep', name: 'Eigen meal prep meegenomen', k: null, p: null, tip: 'Telt als één portie van je meal prep.' },
];

/** Zondagavond bij familie: schattingen (kcal k, eiwit p, koolhydraten c, vet f); de eerste is de standaard. */
export const FAMILY_OPTIONS = [
  { id: 'pannenkoeken', name: 'Pannenkoeken', k: 750, p: 20, c: 110, f: 25, tip: '3 pannenkoeken met suiker of choco. Neem er gerust een minder als je de dag al veel at.' },
  { id: 'broodjes', name: 'Broodjes', k: 700, p: 30, c: 90, f: 22, tip: '3 broodjes met beleg (vlees, kaas, choco).' },
];

/** "Iets anders gegeten": schattingen per stuk/portie (kcal, eiwit p, koolhydraten c, vet f). */
export const EXTRA_FOODS = [
  { name: 'Pizza margherita (hele)', k: 850, p: 35, c: 110, f: 28 },
  { name: 'Pizza salami (hele)', k: 1050, p: 45, c: 110, f: 45 },
  { name: 'Pizza 4 kazen (hele)', k: 1100, p: 48, c: 105, f: 52 },
  { name: 'Frietjes (middel)', k: 620, p: 7, c: 75, f: 32 },
  { name: 'Mayonaise (portie)', k: 210, p: 0, c: 1, f: 23 },
  { name: 'Frikandel', k: 230, p: 9, c: 10, f: 17 },
  { name: 'Hamburger', k: 550, p: 28, c: 42, f: 28 },
  { name: 'Korean fried chicken burger', k: 750, p: 35, c: 60, f: 40 },
  { name: 'Friet met ribbetjes', k: 1300, p: 60, c: 90, f: 75 },
  { name: 'Spaghetti bolognese (thuis, groot bord)', k: 750, p: 38, c: 90, f: 25 },
  { name: 'Restaurant: hoofdgerecht', k: 900, p: 45, c: 70, f: 45 },
  { name: 'Kebab in brood', k: 750, p: 35, c: 70, f: 35 },
  { name: 'Spaghetti bolognese (restaurant)', k: 800, p: 35, c: 95, f: 28 },
  { name: 'Croque monsieur', k: 450, p: 25, c: 35, f: 23 },
  { name: 'Sushi (8 stuks)', k: 350, p: 14, c: 60, f: 6 },
  { name: 'Pintje (25 cl)', k: 105, p: 1, c: 9, f: 0 },
  { name: 'Glas wijn', k: 120, p: 0, c: 4, f: 0 },
  { name: 'Stuk taart', k: 350, p: 5, c: 45, f: 17 },
  { name: 'Koffiekoek', k: 300, p: 6, c: 35, f: 15 },
  { name: 'Zakje chips', k: 240, p: 3, c: 24, f: 15 },
  { name: 'Chocoladereep', k: 270, p: 4, c: 28, f: 15 },
];
