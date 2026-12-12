(function () {
  'use strict';

  var KEY = 'focus.v1';
  var MAX = 3, PLAN_MAX = 5;
  var YEAR_END = '2026-12-31';
  var GRID_START = '2026-12-12';

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function it(title, note) { return { id: uid(), title: title, note: note || '' }; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) { var p = s.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }
  function today() { return iso(new Date()); }
  function addDays(s, n) { var d = parse(s); d.setDate(d.getDate() + n); return iso(d); }
  function daysBetween(a, b) { return Math.round((parse(b) - parse(a)) / 864e5); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // A starting draft, drawn from the priorities and planning apps. Rewrite freely.
  function draft() {
    return {
      v: 1,
      tab: 'now',
      now: {
        things: [
          it('God', 'Number one, every day.'),
          it('Find a home church in my area', 'Every day until I find one.'),
          it('Plan 2027', 'The December break is for thinking and planning.')
        ],
        rules: [
          it('Mornings stay open for deep focus', 'No meetings or calls before noon.'),
          it('One evening commitment a week, at most', ''),
          it('Sunday is rest', ''),
          it('Sleep on every new yes', 'Nothing gets a yes on the spot.')
        ],
        checks: {},
        ruleChecks: {}
      },
      no: {
        log: [],
        parked: [
          it('AI work', 'After the 3 things, or in 2027.'),
          it('Digital cleanup', ''),
          it('Strength and muscle gain', 'Keep training steady now. It becomes one of the big things in 2027.')
        ]
      },
      plan: {
        word: '',
        first: it('The Lord', 'Seek Him first, every day. Everything else flows from remaining in Jesus.'),
        things: [
          it('Marriage', 'Ready for marriage: strong, a car, enough income, free from lust, clear on my call and church home.'),
          it('A revival community, with leaders', 'Worship nights with the Word; raise up leaders who disciple others.'),
          it('The podcast', 'Keeps coming up as a sense from the Lord. Counsel of Many: publish on a steady rhythm.'),
          it('Get strong', 'Train 3x a week; eat well; measurably stronger.'),
          it('Build financial streams', 'Income that doesn’t only trade my time: AI work, support raising.')
        ],
        steady: [
          it('Church home', 'Find it by March, commit, and serve. Not church hopping.'),
          it('Teaching on social media', 'Preaching through books. Keep it steady; it serves the community.')
        ],
        notIn: [],
        january: [
          it('Social media', 'Preaching through books, and the Counsel of Many podcast.'),
          it('Invest in the local church', ''),
          it('Individual discipleship', ''),
          it('Relationships with influencers', 'Keep in contact, even when it feels weird.')
        ]
      }
    };
  }

  var state;
  try { state = JSON.parse(localStorage.getItem(KEY)); } catch (e) { state = null; }
  if (!state || state.v !== 1) state = draft();
  var filter = { ask: '', a: [null, null, null] };

  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  // Lists live at paths like "now.things"; look one up by its path.
  function list(path) { var p = path.split('.'); return state[p[0]][p[1]]; }

  var app = document.getElementById('app');

  function toast(msg) {
    var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 1800);
  }

  // ---------- pieces ----------

  function dayDots(isOn, attr, id) {
    var t = today(), end = YEAR_END, html = '', n = 0, total = 0;
    for (var d = GRID_START; d <= end; d = addDays(d, 1)) {
      var on = isOn(d), cls = [];
      if (on) { cls.push('on'); n++; }
      if (d === t) cls.push('today');
      if (d > t) cls.push('future'); else total++;
      if (parse(d).getDay() === 1 && d !== GRID_START) cls.push('week');
      html += '<button class="' + cls.join(' ') + '" data-action="' + attr + '" data-id="' + (id || '') + '" data-day="' + d + '"' +
        (d > t ? ' disabled' : '') + ' title="' + d + '"></button>';
    }
    return '<div class="days">' + html + '<span class="count">' + n + '/' + total + '</span></div>';
  }

  function row(path, x, opts) {
    opts = opts || {};
    var check = '';
    if (opts.check) {
      check = '<button class="check' + (opts.check.on ? ' on' : '') + '" data-action="' + opts.check.action + '" data-id="' + x.id + '" aria-label="Done today"></button>';
    } else {
      check = '<span style="width:28px"></span>';
    }
    return '<div class="item' + (opts.focus ? ' focus' : '') + '">' + check +
      '<div class="body">' +
        '<textarea rows="1" class="title" data-path="' + path + '" data-id="' + x.id + '" data-field="title" aria-label="Title">' + esc(x.title) + '</textarea>' +
        '<textarea rows="1" class="note" placeholder="Add a note…" data-path="' + path + '" data-id="' + x.id + '" data-field="note" aria-label="Note">' + esc(x.note) + '</textarea>' +
      '</div>' +
      '<div class="actions">' + (opts.extra || '') +
        '<button class="icon" data-action="del" data-path="' + path + '" data-id="' + x.id + '" title="Remove">×</button>' +
      '</div>' +
      (opts.dots || '') +
    '</div>';
  }

  function addBox(path, placeholder, max) {
    var l = list(path);
    if (max && l.length >= max) {
      return '<p class="note-line">That is ' + max + '. To add one, take one off.</p>';
    }
    return '<form class="add" data-add="' + path + '"><input placeholder="' + esc(placeholder) + '"><button class="btn">Add</button></form>';
  }

  // ---------- tabs ----------

  function renderNow() {
    var t = today(), left = daysBetween(t, YEAR_END) + 1;
    var s = state.now, checks = s.checks[t] || {};
    var nos = state.no.log.filter(function (l) { return l.answer === 'no'; }).length;
    var spanDays = daysBetween(GRID_START, YEAR_END) + 1;
    var pct = Math.max(0, Math.min(100, (daysBetween(GRID_START, t) + 1) / spanDays * 100));

    var hero = left > 0
      ? '<div class="big">' + left + '<small>' + (left === 1 ? 'day' : 'days') + ' left in 2026</small></div>' +
        '<p>Only these three. Everything else waits, or gets a kind no.</p>' +
        '<div class="bar"><i style="width:' + pct + '%"></i></div>'
      : '<div class="big">2026 is done</div><p>Open the 2027 tab. Those are your three now.</p>';

    var things = s.things.map(function (x) {
      return row('now.things', x, {
        focus: true,
        check: { on: !!checks[x.id], action: 'tick' },
        dots: dayDots(function (d) { return !!(s.checks[d] || {})[x.id]; }, 'tickDay', x.id)
      });
    }).join('') || '<p class="empty">Name the few things that get your best time.</p>';

    var kept = !!s.ruleChecks[t];
    var rules = s.rules.map(function (x) { return row('now.rules', x); }).join('');

    app.innerHTML =
      '<div class="hero">' + hero + '</div>' +
      '<section class="card">' +
        '<h2>My three things</h2>' +
        '<p class="sub">Tap the circle on any day you gave one real, unhurried time.</p>' +
        things + addBox('now.things', 'One of the few things…', MAX) +
      '</section>' +
      '<section class="card">' +
        '<h2>Keeping my time open</h2>' +
        '<p class="sub">The rules that protect room for deep focus.</p>' +
        rules + addBox('now.rules', 'A rule, like "No calls before noon"…') +
        '<div class="item focus" style="margin-top:.6rem;border-top:1px solid var(--line)">' +
          '<button class="check' + (kept ? ' on' : '') + '" data-action="keep" aria-label="Kept my rules today"></button>' +
          '<div class="body"><div class="title" style="padding-top:.15rem">I kept my time open today</div></div><span></span>' +
          dayDots(function (d) { return !!s.ruleChecks[d]; }, 'keepDay') +
        '</div>' +
      '</section>' +
      '<section class="card">' +
        '<h2>' + nos + ' ' + (nos === 1 ? 'no' : 'no’s') + ' said</h2>' +
        '<p class="sub">Each one protected time for the three. Someone asking for your time? Run it through <button class="link" data-goto="no">Say no</button> before you answer.</p>' +
      '</section>';
  }

  var QUESTIONS = [
    'Does it move one of my three things forward?',
    'Can it happen without touching my protected time?',
    'Would I still say yes if it were tomorrow?'
  ];
  var SCRIPTS = [
    'Thank you for thinking of me. I’m keeping my schedule open for a few things right now, so I can’t take this on.',
    'I can’t this season, but I’m really glad you asked.',
    'Not right now. Would you ask me again after the new year?',
    'Let me sleep on it and get back to you tomorrow.'
  ];

  function renderNo() {
    var current = today() > YEAR_END ? [state.plan.first].concat(state.plan.things) : state.now.things;
    var names = current.map(function (x) { return x.title; }).join(', ');
    var answered = filter.a.every(function (v) { return v !== null; });
    var allYes = filter.a.every(function (v) { return v === true; });

    var qs = QUESTIONS.map(function (q, i) {
      var v = filter.a[i];
      return '<div class="item"><span class="pill gold" style="margin-top:.3rem">' + (i + 1) + '</span>' +
        '<div class="body"><div>' + esc(q) + '</div>' + (i === 0 && names ? '<div class="note-line" style="margin:0">' + esc(names) + '</div>' : '') + '</div>' +
        '<div class="actions">' +
          '<button class="btn small' + (v === true ? ' gold' : '') + '" data-action="ans" data-i="' + i + '" data-v="1">Yes</button>' +
          '<button class="btn small' + (v === false ? ' gold' : '') + '" data-action="ans" data-i="' + i + '" data-v="0">No</button>' +
        '</div></div>';
    }).join('');

    var verdict = '';
    if (answered) {
      verdict = allYes
        ? '<p class="note-line" style="color:var(--green)"><strong>A yes is OK.</strong> Give it a clear end, and keep it out of your protected time.</p>'
        : '<p class="note-line" style="color:var(--red)"><strong>Say no.</strong> It would take time from the three things. A kind no is below.</p>';
      verdict += '<div class="add" style="margin-top:0">' +
        '<button class="btn gold" data-action="log" data-v="no">I said no</button>' +
        '<button class="btn" data-action="log" data-v="yes">I said yes</button>' +
        '<button class="btn" data-action="park">Park it in Not now</button></div>';
    }

    var scripts = SCRIPTS.map(function (s, i) {
      return '<div class="item"><span style="width:28px"></span><div class="body">' + esc(s) + '</div>' +
        '<div class="actions"><button class="btn small" data-action="copy" data-i="' + i + '">Copy</button></div></div>';
    }).join('');

    var log = state.no.log.slice().reverse().slice(0, 12).map(function (l) {
      return '<div class="item"><span class="pill ' + (l.answer === 'no' ? 'gold' : 'green') + '" style="margin-top:.2rem">' + l.answer + '</span>' +
        '<div class="body">' + esc(l.ask || '(no description)') + '<div class="note-line" style="margin:0">' + l.date + '</div></div>' +
        '<div class="actions"><button class="icon" data-action="del" data-path="no.log" data-id="' + l.id + '" title="Remove">×</button></div></div>';
    }).join('');

    var parked = state.no.parked.map(function (x) {
      return row('no.parked', x);
    }).join('') || '<p class="empty">Nothing parked.</p>';

    app.innerHTML =
      '<section class="card">' +
        '<h2>Someone asked for your time</h2>' +
        '<p class="sub">Answer three questions before you answer them.</p>' +
        '<div class="add" style="margin:0 0 .4rem"><input id="ask" placeholder="What are they asking for?" value="' + esc(filter.ask) + '"></div>' +
        qs + verdict +
      '</section>' +
      '<section class="card"><h2>Ways to say no</h2><p class="sub">Kind, short, and true. Copy one.</p>' + scripts + '</section>' +
      '<section class="card"><h2>Not now</h2><p class="sub">Good things that aren’t one of the three. Parked here, not lost.</p>' +
        parked + addBox('no.parked', 'A good idea for later…') + '</section>' +
      (log ? '<section class="card"><h2>What I answered</h2>' + log + '</section>' : '');
  }

  function renderPlan() {
    var p = state.plan;
    function block(title, sub, path, ph, max) {
      var items = list(path).map(function (x) { return row(path, x, { focus: path === 'plan.things' }); }).join('');
      return '<section class="card"><h2>' + title + '</h2><p class="sub">' + sub + '</p>' +
        (items || '<p class="empty">Nothing yet.</p>') + addBox(path, ph, max) + '</section>';
    }
    app.innerHTML =
      '<div class="hero theme"><input class="plain" id="word" placeholder="A word for 2027…" value="' + esc(p.word) + '">' +
        '<p>The Lord first. Then a few things get the year. Everything else is kept steady or gets a no.</p></div>' +
      '<section class="card first"><h2>First</h2><p class="sub">The main focus. Not one of the list: the center of it.</p>' +
        '<div class="item focus"><span class="dot-big"></span><div class="body">' +
          '<textarea rows="1" class="title" id="firstTitle" aria-label="First">' + esc(p.first.title) + '</textarea>' +
          '<textarea rows="1" class="note" id="firstNote" aria-label="Note">' + esc(p.first.note) + '</textarea></div><span></span></div></section>' +
      block('Under Him, the year is for', 'These get the mornings, the energy, and the best of the week. Five at most. Fewer is better.', 'plan.things', 'One more…', PLAN_MAX) +
      block('Keep steady', 'Daily rhythms to keep up, not projects to grow.', 'plan.steady', 'A rhythm to keep…') +
      block('Saying no to in 2027', 'Decide now, so it’s easy when someone asks.', 'plan.notIn', 'Something I won’t take on…') +
      block('January', 'The first month: where it all starts.', 'plan.january', 'A January priority…');
  }

  function grow(el) { el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; }

  function render() {
    var tabs = document.querySelectorAll('#tabs button');
    for (var i = 0; i < tabs.length; i++) tabs[i].classList.toggle('on', tabs[i].dataset.tab === state.tab);
    if (state.tab === 'no') renderNo(); else if (state.tab === 'plan') renderPlan(); else renderNow();
    Array.prototype.forEach.call(app.querySelectorAll('textarea.title, textarea.note'), grow);
  }

  // ---------- events ----------

  function find(path, id) { return list(path).find(function (x) { return x.id === id; }); }

  document.addEventListener('click', function (e) {
    var tab = e.target.closest('[data-tab],[data-goto]');
    if (tab) { state.tab = tab.dataset.tab || tab.dataset.goto; save(); render(); window.scrollTo(0, 0); return; }
    var b = e.target.closest('[data-action]');
    if (!b) return;
    var a = b.dataset.action, id = b.dataset.id, t = today(), s = state.now;
    if (a === 'tick' || a === 'tickDay') {
      var d = b.dataset.day || t; var c = s.checks[d] = s.checks[d] || {};
      if (c[id]) delete c[id]; else c[id] = true;
    } else if (a === 'keep' || a === 'keepDay') {
      var k = b.dataset.day || t; if (s.ruleChecks[k]) delete s.ruleChecks[k]; else s.ruleChecks[k] = true;
    } else if (a === 'del') {
      var l = list(b.dataset.path), i = l.findIndex(function (x) { return x.id === id; });
      if (i >= 0) l.splice(i, 1);
    } else if (a === 'ans') {
      filter.a[+b.dataset.i] = b.dataset.v === '1';
    } else if (a === 'log') {
      state.no.log.push({ id: uid(), ask: filter.ask.trim(), answer: b.dataset.v, date: t });
      filter = { ask: '', a: [null, null, null] };
      toast(b.dataset.v === 'no' ? 'Good. That time stays open.' : 'Logged. Give it a clear end.');
    } else if (a === 'park') {
      state.no.parked.push(it(filter.ask.trim() || 'Something someone asked', 'Parked ' + t));
      state.no.log.push({ id: uid(), ask: filter.ask.trim(), answer: 'no', date: t });
      filter = { ask: '', a: [null, null, null] };
      toast('Parked in Not now.');
    } else if (a === 'copy') {
      var txt = SCRIPTS[+b.dataset.i];
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { toast('Copied'); }, function () { toast(txt); });
      return;
    } else if (a === 'export') {
      var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      var link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'focus-' + t + '.json'; link.click();
      return;
    } else if (a === 'reset') {
      if (!confirm('Start over from the starting draft? This clears everything on this device.')) return;
      var tabNow = state.tab; state = draft(); state.tab = tabNow;
    } else return;
    save(); render();
  });

  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el.matches('textarea.title, textarea.note')) grow(el);
    if (el.dataset.path) { var x = find(el.dataset.path, el.dataset.id); if (x) { x[el.dataset.field] = el.value; save(); } }
    else if (el.id === 'ask') filter.ask = el.value;
    else if (el.id === 'word') { state.plan.word = el.value; save(); }
    else if (el.id === 'firstTitle') { state.plan.first.title = el.value; save(); }
    else if (el.id === 'firstNote') { state.plan.first.note = el.value; save(); }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.matches('textarea.title')) { e.preventDefault(); e.target.blur(); }
  });
  window.addEventListener('resize', function () { Array.prototype.forEach.call(app.querySelectorAll('textarea.title, textarea.note'), grow); });

  document.addEventListener('submit', function (e) {
    var f = e.target.closest('[data-add]'); if (!f) return;
    e.preventDefault();
    var input = f.querySelector('input'), v = input.value.trim(); if (!v) return;
    list(f.dataset.add).push(it(v)); save(); render();
    var again = document.querySelector('[data-add="' + f.dataset.add + '"] input'); if (again) again.focus();
  });

  document.getElementById('importFile').addEventListener('change', function (e) {
    var file = e.target.files[0]; if (!file) return;
    file.text().then(function (txt) {
      var data = JSON.parse(txt);
      if (!data || data.v !== 1 || !data.now) throw new Error('bad');
      state = data; save(); render(); toast('Backup imported');
    }).catch(function () { toast('That file is not a Focus backup'); });
    e.target.value = '';
  });

  render();
})();
