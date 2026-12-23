/* iSense Curator · steps, typed fields and the rules that turn answers into the sheet, cart and avoid list.
 * Wording follows the "iSense ui post showcase" Figma file. Everything runs on the iPad; nothing is sent anywhere.
 */
(function (global) {
  'use strict';

  var STEPS = [
    { id: 'setup', n: '·', label: 'Before you start', sense: 'Nurse only', banner: 'Before you start' },
    { id: 'opening', n: '·', label: 'Opening', sense: 'Consent to continue', banner: 'Opening' },
    { id: 'q1', n: 1, label: 'Name', sense: 'Connection' },
    { id: 'q2', n: 2, label: 'Aids and dentures', sense: 'Sight · Sound · Taste' },
    { id: 'q3', n: 3, label: 'About you', sense: 'Connection' },
    { id: 'q4', n: 4, label: 'Rest at night', sense: 'Sound · Sight' },
    { id: 'q5', n: 5, label: 'What helps you settle', sense: 'Touch' },
    { id: 'q6', n: 6, label: 'What you listen to', sense: 'Sound' },
    { id: 'q7', n: 7, label: 'A smell of home', sense: 'Smell' },
    { id: 'q8', n: 8, label: 'Food or drink', sense: 'Taste' },
    { id: 'q9', n: 9, label: 'Comfort on a hard night', sense: 'Sight · Connection' },
    { id: 'q10', n: 10, label: 'Morning and night', sense: 'Routine' },
    { id: 'close', n: '·', label: 'Close and debrief', sense: 'Nurse only', banner: 'Close and debrief' },
    { id: 'review', n: '·', label: 'Review and print', sense: 'Get to know me sheet', banner: 'Review and print' }
  ];

  // Every typed field in the workflow. All of them use the same component and the same live PHI check.
  // lands: where the text goes, shown above the field and in the "Sent to" card.
  var FIELDS = {
    'q1.name': { step: 'q1', label: 'Likes to be called', max: 24, mode: 'name', single: true, big: true, lands: 'Sheet header', place: 'First name or nickname' },
    'q2.note': { step: 'q2', label: 'Optional free text', max: 140, lands: 'At home I use', place: 'e.g. Left hearing aid whistles. Glasses for reading only.' },
    'q3.person': { step: 'q3', label: 'Person line, optional', max: 160, rows: 2, lands: 'About me', place: 'A few words, the way they said it' },
    'q4.note': { step: 'q4', label: 'Optional free text', max: 140, lands: 'Sound', place: 'e.g. Sleeps with the TV on low at home.' },
    'q5.note': { step: 'q5', label: 'Optional free text', max: 140, lands: 'Touch', place: 'e.g. Rubs the edge of a soft blanket to settle.' },
    'q6.note': { step: 'q6', label: 'Optional free text', max: 140, lands: 'Sound', place: 'e.g. Big band, Sinatra. Loud music upsets them.' },
    'q7.smell': { step: 'q7', label: 'Which smell upsets them?', max: 40, single: true, compact: true, lands: 'Avoid list', place: 'e.g. bleach' },
    'q7.note': { step: 'q7', label: 'Optional free text', max: 140, lands: 'Smell', place: 'e.g. Lavender hand cream is fine.' },
    'q8.note': { step: 'q8', label: 'Optional free text', max: 140, lands: 'Taste', place: 'e.g. Tea with milk, no sugar.' },
    'q9.note': { step: 'q9', label: 'Optional free text', max: 140, lands: 'Important people', place: 'Who, in their words. Relationship only, no names.' },
    'q10.morning': { step: 'q10', label: 'Morning line', max: 60, single: true, compact: true, lands: 'Morning', place: 'Fills from the chips' },
    'q10.night': { step: 'q10', label: 'Night line', max: 60, single: true, compact: true, lands: 'Wind down', place: 'Fills from the chips' },
    'q10.note': { step: 'q10', label: 'Optional free text', max: 140, lands: 'Other things', place: 'e.g. Up at 5 every day of their working life.' },
    'close.change': { step: 'close', label: 'What should change in the next version?', max: 140, lands: 'Debrief only · not printed', place: 'One line' },
    'notes': { step: 'close', label: 'Nurse note for the sheet, optional', max: 200, rows: 2, lands: 'Additional nurse notes', place: 'Anything the next shift should know' },
    'imp.note': { step: 'review', label: 'Short note for the top of the sheet', max: 80, single: true, compact: true, lands: 'Important box', place: 'e.g. Hard of hearing: face him and speak slowly' }
  };

  var AIDS = [['Glasses', 'sight'], ['Hearing aids', 'sound'], ['Dentures', 'taste']];
  var SEG = ['Works', 'Needs help', 'Not here', 'Don’t use'];

  var CALLOUTS = [
    { id: 'sight', label: 'Sight', icon: 'glasses', side: 'left', pt: [55, 34] },
    { id: 'taste', label: 'Taste', icon: 'mouth', side: 'left', pt: [64, 57] },
    { id: 'touch', label: 'Touch', icon: 'hand', side: 'left', pt: [9, 236] },
    { id: 'sound', label: 'Sound', icon: 'ear', side: 'right', pt: [100, 40] },
    { id: 'smell', label: 'Smell', icon: 'nose', side: 'right', pt: [73, 46] },
    { id: 'comfort', label: 'Comfort', icon: 'people', side: 'right', pt: [84, 128] }
  ];
  var GENERAL = ['About me', 'Important people', 'At home I use', 'Favorites', 'Morning', 'Wind down', 'Sleep', 'Please avoid', 'Other things'];

  function lc(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function dot(s) { s = s.trim(); return /[.!?”"]$/.test(s) ? s : s + '.'; }
  function has(arr, v) { return (arr || []).indexOf(v) >= 0; }

  /**
   * Turn answers into items. Each item says which question it came from, where it goes
   * (Summary, Cart, Avoid list), the row label for the "Sent to" card, and its line on the sheet.
   * T(id) returns typed text with any unresolved PHI already removed.
   */
  function derive(S, T) {
    var out = [], a = S.a;
    function add(q, to, label, sec, text, key) { out.push({ q: q, to: to, label: label, sec: sec || null, text: text || null, key: key || (q + ':' + label) }); }
    function note(q, id, sec) { var t = T(id); if (t) add(q, 'Summary', 'Note: ' + t, sec, dot(t), id); }

    // Q1 name
    var name = T('q1.name');
    if (name) { add('q1', 'Summary', 'Sheet header'); add('q1', 'Summary', 'Bed banner on this iPad'); }

    // Q2 aids and dentures
    var q2 = a.q2, fam = has(q2.need, 'Ask family to bring'), used = [], missing = [];
    AIDS.forEach(function (p) {
      var aid = p[0], v = q2.seg[aid];
      if (!v) return;
      if (v !== SEG[3]) used.push(lc(aid));
      var t = v === 'Works' ? aid + ' here and working.' : v === 'Needs help' ? aid + ': need help.' :
        v === 'Not here' ? (fam ? aid + ': family to bring.' : aid + ': not here.') : null;
      if (v === 'Not here') missing.push(lc(aid));
      if (t) add('q2', 'Summary', t.replace(/\.$/, ''), p[1], t, 'q2:' + aid);
    });
    if (used.length) add('q2', 'Summary', 'At home I use', 'g:At home I use', cap(list(used)), 'q2:used');
    if (fam && missing.length) add('q2', 'Summary', 'Family: bring ' + list(missing));
    ['Charger', 'Hearing aid batteries', 'Sound amplifier', 'Reading glasses', 'Magnifier'].forEach(function (c) { if (has(q2.need, c)) add('q2', 'Cart', c); });
    (q2.food || []).forEach(function (f) {
      if (f === 'No preference') return;
      var t = (f === 'Easy to chew' ? 'Easy-to-chew' : f) + ' food.';
      add('q2', 'Summary', t.replace(/\.$/, ''), 'taste', t, 'q2:food:' + f);
    });
    note('q2', 'q2.note', 'g:At home I use');

    // Q3 about you
    var person = T('q3.person');
    if (person) { add('q3', 'Summary', 'Person line', 'g:About me', dot(person), 'q3:person'); add('q3', 'Summary', 'Handoff line'); }
    if ((a.q3.topics || []).length) add('q3', 'Summary', 'Conversation starters', 'g:About me', 'Likes to talk about ' + list(a.q3.topics.map(lc)) + '.', 'q3:topics');

    // Q4 rest at night
    ['Earplugs', 'Eye mask', 'Headphones'].forEach(function (k) { if (a.q4.kit[k] === 'need') add('q4', 'Cart', k); });
    var night = a.q4.night || [];
    var doorT = has(night, 'Door closed') ? 'Door closed at night.' : has(night, 'Door open') ? 'Door open at night.' : null;
    if (doorT) add('q4', 'Summary', doorT.replace(/\.$/, ''), 'sound', doorT, 'q4:door');
    var lightT = has(night, 'Light dimmed') ? 'Light dimmed at night.' : has(night, 'Small light on') ? 'Small light on at night.' : null;
    if (lightT) add('q4', 'Summary', lightT.replace(/\.$/, ''), 'sight', lightT, 'q4:light');
    note('q4', 'q4.note', 'sound');

    // Q5 what helps you settle
    var q5 = a.q5, touch = [];
    var HOLD = { 'Blanket': ['Blanket', 'A blanket.'], 'Something soft': ['Something soft', 'Something soft to hold.'], 'Pillow': ['Extra pillow', 'A pillow to hold.'], 'Something to squeeze': ['Stress ball', 'Something to squeeze.'] };
    var HANDS = { 'Yarn': [null, 'Yarn in their hands.'], 'Puzzles': ['Activity book', 'Puzzles.'], 'Folding': ['Washcloths to fold', 'Folding washcloths.'], 'Sorting': ['Things to sort', 'Sorting things.'] };
    (q5.hold || []).forEach(function (h) { add('q5', 'Cart', HOLD[h][0]); touch.push(HOLD[h][1]); });
    (q5.hands || []).forEach(function (h) { if (HANDS[h][0]) add('q5', 'Cart', HANDS[h][0]); touch.push(HANDS[h][1]); });
    touch.forEach(function (t, i) { add('q5', 'Summary', i === 0 ? 'What helps me settle' : t.replace(/\.$/, ''), 'touch', t, 'q5:t' + i); });
    if ((q5.pet || []).length) {
      var pets = q5.pet.map(function (p) { return p === 'Other pet' ? 'a pet' : 'a ' + lc(p); });
      var pt = 'Has ' + list(pets) + (q5.referral === 'added' ? '; pet therapy offered.' : '.');
      add('q5', 'Summary', q5.referral === 'added' ? 'Pet therapy referral' : 'Has ' + list(pets), 'touch', pt, 'q5:pet');
    }
    note('q5', 'q5.note', 'touch');

    // Q6 what you listen to
    var q6 = a.q6, what = (q6.what || []).slice(), era = q6.era || [], parts = [];
    what.forEach(function (w) {
      var t = w === 'News or talk' ? 'news or talk' : w === 'A show' ? 'a show' : lc(w);
      if (w === 'Music' && era.length) t = 'music from the ' + list(era);
      parts.push(t);
    });
    if (!what.length && era.length) parts.push('music from the ' + list(era));
    var lang = (q6.lang || []).filter(function (l) { return l !== 'English' && l !== 'Other'; });
    var plays = (q6.plays || []).filter(function (p) { return p !== 'Headphones OK'; }).map(function (p) { return p === 'TV' ? 'TV' : lc(p); });
    if (parts.length) {
      var st = cap(list(parts)) + (lang.length ? ', in ' + list(lang) : '') + (plays.length ? ', on the ' + list(plays) : '') + '.';
      add('q6', 'Summary', 'What I listen to', 'sound', st, 'q6:listen');
    }
    if ((has(what, 'Music') || !what.length) && era.length) add('q6', 'Cart', 'iPad playlist · ' + era.join(', '));
    if (has(q6.plays, 'Headphones OK') && a.q4.kit.Headphones !== 'need') add('q6', 'Cart', 'Headphones');
    note('q6', 'q6.note', 'sound');

    // Q7 a smell of home
    var q7 = a.q7, homes = (q7.home || []).filter(function (h) { return h !== 'Other'; });
    var noScent = has(q7.avoid, 'No scents at all');
    if (homes.length && !noScent) {
      add('q7', 'Summary', 'Means home: ' + list(homes.map(lc)), 'smell', cap(list(homes.map(lc))) + '.', 'q7:home');
      add('q7', 'Cart', 'Approved sample');
      add('q7', 'Cart', 'Bring-from-home card');
    }
    if (noScent) { add('q7', 'Avoid list', 'No scents at all', 'smell', 'No scents, please.', 'q7:none'); }
    var smell = T('q7.smell');
    if (has(q7.avoid, 'A smell that upsets them')) {
      var sm = smell ? cap(smell.replace(/^(the )?smell of /i, '')) + ' smell' : 'A smell (ask which)';
      add('q7', 'Avoid list', sm, 'smell', 'Avoid: ' + (smell ? 'the smell of ' + lc(smell.replace(/^(the )?smell of /i, '')) : 'ask which smell'), 'q7:avoid');
    }
    note('q7', 'q7.note', 'smell');

    // Q8 food or drink
    var q8 = a.q8, fav = (q8.drink || []).concat(q8.food || []);
    fav.forEach(function (f) { add('q8', 'Cart', f + ' · pantry request'); });
    if (fav.length) {
      add('q8', 'Summary', 'Favorites', 'g:Favorites', cap(list(fav.map(lc))) + '.', 'q8:fav');
      add('q8', 'Summary', cap(list(fav.map(lc))), 'taste', cap(list(fav.map(lc))) + '.', 'q8:taste');
      add('q8', 'Summary', 'Check against diet order', 'taste', 'Check against diet order.', 'q8:diet');
    }
    if (q8.family) add('q8', 'Summary', 'Family can bring food from home', 'taste', 'Family can bring food from home. Check diet order first.', 'q8:family');
    note('q8', 'q8.note', 'taste');

    // Q9 comfort on a hard night
    var q9 = a.q9, MAP = { 'Family member': 'family photos', 'A friend': 'a friend’s photo', 'A pet': 'pictures of pets', 'Water or the sea': 'pictures of water', 'A garden': 'pictures of a garden', 'Faith': 'prayer or faith' };
    var named = q9.named || [];
    if (named.length) add('q9', 'Summary', 'Comfort on a hard night', 'comfort', 'On a hard night: ' + list(named.map(function (n) { return MAP[n]; })) + '.', 'q9:comfort');
    if (has(named, 'Family member') || has(named, 'A friend')) add('q9', 'Cart', 'Photo holder');
    (q9.tiles || []).forEach(function (t) { add('q9', 'Cart', t + ' tile'); });
    if (has(named, 'Water or the sea')) add('q9', 'Summary', 'Water scenes');
    var q9n = T('q9.note');
    if (q9n) { add('q9', 'Summary', 'Important people', 'g:Important people', dot(q9n), 'q9.note'); add('q9', 'Summary', 'Comfort: ' + q9n, 'comfort', dot(q9n), 'q9.note:c'); }
    else if (has(named, 'Family member')) add('q9', 'Summary', 'Important people', 'g:Important people', 'Family.', 'q9:people');

    // Q10 morning and night
    var mo = T('q10.morning'), ni = T('q10.night');
    if (mo) add('q10', 'Summary', 'Morning line', 'g:Morning', cap(mo), 'q10:morning');
    if (ni) add('q10', 'Summary', 'Night line', 'g:Wind down', cap(ni), 'q10:night');
    var SLEEP = { 'Early riser': 'Early riser.', 'Late to bed': 'Late to bed.', 'Don\u2019t wake me if possible': 'Prefers not to be woken. Cluster night checks where safe.' };
    (a.q10.sleep || []).forEach(function (c) { add('q10', 'Summary', c, 'g:Sleep', SLEEP[c], 'q10:sleep:' + c); });
    note('q10', 'q10.note', 'g:Other things');

    // Close: nurse note
    var nn = T('notes');
    if (nn) add('close', 'Summary', 'Additional nurse notes', 'notes', dot(nn), 'notes');

    // Please avoid (general) mirrors the avoid list
    out.filter(function (i) { return i.to === 'Avoid list'; }).forEach(function (i) {
      add(i.q, 'Summary', i.label, 'g:Please avoid', i.label, i.key + ':g');
    });
    return out;
  }

  /** Default line text for the Q10 chips, so the nurse only edits if needed. */
  function routineLine(chips) {
    if (!chips || !chips.length) return '';
    var w = chips.map(function (c) { return c === 'The news' ? 'the news' : c === 'A walk' ? 'a walk' : c === 'Early to bed' ? 'early to bed' : lc(c); });
    return cap(w.length === 2 ? w[0] + ' and ' + w[1] : w.length > 2 ? w.slice(0, -1).join(', ') + ', then ' + w[w.length - 1] : w[0]);
  }

  function blank() {
    return {
      v: 1, step: 'setup', reached: 0, started: null, ended: null,
      setup: { checks: {}, participate: null, who: null, interp: null },
      opening: null,
      a: {
        q1: { say: null },
        q2: { seg: {}, need: [], food: [] },
        q3: { topics: [] },
        q4: { kit: { Earplugs: 'here', 'Eye mask': 'here', Headphones: 'here' }, night: [] },
        q5: { hold: [], hands: [], pet: [], referral: null },
        q6: { what: [], era: [], lang: [], plays: [] },
        q7: { home: [], avoid: [] },
        q8: { drink: [], food: [] },
        q9: { named: [], tiles: [] },
        q10: { morning: [], night: [], sleep: [], lineEdited: {} },
        close: { who: null }
      },
      text: {}, kept: {}, skipped: {}, important: {}, packed: {}, confirmNoPHI: false
    };
  }

  /** Sample answers from the Figma file (Sam, Bed 120A), for walkthroughs. Includes one place name so the PHI flag shows. */
  function demo() {
    var S = blank(), now = Date.now();
    S.step = 'q3'; S.reached = 13; S.started = now - 4 * 60000 - 52000; S.ended = now;
    S.setup = { checks: { age: 1, adm: 1, src: 1, sed: 1 }, participate: 'Patient answers', who: 'Patient', interp: 'Not needed' };
    S.opening = 'Yes, let’s begin';
    var a = S.a;
    a.q1.say = 'First name';
    a.q2 = { seg: { Glasses: 'Works', 'Hearing aids': 'Not here', Dentures: 'Don’t use' }, need: ['Ask family to bring', 'Sound amplifier'], food: ['Easy to chew'] };
    a.q3.topics = ['Work they did', 'Something they make or fix'];
    a.q4 = { kit: { Earplugs: 'here', 'Eye mask': 'here', Headphones: 'need' }, night: ['Door closed', 'Light dimmed'] };
    a.q5 = { hold: ['Blanket'], hands: ['Folding'], pet: ['Dog'], referral: 'added' };
    a.q6 = { what: ['Music'], era: ['1940s–50s'], lang: ['English'], plays: ['Radio'] };
    a.q7 = { home: ['Coffee', 'The sea'], avoid: ['A smell that upsets them'] };
    a.q8 = { drink: ['Tea'], food: ['Ice cream'] };
    a.q9 = { named: ['Family member', 'Water or the sea'], tiles: ['Family & friends'] };
    a.q10 = { morning: ['Coffee', 'The news'], night: ['Radio'], sleep: ['Early riser', 'Don\u2019t wake me if possible'], lineEdited: { 'q10.night': 1 } };
    a.close.who = 'Patient';
    S.text = {
      'q1.name': 'Sam',
      'q3.person': 'Ran a hardware store in Dorchester for 31 years. Can fix anything. Calls everyone “chief.”',
      'q7.smell': 'bleach',
      'q9.note': 'My daughter and my family',
      'q10.morning': 'Coffee and the news',
      'q10.night': 'The radio, then lights out',
      'close.change': 'Q4 read long. Kit was already on the bed.'
    };
    return S;
  }

  global.CURATOR = { STEPS: STEPS, FIELDS: FIELDS, AIDS: AIDS, SEG: SEG, CALLOUTS: CALLOUTS, GENERAL: GENERAL, derive: derive, routineLine: routineLine, blank: blank, demo: demo, list: list, cap: cap };
})(typeof window !== 'undefined' ? window : globalThis);
