(() => {
  const header = document.querySelector('.rm-unified-header');
  const toggle = document.querySelector('#nav-toggle');
  const nav = document.querySelector('#navigation');
  if (!header || !toggle || !nav) return;
  header.classList.add('rm-menu-enabled');
  const setOpen = open => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
  header.addEventListener('keydown', e => { if (e.key === 'Escape') { setOpen(false); toggle.focus(); } });
})();

(() => {
  const key = 'rpd.evolution.session.v1';
  const byId = id => document.getElementById(id);
  const list = byId('evolutionList'), status = byId('evolutionStatus'), clear = byId('clearEvolution');
  if (!list || !status || !clear) return;
  let entries = [];
  const readNumber = id => {
    const text = byId(id)?.textContent.trim() || '';
    const match = text.match(/^(\d{1,3})(?:\s*\/\s*100|%)?$/);
    const value = match ? Number(match[1]) : null;
    return value !== null && value <= 100 ? value : null;
  };
  try { const stored = JSON.parse(sessionStorage.getItem(key) || '[]'); if (Array.isArray(stored)) entries = stored.slice(0,30).filter(e => e && typeof e.date === 'string' && Array.isArray(e.values) && e.values.length === 4 && e.values.every(v => v === null || (Number.isInteger(v) && v >= 0 && v <= 100))); } catch (_) {}
  const number = v => v === null ? 'Não avaliado' : String(v) + '/100';
  const render = () => {
    list.replaceChildren();
    entries.forEach(e => {
      const item = document.createElement('li');
      const heading = document.createElement('strong'); heading.textContent = e.date.split('-').reverse().join('/'); item.append(heading);
      [['Desconforto',0,1],['Convicção',2,3]].forEach(([label,a,b]) => {
        const row = document.createElement('div'); row.className = 'rpd-evolution-row';
        const title = document.createElement('span'); title.textContent = label + ': ' + number(e.values[a]) + ' → ' + number(e.values[b]); row.append(title);
        [a,b].forEach((k,i) => { if (e.values[k] !== null) { const bar = document.createElement('progress'); bar.max=100; bar.value=e.values[k]; bar.setAttribute('aria-label', label + (i ? ' depois' : ' antes')); row.append(bar); } });
        item.append(row);
      });
      list.append(item);
    });
    clear.hidden = entries.length === 0;
    status.textContent = entries.length ? entries.length + ' comparação(ões) guardada(s) nesta aba.' : 'Nenhuma medida guardada.';
  };
  byId('saveEvolution')?.addEventListener('click', () => {
    const values = ['beforeSummary','afterSummary','beliefBeforeSummary','beliefAfterSummary'].map(readNumber);
    if (values.every(v => v === null)) { status.textContent = 'Não há medidas avaliadas neste registro para guardar.'; byId('evolucao').scrollIntoView(); return; }
    const entry = { date: byId('date').value, values };
    if (JSON.stringify(entries[0]) !== JSON.stringify(entry)) entries.unshift(entry);
    entries = entries.slice(0,30);
    try { sessionStorage.setItem(key, JSON.stringify(entries)); } catch (_) {}
    render(); byId('evolucao').scrollIntoView();
  });
  clear.addEventListener('click', () => { entries = []; try { sessionStorage.removeItem(key); } catch (_) {} render(); });
  render();
})();
