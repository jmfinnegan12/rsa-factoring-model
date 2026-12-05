// The Model page for this event. The maths is in model.js; the shared look and controls come from eventneutral.com/kit/v1.
fetch('inputs.json', { cache: 'no-cache' }).then((r) => r.json()).then((cfg) => {
  const M = window.RsaModel.fromConfig(cfg);
  const pct0 = (v) => (v >= 0.995 ? '99%+' : v < 0.005 ? '<1%' : `${Math.round(v * 100)}%`);
  const clone = (o) => JSON.parse(JSON.stringify(o));
  let prm = clone(M.DEFAULTS);
  const base = M.run(M.DEFAULTS);
  const el = (tag, cls, parent, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; if (parent) parent.appendChild(n); return n; };
  const SIZES = [{ k: 'r1024', name: 'RSA-1024', color: 'var(--accent)' }, { k: 'r2048', name: 'RSA-2048', color: 'var(--ink)' }];
  const KALSHI = { r1024: [2026, 2027, 2028, 2029, 2031], r2048: [2026, 2027, 2029, 2031, 2034] };

  // ---------- inputs ----------
  const root = document.getElementById('inputs');
  const fields = [];
  function pctField(sec, label, get, set, sliderMax) {
    const row = el('div', 'field', sec);
    el('div', 'name', row, label);
    const f = EN.sliderField({ value: get() * 100, min: 0, max: 100, step: 0.1, unit: '%', sliderMax, label, onChange: (v) => { set(v / 100); changed(); } });
    row.appendChild(f.range); row.appendChild(f.box.el);
    fields.push(() => f.set(get() * 100));
  }
  function yearField(sec, label, get, set) {
    const row = el('div', 'field', sec);
    el('div', 'name', row, label);
    const f = EN.sliderField({ value: get(), min: 2030, max: 2045, step: 1, unit: '', sliderMax: 2045, label, onChange: (v) => { set(Math.round(v)); changed(); } });
    row.appendChild(f.range); row.appendChild(f.box.el);
    fields.push(() => f.set(get()));
  }
  const group = (name, note) => { const sec = el('section', 'group', root); el('h3', '', sec, name); if (note) el('p', 'note', sec, note); return sec; };

  let sec = group('Quantum', 'Chance a machine meeting the spec exists, by the end of each year.');
  el('h4', 'cat', sec, 'RSA-1024');
  Object.keys(prm.quantum_1024).forEach((y) => pctField(sec, `By end of ${y}`, () => prm.quantum_1024[y], (v) => { prm.quantum_1024[y] = v; }, 100));
  el('h4', 'cat', sec, 'RSA-2048');
  yearField(sec, `Base case year (RSA-1024: ${prm.base_1024}); the RSA-1024 curve, stretched`, () => prm.base_2048, (v) => { prm.base_2048 = v; });
  el('h4', 'cat', sec, 'Published, given the machine exists');
  pctField(sec, 'RSA-1024', () => prm.published_given_quantum['1024'], (v) => { prm.published_given_quantum['1024'] = v; }, 100);
  pctField(sec, 'RSA-2048', () => prm.published_given_quantum['2048'], (v) => { prm.published_given_quantum['2048'] = v; }, 100);

  sec = group('Brute force', 'Someone runs the known method and reports the factors, by the end of each year.');
  el('h4', 'cat', sec, 'RSA-1024');
  Object.keys(prm.brute_force_1024).forEach((y) => pctField(sec, `By end of ${y}`, () => prm.brute_force_1024[y], (v) => { prm.brute_force_1024[y] = v; }, 100));
  el('h4', 'cat', sec, 'RSA-2048');
  pctField(sec, 'Any year', () => prm.brute_force_2048, (v) => { prm.brute_force_2048 = v; }, 5);

  sec = group('New classical method', 'A math breakthrough that makes factoring practical. Same chance for both sizes, any year.');
  pctField(sec, 'Both sizes', () => prm.new_method, (v) => { prm.new_method = v; }, 10);

  const resetBtn = document.getElementById('reset');
  resetBtn.textContent = `Reset to ${M.AS_OF} values`;
  resetBtn.addEventListener('click', () => { prm = clone(M.DEFAULTS); changed(); });

  // ---------- chance factored and published, by year ----------
  const axes = (svg, x, y, width, height, m, years) => {
    svg.append('g').attr('transform', `translate(0,${height - m.b})`)
      .call(d3.axisBottom(x).tickValues(years).tickFormat(d3.format('d')).tickSizeOuter(0))
      .call((g) => g.selectAll('text').attr('font-size', 14).attr('fill', 'var(--ink-faint)'))
      .call((g) => g.selectAll('line,path').attr('stroke', 'var(--line)'));
    svg.append('g').attr('transform', `translate(${m.l},0)`)
      .call(d3.axisLeft(y).ticks(5).tickFormat(d3.format('.0%')).tickSize(-(width - m.l - m.r)))
      .call((g) => g.select('.domain').remove())
      .call((g) => g.selectAll('text').attr('font-size', 14).attr('fill', 'var(--ink-faint)'))
      .call((g) => g.selectAll('line').attr('stroke', 'var(--band)'));
  };
  const cc = EN.chart.frame(document.getElementById('curve'), (w) => (w < 560 ? 300 : 360), ({ svg, width, height }) => {
    svg.selectAll('*').remove();
    const R = M.run(prm);
    const m = { l: 44, r: 84, t: 20, b: 30 };
    const x = d3.scaleLinear([M.YEARS[0], M.YEARS[M.YEARS.length - 1]], [m.l, width - m.r]);
    const y = d3.scaleLinear([0, 1], [height - m.b, m.t]);
    axes(svg, x, y, width, height, m, M.YEARS.filter((yr) => yr % (width < 560 ? 4 : 2) === 0));
    const same = isDefault();
    SIZES.forEach((s) => {
      const line = d3.line().x((d) => x(d.year)).y((d) => y(d[s.k]));
      if (!same) svg.append('path').datum(base.rows).attr('d', line).attr('fill', 'none').attr('stroke', 'var(--ink-faint)').attr('stroke-dasharray', '4 3').attr('stroke-width', 1.5);
      svg.append('path').datum(R.rows).attr('d', line).attr('fill', 'none').attr('stroke', s.color).attr('stroke-width', 2.5);
      svg.selectAll(null).data(R.rows.filter((d) => KALSHI[s.k].includes(d.year))).join('circle')
        .attr('cx', (d) => x(d.year)).attr('cy', (d) => y(d[s.k])).attr('r', 4).attr('fill', s.color);
      const last = R.rows[R.rows.length - 1];
      svg.append('text').attr('x', x(last.year) + 8).attr('y', y(last[s.k]) + (s.k === 'r1024' ? -6 : 14)).attr('font-size', 15).attr('font-weight', 650).attr('fill', s.color).text(s.name);
    });
  });

  // ---------- table ----------
  const tbody = document.querySelector('#bytable tbody');
  function table() {
    const R = M.run(prm);
    tbody.innerHTML = '';
    R.rows.filter((d) => d.year <= 2038).forEach((d) => {
      const tr = el('tr', '', tbody);
      el('td', '', tr, String(d.year));
      el('td', 'n', tr, pct0(d.r1024));
      el('td', 'n', tr, pct0(d.r2048));
    });
  }

  // ---------- where it comes from ----------
  const pick = document.getElementById('pick');
  let sel = '1024';
  ['1024', '2048'].forEach((k) => {
    const lab = el('label', '', pick);
    const inp = el('input', '', lab); inp.type = 'radio'; inp.name = 'pick'; inp.value = k; inp.checked = k === sel;
    lab.appendChild(document.createTextNode(`RSA-${k}`));
    inp.addEventListener('change', () => { sel = k; pc.redraw(); });
  });
  const PATHS = [{ k: 'quantum', name: 'Quantum', dash: null }, { k: 'brute', name: 'Brute force', dash: '6 3' }, { k: 'method', name: 'New method', dash: '2 3' }];
  const pc = EN.chart.frame(document.getElementById('paths'), (w) => (w < 560 ? 260 : 300), ({ svg, width, height }) => {
    svg.selectAll('*').remove();
    const R = M.run(prm);
    const m = { l: 44, r: 124, t: 20, b: 30 };
    const x = d3.scaleLinear([M.YEARS[0], M.YEARS[M.YEARS.length - 1]], [m.l, width - m.r]);
    const y = d3.scaleLinear([0, 1], [height - m.b, m.t]);
    axes(svg, x, y, width, height, m, M.YEARS.filter((yr) => yr % (width < 560 ? 4 : 2) === 0));
    const last = R.rows[R.rows.length - 1].paths[sel];
    const ends = PATHS.map((p) => ({ p, v: last[p.k] })).sort((a, b) => b.v - a.v);
    let prevY = -Infinity;
    ends.forEach(({ p, v }) => {
      const line = d3.line().x((d) => x(d.year)).y((d) => y(d.paths[sel][p.k]));
      const path = svg.append('path').datum(R.rows).attr('d', line).attr('fill', 'none').attr('stroke', 'var(--accent)').attr('stroke-width', 2.2);
      if (p.dash) path.attr('stroke-dasharray', p.dash);
      let ly = y(v) + 5; if (ly < prevY + 18) ly = prevY + 18; prevY = ly;
      const lx = x(M.YEARS[M.YEARS.length - 1]) + 8;
      const key = svg.append('line').attr('x1', lx).attr('x2', lx + 18).attr('y1', ly - 5).attr('y2', ly - 5).attr('stroke', 'var(--accent)').attr('stroke-width', 2.2);
      if (p.dash) key.attr('stroke-dasharray', p.dash);
      svg.append('text').attr('x', lx + 24).attr('y', ly).attr('font-size', 15).attr('fill', 'var(--ink)').text(p.name);
    });
  });

  function isDefault() { return JSON.stringify(prm) === JSON.stringify(M.DEFAULTS); }
  function changed() {
    fields.forEach((f) => f());
    const same = isDefault();
    resetBtn.disabled = same;
    document.getElementById('legend').hidden = same;
    cc.redraw(); pc.redraw(); table();
  }
  changed();
});
