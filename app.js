{
  const KEY = 'focus.v3';
  const WORDS = {
    no: 'I’m really glad you thought of me. I can’t commit to this right now, because I’m keeping my time for a few things God has me focused on. But I care about you, and I’d love to stay connected.',
    later: 'I’d love to, but my plate is full right now. Could we come back to this in a few weeks?'
  };
  let step = '';   // '', 'ask', 'yes', 'no'

  const draft = () => ({
    v: 3,
    focus: ['Marriage', 'Revival community & leaders', 'The podcast', 'Get strong', 'Financial streams'],
    commitments: ['', '', '']
  });

  let state;
  try { state = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!state || state.v !== 3) state = draft();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const app = document.getElementById('app');

  function render() {
    const used = state.commitments.filter(Boolean).length;
    app.innerHTML = `
      <h1>The Lord first.<br><span>Then only these.</span></h1>

      <ol>${state.focus.map((f, i) => `<li><input class="t" data-k="focus" data-i="${i}" value="${esc(f)}" aria-label="Focus ${i + 1}"></li>`).join('')}</ol>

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
    if (step === 'ask') return `<div class="panel">
      <p class="q">Does it serve one of my five?</p>
      <div class="row"><button class="btn" data-step="yes">Yes</button><button class="btn" data-step="no">No</button></div>
      <button class="link" data-step="">Never mind</button></div>`;
    if (step === 'yes' && !full) return `<div class="panel">
      <p class="q">Then it can be a yes.</p><p class="sub">Write it into an open slot above, so you can see what you’ve said yes to.</p>
      <div class="row"><button class="btn ghost" data-step="">Done</button></div></div>`;
    if (step === 'yes') return `<div class="panel">
      <p class="q">It fits, but you’re full.</p><p class="sub">Finish one first, or ask them for later.</p>${words('later')}</div>`;
    if (step === 'no') return `<div class="panel">
      <p class="q">Then let it go, kindly.</p><p class="sub">Saying no to the ask isn’t saying no to the person.</p>${words('no')}</div>`;
    return `<button class="no" data-step="ask">Someone asked for my time</button>
      <p class="note">One question before I answer.</p>`;
  }

  function toast(html) {
    document.querySelector('.toast')?.remove();
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = html;
    document.body.appendChild(t); setTimeout(() => t.remove(), 6000);
  }

  app.addEventListener('input', e => {
    const el = e.target; if (!el.dataset.k) return;
    state[el.dataset.k][+el.dataset.i] = el.value; save();
  });
  app.addEventListener('change', e => { if (e.target.dataset.k === 'commitments') render(); });
  app.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) e.target.blur(); });
  app.addEventListener('click', e => {
    const d = e.target.closest('[data-done]');
    if (d) {
      const i = +d.dataset.done;
      if (state.commitments[i]) { state.commitments[i] = ''; save(); render(); }
      else app.querySelector(`input[data-k="commitments"][data-i="${i}"]`).focus();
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
