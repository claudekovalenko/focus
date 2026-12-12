{
  const KEY = 'focus.v3';
  const NO = 'I’m really glad you thought of me. I can’t commit to this right now, because I’m keeping my time for a few things God has me focused on. But I care about you, and I’d love to stay connected.';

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

      <button class="no" id="no">Someone asked? Say no, warmly</button>
      <p class="note">${used === state.commitments.length ? 'You’re full. Every new ask is a no.' : 'Not one of these? It’s a no.'}</p>`;
  }

  function toast(html) {
    document.querySelector('.toast')?.remove();
    const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = html;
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
    if (e.target.closest('#no')) {
      navigator.clipboard?.writeText(NO).catch(() => {});
      toast(`“${esc(NO)}”<small>Copied. Paste it, and stay warm.</small>`);
    }
  });

  render();
}
