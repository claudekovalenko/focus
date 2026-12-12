(function () {
  'use strict';

  var KEY = 'focus.v2';
  var NO_TEXT = 'I’m really glad you thought of me. I can’t commit to this right now, because I’m keeping my time open for a few things God has me focused on. But I care about you, and I’d love to stay connected.';

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function it(title, note) { return { id: uid(), title: title, note: note || '' }; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function draft() {
    return {
      v: 2,
      first: it('The Lord', 'Seek Him first, every day.'),
      things: [
        it('Marriage'),
        it('A revival community, with leaders'),
        it('The podcast'),
        it('Get strong'),
        it('Build financial streams')
      ],
      limit: 3,
      commitments: [],
      nos: 0
    };
  }

  var state;
  try { state = JSON.parse(localStorage.getItem(KEY)); } catch (e) { state = null; }
  if (!state || state.v !== 2) state = draft();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  var app = document.getElementById('app');
  function toast(msg) {
    var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2000);
  }

  function row(listName, x, check) {
    return '<div class="item' + (listName === 'things' ? ' focus' : '') + '">' +
      (check ? '<button class="check" data-action="done" data-id="' + x.id + '" title="Finished. Frees up room."></button>' : '<span class="bullet"></span>') +
      '<div class="body"><textarea rows="1" class="title" data-list="' + listName + '" data-id="' + x.id + '">' + esc(x.title) + '</textarea></div>' +
      '<div class="actions"><button class="icon" data-action="del" data-list="' + listName + '" data-id="' + x.id + '" title="Remove">×</button></div>' +
    '</div>';
  }

  function render() {
    var n = state.commitments.length, full = n >= state.limit;
    var slots = '';
    for (var i = 0; i < state.limit; i++) slots += '<i class="' + (i < n ? 'on' : '') + '"></i>';

    app.innerHTML =
      '<p class="lead">Fewer commitments, so I can be warm and present with people.</p>' +
      '<section class="card first">' +
        '<div class="item focus"><span class="dot-big"></span><div class="body">' +
          '<textarea rows="1" class="title" id="firstTitle">' + esc(state.first.title) + '</textarea>' +
          '<textarea rows="1" class="note" id="firstNote">' + esc(state.first.note) + '</textarea></div><span></span></div>' +
      '</section>' +

      '<section class="card">' +
        '<h2>My focus</h2>' +
        '<p class="sub">My time goes here. Everything else gets a kind no.</p>' +
        state.things.map(function (x) { return row('things', x); }).join('') +
        '<form class="add" data-add="things"><input placeholder="Add one…"><button class="btn">Add</button></form>' +
      '</section>' +

      '<section class="card">' +
        '<div class="head"><h2>Commitments to people</h2><span class="slots">' + slots + '</span></div>' +
        '<p class="sub">' + n + ' of ' + state.limit + '. ' +
          (full ? '<strong class="red">Full.</strong> Finish one before saying yes to anything new.' : 'Room for ' + (state.limit - n) + ' more, at most.') +
          ' Limit: <button class="btn small" data-action="limit" data-d="-1">−</button> <button class="btn small" data-action="limit" data-d="1">+</button></p>' +
        (state.commitments.map(function (x) { return row('commitments', x, true); }).join('') || '<p class="empty">None right now. Your time is open.</p>') +
      '</section>' +

      '<section class="card">' +
        '<h2>Someone asked for my time</h2>' +
        '<p class="sub">Saying no to a task is not saying no to the person. Stay warm. Say yes only if it serves my focus and there is room.</p>' +
        '<div class="add" style="margin-top:0"><input id="ask" placeholder="What are they asking for?"></div>' +
        '<div class="add">' +
          '<button class="btn gold" data-action="no">Say no</button>' +
          '<button class="btn" data-action="yes"' + (full ? ' disabled title="No room. Finish one first."' : '') + '>Yes, add it</button>' +
        '</div>' +
        '<p class="note-line" style="margin:.8rem 0 0">“' + esc(NO_TEXT) + '”</p>' +
        '<p class="note-line" style="margin:.4rem 0 0"><strong>' + state.nos + '</strong> ' + (state.nos === 1 ? 'no' : 'no’s') + ' said. Each one kept room for real connection.</p>' +
      '</section>';

    Array.prototype.forEach.call(app.querySelectorAll('textarea'), grow);
  }

  function grow(el) { el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-action]'); if (!b || b.disabled) return;
    var a = b.dataset.action, ask = document.getElementById('ask');
    if (a === 'del' || a === 'done') {
      var l = state[b.dataset.list || 'commitments'];
      var i = l.findIndex(function (x) { return x.id === b.dataset.id; });
      if (i >= 0) l.splice(i, 1);
      if (a === 'done') toast('Done. That frees up room.');
    } else if (a === 'limit') {
      state.limit = Math.max(1, Math.min(10, state.limit + +b.dataset.d));
    } else if (a === 'no') {
      state.nos++;
      if (navigator.clipboard) navigator.clipboard.writeText(NO_TEXT).catch(function () {});
      toast('Kind no copied. Stay warm with them.');
    } else if (a === 'yes') {
      var v = ask.value.trim(); if (!v) { ask.focus(); return; }
      state.commitments.push(it(v));
      toast('Added. ' + (state.limit - state.commitments.length) + ' left.');
    } else if (a === 'export') {
      var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      var link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'focus-backup.json'; link.click();
      return;
    } else if (a === 'reset') {
      if (!confirm('Start over? This clears everything on this device.')) return;
      state = draft();
    } else return;
    save(); render();
  });

  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el.tagName === 'TEXTAREA') grow(el);
    if (el.dataset.list) { var x = state[el.dataset.list].find(function (y) { return y.id === el.dataset.id; }); if (x) x.title = el.value; }
    else if (el.id === 'firstTitle') state.first.title = el.value;
    else if (el.id === 'firstNote') state.first.note = el.value;
    else return;
    save();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.matches('textarea.title')) { e.preventDefault(); e.target.blur(); }
  });

  document.addEventListener('submit', function (e) {
    var f = e.target.closest('[data-add]'); if (!f) return;
    e.preventDefault();
    var v = f.querySelector('input').value.trim(); if (!v) return;
    state[f.dataset.add].push(it(v)); save(); render();
  });

  document.getElementById('importFile').addEventListener('change', function (e) {
    var file = e.target.files[0]; if (!file) return;
    file.text().then(function (txt) {
      var data = JSON.parse(txt);
      if (!data || data.v !== 2) throw new Error('bad');
      state = data; save(); render(); toast('Backup imported');
    }).catch(function () { toast('That file is not a Focus backup'); });
    e.target.value = '';
  });

  render();
})();
