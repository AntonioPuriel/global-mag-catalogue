const T = D.tips, N = T.length, H = document.documentElement, $ = i => document.getElementById(i);
const L = (en, es) => H.lang == 'es' ? es : en;
const bi = (en, es) => `<span class="en">${en}</span><span class="es">${es}</span>`;
const svg = $('svg');

T.forEach((t, i) => {
  t.i = i;
  const r = Object.fromEntries(t.t.split(';').map(s => [s[0], s.slice(3)]));
  t.f = r.p;
  t.name = r.s || (r.g ? r.g + ' sp.' : '');
  if (!t.name) for (const k of 'focpd') if (r[k]) { t.name = r[k]; t.nogenus = true; break; }
  t.low = (t.g + ' ' + t.t).toLowerCase();
});
const cnt = {};
T.forEach(t => cnt[t.f] = (cnt[t.f] || 0) + 1);
const PH = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a] || a.localeCompare(b));
const pc = f => { const k = PH.indexOf(f); return k < 7 ? k : 7; };

/* ---- Geometry: a 12 degree gap at the top, tree radius R0, then nine rings ---- */
const BOX = 1060, GAP = 12 * Math.PI / 180, R0 = 285, W = 17, S = 4;
const ang = y => -Math.PI / 2 + GAP / 2 + (y - .5) / N * (2 * Math.PI - GAP);
const pt = (r, a) => (r * Math.cos(a)).toFixed(2) + ' ' + (r * Math.sin(a)).toFixed(2);
const RINGS = [
  ['Phylum', 'Filo', t => 'p' + pc(t.f)],
  ['Study', 'Estudio', t => 's' + t.s],
  ['Novelty', 'Novedad', t => 'n' + t.n],
  ['Quality (MIMAG)', 'Calidad (MIMAG)', t => 'q' + t.q],
  ['Alkanes (HADEG)', 'Alcanos (HADEG)', t => t.alk ? 'gene' : ''],
  ['Aromatics (HADEG)', 'Aromáticos (HADEG)', t => t.aro ? 'gene' : ''],
  ['Plastics (HADEG)', 'Plásticos (HADEG)', t => t.pla ? 'gene' : ''],
  ['CANT-HYD', 'CANT-HYD', t => t.cant ? 'gene' : ''],
  ['Activation enzyme', 'Enzima de activación', t => t.act ? 'a' + t.act : '']
];
const rin = k => R0 + 8 + k * (W + S) + (k > 3 ? 8 : 0), REND = rin(8) + W;
function el(n, a, p) {
  const e = document.createElementNS('http://www.w3.org/2000/svg', n);
  for (const k in a) e.setAttribute(k, a[k]);
  return (p || svg).appendChild(e);
}
function wedge(r1, r2, y1, y2) {
  const a = ang(y1), b = ang(y2), big = b - a > Math.PI ? 1 : 0;
  return `M${pt(r1, a)}L${pt(r2, a)}A${r2} ${r2} 0 ${big} 1 ${pt(r2, b)}L${pt(r1, b)}A${r1} ${r1} 0 ${big} 0 ${pt(r1, a)}Z`;
}

/* ---- Branches: arc at the parent's radius, then a radial line to the node ---- */
const segs = D.parent.map((p, i) => {
  if (!p) return '';
  const a = ang(D.y[i]), b = ang(D.y[p - 1]), r = D.x[p - 1] * R0, q = D.x[i] * R0, big = Math.abs(a - b) > Math.PI ? 1 : 0;
  return (r > .01 ? `M${pt(r, b)}A${r.toFixed(2)} ${r.toFixed(2)} 0 ${big} ${a > b ? 1 : 0} ${pt(r, a)}` : 'M0 0') + `L${pt(q, a)}`;
});
el('path', { fill: 'none', stroke: 'var(--line)', 'stroke-width': .8, d: segs.join('') });
const bOn = el('path', { fill: 'none', stroke: 'var(--branch)', 'stroke-width': .8 });

/* ---- Rings: one path per colour; neighbours with the same value are merged ---- */
const byY = [...T].sort((a, b) => D.y[a.i] - D.y[b.i]);
RINGS.forEach((g, k) => {
  const d = {};
  if (k > 3) el('path', { d: wedge(rin(k), rin(k) + W, .5, N + .5), fill: 'var(--empty)' });
  for (let i = 0; i < N;) {
    const c = g[2](byY[i]);
    let j = i;
    while (j < N && g[2](byY[j]) == c) j++;
    if (c) d[c] = (d[c] || '') + wedge(rin(k), rin(k) + W, i + .5, j + .5);
    i = j;
  }
  for (const c in d) el('path', { d: d[c], fill: `var(--${c})` });
  el('text', { x: 0, y: -(rin(k) + W / 2) + 3.7, 'text-anchor': 'middle', class: 'num' }).textContent = k + 1;
});
const veil = el('path', { fill: 'var(--surface)', opacity: .86 });
const bHot = el('path', { fill: 'none', stroke: 'var(--rust)', 'stroke-width': 2 });
const hov = el('path', { fill: 'none', stroke: 'var(--fg)', 'stroke-width': 1.4 });
const pinP = el('path', { fill: 'none', stroke: 'var(--rust)', 'stroke-width': 2.2 });

/* ---- Names of the coloured phyla, over their longest run ---- */
PH.slice(0, 7).forEach((f, n) => {
  let best = [0, 0];
  for (let i = 0; i < N;) {
    let j = i;
    while (j < N && byY[j].f == f) j++;
    if (j - i > best[1] - best[0]) best = [i, j];
    i = Math.max(j, i + 1);
  }
  const a = ang((best[0] + best[1]) / 2 + .5), low = Math.sin(a) > 0, r = REND + (low ? 18 : 9), h = f.length * 13 / r;
  const A = low ? a + h / 2 : a - h / 2, B = low ? a - h / 2 : a + h / 2;
  el('path', { id: 'arc' + n, fill: 'none', d: `M${pt(r, A)}A${r} ${r} 0 0 ${low ? 0 : 1} ${pt(r, B)}` });
  const t = el('text', { 'text-anchor': 'middle' });
  el('textPath', { href: '#arc' + n, startOffset: '50%' }, t).textContent = f;
});

/* ---- Filters: any ticked box within a group, all the groups together ---- */
const G = [
  ['Hydrocarbon genes', 'Genes de hidrocarburos', [
    ['Activation enzyme', 'Enzima de activación', t => t.act > 0],
    ['Alkanes (HADEG)', 'Alcanos (HADEG)', t => t.alk],
    ['Aromatics (HADEG)', 'Aromáticos (HADEG)', t => t.aro],
    ['Plastics (HADEG)', 'Plásticos (HADEG)', t => t.pla],
    ['CANT-HYD', 'CANT-HYD', t => t.cant]]],
  ['Study', 'Estudio', [
    ['Marine Honour only', 'Solo Marine Honour', t => t.s == 'MH'],
    ['PRJNA1340876 only', 'Solo PRJNA1340876', t => t.s == 'BB'],
    ['Both', 'Los dos', t => t.s == 'both']]],
  ['Novelty', 'Novedad', [
    ['New genus', 'Género nuevo', t => t.n == 2],
    ['New species', 'Especie nueva', t => t.n == 1],
    ['Known species', 'Especie conocida', t => t.n == 0]]],
  ['Quality (MIMAG)', 'Calidad (MIMAG)', [
    ['High', 'Alta', t => t.q == 1],
    ['Medium', 'Media', t => t.q == 0]]]
];
$('boxes').innerHTML = G.map((g, i) => `<fieldset><legend>${bi(g[0], g[1])}</legend><div>` +
  g[2].map((o, j) => `<label><input type="checkbox" data-g="${i}" data-o="${j}">${bi(o[0], o[1])}<span class="n">${T.filter(o[2]).length}</span></label>`).join('') +
  (i ? '' : `<label class="muted"><input type="checkbox" id="all">${bi('require all ticked', 'exigir todas las marcadas')}</label>`) +
  '</div></fieldset>').join('');

let hit = T, pin = null, hv = null;
function apply() {
  const q = $('q').value.trim().toLowerCase(), ph = $('ph').value, all = $('all').checked;
  const on = G.map((g, i) => [...document.querySelectorAll(`[data-g="${i}"]:checked`)].map(c => g[2][c.dataset.o][2]));
  hit = T.filter(t => (!q || t.low.includes(q)) && (!ph || t.f == ph) &&
    on.every((o, i) => !o.length || (i == 0 && all ? o.every(f => f(t)) : o.some(f => f(t)))));
  const ok = new Set(hit.map(t => t.i)), up = new Set();
  let v = '';
  for (let i = 0; i < N;) {
    if (ok.has(byY[i].i)) { i++; continue; }
    let j = i;
    while (j < N && !ok.has(byY[j].i)) j++;
    v += wedge(R0 + 6, REND + 1, i + .5, j + .5);
    i = j;
  }
  veil.setAttribute('d', v);
  hit.forEach(t => { for (let i = t.i; i >= 0 && !up.has(i); i = D.parent[i] - 1) up.add(i); });
  bOn.setAttribute('d', [...up].map(i => segs[i]).join(''));
  text();
}

/* ---- Texts that depend on the language or the selection ---- */
const ST = { MH: 'Marine Honour', BB: 'PRJNA1340876' };
const st = t => ST[t.s] || L('Both', 'Los dos');
const nv = t => [L('Known species', 'Especie conocida'), L('New species', 'Especie nueva'), L('New genus', 'Género nuevo')][t.n];
const ac = t => [L('None found', 'Ninguna'), L('Alkanes', 'Alcanos'), L('Aromatics', 'Aromáticos'), L('Alkanes and aromatics', 'Alcanos y aromáticos')][t.act];
const gn = t => [t.alk && L('alkanes', 'alcanos'), t.aro && L('aromatics', 'aromáticos'), t.pla && L('plastics', 'plásticos'), t.cant && 'CANT-HYD']
  .filter(Boolean).join(', ') || L('none found', 'ninguno');
const nm = t => t.name + (t.nogenus ? L(' (no named genus)', ' (sin género con nombre)') : '');
function card() {
  const t = hv || pin, row = (a, b) => `<dt>${a}</dt><dd>${b}</dd>`;
  $('card').innerHTML = t ? `<h3>${nm(t)}</h3><div class="tax">${t.t.replace(/;/g, '; ')}</div><dl>` +
    row(L('Genome', 'Genoma'), t.g) + row(L('Study', 'Estudio'), st(t)) + row(L('Novelty', 'Novedad'), nv(t)) +
    row('MIMAG', t.q ? L('High', 'Alta') : L('Medium', 'Media')) +
    row(L('Completeness', 'Completitud'), t.c + ' %') + row(L('Contamination', 'Contaminación'), t.k + ' %') +
    row(L('Genes', 'Genes'), gn(t)) + row(L('Activation', 'Activación'), ac(t)) + '</dl>'
    : `<h3>${L('No species selected', 'Ninguna especie elegida')}</h3><p class="muted">${L('Point at the tree or the rings, or pick a species from the table.', 'Apunta al árbol o a los anillos, o elige una especie en la tabla.')}</p>`;
}
function mark() {
  const w = t => t ? wedge(R0 + 5, REND + 3, D.y[t.i] - .5, D.y[t.i] + .5) : '', t = hv || pin;
  hov.setAttribute('d', w(hv));
  pinP.setAttribute('d', w(pin));
  let d = '';
  if (t) for (let i = t.i; i >= 0 && D.parent[i]; i = D.parent[i] - 1) d += segs[i];
  bHot.setAttribute('d', d);
  card();
}
function text() {
  $('count').textContent = hit.length == N ? L(`${N} bacterial species`, `${N} especies de bacterias`) : L(`${hit.length} of ${N} species`, `${hit.length} de ${N} especies`);
  const v = $('ph').value;
  $('ph').innerHTML = `<option value="">${L('All', 'Todos')}</option>` + PH.map(f => `<option value="${f}">${f} (${cnt[f]})</option>`).join('');
  $('ph').value = v;
  $('th').innerHTML = '<tr>' + [L('Species', 'Especie'), L('Genome', 'Genoma'), L('Phylum', 'Filo'), L('Study', 'Estudio'), L('Novelty', 'Novedad'),
    L('Genes', 'Genes'), L('Activation', 'Activación'), L('Compl. (%)', 'Compl. (%)'), L('Contam. (%)', 'Contam. (%)')]
    .map((h, i) => `<th${i > 6 ? ' class="r"' : ''}>${h}</th>`).join('') + '</tr>';
  $('tb').innerHTML = hit.map(t => `<tr><td><button type="button" data-i="${t.i}">${nm(t)}</button></td><td>${t.g}</td><td>${t.f}</td><td>${st(t)}</td><td>${nv(t)}</td><td>${gn(t)}</td><td>${ac(t)}</td><td class="r">${t.c}</td><td class="r">${t.k}</td></tr>`).join('');
  const sw = (c, s) => `<div><span class="sw" style="background:var(--${c})"></span>${s}</div>`;
  $('key').innerHTML = [
    ['1. ' + L('Phylum', 'Filo'), PH.slice(0, 7).map((f, k) => sw('p' + k, f)).join('') + sw('p7', L(`Other (${PH.length - 7} phyla)`, `Otros (${PH.length - 7} filos)`))],
    ['2. ' + L('Study', 'Estudio'), sw('sMH', 'Marine Honour') + sw('sBB', 'PRJNA1340876') + sw('sboth', L('Both', 'Los dos'))],
    ['3. ' + L('Novelty', 'Novedad'), sw('n0', L('Known species', 'Especie conocida')) + sw('n1', L('New species', 'Especie nueva')) + sw('n2', L('New genus', 'Género nuevo'))],
    ['4. ' + L('Quality (MIMAG)', 'Calidad (MIMAG)'), sw('q1', L('High', 'Alta')) + sw('q0', L('Medium', 'Media'))],
    [L('5–8. Hydrocarbon genes', '5–8. Genes de hidrocarburos'), sw('gene', L('Found', 'Encontrado')) + `<div>5 ${L('alkanes', 'alcanos')} · 6 ${L('aromatics', 'aromáticos')}</div><div>7 ${L('plastics', 'plásticos')} · 8 CANT-HYD</div>`],
    ['9. ' + L('Activation enzyme', 'Enzima de activación'), sw('a1', L('Alkanes', 'Alcanos')) + sw('a2', L('Aromatics', 'Aromáticos')) + sw('a3', L('Both', 'Los dos'))]
  ].map(k => `<div><b>${k[0]}</b>${k[1]}</div>`).join('');
  card();
}

/* ---- Controls ---- */
$('filters').addEventListener('input', e => { if (e.target.id != 'ph') apply(); });
$('ph').addEventListener('change', apply);
$('clear').onclick = () => {
  document.querySelectorAll('#filters input[type=checkbox]').forEach(c => c.checked = false);
  $('q').value = ''; $('ph').value = ''; pin = null;
  apply(); mark();
};
$('tb').onclick = e => {
  const b = e.target.closest('button');
  if (b) { pin = T[b.dataset.i]; hv = null; mark(); svg.scrollIntoView({ block: 'nearest' }); }
};
$('tsv').onclick = () => {
  const h = 'genome\tstudy\tclassification\tcompleteness\tcontamination\tmimag\tnovelty\thadeg_alkanes\thadeg_aromatics\thadeg_plastics\tcant_hyd\tactivation\n';
  const rows = hit.map(t => [t.g, ST[t.s] || 'both', t.t, t.c, t.k, t.q ? 'high' : 'medium', ['known species', 'new species', 'new genus'][t.n],
    t.alk, t.aro, t.pla, t.cant, ['none', 'alkanes', 'aromatics', 'alkanes and aromatics'][t.act]].join('\t')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([h + rows + '\n'], { type: 'text/tab-separated-values' }));
  a.download = 'global_mag_catalogue_pilot.tsv';
  a.click();
};
$('lang').onclick = () => { H.lang = H.lang == 'es' ? 'en' : 'es'; try { localStorage.setItem('catalogue_lang', H.lang); } catch (e) {} text(); };
$('theme').onclick = () => { const d = H.classList.toggle('dark'); try { localStorage.setItem('ecotypes_theme', d ? 'dark' : 'light'); } catch (e) {} };

/* ---- Pointer, zoom and drag ---- */
let z = 1, cx = 0, cy = 0, dr = null;
function view() {
  const w = BOX / z, m = (BOX - w) / 2;
  cx = Math.max(-m, Math.min(m, cx)); cy = Math.max(-m, Math.min(m, cy));
  svg.setAttribute('viewBox', `${cx - w / 2} ${cy - w / 2} ${w} ${w}`);
  svg.classList.toggle('zoomed', z > 1);
}
function pos(e) { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; }
function at(e) {
  const [x, y] = pos(e), r = Math.hypot(x, y);
  if (r < 40 || r > REND + 4) return null;
  let a = Math.atan2(y, x) + Math.PI / 2;
  if (a < 0) a += 2 * Math.PI;
  const k = Math.floor((a - GAP / 2) / (2 * Math.PI - GAP) * N);
  return byY[k] || null;
}
function zoom(f, x = cx, y = cy) {
  const n = Math.max(1, Math.min(12, z * f)), k = 1 - z / n;
  cx += (x - cx) * k; cy += (y - cy) * k; z = n; view();
}
$('zi').onclick = () => zoom(1.6);
$('zo').onclick = () => zoom(1 / 1.6);
$('zr').onclick = () => { z = 1; cx = cy = 0; view(); };
svg.addEventListener('wheel', e => { if (!e.ctrlKey && z == 1) return; e.preventDefault(); zoom(e.deltaY < 0 ? 1.2 : 1 / 1.2, ...pos(e)); }, { passive: false });
svg.addEventListener('pointerdown', e => { dr = { x: e.clientX, y: e.clientY, cx, cy, moved: false }; });
svg.addEventListener('pointermove', e => {
  if (dr && z > 1) {
    const s = BOX / z / svg.clientWidth, dx = e.clientX - dr.x, dy = e.clientY - dr.y;
    if (dr.moved || Math.hypot(dx, dy) > 4) {
      if (!dr.moved) { dr.moved = true; svg.setPointerCapture(e.pointerId); svg.classList.add('drag'); }
      cx = dr.cx - dx * s; cy = dr.cy - dy * s; view();
      return;
    }
  }
  if (e.pointerType == 'mouse') { const t = at(e); if (t != hv) { hv = t; mark(); } }
});
svg.addEventListener('pointerup', e => {
  svg.classList.remove('drag');
  if (dr && !dr.moved && Math.hypot(e.clientX - dr.x, e.clientY - dr.y) < 6) { const t = at(e); pin = t == pin ? null : t; mark(); }
  dr = null;
});
svg.addEventListener('pointercancel', () => { dr = null; });
svg.addEventListener('pointerleave', () => { hv = null; mark(); });

apply();
mark();
