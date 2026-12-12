{
  const KEY = 'focus.v3';
  const WORDS = {
    no: 'I’m really glad you thought of me. I can’t commit to this right now, because I’m keeping my time for a few things God has me focused on. But I care about you, and I’d love to stay connected.',
    later: 'I’d love to, but my plate is full right now. Could we come back to this in a few weeks?'
  };
  // Asked one at a time. "good" is the answer that keeps it a possible yes.
  const QUESTIONS = [
    { q: 'Does it serve one of my five?', a: ['Yes', 'No'], good: 0 },
    { q: 'Does it fit the revival strategy, and my church?', a: ['Yes', 'No'], good: 0 },
    { q: 'Is this the Lord leading, or just pressure?', a: ['The Lord', 'Pressure'], good: 0 },
    { q: 'Would I still say yes if it were tomorrow?', a: ['Yes', 'No'], good: 0 },
    { q: 'Can I give it my best without losing time with God?', a: ['Yes', 'No'], good: 0 }
  ];
  let step = '';   // '', 'q0'…'q3', 'yes', 'no'

  const draft = () => ({
    v: 3,
    focus: ['Marriage', 'Revival community & leaders', 'The podcast', 'Get strong', 'Financial streams'],
    strategy: 'Revival in LA, then America',
    church: '',
    goals: [4, 8, 4, 4, 6],      // hours a week for each of the five
    hours: {},                   // week (its Monday) -> hours logged per item
    commitments: ['', '', '']
  });

  let state;
  try { state = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!state || state.v !== 3) state = draft();
  if (state.strategy == null || state.strategy === 'Revival in LA, then an awakening across America') state.strategy = draft().strategy;
  if (state.church == null) state.church = '';
  if (!Array.isArray(state.goals)) state.goals = draft().goals;
  if (!state.hours) state.hours = {};

  const pad = n => String(n).padStart(2, '0');
  function weekKey() {
    const d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  const week = () => (state.hours[weekKey()] = state.hours[weekKey()] || []);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };
  const sum = a => a.reduce((t, x) => t + (+x || 0), 0);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const app = document.getElementById('app');

  function render() {
    const used = state.commitments.filter(Boolean).length;
    app.innerHTML = `
      <h1>The Lord first.<br><span>Then only these.</span></h1>

      <div class="over">
        <label><span>Over it all: revival strategy</span>
          <input class="t" data-one="strategy" value="${esc(state.strategy)}" placeholder="The revival strategy"></label>
        <label><span>Plugged into</span>
          <input class="t" data-one="church" value="${esc(state.church)}" placeholder="Which church?"></label>
      </div>

      <p class="label"><span>Hours this week</span><span>${sum(week())} of ${sum(state.goals)}h</span></p>
      <ol>${state.focus.map((f, i) => {
        const h = week()[i] || 0, g = state.goals[i] || 0, pct = g ? Math.min(100, h / g * 100) : 0;
        return `<li${g && h >= g ? ' class="met"' : ''}>
          <input class="t" data-k="focus" data-i="${i}" value="${esc(f)}" aria-label="Focus ${i + 1}">
          <span class="hrs">
            <button class="step" data-h="${i}" data-d="-1" aria-label="Take off an hour"${h ? '' : ' disabled'}>−</button>
            <span class="n"><b>${h}</b>/<input class="goal" type="number" min="0" max="80" inputmode="numeric" data-goal="${i}" value="${g}" aria-label="Weekly goal in hours">h</span>
            <button class="step plus" data-h="${i}" data-d="1" aria-label="Add an hour">+</button>
          </span>
          <i class="bar" style="width:${pct}%"></i></li>`;
      }).join('')}</ol>

      <p class="label"><span>Commitments to people</span><span>${used} of ${state.commitments.length}</span></p>
      <ul class="slots">${state.commitments.map((c, i) => `<li>
        <button class="dot${c ? ' on' : ''}" data-done="${i}" aria-label="${c ? 'Done, free this up' : 'Open'}"></button>
        <input class="t" data-k="commitments" data-i="${i}" value="${esc(c)}" placeholder="Open" aria-label="Commitment ${i + 1}">
      </li>`).join('')}</ul>

      ${helper(used === state.commitments.length)}`;
  }

  function helper(full) {
    const words = k => `<p class="words">“${esc(WORDS[k])}”</p>
      <div class="row"><button class="btn" data-copy="${k}">Copy these words</button><button class="btn ghost" data-step="">Done</button></div>`;
    if (step[0] === 'q') {
      const i = +step.slice(1), Q = QUESTIONS[i];
      return `<div class="panel">
        <p class="count">${i + 1} of ${QUESTIONS.length}</p>
        <p class="q">${esc(Q.q)}</p>
        <div class="row">${Q.a.map((label, k) => `<button class="btn${k === Q.good ? '' : ' ghost'}" data-step="${k !== Q.good ? 'no' : i + 1 < QUESTIONS.length ? 'q' + (i + 1) : 'yes'}">${esc(label)}</button>`).join('')}</div>
        <button class="link" data-step="">Never mind</button></div>`;
    }
    if (step === 'yes' && !full) return `<div class="panel">
      <p class="q">It can be a yes.</p><p class="sub">Write it into an open slot above, so you can see what you’ve said yes to.</p>
      <div class="row"><button class="btn ghost" data-step="">Done</button></div></div>`;
    if (step === 'yes') return `<div class="panel">
      <p class="q">It fits, but you’re full.</p><p class="sub">Finish one first, or ask them for later.</p>${words('later')}</div>`;
    if (step === 'no') return `<div class="panel">
      <p class="q">Then let it go, kindly.</p><p class="sub">Saying no to the ask isn’t saying no to the person.</p>${words('no')}</div>`;
    return `<button class="no" data-step="q0">Someone asked for my time</button>
      <p class="note">A few questions before I answer.</p>`;
  }

  function toast(html) {
    document.querySelector('.toast')?.remove();
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = html;
    document.body.appendChild(t); setTimeout(() => t.remove(), 6000);
  }

  app.addEventListener('input', e => {
    const el = e.target;
    if (el.dataset.one) { state[el.dataset.one] = el.value; save(); return; }
    if (el.dataset.goal) { state.goals[+el.dataset.goal] = Math.max(0, Math.min(80, +el.value || 0)); save(); return; }
    if (!el.dataset.k) return;
    state[el.dataset.k][+el.dataset.i] = el.value; save();
  });
  app.addEventListener('change', e => { if (e.target.dataset.k === 'commitments' || e.target.dataset.goal) render(); });
  app.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) e.target.blur(); });
  app.addEventListener('click', e => {
    const d = e.target.closest('[data-done]');
    if (d) {
      const i = +d.dataset.done;
      if (state.commitments[i]) { state.commitments[i] = ''; save(); render(); }
      else app.querySelector(`input[data-k="commitments"][data-i="${i}"]`).focus();
      return;
    }
    const hb = e.target.closest('[data-h]');
    if (hb) {
      const w = week(), i = +hb.dataset.h;
      w[i] = Math.max(0, (w[i] || 0) + +hb.dataset.d); save(); render();
      return;
    }
    const st = e.target.closest('[data-step]');
    if (st) { step = st.dataset.step; render(); if (step) app.querySelector('.panel')?.scrollIntoView({ behavior: 'smooth', block: 'end' }); return; }
    const cp = e.target.closest('[data-copy]');
    if (cp) {
      navigator.clipboard?.writeText(WORDS[cp.dataset.copy]).then(() => toast('Copied. Stay warm.'), () => toast('Press and hold the words to copy them.'));
    }
  });

  render();
}
