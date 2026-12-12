(function () {
'use strict';
var D = window.CPNS_DATA, ROWS = D.rows, ISTATS = D.instansiStats || [], META = D.meta || {};
var LS = window.localStorage;
function lsGet(k, d) { try { var v = LS.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
function lsSet(k, v) { try { LS.setItem(k, JSON.stringify(v)); } catch (e) {} }
var $ = function (id) { return document.getElementById(id); };
var ESC = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'};
function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return ESC[c]; }); }
var nf = new Intl.NumberFormat('id-ID');
function fmtN(n) { return nf.format(Math.round(n)); }
function fmt1(n) { return n.toLocaleString('id-ID', {minimumFractionDigits: 1, maximumFractionDigits: 1}); }
function rp(n) { return 'Rp ' + fmtN(n); }
var DOT = ' \u00b7 ', NDASH = '\u2013';

// ---------- ikon SVG inline (tidak bergantung font / encoding) ----------
var ICONS = {
  star: '<path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2 6.3 20.3l1.2-6.4L2.8 9.5l6.4-.8z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.4"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  compare: '<rect x="3.5" y="4" width="7" height="16" rx="1.5"/><rect x="13.5" y="4" width="7" height="16" rx="1.5"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  prev: '<path d="M14.5 6l-6 6 6 6"/>',
  next: '<path d="M9.5 6l6 6-6 6"/>',
  first: '<path d="M11.5 6l-6 6 6 6M18.5 6l-6 6 6 6"/>',
  last: '<path d="M5.5 6l6 6-6 6M12.5 6l6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  down: '<path d="M12 5v14M6 13l6 6 6-6"/>'
};
function ic(name, filled) {
  return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="' + (filled ? 'currentColor' : 'none') +
    '" stroke="currentColor" stroke-width="' + (name === 'info' || name === 'star' ? 1.8 : 2) + '" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>';
}
function hydrateIcons() {
  var els = document.querySelectorAll('[data-icon]');
  for (var i = 0; i < els.length; i++) els[i].innerHTML = ic(els[i].getAttribute('data-icon')) + els[i].innerHTML;
}

// ---------- state ----------
var st = {
  basis: lsGet('cpns_basis', 'pelamar') === 'submit' ? 'submit' : 'pelamar',
  actual: lsGet('cpns_actual', {}), fav: lsGet('cpns_fav', {}), cmp: lsGet('cpns_cmp', []),
  q: '', pend: '', inst: '', prov: '', kat: '', status: '', onlyFav: false, sort: 'peluang', page: 1, size: 25,
  isort: 'longgar'
};
var byId = {}, ISBY = {};
ROWS.forEach(function (r) { byId[r.id] = r; });
ISTATS.forEach(function (s) { ISBY[s.instansi] = s; });

// ---------- model ----------
// Basis nyata = rasio resmi instansi (pelamar atau submit BKN / total kursi semua jurusan).
// Dikalibrasi per formasi dengan faktor objektif: kuota, jurusan pesaing, gaji, lokasi.
var BASIS_LABEL = {pelamar: 'Total Pelamar BKN', submit: 'Sudah Submit BKN'};
function instRatio(r) {
  var v = st.basis === 'submit' ? r.rasioInstansiSubmit : r.rasioInstansiPelamar;
  return v > 0 ? v : null;
}
function median(a) { var s = a.slice().sort(function (x, y) { return x - y; }); return s[Math.floor(s.length / 2)] || 1; }
var MED_K = median(ROWS.map(function (r) { return r.kebutuhan; }));
var MED_G = median(ROWS.map(function (r) { return r.gajiMax || 1; }));
function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
function rawIndex(r) {
  var fq = clamp(Math.pow(MED_K / Math.max(1, r.kebutuhan), 0.2), 0.6, 1.8);
  var n = r.totalJurusanPesaing;
  var fj = n <= 1 ? 0.9 : n <= 2 ? 1.0 : n <= 5 ? 1.15 + (n - 3) * 0.05 : 1.5;
  var fg = clamp(Math.pow((r.gajiMax || MED_G) / MED_G, 0.5), 0.8, 1.3);
  var fl = r.zona === 'Jawa' ? 1.25 : r.zona === 'Luar Jawa' ? 0.85 : 1.0;
  return fq * fj * fg * fl;
}
var meanRaw = 0;
ROWS.forEach(function (r) { r._raw = rawIndex(r); meanRaw += r._raw; });
meanRaw /= ROWS.length;

function calc(r) {
  var p = st.actual[r.id], ir = instRatio(r);
  if (p > 0) {
    var ratio = p / r.kebutuhan;
    return {aktual: true, pelamar: p, ratio: ratio, prob: Math.min(100, r.kebutuhan / p * 100), inst: ir};
  }
  var ra = Math.max(1, (ir || 20) * r._raw / meanRaw);
  return {aktual: false, ratio: ra, prob: Math.min(100, 100 / ra), inst: ir};
}
function annotate() { ROWS.forEach(function (r) { r._c = calc(r); }); }
// warna semantik: hijau = longgar, kuning = sedang, merah = ketat
function cls(ratio) { return ratio <= 10 ? 'g' : ratio <= 25 ? 'a' : 'r'; }

// ---------- filter ----------
function match(r, skip) {
  if (skip !== 'inst' && st.inst && r.instansi !== st.inst) return false;
  if (skip !== 'prov' && st.prov && r.provinsi !== st.prov) return false;
  if (st.pend) {
    var two = r.pendidikan.indexOf(';') > -1;
    if (st.pend === 'KEDUANYA' ? !two : r.pendidikan !== st.pend) return false;
  }
  if (st.kat && r.kategori !== st.kat) return false;
  if (st.status && (st.status === 'Aktual') !== r._c.aktual) return false;
  if (st.onlyFav && !st.fav[r.id]) return false;
  if (st.q) {
    var h = (r.instansi + ' ' + r.jabatan + ' ' + r.lokasi + ' ' + r.provinsi + ' ' + r.kabkota).toLowerCase();
    var ws = st.q.toLowerCase().split(/\s+/);
    for (var i = 0; i < ws.length; i++) if (h.indexOf(ws[i]) < 0) return false;
  }
  return true;
}
function filtered(skip) { return ROWS.filter(function (r) { return match(r, skip); }); }

var SORTS = {
  peluang: function (a, b) { return b._c.prob - a._c.prob || b.kebutuhan - a.kebutuhan; },
  rasio: function (a, b) { return a._c.ratio - b._c.ratio; },
  kebutuhan: function (a, b) { return b.kebutuhan - a.kebutuhan; },
  gaji: function (a, b) { return b.gajiMax - a.gajiMax; },
  jurusan: function (a, b) { return a.totalJurusanPesaing - b.totalJurusanPesaing || b._c.prob - a._c.prob; }
};

// ---------- helper tampilan ----------
function rtxt(x) { return '1:' + (x >= 100 ? fmtN(x) : fmt1(x)); }
function ratioTxt(c) { return rtxt(c.ratio); }
function probTxt(c) { return fmt1(c.prob) + '%'; }
function badge(c) { return c.aktual ? '<span class="badge act">Aktual</span>' : '<span class="badge est">Estimasi</span>'; }
function katCls(r) { return r.kategori === 'Khusus TI' ? 0 : r.kategori === 'Semi-Lintas' ? 1 : 2; }
function katPill(r) { return '<span class="pill k' + katCls(r) + '">' + esc(r.kategori) + '</span>'; }
function shortInst(n) {
  if (n.indexOf('Kependudukan') > -1) return 'Kemendukbangga / BKKBN';
  return n.length > 46 ? n.slice(0, 44) + '\u2026' : n;
}
function ratioCell(c) { return '<span class="rb ' + cls(c.ratio) + '">' + ratioTxt(c) + '</span><br>' + badge(c); }
function probCell(c) {
  return '<div class="pbar ' + cls(c.ratio) + '" title="Skala batang 0' + NDASH + '50%"><b>' + probTxt(c) + '</b><div class="trk"><i style="width:' +
    Math.max(3, Math.min(100, c.prob * 2)) + '%"></i></div></div>';
}
function instRatioOf(r) { var x = instRatio(r); return x ? rtxt(x) : '-'; }

// ---------- render ----------
function renderBanner() {
  var b = META.bkn || {}, n = b.nasional || {};
  var batas = String(b.batasPendaftaran || '').replace('Desember', 'Des');
  $('sourceBanner').innerHTML = ic('info') + '<div><b>Statistik Pelamar BKN per ' + esc(b.labelTanggal || '') + '</b> (' +
    fmtN(n.total_pelamar || 0) + ' pelamar / ' + fmtN(n.total_submit || 0) + ' submit; pendaftaran s.d. ' + esc(batas) + ')' +
    '<small>Angka nasional mencakup ' + (n.total_instansi_pusat || '') + ' instansi pusat; dashboard memakai ' + ISTATS.length +
    ' instansi yang punya formasi Informatika. Rasio instansi = pelamar BKN / total kursi instansi (semua jurusan, dari API SSCASN). ' +
    'BKN belum merilis angka per formasi, jadi rasio per formasi adalah estimasi. Basis aktif: <b>' + BASIS_LABEL[st.basis] + '</b>.</small></div>';
}

function renderKpis(list) {
  var seats = 0, ins = {}, sr = 0, sp = 0, akt = 0;
  list.forEach(function (r) { seats += r.kebutuhan; ins[r.instansi] = 1; sr += r._c.ratio; sp += r._c.prob; if (r._c.aktual) akt++; });
  var n = list.length || 1, pct = list.length ? akt / list.length * 100 : 0;
  function k(l, v) { return '<div class="kpi"><small>' + l + '</small><b>' + v + '</b></div>'; }
  $('kpis').innerHTML =
    k('Total formasi', fmtN(list.length)) + k('Total kursi TI', fmtN(seats)) +
    k('Jumlah instansi', fmtN(Object.keys(ins).length)) +
    k('Rata-rata rasio', list.length ? '~1:' + fmt1(sr / n) : '-') +
    k('Rata-rata peluang', list.length ? '~' + fmt1(sp / n) + '%' : '-') +
    '<div class="kpi"><small>Formasi berdata aktual</small><b>' + fmtN(akt) + ' <span style="font-size:13px;font-weight:400">(' + fmt1(pct) + '%)</span></b><div class="bar"><i style="width:' + pct + '%"></i></div></div>';
}

function renderPicks(list) {
  var sorted = list.slice().sort(SORTS.peluang), out = [], used = {}, i, r;
  for (i = 0; i < sorted.length && out.length < 4; i++) { r = sorted[i]; if (!used[r.instansi]) { used[r.instansi] = 1; out.push(r); } }
  for (i = 0; i < sorted.length && out.length < 4; i++) { if (out.indexOf(sorted[i]) < 0) out.push(sorted[i]); }
  $('picks').innerHTML = out.map(function (r, ix) {
    var c = r._c;
    return '<button class="pick ' + cls(c.ratio) + '" data-open="' + r.id + '">' +
      '<span class="rk">#' + (ix + 1) + '</span><span class="jb">' + esc(r.jabatan) + '</span>' +
      '<span class="in">' + esc(shortInst(r.instansi)) + '</span>' +
      '<span class="meta"><span>' + r.kebutuhan + ' kursi</span>' + katPill(r) + '</span>' +
      '<span class="big"><span class="rb ' + cls(c.ratio) + '">' + ratioTxt(c) + '</span><b class="t-' + cls(c.ratio) + '">' + probTxt(c) + '</b></span></button>';
  }).join('') || '<p class="count">Tidak ada formasi untuk filter ini.</p>';
}

function renderInstansi() {
  var key = st.basis === 'submit' ? 'rasioInstansiSubmit' : 'rasioInstansiPelamar';
  var arr = ISTATS.slice().sort({
    longgar: function (a, b) { return a[key] - b[key]; },
    ketat: function (a, b) { return b[key] - a[key]; },
    ti: function (a, b) { return b.kebutuhanTI - a.kebutuhanTI; },
    pelamar: function (a, b) { return b.pelamarBkn - a.pelamarBkn; }
  }[st.isort]);
  var mx = 0; arr.forEach(function (s) { if (s[key] > mx) mx = s[key]; });
  var html = arr.map(function (s) {
    var v = s[key], k = cls(v);
    return '<button class="ib' + (st.inst === s.instansi ? ' sel' : '') + '" data-inst="' + esc(s.instansi) + '" title="' + esc(s.instansi) + '">' +
      '<span class="nm">' + esc(shortInst(s.instansi)) + '<small>' + fmtN(st.basis === 'submit' ? s.submitBkn : s.pelamarBkn) + (st.basis === 'submit' ? ' submit' : ' pelamar') + DOT +
      fmtN(s.totalKebutuhanInstansi) + ' kursi total' + DOT + fmtN(s.kebutuhanTI) + ' kursi TI</small></span>' +
      '<span class="tr"><span class="trk"><span class="fill ' + k + '" style="width:' + (v / mx * 100) + '%"></span></span>' +
      '<span class="rv"><span class="rb ' + k + '">' + rtxt(v) + '</span></span></span></button>';
  }).join('');
  if (st.inst) html += '<p class="count" style="margin:12px 0 0">Tabel difilter ke <b>' + esc(shortInst(st.inst)) + '</b>. ' +
    '<button data-goto="1" class="chipbtn">Lihat formasinya ' + ic('down') + '</button> <button data-clear-inst="1" class="chipbtn">Hapus filter</button></p>';
  $('chInstansi').innerHTML = html;
  var bs = document.querySelectorAll('#instSort button');
  for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('on', bs[i].dataset.isort === st.isort);
}

function renderProvinsi() {
  var list = filtered('prov'), m = {};
  list.forEach(function (r) {
    if (r.provinsi === 'Wilayah tidak disebutkan' || r.provinsi === 'Perlu cek lokasi') return;
    var o = m[r.provinsi] || (m[r.provinsi] = {k: r.provinsi, seats: 0, sr: 0, n: 0});
    o.seats += r.kebutuhan; o.sr += r._c.ratio; o.n++;
  });
  var arr = Object.keys(m).map(function (x) { return m[x]; }).sort(function (a, b) { return b.seats - a.seats; }).slice(0, 10);
  var mx = arr.length ? arr[0].seats : 1;
  $('chProvinsi').innerHTML = arr.map(function (o) {
    return '<button class="hb' + (st.prov === o.k ? ' sel' : '') + '" data-prov="' + esc(o.k) + '" title="' + esc(o.k) + DOT + 'rata-rata ~' + rtxt(o.sr / o.n) + '">' +
      '<span class="lbl">' + esc(o.k) + '</span><span class="trk"><span class="fill" style="width:' + (o.seats / mx * 100) + '%"></span>' +
      '<span class="val">' + fmtN(o.seats) + ' kursi' + DOT + o.n + ' formasi</span></span></button>';
  }).join('') || '<p class="count">Tidak ada data.</p>';
}

var KCOL = {'Khusus TI': '#22b573', 'Semi-Lintas': '#f2a516', 'Lintas Umum': '#e5484d'};
var KDESC = {'Khusus TI': '1' + NDASH + '2 jurusan cocok', 'Semi-Lintas': '3' + NDASH + '5 jurusan cocok', 'Lintas Umum': 'lebih dari 5 jurusan'};
function renderJurusan(list) {
  var cats = ['Khusus TI', 'Semi-Lintas', 'Lintas Umum'], cnt = {}, seat = {}, tot = list.length;
  cats.forEach(function (c) { cnt[c] = 0; seat[c] = 0; });
  list.forEach(function (r) { cnt[r.kategori]++; seat[r.kategori] += r.kebutuhan; });
  var R = 56, C = 2 * Math.PI * R, off = 0, svg = '';
  cats.forEach(function (c) {
    var len = tot ? cnt[c] / tot * C : 0;
    if (len > 0) svg += '<circle r="' + R + '" cx="80" cy="80" fill="none" stroke="' + KCOL[c] + '" stroke-width="26" stroke-dasharray="' + len + ' ' + (C - len) + '" stroke-dashoffset="' + (-off) + '" transform="rotate(-90 80 80)"/>';
    off += len;
  });
  var leg = cats.map(function (c) {
    return '<div><i style="background:' + KCOL[c] + '"></i><b>' + c + '</b>: ' + fmtN(cnt[c]) + ' formasi (' + (tot ? fmt1(cnt[c] / tot * 100) : '0,0') + '%)' +
      '<small>' + KDESC[c] + DOT + fmtN(seat[c]) + ' kursi</small></div>';
  }).join('');
  $('chJurusan').innerHTML = '<div class="donutbox"><svg viewBox="0 0 160 160" width="180" height="180" role="img" aria-label="Komposisi kategori jurusan">' +
    (tot ? svg : '<circle r="56" cx="80" cy="80" fill="none" stroke="#eef1f7" stroke-width="26"/>') +
    '<text x="80" y="82" text-anchor="middle" font-size="26" font-weight="800" fill="#0f172a">' + fmtN(tot) + '</text>' +
    '<text x="80" y="100" text-anchor="middle" font-size="11" fill="#5b6678">formasi</text></svg><div class="legend">' + leg + '</div></div>';
}

function renderTable(list) {
  list = list.slice().sort(SORTS[st.sort]);
  var pages = Math.max(1, Math.ceil(list.length / st.size));
  if (st.page > pages) st.page = pages;
  var from = (st.page - 1) * st.size, pageRows = list.slice(from, from + st.size);
  $('count').textContent = 'Menampilkan ' + (list.length ? from + 1 : 0) + NDASH + Math.min(from + st.size, list.length) + ' dari ' + fmtN(list.length) + ' formasi' +
    ' \u00b7 basis ' + BASIS_LABEL[st.basis];
  $('tbody').innerHTML = pageRows.map(function (r) {
    var c = r._c, loc = (r.provinsi === 'Wilayah tidak disebutkan' ? '' : r.provinsi + (r.kabkota ? ', ' + r.kabkota : '') + DOT) + r.lokasi.split('|').slice(-2).join('|').slice(0, 90);
    return '<tr data-id="' + r.id + '"><td class="fav"><button class="star' + (st.fav[r.id] ? ' on' : '') + '" data-fav="' + r.id + '" aria-label="' + (st.fav[r.id] ? 'Hapus dari favorit' : 'Tambah ke favorit') + '">' + ic('star', !!st.fav[r.id]) + '</button></td>' +
      '<td><div class="t" data-open="' + r.id + '">' + esc(r.jabatan) + '</div><div class="s"><span>' + esc(shortInst(r.instansi)) + '</span>' + katPill(r) + '</div></td>' +
      '<td class="loc" data-l="Lokasi">' + esc(loc) + '</td>' +
      '<td class="num" data-l="Kursi">' + r.kebutuhan + '</td><td class="num" data-l="Jurusan pesaing">' + r.totalJurusanPesaing + '</td><td class="num" data-l="Gaji maks">' + rp(r.gajiMax) + '</td>' +
      '<td data-l="Pelamar aktual"><input type="number" min="0" class="pel" data-pel="' + r.id + '" value="' + (c.aktual ? c.pelamar : '') + '" placeholder="isi..." aria-label="Pelamar aktual"></td>' +
      '<td class="num" data-l="Rasio" data-rc="' + r.id + '">' + ratioCell(c) + '</td><td data-l="Peluang" data-pc="' + r.id + '">' + probCell(c) + '</td></tr>';
  }).join('') || '<tr><td colspan="9">Tidak ada formasi yang cocok dengan filter.</td></tr>';
  var prevOff = st.page <= 1 ? ' disabled' : '', nextOff = st.page >= pages ? ' disabled' : '';
  $('pager').innerHTML = '<button data-pg="1"' + prevOff + ' aria-label="Halaman pertama">' + ic('first') + '</button>' +
    '<button data-pg="' + (st.page - 1) + '"' + prevOff + '>' + ic('prev') + ' Sebelumnya</button>' +
    '<span>Hal. ' + st.page + ' / ' + pages + '</span>' +
    '<button data-pg="' + (st.page + 1) + '"' + nextOff + '>Berikutnya ' + ic('next') + '</button>' +
    '<button data-pg="' + pages + '"' + nextOff + ' aria-label="Halaman terakhir">' + ic('last') + '</button>';
}

function renderAll() {
  annotate();
  var list = filtered();
  renderBanner();
  renderKpis(list);
  renderPicks(list);
  renderInstansi();
  renderProvinsi();
  renderJurusan(list);
  renderTable(list);
  $('cmpN').textContent = st.cmp.length;
  var bs = document.querySelectorAll('#basisSeg button');
  for (var i = 0; i < bs.length; i++) bs[i].setAttribute('aria-pressed', String(bs[i].dataset.basis === st.basis));
}

// ---------- modal ----------
function openModal(html) { $('mBody').innerHTML = html; $('modal').hidden = false; }
function closeModal() { $('modal').hidden = true; currentId = null; }
var currentId = null;
function detail(id) {
  var r = byId[id]; if (!r) return; currentId = id; var c = r._c, s = ISBY[r.instansi] || {};
  var isub = st.basis === 'submit';
  openModal('<h3>' + esc(r.jabatan) + '</h3><p>' + esc(r.instansi) + DOT + esc(r.provinsi === 'Wilayah tidak disebutkan' ? 'Wilayah tidak disebutkan' : r.provinsi + (r.kabkota ? ', ' + r.kabkota : '')) + '</p>' +
    '<div class="grid2">' +
    '<div class="hl">Rasio instansi resmi BKN (' + BASIS_LABEL[st.basis] + ')<b class="t-' + (c.inst ? cls(c.inst) : '') + '">' + instRatioOf(r) + '</b></div>' +
    '<div class="hl">Estimasi formasi ini ' + badge(c) + '<b id="mRatio" class="t-' + cls(c.ratio) + '">' + ratioTxt(c) + '</b></div>' +
    '<div>Peluang masuk<b id="mProb" class="t-' + cls(c.ratio) + '">' + probTxt(c) + '</b></div>' +
    '<div>Kursi formasi<b>' + r.kebutuhan + '</b></div>' +
    '<div>Pelamar BKN instansi<b>' + (s.pelamarBkn != null ? fmtN(s.pelamarBkn) : '-') + '</b></div>' +
    '<div>Submit BKN instansi<b>' + (s.submitBkn != null ? fmtN(s.submitBkn) : '-') + '</b></div>' +
    '<div>Total kursi instansi (semua jurusan)<b>' + fmtN(r.totalKebutuhanInstansi || 0) + '</b></div>' +
    '<div>Gaji<b style="font-size:14px">' + rp(r.gajiMin) + ' ' + NDASH + ' ' + rp(r.gajiMax) + '</b></div>' +
    '<div>Usia<b>' + r.usiaMin + NDASH + r.usiaMax + ' th</b></div>' +
    '<div>Jurusan pesaing<b>' + r.totalJurusanPesaing + ' (' + esc(r.kategori) + ')</b></div></div>' +
    '<p><small>Estimasi formasi = rasio instansi (' + (isub ? 'submit' : 'pelamar') + ' BKN) dikalibrasi faktor kuota, jurusan pesaing, gaji, dan lokasi. Bukan angka resmi per formasi.</small></p>' +
    '<h4>Pelamar aktual formasi (override)</h4><p><input type="number" min="0" class="pel" id="mPel" value="' + (c.aktual ? c.pelamar : '') + '" placeholder="jumlah"> <small>Kosongkan untuk kembali ke estimasi. Tersimpan otomatis di browser ini.</small></p>' +
    '<h4>Lokasi / unit penempatan</h4><p>' + esc(r.lokasi) + '</p>' +
    '<h4>Uraian tugas</h4><p>' + esc(r.tugas || '-') + '</p>' +
    '<h4>Dokumen wajib</h4><ul>' + r.dokumen.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>' +
    '<h4>Jurusan pesaing (' + r.daftarJurusanLengkap.length + ')</h4><p>' + esc(r.daftarJurusanLengkap.join(', ')) + '</p>' +
    '<p><small>Sumber daftar jurusan: ' + (r.sumberJurusan === 'sscasn' ? 'API SSCASN' : 'kolom "Pendidikan cocok" di Excel (fallback)') + '</small></p>' +
    '<h4>Samapta &amp; tes fisik (' + esc(r.instansi) + ')</h4><p><b>Samapta:</b> ' + esc(r.samapta || '-') + '</p><p><b>Tes kesehatan/fisik:</b> ' + esc(r.tesFisik || '-') + '</p><p>' + esc(r.catatanSamapta) + '</p>' +
    '<div class="actions"><button data-fav="' + r.id + '" id="mFav">' + ic('star', !!st.fav[r.id]) + (st.fav[r.id] ? ' Hapus favorit' : ' Favorit') + '</button>' +
    '<button data-cmp="' + r.id + '">' + ic(st.cmp.indexOf(r.id) > -1 ? 'close' : 'compare') + (st.cmp.indexOf(r.id) > -1 ? ' Batal bandingkan' : ' Bandingkan') + '</button>' +
    '<a href="' + esc(r.linkSscasn) + '" target="_blank" rel="noopener">Buka portal SSCASN resmi ' + ic('external') + '</a></div>');
}
function formulaModal() {
  openModal('<h3>Cara hitung rasio &amp; peluang</h3>' +
    '<p><b>Rasio resmi instansi (BKN)</b> = pelamar BKN / total kursi instansi (semua jurusan). Basis diganti lewat tombol di header: <i>Total Pelamar</i> (lebih konservatif) atau <i>Sudah Submit</i> (yang sudah finalisasi).</p>' +
    '<p><span class="badge est">Estimasi</span> per formasi = rasio instansi dikalibrasi faktor objektif. BKN belum merilis pelamar per formasi, jadi ini indikator, bukan angka resmi.</p>' +
    '<div class="formula">Indeks = f_kuota \u00d7 f_jurusan \u00d7 f_gaji \u00d7 f_lokasi\nf_kuota   = (median kursi / kursi)^0,2   (0,6 ' + NDASH + ' 1,8)\nf_jurusan = 1 jurusan 0,90 \u00b7 2 jurusan 1,00 \u00b7 3' + NDASH + '5: 1,15' + NDASH + '1,25 \u00b7 >5: 1,50\nf_gaji    = (gaji maks / median)^0,5     (0,8 ' + NDASH + ' 1,3)\nf_lokasi  = Jawa/DKI 1,25 \u00b7 luar Jawa 0,85 \u00b7 tidak diketahui 1,00\n\nRasio formasi  = Rasio instansi \u00d7 Indeks / rata-rata Indeks semua formasi (min 1)\nPeluang        = min(100, 100 / rasio) %</div>' +
    '<p>Warna: <b class="t-g">hijau</b> = rasio sampai 1:10, <b class="t-a">kuning</b> = 1:10 s.d. 1:25, <b class="t-r">merah</b> = lebih ketat dari 1:25.</p>' +
    '<h4>Mode aktual (override)</h4><div class="formula">rasio = pelamar / kebutuhan  \u2192 1:X\npeluang = min(100, kebutuhan / pelamar \u00d7 100) %\nContoh: 30 pelamar, 3 kursi \u2192 1:10,0 dan 10,0%</div>' +
    '<p>Catatan: pelamar yang gugur administrasi atau berpindah formasi tidak tercermin; angka tetap indikatif.</p>');
}
function compareModal() {
  if (!st.cmp.length) { openModal('<h3>Bandingkan formasi</h3><p>Belum ada. Buka detail formasi lalu klik "Bandingkan" (maks. 3).</p>'); return; }
  var rs = st.cmp.map(function (i) { return byId[i]; }).filter(Boolean);
  function row(l, f) { return '<tr><th>' + l + '</th>' + rs.map(function (r) { return '<td>' + f(r) + '</td>'; }).join('') + '</tr>'; }
  openModal('<h3>Bandingkan formasi</h3><div class="tablewrap"><table style="min-width:520px;display:table">' +
    row('Jabatan', function (r) { return esc(r.jabatan); }) + row('Instansi', function (r) { return esc(r.instansi); }) +
    row('Provinsi', function (r) { return esc(r.provinsi); }) + row('Kursi', function (r) { return r.kebutuhan; }) +
    row('Jurusan pesaing', function (r) { return r.totalJurusanPesaing + ' (' + esc(r.kategori) + ')'; }) +
    row('Gaji maks', function (r) { return rp(r.gajiMax); }) +
    row('Rasio instansi BKN', function (r) { return instRatioOf(r); }) +
    row('Rasio formasi', function (r) { return '<span class="rb ' + cls(r._c.ratio) + '">' + ratioTxt(r._c) + '</span> ' + badge(r._c); }) +
    row('Peluang', function (r) { return '<b>' + probTxt(r._c) + '</b>'; }) +
    row('', function (r) { return '<button data-cmp="' + r.id + '" data-cmpview="1">Hapus</button>'; }) + '</table></div>');
}

// ---------- aksi ----------
function setActual(id, v) {
  v = parseFloat(v);
  if (v > 0) st.actual[id] = v; else delete st.actual[id];
  lsSet('cpns_actual', st.actual);
}
function refreshRow(id) {
  var r = byId[id]; r._c = calc(r);
  var rc = document.querySelector('[data-rc="' + id + '"]'), pc = document.querySelector('[data-pc="' + id + '"]');
  if (rc) rc.innerHTML = ratioCell(r._c);
  if (pc) pc.innerHTML = probCell(r._c);
  renderKpis(filtered());
}
function download(name, text, type) {
  var a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], {type: type})); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function exportBackup() {
  var out = {versi: 1, diekspor: new Date().toISOString(), pelamar: st.actual, favorit: Object.keys(st.fav)};
  download('cpns-backup.json', JSON.stringify(out, null, 2), 'application/json');
}
function importText(name, text) {
  var n = 0, bad = 0;
  try {
    if (/\.json$/i.test(name) || /^\s*[\[{]/.test(text)) {
      var j = JSON.parse(text), p = j.pelamar || j;
      if (Array.isArray(p)) p.forEach(function (o) { if (o && byId[o.id] && +o.pelamar > 0) { st.actual[o.id] = +o.pelamar; n++; } else bad++; });
      else Object.keys(p).forEach(function (id) { if (byId[id] && +p[id] > 0) { st.actual[id] = +p[id]; n++; } else if (id !== 'versi' && id !== 'diekspor' && id !== 'favorit' && typeof p[id] !== 'object') bad++; });
      if (Array.isArray(j.favorit)) { j.favorit.forEach(function (id) { if (byId[id]) st.fav[id] = 1; }); lsSet('cpns_fav', st.fav); }
    } else {
      text.replace(/^\uFEFF/, '').split(/\r?\n/).forEach(function (line, i) {
        line = line.trim(); if (!line) return;
        var p = line.split(/[,;\t]/).map(function (x) { return x.trim().replace(/^"|"$/g, ''); });
        if (i === 0 && isNaN(parseFloat(p[1]))) return; // header
        if (byId[p[0]] && parseFloat(p[1]) > 0) { st.actual[p[0]] = parseFloat(p[1]); n++; } else bad++;
      });
    }
  } catch (e) { alert('File tidak valid: ' + e.message); return; }
  lsSet('cpns_actual', st.actual);
  alert('Import selesai: ' + n + ' baris diterapkan' + (bad ? ', ' + bad + ' dilewati (id tidak dikenal / pelamar kosong)' : '') + '.');
  renderAll();
}

function fillSelect(el, label, vals) {
  $(el).innerHTML = '<option value="">' + label + ': Semua</option>' + vals.map(function (v) { return '<option>' + esc(v) + '</option>'; }).join('');
}
function uniq(f) { var m = {}; ROWS.forEach(function (r) { m[r[f]] = 1; }); return Object.keys(m).sort(); }

function init() {
  hydrateIcons();
  $('fPend').innerHTML = '<option value="">Pendidikan: Semua</option><option value="S-1 TEKNIK INFORMATIKA">S-1 TEKNIK INFORMATIKA</option><option value="S-1 INFORMATIKA">S-1 INFORMATIKA</option><option value="KEDUANYA">Keduanya</option>';
  fillSelect('fInst', 'Instansi', uniq('instansi')); fillSelect('fProv', 'Provinsi', uniq('provinsi'));
  var T;
  $('q').addEventListener('input', function (e) { clearTimeout(T); var v = e.target.value; T = setTimeout(function () { st.q = v.trim(); st.page = 1; renderAll(); }, 150); });
  [['fPend', 'pend'], ['fInst', 'inst'], ['fProv', 'prov'], ['fKat', 'kat'], ['fStatus', 'status'], ['sort', 'sort']].forEach(function (p) {
    $(p[0]).addEventListener('change', function (e) { st[p[1]] = e.target.value; st.page = 1; renderAll(); });
  });
  $('fFav').addEventListener('change', function (e) { st.onlyFav = e.target.checked; st.page = 1; renderAll(); });
  $('pageSize').addEventListener('change', function (e) { st.size = +e.target.value; st.page = 1; renderAll(); });
  $('btnReset').addEventListener('click', function () {
    st.q = st.pend = st.inst = st.prov = st.kat = st.status = ''; st.onlyFav = false; st.page = 1;
    $('q').value = ''; ['fPend', 'fInst', 'fProv', 'fKat', 'fStatus'].forEach(function (i) { $(i).value = ''; }); $('fFav').checked = false; renderAll();
  });
  $('basisSeg').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    st.basis = b.dataset.basis; lsSet('cpns_basis', st.basis); renderAll();
  });
  $('instSort').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    st.isort = b.dataset.isort; renderInstansi();
  });
  $('btnFormula').addEventListener('click', formulaModal);
  $('btnCompare').addEventListener('click', compareModal);
  $('btnExport').addEventListener('click', exportBackup);
  $('btnImport').addEventListener('click', function () { $('fileImport').click(); });
  $('fileImport').addEventListener('change', function (e) {
    var f = e.target.files[0]; if (!f) return; var rd = new FileReader();
    rd.onload = function () { importText(f.name, String(rd.result)); }; rd.readAsText(f, 'UTF-8'); e.target.value = '';
  });
  $('mClose').addEventListener('click', closeModal);
  $('modal').addEventListener('click', function (e) { if (e.target === $('modal')) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

  document.addEventListener('click', function (e) {
    var t = e.target, el;
    if (t.closest('#basisSeg') || t.closest('#instSort')) return;
    if ((el = t.closest('[data-goto]'))) return $('tblCard').scrollIntoView({behavior: 'smooth', block: 'start'});
    if ((el = t.closest('[data-clear-inst]'))) { st.inst = ''; $('fInst').value = ''; st.page = 1; return renderAll(); }
    if ((el = t.closest('[data-inst]'))) { st.inst = st.inst === el.dataset.inst ? '' : el.dataset.inst; $('fInst').value = st.inst; st.page = 1; return renderAll(); }
    if ((el = t.closest('[data-prov]'))) { st.prov = st.prov === el.dataset.prov ? '' : el.dataset.prov; $('fProv').value = st.prov; st.page = 1; return renderAll(); }
    if ((el = t.closest('[data-pg]'))) { if (el.disabled) return; st.page = +el.dataset.pg; renderTable(filtered()); return window.scrollTo({top: $('tblCard').offsetTop - 120}); }
    if ((el = t.closest('[data-fav]'))) {
      var id = el.dataset.fav; if (st.fav[id]) delete st.fav[id]; else st.fav[id] = 1; lsSet('cpns_fav', st.fav);
      if (currentId === id) detail(id);
      return renderAll();
    }
    if ((el = t.closest('[data-cmp]'))) {
      var cid = el.dataset.cmp, ix = st.cmp.indexOf(cid);
      if (ix > -1) st.cmp.splice(ix, 1); else if (st.cmp.length < 3) st.cmp.push(cid); else alert('Maksimal 3 formasi untuk dibandingkan.');
      lsSet('cpns_cmp', st.cmp); $('cmpN').textContent = st.cmp.length;
      return el.dataset.cmpview ? compareModal() : detail(cid);
    }
    if ((el = t.closest('[data-open]'))) return detail(el.dataset.open);
  });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.dataset && t.dataset.pel) { setActual(t.dataset.pel, t.value); refreshRow(t.dataset.pel); }
    else if (t.id === 'mPel' && currentId) {
      setActual(currentId, t.value); refreshRow(currentId); var c = byId[currentId]._c;
      $('mRatio').textContent = ratioTxt(c); $('mProb').textContent = probTxt(c);
    }
  });
  renderAll();
}
init();
})();
