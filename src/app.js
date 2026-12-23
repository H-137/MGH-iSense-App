/* iSense Curator · intake prototype for White 6 (pilot build)
 * Single page, no network, no backend. The current intake lives in this browser only and is
 * cleared on Print and clear, Cancel or Stop intake.
 */
(function () {
  'use strict';
  var C = window.CURATOR, P = window.PHI, I = window.ICONS;
  var KEY = 'isense.curator.v1';
  var STEPS = C.STEPS, FIELDS = C.FIELDS;

  var S = load() || C.blank();
  var flags = {};               // field id -> unresolved PHI hits
  var timers = {};              // debounce per field
  var mem = { zoom: 'width', done: null, doneChecks: {}, modal: null, lastStep: null };

  // ── utilities ────────────────────────────────────────────────
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function idx(id) { for (var i = 0; i < STEPS.length; i++) if (STEPS[i].id === id) return i; return STEPS.length; }
  function getPath(path) { return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, S); }
  function setPath(path, v) { var ks = path.split('.'), o = S; for (var i = 0; i < ks.length - 1; i++) o = o[ks[i]]; o[ks[ks.length - 1]] = v; }
  function has(a, v) { return (a || []).indexOf(v) >= 0; }
  function fmtTime(t) { return t ? new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase() : '—'; }
  function fmtDur(ms) { var s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function icon(name, cls) { return (I[name] || '').replace('<svg', '<svg aria-hidden="true"' + (cls ? ' class="' + cls + '"' : '')); }

  function load() { try { var j = localStorage.getItem(KEY); return j ? JSON.parse(j) : null; } catch (e) { return null; } }
  function save() {
    try {
      checkAll();
      var copy = JSON.parse(JSON.stringify(S));
      // "PHI is not saved": unresolved flagged words are stripped before anything is written.
      Object.keys(copy.text).forEach(function (id) { if (flags[id]) copy.text[id] = P.strip(copy.text[id], flags[id]); });
      localStorage.setItem(KEY, JSON.stringify(copy));
    } catch (e) { /* storage can be unavailable; the intake still works in memory */ }
  }
  function clearAll() { try { localStorage.removeItem(KEY); } catch (e) { } S = C.blank(); flags = {}; }

  // ── live PHI check ───────────────────────────────────────────
  function prefName() { return (S.text['q1.name'] || '').trim().replace(/^(Mr|Mrs|Ms|Miss|Dr)\.?\s+/i, '').split(/\s+/)[0] || ''; }
  function check(id) {
    var f = FIELDS[id], v = S.text[id] || '';
    var hits = P.scan(v, { mode: f.mode, allow: (S.kept[id] || []).concat(f.mode ? [] : [prefName()]) });
    if (hits.length) flags[id] = hits; else delete flags[id];
  }
  function checkAll() { flags = {}; Object.keys(FIELDS).forEach(check); }
  function T(id) { var v = (S.text[id] || '').trim(); return flags[id] ? P.strip(v, flags[id]) : v; }
  function derived() { return C.derive(S, T); }
  function flagIds() { return Object.keys(FIELDS).filter(function (id) { return flags[id]; }); }

  // ── shared components ───────────────────────────────────────
  function tag(to) { var k = to === 'Avoid list' ? 'Avoid' : to; return '<span class="tag ' + k + '">' + esc(to) + '</span>'; }
  function chip(path, val, opts) {
    opts = opts || {};
    var cur = getPath(path), on = opts.single ? cur === val : has(cur, val);
    return '<button class="chip' + (on ? ' on' : '') + '" data-act="chip" data-path="' + path + '" data-val="' + esc(val) + '"' +
      (opts.single ? ' data-single="1"' : '') + ' aria-pressed="' + on + '">' + esc(opts.label || val) + '</button>';
  }
  function chips(path, vals, opts) { return '<div class="chips">' + vals.map(function (v) { return chip(path, v, opts); }).join('') + '</div>'; }
  function section(label, inner) { return '<div class="section"><div class="label">' + label + '</div>' + inner + '</div>'; }
  function group(label, inner) { return '<div class="group"><div class="gl">' + label + '</div>' + inner + '</div>'; }
  function qhead(step) {
    var st = STEPS[idx(step)];
    return '<div class="qhead"><span class="label">Question ' + st.n + ' of 10</span><span class="pill-sense">' + esc(st.sense) + '</span></div>' +
      '<div class="readaloud">' + icon('speaker') + 'Read aloud</div>';
  }
  function prompt(label, text) { return '<div class="prompt"><span class="label">' + label + '</span><em>' + esc(text) + '</em></div>'; }

  /** The one free-text component. Same field, status line, counter and PHI flag on every step. */
  function ft(id, opts) {
    opts = opts || {};
    var f = FIELDS[id], v = S.text[id] || '', hits = flags[id];
    var head = opts.nolabel ? '' : '<div class="ft-head"><span class="label">' + esc(f.label) + '</span><span class="ft-lands">' +
      (f.lands.indexOf('not printed') >= 0 ? esc(f.lands) : '→ ' + esc(f.lands)) + '</span></div>';
    var field = f.single
      ? '<input class="input' + (f.big ? ' big' : '') + '" type="text" data-field="' + id + '" maxlength="' + f.max + '" value="' + esc(v) + '" placeholder="' + esc(f.place) + '" autocomplete="off" autocorrect="off" spellcheck="false">'
      : '<textarea class="input" data-field="' + id + '" rows="' + (f.rows || 1) + '" maxlength="' + f.max + '" placeholder="' + esc(f.place) + '" spellcheck="false">' + esc(v) + '</textarea>';
    return '<div class="ft' + (f.compact ? ' compact' : '') + (hits ? ' flagged' : '') + '" data-ft="' + id + '">' + head + field +
      '<div class="ft-meta">' + statusHTML(id) + '<span class="ft-count' + (v.length > f.max * 0.85 ? ' near' : '') + '">' + v.length + '/' + f.max + '</span></div>' +
      '<div class="flag-slot">' + flagHTML(id) + '</div></div>';
  }
  function statusHTML(id, checking) {
    var f = FIELDS[id], v = S.text[id] || '';
    if (checking) return '<span class="ft-status">' + icon('shield') + 'Checking for names and places…</span>';
    if (flags[id]) return '<span class="ft-status warn">' + icon('warning') + 'Not saved until you decide</span>';
    if (!v.trim()) return '<span class="ft-status">' + icon('shield') + (f.mode === 'name' ? 'First name or nickname only. No last name.' : 'Checked as you type. No names or places.') + '</span>';
    return '<span class="ft-status ok">' + icon('shield') + 'Checked. No names or places found.</span>';
  }
  function flagHTML(id) {
    var hits = flags[id]; if (!hits) return '';
    var terms = hits.map(function (h) { return '<span class="term">' + esc(h.term) + '</span>'; }).join(' ');
    return '<div class="flag" role="alert">' + icon('warning') + '<div class="ftxt"><b>' + esc(P.describe(hits)) + '</b> ' + terms + ' PHI is not saved.</div>' +
      '<button class="btn" data-act="phi-keep" data-id="' + id + '">It’s not PHI</button>' +
      '<button class="btn" data-act="phi-remove" data-id="' + id + '">Remove ' + (hits.length > 1 ? 'them' : 'it') + '</button></div>';
  }
  function sentTo(step) {
    var rows = derived().filter(function (i) { return i.q === step && !/:g$/.test(i.key); });
    var seen = {}, html = '';
    rows.forEach(function (r) {
      var k = r.to + r.label; if (seen[k]) return; seen[k] = 1;
      var lab = r.label.length > 46 ? r.label.slice(0, 44) + '…' : r.label;
      html += '<div class="land"><span>' + esc(lab) + '</span>' + tag(r.to) + '</div>';
    });
    return '<div class="card"><div class="label">Sent to</div>' + (html || '<div class="land empty">Nothing yet. Tap an answer to see where it lands.</div>') + '</div>';
  }
  function asideCard(label, inner) { return '<div class="card"><div class="label">' + label + '</div>' + inner + '</div>'; }
  function btn(act, label, opts) {
    opts = opts || {};
    return '<button class="btn' + (opts.primary ? ' primary' : '') + (opts.ghost ? ' ghost' : '') + '" data-act="' + act + '"' + (opts.disabled ? ' disabled' : '') + '>' + esc(label) + (opts.primary && !opts.noArrow ? icon('arrow') : '') + '</button>';
  }
  function cartList(cart, scope) {
    if (!cart.length) return '<div class="land empty">No items yet.</div>';
    var packed = scope === 'done' ? mem.doneChecks : S.packed;
    return cart.map(function (c) {
      var on = !!packed['c:' + c];
      return '<button class="cartrow' + (on ? ' on' : '') + '" data-act="pack" data-scope="' + scope + '" data-k="' + esc(c) + '"><span class="box">' + icon('check') + '</span><span>' + esc(c) + '</span></button>';
    }).join('');
  }
  function uniq(a) { var o = []; a.forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o; }
  function cartItems(items) { return uniq(items.filter(function (i) { return i.to === 'Cart'; }).map(function (i) { return i.label; })); }
  function avoidItems(items) { return uniq(items.filter(function (i) { return i.to === 'Avoid list'; }).map(function (i) { return i.label; })); }

  // ── chrome ──────────────────────────────────────────────────
  function answering() { return S.setup.who || '—'; }
  function bannerStep() {
    if (S.step === 'done') return 'All done';
    var st = STEPS[idx(S.step)];
    return typeof st.n === 'number' ? 'Question ' + st.n + ' of 10' : st.banner;
  }
  function elapsed() { if (S.step === 'done') return mem.done ? mem.done.dur : 0; return S.started ? (S.ended || Date.now()) - S.started : 0; }
  function timerHTML() {
    var ms = elapsed(), pct = Math.min(100, ms / 3000);
    return '<div class="timer' + (ms > 300000 ? ' over' : '') + '" id="timer">' + icon('clock') + '<b>' + fmtDur(ms) + '</b><span class="k" style="margin:0">of 5:00</span><span class="track"><i style="width:' + pct + '%"></i></span></div>';
  }
  function pillHTML() {
    var n = flagIds().length;
    if (n) return '<button class="pill-privacy warn" data-act="goto-flag" id="pill">' + icon('warning') + 'Check ' + n + ' typed note' + (n > 1 ? 's' : '') + ' · not saved yet</button>';
    return '<span class="pill-privacy" id="pill">' + icon('lock') + 'No PHI stored · on-device only</span>';
  }
  function topnav() {
    return '<header><div class="appbar">' + I.brandmark.replace('<svg', '<svg class="brandmark" role="img" aria-label="Mass General Brigham"') +
      '<span class="vsep"></span><span class="appname">iSense Curator</span><span class="spacer"></span><span id="pill-slot">' + pillHTML() + '</span><span class="unit">White 6</span></div>' +
      '<div class="banner"><b>Bed 120A</b><span class="sep"></span><span><span class="k">Likes to be called</span><b id="bn-name">' + esc(S.step === 'done' ? '—' : (prefName() || '—')) + '</b></span>' +
      '<span class="sep"></span><span><span class="k">Answering</span><b>' + esc(S.step === 'done' ? '—' : answering()) + '</b></span><span class="spacer"></span>' +
      '<span class="step">' + esc(bannerStep()) + '</span>' + timerHTML() + '</div></header>';
  }
  function sidenav() {
    var cur = idx(S.step), done = S.step === 'done';
    var flagged = {}; flagIds().forEach(function (id) { flagged[FIELDS[id].step] = 1; });
    var html = '<nav class="sidenav" id="sidenav" aria-label="Intake steps"><h2>Intake · 10 questions</h2>';
    STEPS.forEach(function (st, i) {
      var state = done || (i < cur || (i <= S.reached && i !== cur)) ? 'done' : i === cur ? 'current' : 'todo';
      if (state === 'done' && S.skipped[st.id]) state = 'skipped';
      var dot = state === 'done' ? icon('check') : esc(st.n);
      var can = !done && i <= S.reached && i !== cur;
      html += '<button class="stepi ' + state + '" data-act="go" data-step="' + st.id + '"' + (can ? '' : ' disabled') + (state === 'current' ? ' aria-current="step"' : '') + '>' +
        '<span class="dot">' + dot + '</span><span class="t"><span class="l">' + esc(st.label) + '</span><span class="s">' + (state === 'skipped' ? 'Skipped · ' : '') + esc(st.sense) + '</span></span>' +
        (flagged[st.id] && !done ? '<span class="phi-dot" title="A typed note needs a look"></span>' : '') + '</button>';
    });
    return html + '</nav>';
  }

  // ── screens ─────────────────────────────────────────────────
  var SCREENS = {};

  SCREENS.setup = function () {
    var su = S.setup, CH = [['age', 'Age'], ['adm', 'Admission date · intake within 72 h'], ['src', 'Admission source (ICU, ED, PACU, direct, transfer)'], ['sed', 'Sedation or anesthesia this admission']];
    var OPT = [['Patient answers', 'Run the survey as written'], ['Caregiver answers', 'With or for the patient'], ['Not today', 'Reassess next shift. Case stays open.']];
    var card = '<div class="label">Nurse only · not read aloud</div><h1 class="question">Before you start</h1>' +
      section('1 · Check the chart in Epic', CH.map(function (c) {
        var on = !!su.checks[c[0]];
        return '<button class="checkrow' + (on ? ' on' : '') + '" data-act="check" data-k="' + c[0] + '" aria-pressed="' + on + '"><span class="box">' + icon('check') + '</span>' + esc(c[1]) + '</button>';
      }).join('')) +
      section('2 · Can the patient answer questions today?', '<div class="options">' + OPT.map(function (o) {
        return '<button class="opt' + (su.participate === o[0] ? ' on' : '') + '" data-act="set" data-path="setup.participate" data-val="' + o[0] + '"><b>' + o[0] + '</b><span>' + o[1] + '</span></button>';
      }).join('') + '</div>') +
      (su.participate === 'Not today' ? '' :
        section('3 · Who is answering', chips('setup.who', ['Patient', 'Caregiver with patient', 'Caregiver for patient'], { single: true })) +
        section('4 · Interpreter', chips('setup.interp', ['Not needed', 'In person', 'Video or phone'], { single: true })));
    var aside = '<div class="card"><div class="label" style="display:flex;align-items:center;gap:8px">' + icon('shield', 'ic16') + 'Privacy on this iPad</div>' +
      '<div class="bul">One intake at a time. Cleared when the sheet prints.</div><div class="bul">First name or nickname only.</div><div class="bul">Every typed note is checked for names and places as you type.</div></div>' +
      asideCard('Every answer sent to', '<div class="legend">' + tag('Summary') + 'Get to know me sheet</div><div class="legend">' + tag('Cart') + 'Item for the comfort kit</div><div class="legend">' + tag('Avoid list') + 'What not to offer</div>') +
      asideCard('Walkthrough', '<p>Fill every step with the sample answers from the design file (Sam, Bed 120A).</p><button class="linkbtn" data-act="demo">Load sample answers</button>');
    var ready = su.participate && (su.participate === 'Not today' || (su.who && su.interp));
    var actions = btn('cancel', 'Cancel') + '<span class="spacer"></span>' +
      (su.participate === 'Not today' ? btn('not-today', 'Close · reassess next shift', { primary: true, noArrow: true }) :
        (!ready ? '<span class="hint">Choose 2, 3 and 4 to start</span>' : '') + btn('start', 'Start intake', { primary: true, disabled: !ready }));
    return { card: card, aside: aside, actions: actions };
  };

  SCREENS.opening = function () {
    var interp = S.setup.interp && S.setup.interp !== 'Not needed';
    var card = (interp ? '<div class="prompt" style="flex-direction:column;gap:6px;align-items:flex-start;padding:14px 16px"><span class="label">Interpreter present · read this first</span><span style="font-size:15px;line-height:1.45">“These questions are about comfort, the way someone would ask at home. Please translate them as everyday questions.”</span></div>' : '') +
      '<div class="readaloud">' + icon('speaker') + 'Read aloud</div>' +
      '<p class="question script">“I’m one of your nurses. I’d like to ask a few quick questions about you as a person, so the people caring for you know what helps. Your answers go on a one-page sheet your nurses read. We’ll only write down what you want them to know. You can skip anything, and we can stop whenever you like. Is that all right?”</p>';
    var A = ['Yes, let’s begin', 'Not now, offer next shift', 'Caregiver will answer'];
    var aside = asideCard('Their answer', '<div class="answers">' + A.map(function (a) { return '<button class="opt' + (S.opening === a ? ' on' : '') + '" data-act="set" data-path="opening" data-val="' + esc(a) + '"><b>' + esc(a) + '</b></button>'; }).join('') + '</div>') +
      asideCard('Recorded app information', '<div class="kv"><span>Start time</span><b>' + fmtTime(S.started) + '</b></div><div class="kv"><span>Answering</span><b>' + esc(answering()) + '</b></div><div class="kv"><span>Interpreter</span><b>' + esc(S.setup.interp || '—') + '</b></div>');
    var notNow = S.opening === A[1];
    var actions = btn('stop', 'Stop intake') + '<span class="spacer"></span>' + btn('back', 'Back') +
      (notNow ? btn('not-today', 'End · offer next shift', { primary: true, noArrow: true }) : btn('begin', 'Begin', { primary: true, disabled: !S.opening }));
    return { card: card, aside: aside, actions: actions };
  };

  function qActions(last) {
    return btn('skip', 'Skip') + btn('stop', 'Stop intake') + '<span class="spacer"></span>' + btn('back', 'Back') + btn(last ? 'finish' : 'next', last ? 'Finish' : 'Next', { primary: true });
  }

  SCREENS.q1 = function () {
    var card = qhead('q1') + '<h1 class="question">What name would you like us to call you?</h1><div class="divider"></div>' +
      '<div style="max-width:420px">' + ft('q1.name') + '</div>' +
      section('Optional specification · how they say it', chips('a.q1.say', ['Mr. / Mrs. / Ms. + first name', 'First name', 'Nickname'], { single: true }));
    var aside = sentTo('q1') + asideCard('Nurse note', '<p>Use this name for the rest of the intake.</p>');
    return { card: card, aside: aside, actions: qActions() };
  };

  SCREENS.q2 = function () {
    var segs = C.AIDS.map(function (p) {
      var cur = S.a.q2.seg[p[0]];
      return '<div class="seg"><span class="gl">' + p[0] + '</span><div class="segmented" role="group" aria-label="' + p[0] + '">' + C.SEG.map(function (v) {
        return '<button class="' + (cur === v ? 'on' : '') + '" data-act="seg" data-aid="' + p[0] + '" data-val="' + esc(v) + '" aria-pressed="' + (cur === v) + '">' + esc(v) + '</button>';
      }).join('') + '</div></div>';
    }).join('');
    var card = qhead('q2') + '<h1 class="question">Do you use glasses, hearing aids or dentures? Are they here with you, and do they work?</h1><div class="divider"></div>' +
      '<div class="section" style="gap:8px">' + segs + '</div>' +
      section('What’s needed', chips('a.q2.need', ['Ask family to bring', 'Charger', 'Hearing aid batteries', 'Sound amplifier', 'Reading glasses', 'Magnifier'])) +
      section('No dentures or missing teeth · food they prefer', chips('a.q2.food', ['Soft', 'Easy to chew', 'Blended', 'No preference'])) +
      ft('q2.note');
    return { card: card, aside: sentTo('q2'), actions: qActions() };
  };

  SCREENS.q3 = function () {
    var card = qhead('q3') + '<h1 class="question">What should the people caring for you know about you?</h1>' + prompt('If stuck · once', 'What have you done that you’re proud of?') +
      '<div class="divider"></div>' +
      section('What they talked about', chips('a.q3.topics', ['Family', 'Work they did', 'Helping others', 'Faith', 'Sense of humor', 'Something they make or fix'])) +
      ft('q3.person');
    var aside = sentTo('q3') + asideCard('If a caregiver is here', '<p><em>“And what would you say about them?”</em></p>');
    return { card: card, aside: aside, actions: qActions() };
  };

  SCREENS.q4 = function () {
    var kit = S.a.q4.kit, need = Object.keys(kit).filter(function (k) { return kit[k] === 'need'; });
    var card = qhead('q4') + '<h1 class="question">Quiet at night matters to all of us, and nights here can be noisy and bright. We have earplugs, an eye mask and headphones for you. Would anything else help you rest, like keeping the door closed or the light dimmed?</h1><div class="divider"></div>' +
      section('Quiet at night kit · given at admission · tap if missing', '<div class="kit">' + ['Earplugs', 'Eye mask', 'Headphones'].map(function (k) {
        var n = kit[k] === 'need';
        return '<button class="' + (n ? 'need' : '') + '" data-act="kit" data-k="' + k + '" aria-pressed="' + n + '">' + icon(n ? 'warning' : 'check') + k + (n ? '<small>Needed</small>' : '') + '</button>';
      }).join('') + '</div>' + (need.length ? '<div class="note-line">' + esc(C.list(need)) + (need.length > 1 ? ' aren’t' : ' isn’t') + ' at the bedside. Added to the cart.</div>' : '')) +
      section('Anything else', chips('a.q4.night', ['Door closed', 'Door open', 'Light dimmed', 'Small light on', 'Nothing else'])) +
      ft('q4.note');
    return { card: card, aside: sentTo('q4'), actions: qActions() };
  };

  SCREENS.q5 = function () {
    var q5 = S.a.q5, pet = (q5.pet || []).length;
    var petBox = !pet ? '' : q5.referral === 'added'
      ? '<div class="callout-box ok">' + icon('check') + '<span class="txt">Pet therapy referral added to the sheet.</span><button class="btn" data-act="set" data-path="a.q5.referral" data-val="">Undo</button></div>'
      : q5.referral === 'declined' ? '<div class="callout-box">' + icon('info') + '<span class="txt">Pet therapy not offered now.</span><button class="btn" data-act="set" data-path="a.q5.referral" data-val="">Undo</button></div>'
        : '<div class="callout-box">' + icon('info') + '<span class="txt">A pet was named. Offer a pet therapy referral?</span><button class="btn" data-act="set" data-path="a.q5.referral" data-val="declined">Not now</button><button class="btn primary" data-act="set" data-path="a.q5.referral" data-val="added">Add referral</button></div>';
    var card = qhead('q5') + '<h1 class="question">When you can’t settle at home, what helps: a blanket, something soft, something to hold or do with your hands?</h1><div class="divider"></div>' +
      '<div class="section" style="gap:10px">' + group('To hold', chips('a.q5.hold', ['Blanket', 'Something soft', 'Pillow', 'Something to squeeze'])) +
      group('Hands busy', chips('a.q5.hands', ['Yarn', 'Puzzles', 'Folding', 'Sorting'])) + group('A pet', chips('a.q5.pet', ['Dog', 'Cat', 'Other pet'])) + '</div>' +
      petBox + ft('q5.note');
    return { card: card, aside: sentTo('q5'), actions: qActions() };
  };

  SCREENS.q6 = function () {
    var card = qhead('q6') + '<h1 class="question">What do you like to listen to?</h1>' + prompt('If stuck · once', 'Music from a good time? The radio? A show with the sound on?') +
      '<div class="divider"></div><div class="section" style="gap:10px">' +
      group('What', chips('a.q6.what', ['Music', 'Radio', 'News or talk', 'A show', 'Hymns', 'Nature sounds'])) +
      group('Music from', chips('a.q6.era', ['1940s–50s', '1960s', '1970s', '1980s', '1990s on'])) +
      group('Language', chips('a.q6.lang', ['English', 'Spanish', 'Portuguese', 'Other'])) +
      group('Plays it on', chips('a.q6.plays', ['Radio', 'Phone', 'TV', 'Headphones OK'])) + '</div>' +
      ft('q6.note');
    return { card: card, aside: sentTo('q6'), actions: qActions() };
  };

  SCREENS.q7 = function () {
    var upset = has(S.a.q7.avoid, 'A smell that upsets them');
    var card = qhead('q7') + '<h1 class="question">Is there a smell that means home to you, or would you rather no scents at all?</h1>' + prompt('If stuck · once', 'Coffee, baking, a garden, the sea?') +
      '<div class="divider"></div><div class="section" style="gap:10px">' +
      group('Means home', chips('a.q7.home', ['Coffee', 'Baking', 'A garden', 'The sea', 'Other'])) +
      group('Avoid', chips('a.q7.avoid', ['No scents at all', 'A smell that upsets them'])) +
      (upset ? group('', '<div style="max-width:340px">' + ft('q7.smell') + '</div>') : '') + '</div>' +
      ft('q7.note');
    return { card: card, aside: sentTo('q7'), actions: qActions() };
  };

  SCREENS.q8 = function () {
    var card = qhead('q8') + '<h1 class="question">When you’re able to eat, is there a food or drink you’d look forward to?</h1><div class="divider"></div>' +
      '<div class="section" style="gap:10px">' + group('Drink', chips('a.q8.drink', ['Tea', 'Decaf coffee', 'Juice', 'Ginger ale', 'Hot chocolate'])) +
      group('Food', chips('a.q8.food', ['Toast', 'Soup', 'Ice cream', 'Crackers', 'Something sweet'])) + '</div>' +
      (S.a.q8.family
        ? '<div class="callout-box ok">' + icon('check') + '<span class="txt"><b>Family can bring food from home.</b> On the sheet, with \u201Ccheck diet order first.\u201D</span><button class="btn" data-act="toggle" data-path="a.q8.family">Undo</button></div>'
        : '<div class="callout-box">' + icon('info') + '<span class="txt"><b>Can\u2019t get it here?</b> Family or caregivers can bring food or drink from home. Check the diet order and swallow precautions first.</span><button class="btn" data-act="toggle" data-path="a.q8.family">Add to sheet</button></div>') +
      ft('q8.note');
    return { card: card, aside: sentTo('q8'), actions: qActions() };
  };

  SCREENS.q9 = function () {
    var TILES = [['Family & friends', 'Photos family adds. Wiped at discharge.', 'people'], ['Nature scenes', 'Water, gardens, woods', 'glasses'], ['Pets', 'Dogs, cats, birds', 'hand'], ['Video call', 'Family calls in', 'speaker']];
    var card = qhead('q9') + '<h1 class="question">Who or what would comfort you on a hard night: someone’s photo or voice, a pet, or a place you love to picture?</h1><div class="divider"></div>' +
      section('What they named', chips('a.q9.named', ['Family member', 'A friend', 'A pet', 'Water or the sea', 'A garden', 'Faith'])) +
      section('Set up on the iPad', '<div class="tiles">' + TILES.map(function (t) {
        var on = has(S.a.q9.tiles, t[0]);
        return '<button class="tile' + (on ? ' on' : '') + '" data-act="chip" data-path="a.q9.tiles" data-val="' + esc(t[0]) + '" aria-pressed="' + on + '"><b>' + esc(t[0]) + '</b><span>' + esc(t[1]) + '</span></button>';
      }).join('') + '</div>') +
      ft('q9.note');
    return { card: card, aside: sentTo('q9'), actions: qActions() };
  };

  SCREENS.q10 = function () {
    var card = qhead('q10') + '<h1 class="question">How do you usually start your morning, and how do you wind down at night?</h1>' + prompt('If stuck · once', 'Coffee and the news? Tea, a show, prayer?') +
      '<div class="divider"></div><div class="cols">' +
      '<div class="section">' + '<div class="label">Morning</div>' + chips('a.q10.morning', ['Coffee', 'Tea', 'The news', 'Prayer', 'Reading', 'A walk']) + ft('q10.morning') + '</div>' +
      '<div class="section">' + '<div class="label">Night</div>' + chips('a.q10.night', ['TV', 'Tea', 'Radio', 'Prayer', 'Reading', 'Early to bed']) + ft('q10.night') + '</div></div>' +
      section('Sleep', chips('a.q10.sleep', ['Early riser', 'Late to bed', 'Don\u2019t wake me if possible'])) +
      (has(S.a.q10.sleep, 'Don\u2019t wake me if possible') ? '<div class="callout-box">' + icon('info') + '<span class="txt">Goes on the sheet as \u201CCluster night checks where safe.\u201D Vitals and meds still happen as ordered.</span></div>' : '') +
      ft('q10.note');
    return { card: card, aside: sentTo('q10'), actions: qActions(true) };
  };

  SCREENS.close = function () {
    var items = derived(), dur = S.started && S.ended ? S.ended - S.started : elapsed();
    var card = '<div class="readaloud">' + icon('speaker') + 'Read aloud · a line, not a question</div>' +
      '<p class="question">“Thank you. Your nurses will have this sheet by tonight.”</p>' +
      prompt('Optional question', '“Is anything on your mind right now?”') + '<div class="divider"></div>' +
      '<div class="label">Nurse debrief · after you leave the room</div>' +
      '<div class="stats"><div class="stat"><span>Started</span><b>' + fmtTime(S.started) + '</b></div><div class="stat"><span>Ended</span><b>' + fmtTime(S.ended) + '</b></div>' +
      '<div class="stat"><span>Duration · target 5:00</span><b class="' + (dur > 300000 ? 'over' : '') + '">' + fmtDur(dur) + '</b></div></div>' +
      section('Who answered', chips('a.close.who', ['Patient', 'Caregiver with patient', 'Caregiver for patient'], { single: true })) +
      ft('close.change') + ft('notes');
    var avoid = avoidItems(items);
    var aside = asideCard('Cart · fill before night', cartList(cartItems(items), 'close')) +
      asideCard('Avoid list', avoid.length ? avoid.map(function (a) { return '<p>' + esc(a) + '</p>'; }).join('') : '<div class="land empty">Nothing to avoid.</div>');
    var actions = btn('back', 'Back') + '<span class="spacer"></span>' + btn('create', 'Create summary', { primary: true });
    return { card: card, aside: aside, actions: actions };
  };

  // ── review and print ────────────────────────────────────────
  function whoLine() {
    var w = S.a.close.who || S.setup.who;
    return w === 'Caregiver with patient' ? 'Answered by a caregiver with the patient' : w === 'Caregiver for patient' ? 'Answered by a caregiver for the patient' : 'Answered by the patient';
  }
  function sheetHTML(interactive) {
    var items = derived(), name = prefName() && T('q1.name');
    var bySec = {};
    items.forEach(function (i) { if (i.sec && i.text) (bySec[i.sec] = bySec[i.sec] || []).push(i); });
    function ln(i, cls) {
      var imp = !!S.important[i.key];
      return '<li class="ln' + (cls ? ' ' + cls : '') + (imp ? ' imp' : '') + '"' + (interactive ? ' data-act="imp" data-key="' + esc(i.key) + '" role="button" aria-pressed="' + imp + '" tabindex="0"' : '') + '>' + esc(i.text) + '</li>';
    }
    var ask = '<li class="askme">Ask me</li>';
    function callout(c) {
      var rows = bySec[c.id] || [];
      return '<div class="co" data-co="' + c.id + '"><div class="co-h"><span class="k">' + c.label + '</span><span class="ic">' + icon(c.icon) + '</span></div><ul>' +
        (rows.length ? rows.map(function (i) { return ln(i, /^Avoid:/.test(i.text) ? 'avoid' : ''); }).join('') : ask) + '</ul></div>';
    }
    var marked = items.filter(function (i) { return i.text && S.important[i.key]; });
    var dedupe = {}; marked = marked.filter(function (i) { if (dedupe[i.text]) return false; dedupe[i.text] = 1; return true; });
    var impNote = T('imp.note');
    var say = S.a.q1.say === 'Mr. / Mrs. / Ms. + first name' ? 'Use a title: Mr., Mrs. or Ms. + first name' : S.a.q1.say === 'Nickname' ? 'This is a nickname' : '';
    var date = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    var notes = bySec.notes || [];
    var gen = C.GENERAL.map(function (g) {
      var rows = bySec['g:' + g] || [];
      return '<div class="fld"><div class="k">' + g + '</div><ul>' + (rows.length ? rows.map(function (i) { return ln(i); }).join('') : ask) + '</ul></div>';
    }).join('');
    var ruleCount = Math.max(1, 3 - notes.length - (marked.length || impNote ? 1 : 0));
    return '<div class="sheet' + (interactive ? ' interactive' : '') + '">' +
      '<div class="sh-head">' + I.logo.replace('<svg', '<svg class="logo" role="img" aria-label="Mass General Brigham"') +
      '<div class="title"><h1>Get to know me…</h1><div class="sub">White 6 · Bed 120A · from iSense intake, ' + esc(date) + '</div></div>' +
      '<div class="meta"><div class="app">iSense Curator</div><div class="by">' + esc(whoLine()) + '</div>' +
      (S.started ? '<div class="by">Intake time ' + fmtDur((S.ended || Date.now()) - S.started) + ' \u00b7 target 5:00</div>' : '') + '</div></div>' +
      '<div class="sh-name"><span class="k">I like to be called</span>' + (name ? '<span class="v">' + esc(name) + '</span>' : '<span class="v askme" style="font-size:30px">Ask me</span>') + (say ? '<span class="say">' + esc(say) + '</span>' : '') + '</div>' +
      (marked.length || impNote ? '<div class="sh-imp"><span class="bang">!</span><div><div class="k">Important</div>' + (impNote ? '<div class="note">' + esc(impNote) + '</div>' : '') +
        (marked.length ? '<ul>' + marked.map(function (i) { return '<li>' + esc(i.text) + '</li>'; }).join('') + '</ul>' : '') + '</div></div>' : '') +
      '<div class="sh-diagram"><svg class="leaders" aria-hidden="true"></svg><div class="sh-col left">' + C.CALLOUTS.filter(function (c) { return c.side === 'left'; }).map(callout).join('') + '</div>' +
      '<div class="sh-fig">' + I.body + '</div>' +
      '<div class="sh-col right">' + C.CALLOUTS.filter(function (c) { return c.side === 'right'; }).map(callout).join('') + '</div></div>' +
      '<div class="sh-gen"><div class="k">General information</div><div class="sh-grid">' + gen + '</div></div>' +
      '<div class="sh-notes"><div class="k">Additional nurse notes</div>' + (notes.length ? '<ul style="list-style:none;margin:5px 0 0;padding:0">' + notes.map(function (i) { return ln(i, 'typed'); }).join('') + '</ul>' : '') +
      new Array(ruleCount + 1).join('<div class="rule"></div>') + '</div>' +
      '<div class="sh-foot"><span>First name only. No last name, record number, birth date or address on this sheet.</span><span>Stays at the bedside · remove at discharge</span></div></div>';
  }
  /** Shrink type a step at a time until the sheet fits on one Letter page. */
  function fitSheet(sh) {
    function over() {
      if (sh.scrollHeight > sh.clientHeight + 1) return true;
      return $$('.sh-col, .sh-grid .fld', sh).some(function (c) { return c.scrollHeight > c.clientHeight + 1; });
    }
    var k = 1; sh.classList.remove('tight'); sh.style.setProperty('--k', 1);
    while (over() && k > 0.74) { k = Math.round((k - 0.03) * 100) / 100; sh.style.setProperty('--k', k); }
    if (over()) { sh.classList.add('tight'); k = 1; sh.style.setProperty('--k', 1); while (over() && k > 0.7) { k = Math.round((k - 0.03) * 100) / 100; sh.style.setProperty('--k', k); } }
    return k;
  }
  /** Draw leader lines from each callout to the figure, in sheet coordinates (works at any preview scale). */
  function layoutLeaders(root) {
    $$('.sheet', root).forEach(fitSheet);
    $$('.sh-diagram', root).forEach(function (dg) {
      var svg = $('.leaders', dg), fig = $('.sh-fig svg', dg); if (!svg || !fig) return;
      function off(el) { var x = 0, y = 0; while (el && el !== dg) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } return [x, y]; }
      var fo = off(fig.parentNode), fw = fig.parentNode.offsetWidth, fh = fig.parentNode.offsetHeight;
      var vb = fig.viewBox.baseVal, s = Math.min(fw / vb.width, fh / vb.height);
      var ox = fo[0] + (fw - vb.width * s) / 2, oy = fo[1] + (fh - vb.height * s) / 2;
      var out = '';
      C.CALLOUTS.forEach(function (c) {
        var co = $('[data-co="' + c.id + '"]', dg); if (!co) return;
        var ic = $('.ic', co), o = off(ic), h = ic.offsetHeight;
        var sx = c.side === 'left' ? o[0] + ic.offsetWidth + 5 : off($('.co-h', co))[0] - 5, sy = o[1] + h / 2;
        var px = ox + c.pt[0] * s, py = oy + c.pt[1] * s;
        out += '<line x1="' + sx + '" y1="' + sy + '" x2="' + px + '" y2="' + py + '" stroke="#003A96" stroke-width="1" />' +
          '<circle cx="' + sx + '" cy="' + sy + '" r="2" fill="#003A96"/><circle cx="' + px + '" cy="' + py + '" r="4.5" fill="#019CA5" stroke="#fff" stroke-width="2"/>';
      });
      svg.setAttribute('width', dg.offsetWidth); svg.setAttribute('height', dg.offsetHeight);
      svg.innerHTML = out;
    });
  }
  function reviewCheckHTML() {
    var ids = flagIds();
    var top = ids.length
      ? '<p>' + ids.length + ' typed note' + (ids.length > 1 ? 's need' : ' needs') + ' a look. Flagged words are left off the sheet and not saved.</p>' + ids.map(function (id) {
        var st = STEPS[idx(FIELDS[id].step)];
        return '<div class="flagrow">' + icon('warning') + '<span>' + (typeof st.n === 'number' ? 'Q' + st.n : st.label) + ' · ' + esc(flags[id].map(function (h) { return h.term; }).join(', ')) + '</span><button class="linkbtn" data-act="goto-field" data-id="' + id + '">Review</button></div>';
      }).join('')
      : '<div class="callout-box ok">' + icon('shield') + '<span class="txt">Typed notes checked. No names or places found.</span></div>';
    return '<div class="label">Check before print</div>' + top +
      '<label class="chk"><input type="checkbox" data-act="confirm"' + (S.confirmNoPHI ? ' checked' : '') + '><span>I read the sheet. First name only; no last name, record number, birth date or address.</span></label>';
  }
  function reviewImpHTML() {
    var items = derived(), seen = {};
    var rows = items.filter(function (i) { if (!i.text || !S.important[i.key] || seen[i.text]) return false; seen[i.text] = 1; return true; });
    return rows.length ? rows.map(function (i) { return '<div class="improw"><span class="bang">!</span><span>' + esc(i.text) + '</span><button data-act="imp" data-key="' + esc(i.key) + '" aria-label="Unmark">×</button></div>'; }).join('')
      : '<div class="land empty">Nothing marked yet. Tap a line on the sheet.</div>';
  }
  function canPrint() { return !flagIds().length && S.confirmNoPHI; }
  SCREENS.review = function () {
    var main = '<section class="card preview"><div class="preview-bar"><div class="hint">' + icon('warning') + 'Tap a line to mark it important. It prints bold and repeats at the top.</div>' +
      '<div class="zoom" role="group" aria-label="Zoom">' + [['width', 'Fit width'], ['page', 'Whole page'], ['100', '100%']].map(function (z) { return '<button class="' + (mem.zoom === z[0] ? 'on' : '') + '" data-act="zoom" data-z="' + z[0] + '">' + z[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="preview-stage" id="stage"><div class="paper-wrap" id="paper">' + sheetHTML(true) + '</div></div></section>' +
      '<aside class="aside review-aside" id="aside"><div class="card" id="rv-check">' + reviewCheckHTML() + '</div>' +
      '<div class="card"><div class="label">Mark if important</div><div id="rv-imp" style="display:flex;flex-direction:column;gap:8px">' + reviewImpHTML() + '</div>' + ft('imp.note') + '</div>' +
      '<div class="card"><div class="label">Additional nurse notes</div>' + ft('notes', { nolabel: true }) + '</div></aside>';
    var actions = btn('back', 'Back') + '<span class="spacer"></span>' + (canPrint() ? '' : '<span class="hint">' + (flagIds().length ? 'Resolve flagged notes to print' : 'Tick the check to print') + '</span>') +
      btn('print', 'Print and clear', { primary: true, disabled: !canPrint(), noArrow: true });
    return { main: main, cls: 'review', actions: actions, after: fitPaper };
  };
  function fitPaper() {
    var stage = $('#stage'), paper = $('#paper'); if (!stage || !paper) return;
    var sheet = $('.sheet', paper), w = stage.clientWidth - 36, h = stage.clientHeight - 36;
    var s = mem.zoom === '100' ? 1 : mem.zoom === 'page' ? Math.min(w / 816, h / 1056) : w / 816;
    s = Math.max(0.3, Math.min(s, 1.4));
    paper.style.width = 816 * s + 'px'; paper.style.height = 1056 * s + 'px';
    sheet.style.transform = 'scale(' + s + ')';
    layoutLeaders(paper);
  }
  function refreshReview() {
    var paper = $('#paper'); if (!paper) return;
    var keep = $('#stage').scrollTop;
    paper.innerHTML = sheetHTML(true); fitPaper(); $('#stage').scrollTop = keep;
    $('#rv-check').innerHTML = reviewCheckHTML();
    $('#rv-imp').innerHTML = reviewImpHTML();
    $('.actionbar').innerHTML = SCREENS.review().actions;
  }

  // ── all done ────────────────────────────────────────────────
  SCREENS.done = function () {
    var d = mem.done;
    var STEPS_NEXT = [['clip', 'Clip the sheet to the bedside whiteboard'], ['bag', 'Fill the comfort bag from the cart' + (d && d.cart.length ? ' (' + d.cart.length + ' item' + (d.cart.length > 1 ? 's' : '') + ')' : '')],
      ['pouch', 'Glasses, hearing aids and dentures into the necessities pouch'], ['handoff', 'Share one thing from the sheet at handoff']];
    var card = '<div class="done-hero"><span class="badge">' + icon('check') + '</span><div><h1>All done. Thank you.</h1><p>The sheet is printed and this intake is cleared from the iPad.</p></div></div>' +
      '<div class="divider"></div><div class="label">Before the first night</div><div class="nextsteps">' + STEPS_NEXT.map(function (n) {
        var on = !!mem.doneChecks[n[0]];
        return '<button class="checkrow' + (on ? ' on' : '') + '" data-act="done-check" data-k="' + n[0] + '" aria-pressed="' + on + '"><span class="box">' + icon('check') + '</span>' + esc(n[1]) + '</button>';
      }).join('') + '</div>' +
      (d ? '<div class="label" style="margin-top:6px">This intake</div><div class="stats"><div class="stat"><span>Started</span><b>' + fmtTime(d.started) + '</b></div><div class="stat"><span>Ended</span><b>' + fmtTime(d.ended) + '</b></div>' +
        '<div class="stat"><span>Duration · target 5:00</span><b class="' + (d.dur > 300000 ? 'over' : '') + '">' + fmtDur(d.dur) + '</b></div></div>' : '');
    var aside = d ? asideCard('Comfort bag · pick list', '<p style="font-size:12.5px;color:var(--gray)">Bed 120A. No patient details. Gone when you start a new intake.</p>' + cartList(d.cart, 'done')) +
      (d.avoid.length ? asideCard('Avoid list', d.avoid.map(function (a) { return '<p>' + esc(a) + '</p>'; }).join('')) : '') : '';
    aside += '<div class="card"><div class="label" style="display:flex;align-items:center;gap:8px">' + icon('lock') + 'Cleared from this iPad</div><p>Answers, typed notes and the sheet are no longer stored here. Nothing was sent anywhere.</p></div>';
    var actions = '<span class="spacer"></span>' + btn('new', 'Start a new intake', { primary: true });
    return { card: card, aside: aside, actions: actions };
  };

  // ── render ──────────────────────────────────────────────────
  function render() {
    var scr = SCREENS[S.step]();
    var card = $('#card'), keepScroll = mem.lastStep === S.step && card ? card.scrollTop : 0;
    var main = scr.main || '<section class="card qcard" id="card">' + scr.card + '</section><aside class="aside" id="aside">' + scr.aside + '</aside>';
    $('#app').innerHTML = topnav() + '<div class="body">' + sidenav() + '<main class="main ' + (scr.cls || '') + '" id="main">' + main + '</main></div><footer class="actionbar">' + scr.actions + '</footer>';
    if ($('#card')) $('#card').scrollTop = keepScroll;
    $$('textarea.input').forEach(autosize);
    if (scr.after) scr.after();
    mem.lastStep = S.step;
  }
  function liveChrome() {
    var slot = $('#pill-slot'); if (slot) slot.innerHTML = pillHTML();
    var nav = $('#sidenav'); if (nav) nav.outerHTML = sidenav();
    var bn = $('#bn-name'); if (bn) bn.textContent = prefName() || '—';
    if (S.step === 'review') { refreshReview(); return; }
    var aside = $('#aside'); if (aside && !aside.contains(document.activeElement)) aside.innerHTML = SCREENS[S.step]().aside;
  }
  function ftLive(id, checking) {
    var el = $('[data-ft="' + id + '"]'); if (!el) return;
    var v = S.text[id] || '', f = FIELDS[id];
    el.classList.toggle('flagged', !!flags[id] && !checking);
    $('.ft-meta', el).innerHTML = statusHTML(id, checking) + '<span class="ft-count' + (v.length > f.max * 0.85 ? ' near' : '') + '">' + v.length + '/' + f.max + '</span>';
    if (!checking) $('.flag-slot', el).innerHTML = flagHTML(id);
  }
  function autosize(t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; }
  function tick() { var t = $('#timer'); if (t && S.started && !S.ended && S.step !== 'done') t.outerHTML = timerHTML(); }

  // ── navigation ──────────────────────────────────────────────
  function go(id) {
    S.step = id;
    if (id !== 'done') S.reached = Math.max(S.reached, idx(id));
    save(); render();
  }
  function next() { var i = idx(S.step); go(STEPS[Math.min(i + 1, STEPS.length - 1)].id); }
  function back() { var i = idx(S.step); go(STEPS[Math.max(i - 1, 0)].id); }

  function modal(o) {
    mem.modal = o;
    var el = document.createElement('div'); el.className = 'modal-back'; el.id = 'modal';
    el.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mh"><h3 id="mh">' + esc(o.title) + '</h3><p>' + esc(o.body) + '</p><div class="row">' +
      '<button class="btn" data-act="modal-cancel">' + esc(o.cancel || 'Cancel') + '</button><button class="btn primary" data-act="modal-ok">' + esc(o.ok) + '</button></div></div>';
    document.body.appendChild(el); $('[data-act="modal-ok"]', el).focus();
  }
  function closeModal() { var m = $('#modal'); if (m) m.remove(); mem.modal = null; }
  function stopIntake() {
    modal({ title: 'Stop this intake?', body: 'Answers and typed notes on this iPad will be cleared. Nothing is printed.', ok: 'Stop and clear', cancel: 'Keep going', run: function () { clearAll(); render(); } });
  }
  var embedded = (function () { try { return window.self !== window.top; } catch (e) { return true; } })();
  function printAndClear() {
    modal({
      title: 'Print and clear?', body: (embedded ? 'Printing is blocked in this embedded preview, so this walkthrough skips the print step. ' : 'The sheet prints for the bedside whiteboard. ') + 'Then this intake is cleared from the iPad, so you can’t reprint it.', ok: embedded ? 'Clear and finish' : 'Print and clear', run: function () {
        var root = $('#print-root');
        root.innerHTML = sheetHTML(false);
        root.style.cssText = 'display:block;position:fixed;left:-10000px;top:0';
        layoutLeaders(root); root.style.cssText = '';
        var items = derived();
        var info = { cart: cartItems(items), avoid: avoidItems(items), started: S.started, ended: S.ended || Date.now() };
        info.dur = info.started ? info.ended - info.started : 0;
        try { window.print(); } catch (e) { /* print can be blocked in embedded previews */ }
        clearAll(); mem.done = info; mem.doneChecks = {}; S.step = 'done'; S.reached = STEPS.length;
        setTimeout(function () { root.innerHTML = ''; }, 1500);
        render();
      }
    });
  }

  // ── events ──────────────────────────────────────────────────
  var EXCL = {
    'a.q4.night': [['Door closed', 'Door open'], ['Light dimmed', 'Small light on']],
    'a.q2.food': [['Soft', 'Easy to chew', 'Blended']]
  };
  var SOLO = { 'a.q4.night': 'Nothing else', 'a.q2.food': 'No preference', 'a.q7.avoid': 'No scents at all' };
  function toggleChip(path, val, single) {
    if (single) { setPath(path, getPath(path) === val ? null : val); return; }
    var arr = (getPath(path) || []).slice(), i = arr.indexOf(val);
    if (i >= 0) arr.splice(i, 1);
    else {
      arr.push(val);
      (EXCL[path] || []).forEach(function (set) { if (set.indexOf(val) >= 0 && path === 'a.q4.night') arr = arr.filter(function (x) { return x === val || set.indexOf(x) < 0; }); });
      if (SOLO[path] === val) arr = path === 'a.q7.avoid' ? arr : [val];
      else if (SOLO[path]) arr = arr.filter(function (x) { return x !== SOLO[path]; });
      if (path === 'a.q2.food' && val === 'No preference') arr = [val];
    }
    setPath(path, arr);
    if (path === 'a.q10.morning' || path === 'a.q10.night') {
      var id = path === 'a.q10.morning' ? 'q10.morning' : 'q10.night';
      if (!S.a.q10.lineEdited[id]) { S.text[id] = C.routineLine(arr); }
    }
    if (path === 'a.q5.pet' && !arr.length) S.a.q5.referral = null;
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
    var act = el.getAttribute('data-act'), d = el.dataset;
    switch (act) {
      case 'chip': toggleChip(d.path, d.val, !!d.single); save(); render();
        if (d.val === 'Other' && (d.path === 'a.q7.home' || d.path === 'a.q6.lang') && has(getPath(d.path), 'Other')) focusField(d.path === 'a.q7.home' ? 'q7.note' : 'q6.note');
        if (d.val === 'A smell that upsets them' && has(S.a.q7.avoid, d.val)) focusField('q7.smell');
        break;
      case 'set': setPath(d.path, d.val === '' ? null : (getPath(d.path) === d.val && d.path.indexOf('referral') < 0 ? null : d.val)); save(); render(); break;
      case 'toggle': setPath(d.path, !getPath(d.path)); save(); render(); break;
      case 'seg': S.a.q2.seg[d.aid] = S.a.q2.seg[d.aid] === d.val ? null : d.val; save(); render(); break;
      case 'kit': S.a.q4.kit[d.k] = S.a.q4.kit[d.k] === 'need' ? 'here' : 'need'; save(); render(); break;
      case 'check': S.setup.checks[d.k] = !S.setup.checks[d.k]; save(); render(); break;
      case 'pack': var bag = d.scope === 'done' ? mem.doneChecks : S.packed; bag['c:' + d.k] = !bag['c:' + d.k]; if (d.scope !== 'done') save(); render(); break;
      case 'done-check': mem.doneChecks[d.k] = !mem.doneChecks[d.k]; render(); break;
      case 'go': go(d.step); break;
      case 'next': next(); break;
      case 'back': back(); break;
      case 'skip': S.skipped[S.step] = true; if (S.step === 'q10') { S.ended = Date.now(); if (!S.a.close.who) S.a.close.who = S.setup.who; } next(); break;
      case 'start': if (!S.started) S.started = Date.now(); go('opening'); break;
      case 'begin':
        if (S.opening === 'Caregiver will answer' && S.setup.who === 'Patient') S.setup.who = 'Caregiver with patient';
        go('q1'); break;
      case 'finish': S.ended = Date.now(); if (!S.a.close.who) S.a.close.who = S.setup.who; go('close'); break;
      case 'create': go('review'); break;
      case 'cancel': case 'stop': stopIntake(); break;
      case 'not-today': modal({ title: 'Close for now?', body: 'Nothing is saved. Offer the intake again next shift.', ok: 'Close and clear', cancel: 'Back', run: function () { clearAll(); render(); } }); break;
      case 'new': mem.done = null; mem.doneChecks = {}; clearAll(); render(); break;
      case 'demo': S = C.demo(); S.step = 'q3'; checkAll(); save(); render(); break;
      case 'phi-remove':
        check(d.id); if (flags[d.id]) { S.text[d.id] = P.strip(S.text[d.id] || '', flags[d.id]); if (d.id === 'q10.morning' || d.id === 'q10.night') S.a.q10.lineEdited[d.id] = 1; }
        check(d.id); save(); render(); break;
      case 'phi-keep':
        check(d.id); S.kept[d.id] = (S.kept[d.id] || []).concat((flags[d.id] || []).map(function (h) { return h.term; })); check(d.id); save(); render(); break;
      case 'goto-flag': var first = flagIds()[0]; if (first) focusField(first, true); break;
      case 'goto-field': focusField(d.id, true); break;
      case 'imp': S.important[d.key] = !S.important[d.key]; if (!S.important[d.key]) delete S.important[d.key]; save(); refreshReview(); break;
      case 'confirm': S.confirmNoPHI = el.checked; save(); refreshReview(); return;
      case 'zoom': mem.zoom = d.z; render(); break;
      case 'print': printAndClear(); break;
      case 'modal-ok': var run = mem.modal && mem.modal.run; closeModal(); if (run) run(); break;
      case 'modal-cancel': closeModal(); break;
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mem.modal) closeModal();
    var el = e.target.closest && e.target.closest('.ln[data-act="imp"]');
    if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); el.click(); }
  });
  function focusField(id, jump) {
    var st = FIELDS[id].step;
    if (st !== S.step) go(st);
    setTimeout(function () { var f = $('[data-field="' + id + '"]'); if (f) { f.scrollIntoView({ block: 'center' }); f.focus(); } }, 30);
  }
  document.addEventListener('input', function (e) {
    var el = e.target, id = el.getAttribute && el.getAttribute('data-field'); if (!id) return;
    S.text[id] = el.value;
    if (id === 'q10.morning' || id === 'q10.night') S.a.q10.lineEdited[id] = el.value.trim() ? 1 : 0;
    if (el.tagName === 'TEXTAREA') autosize(el);
    ftLive(id, true);
    clearTimeout(timers[id]);
    timers[id] = setTimeout(function () { check(id); save(); liveAfter(id); }, 350);
  });
  // A tap that blurs a field must not have its target button re-rendered mid-tap, or the tap is lost.
  // While a pointer is down, live updates wait until just after the click.
  function liveAfter(id) {
    if (mem.down) { mem.pending = id; return; }
    ftLive(id); liveChrome();
  }
  document.addEventListener('pointerdown', function () { mem.down = true; }, true);
  document.addEventListener('pointerup', function () {
    setTimeout(function () {
      mem.down = false;
      var id = mem.pending; mem.pending = null;
      if (id && $('[data-ft="' + id + '"]')) { check(id); ftLive(id); liveChrome(); }
    }, 0);
  }, true);
  document.addEventListener('focusout', function (e) {
    var id = e.target.getAttribute && e.target.getAttribute('data-field'); if (!id) return;
    clearTimeout(timers[id]); check(id); save(); liveAfter(id);
  });
  window.addEventListener('resize', function () { if (S.step === 'review') fitPaper(); });
  setInterval(tick, 1000);

  checkAll();
  render();
  window.__curator = { state: function () { return S; }, flags: function () { return flags; } };
})();
