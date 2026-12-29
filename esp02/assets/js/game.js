/* Misi Harta Karun: Cabaran Bearing Berpasukan (G2-U1-G01). Static, offline, no server or database. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var el = SvgUtil.el, vec = SvgUtil.vec, P = SeriBayu.PLACES, bearing = SeriBayu.bearing;
  var BOARD_KEY = 'dimensi_g2u1g01_papan_skor';
  var memBoard = [];

  var DIRS = [['Utara', 'U', 0], ['Timur Laut', 'TL', 45], ['Timur', 'T', 90], ['Tenggara', 'Tg', 135],
    ['Selatan', 'S', 180], ['Barat Daya', 'BD', 225], ['Barat', 'B', 270], ['Barat Laut', 'BL', 315]];
  var ROUTE = [['A', 'B', 'Timur, sedikit ke utara'], ['B', 'E', 'Arah barat laut'], ['E', 'D', 'Melebihi 180°'],
    ['D', 'C', 'Arah tenggara'], ['C', 'F', 'Hampir timur'], ['F', 'A', 'Gunakan bearing balik?']];
  function L3() {
    var fa = bearing('F', 'A'), be = bearing('B', 'E'), ed = bearing('E', 'D'), cf = bearing('C', 'F'), ad = bearing('A', 'D');
    var opts = [ad, (ad + 90) % 360, (ad + 180) % 360, (ad + 270) % 360].map(function (v) { return Math.round(v / 5) * 5; });
    return [
      { type: 'input', q: 'Bearing A (sekolah) dari F (tokong) ialah ' + pad(fa) + '°. Berapakah bearing F dari A?',
        ans: (fa + 180) % 360, tol: 1, explain: 'Bearing balik: ' + pad(fa) + '° − 180° = ' + pad((fa + 180) % 360) + '°.' },
      { type: 'input', q: 'Nakhoda bergerak dari jeti B ke menara E pada bearing ' + pad(be) + '°. Berapakah bearing perjalanan pulang dari E ke B?',
        ans: (be + 180) % 360, tol: 1, explain: 'Bearing balik: ' + pad(be) + '° − 180° = ' + pad((be + 180) % 360) + '°.' },
      { type: 'pick', q: 'Dari menara E, anda bergerak pada bearing ' + pad(ed) + '°. Lokasi manakah yang anda temui? Ketik lokasi pada peta.',
        ans: 'D', from: 'E', explain: 'Bearing D dari E ialah ' + pad(ed) + '°, iaitu ke arah barat daya.' },
      { type: 'pick', q: 'Dari stesen C, lokasi manakah berada pada bearing kira-kira ' + pad(cf) + '°? Ketik lokasi pada peta.',
        ans: 'F', from: 'C', explain: 'Tokong F berada hampir timur dari stesen C, iaitu ' + pad(cf) + '°.' },
      { type: 'mcq', q: 'Bearing D (puncak bukit) dari A (sekolah) paling hampir dengan…',
        opts: opts.map(function (v) { return pad(v) + '°'; }), ans: 0,
        explain: 'D berada di sebelah barat daya A. Bearingnya ' + pad(ad) + '°, antara 180° dengan 270°.' }
    ];
  }
  function pad(n) { n = ((Math.round(n) % 360) + 360) % 360; return (n < 10 ? '00' : n < 100 ? '0' : '') + n; }
  function diff(a, b) { var d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function toast(msg) { var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2200); }

  // ---------------- screens ----------------
  function show(id) {
    ['scrStart', 'scrHow', 'scrBoard', 'scrPlay', 'scrEnd'].forEach(function (s) { $(s).classList.toggle('hidden', s !== id); });
    window.scrollTo(0, 0);
  }
  document.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-go')); }); });
  $('btnHow').onclick = function () { show('scrHow'); };
  $('btnBoard').onclick = function () { renderBoard(); show('scrBoard'); };
  $('btnEndBoard').onclick = function () { renderBoard(); show('scrBoard'); };
  $('btnSound').onclick = function () {
    Sfx.setMuted(!Sfx.isMuted()); syncSound();
  };
  function syncSound() {
    var on = !Sfx.isMuted();
    $('btnSound').setAttribute('aria-pressed', on ? 'true' : 'false');
    $('btnSound').textContent = on ? 'Bunyi: Hidup' : 'Bunyi: Senyap';
    $('btnSound').setAttribute('aria-label', on ? 'Bunyi hidup. Tekan untuk senyap.' : 'Bunyi senyap. Tekan untuk hidupkan.');
  }
  syncSound();
  $('btnZoom').onclick = function () {
    var z = document.querySelector('.play').classList.toggle('zoomed');
    $('btnZoom').setAttribute('aria-pressed', z ? 'true' : 'false');
    $('btnZoom').textContent = z ? 'Kecilkan peta' : 'Besarkan peta';
  };

  // ---------------- leaderboard (device only) ----------------
  function loadBoard() { try { return JSON.parse(localStorage.getItem(BOARD_KEY) || '[]'); } catch (e) { return memBoard; } }
  function saveBoard(b) { memBoard = b; try { localStorage.setItem(BOARD_KEY, JSON.stringify(b)); } catch (e) { /* in-memory only */ } }
  function renderBoard() {
    var tb = $('boardTable').querySelector('tbody'); tb.innerHTML = '';
    var b = loadBoard();
    if (!b.length) { tb.innerHTML = '<tr><td colspan="5" class="muted">Belum ada skor. Jadilah pasukan pertama!</td></tr>'; return; }
    b.forEach(function (r, i) {
      var tr = document.createElement('tr');
      [i + 1, r.team, r.score, r.badges + '/5', r.date].forEach(function (v) { var td = document.createElement('td'); td.textContent = v; tr.appendChild(td); });
      tb.appendChild(tr);
    });
  }
  $('btnClearBoard').onclick = function () {
    if (window.confirm('Kosongkan semua skor dalam peranti ini?')) { saveBoard([]); renderBoard(); }
  };

  // ---------------- art ----------------
  (function heroArt() {
    var s = $('heroArt');
    el('path', { d: 'M30 40 L 250 30 L 270 220 L 40 230 Z', fill: '#F3E3B5', stroke: '#B89A3E', 'stroke-width': 3 }, s);
    el('path', { d: 'M60 190 C 100 150, 120 170, 150 120 S 210 90, 230 70', fill: 'none', stroke: '#C23A26', 'stroke-width': 4, 'stroke-dasharray': '10 8' }, s);
    el('path', { d: 'M222 58 l16 16 M238 58 l-16 16', stroke: '#C23A26', 'stroke-width': 6, 'stroke-linecap': 'round' }, s);
    drawDrone(s, 95, 90, 0.8);
    var na = el('g', { transform: 'translate(70,70)' }, s);
    el('path', { d: 'M0 -16 L 8 10 L 0 5 L -8 10 Z', fill: '#1B2541' }, na);
  })();
  function drawDrone(s, x, y, k) {
    var g = el('g', { transform: 'translate(' + x + ',' + y + ') scale(' + k + ')' }, s);
    el('line', { x1: -30, y1: -6, x2: -70, y2: -24, stroke: '#1B2541', 'stroke-width': 7 }, g);
    el('line', { x1: 30, y1: -6, x2: 70, y2: -24, stroke: '#1B2541', 'stroke-width': 7 }, g);
    el('ellipse', { cx: -74, cy: -28, rx: 40, ry: 9, fill: '#9FD7D5' }, g);
    el('ellipse', { cx: 74, cy: -28, rx: 40, ry: 9, fill: '#9FD7D5' }, g);
    el('rect', { x: -50, y: -24, width: 100, height: 58, rx: 26, fill: '#12908D' }, g);
    el('rect', { x: -36, y: -12, width: 72, height: 34, rx: 15, fill: '#fff' }, g);
    el('circle', { cx: -14, cy: 5, r: 7, fill: '#1B2541' }, g); el('circle', { cx: 14, cy: 5, r: 7, fill: '#1B2541' }, g);
    return g;
  }
  function drawChest(s, open) {
    s.innerHTML = '';
    el('rect', { x: 70, y: 100, width: 160, height: 80, rx: 10, fill: '#A0613A', stroke: '#5A3820', 'stroke-width': 4 }, s);
    el('rect', { x: 140, y: 120, width: 20, height: 26, rx: 4, fill: '#E4B323' }, s);
    if (open) {
      for (var i = 0; i < 9; i++) el('circle', { cx: 100 + (i % 5) * 25, cy: 96 - Math.floor(i / 5) * 18, r: 12, fill: '#E4B323', stroke: '#B8860B', 'stroke-width': 2 }, s);
      el('path', { d: 'M70 100 L 90 40 L 250 40 L 230 100 Z', fill: '#B87346', stroke: '#5A3820', 'stroke-width': 4 }, s);
    } else {
      el('path', { d: 'M70 100 C 70 60, 230 60, 230 100 Z', fill: '#B87346', stroke: '#5A3820', 'stroke-width': 4 }, s);
    }
  }

  // ---------------- game state ----------------
  var S, mapRefs, proto, timerId;
  var mapSvg = $('mapSvg'), dialSvg = $('dialSvg'), panel = $('panel');
  mapRefs = SeriBayu.drawMap(mapSvg);
  var guide = el('g', { 'class': 'guides' }, mapRefs.lines);
  var routeLayer = el('g', { 'class': 'route' }, mapRefs.lines);
  proto = Protractor(mapSvg, { r: 210, x: 860, y: 600, rot: 25, snapTo: [], onChange: onProto });
  proto.show(false);

  function newState() {
    return { team: ($('teamName').value || '').trim() || 'Pasukan Tanpa Nama', level: 0, q: 0, score: 0, coins: 0,
      firstTry: 0, totalQ: 0, start: Date.now(), levelStart: Date.now(), tries: 0, levelFirst: [0, 0, 0], pieces: 0, steps: {} };
  }
  $('btnStart').onclick = function () { Sfx.click(); S = newState(); startLevel(1); show('scrPlay'); tick(); };
  $('btnAgain').onclick = function () { $('cert').classList.add('hidden'); show('scrStart'); };
  $('btnCert').onclick = function () {
    $('certName').textContent = S.team; $('certScore').textContent = 'Skor: ' + S.score + ' • ' + new Date().toLocaleDateString('ms-MY');
    $('cert').classList.remove('hidden'); setTimeout(function () { window.print(); }, 100);
  };
  function tick() {
    clearInterval(timerId);
    timerId = setInterval(function () {
      if (!S || $('scrPlay').classList.contains('hidden')) return;
      var s = Math.floor((Date.now() - S.start) / 1000);
      $('hudTime').textContent = Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
    }, 500);
  }
  function hud() {
    $('hudScore').textContent = S.score; $('hudCoins').textContent = S.coins;
    var total = 6 + 6 + 5, done = (S.level === 1 ? 0 : S.level === 2 ? 6 : 12) + S.q;
    $('hudBar').style.width = Math.round(100 * done / total) + '%';
  }
  var LEVELS = { 1: 'Pedoman Arah', 2: 'Jejak Harta', 3: 'Navigator Juara' };
  function startLevel(n) {
    S.level = n; S.q = 0; S.levelStart = Date.now();
    $('hudLevel').textContent = 'Tahap ' + n; $('hudTitle').textContent = LEVELS[n];
    S.items = n === 1 ? shuffle(DIRS).slice(0, 6) : n === 2 ? ROUTE : L3();
    var useDial = n === 1;
    dialSvg.classList.toggle('hidden', !useDial); mapSvg.classList.toggle('hidden', useDial);
    $('btnZoom').classList.toggle('hidden', useDial);
    if (n === 2) { while (routeLayer.firstChild) routeLayer.removeChild(routeLayer.firstChild); }
    proto.show(n === 2);
    renderQ();
  }

  // ---------------- level 1: dial ----------------
  var dial = null;
  function buildDial() {
    dialSvg.innerHTML = '';
    var c = 300, r = 250, g = el('g', { transform: 'translate(300,300)' }, dialSvg);
    el('circle', { r: r, fill: '#fff', stroke: '#D9DFE7', 'stroke-width': 4 }, g);
    for (var d = 0; d < 360; d += 5) {
      var p1 = vec(d, r), p2 = vec(d, r - (d % 45 === 0 ? 30 : d % 15 === 0 ? 18 : 10));
      el('line', { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, stroke: d % 45 === 0 ? '#1B2541' : '#9AA3AE', 'stroke-width': d % 45 === 0 ? 4 : 2 }, g);
    }
    var t = el('text', { x: 0, y: -r - 14, 'text-anchor': 'middle', 'font-size': 30, 'font-weight': 700, fill: '#1B2541' }, g); t.textContent = 'U';
    var arc = el('path', { fill: '#E07B26', 'fill-opacity': 0.18, stroke: '#E07B26', 'stroke-width': 4 }, g);
    var needle = el('g', {}, g);
    el('path', { d: 'M0 -215 L 16 0 L 0 18 L -16 0 Z', fill: '#C23A26' }, needle);
    el('circle', { r: 14, fill: '#1B2541' }, g);
    var hit = el('circle', { r: r, fill: 'transparent', tabindex: '0', role: 'slider', 'aria-valuemin': 0, 'aria-valuemax': 355,
      'aria-label': 'Jarum pedoman. Seret atau gunakan kekunci anak panah.' }, g);
    var val = 0, down = false;
    function setVal(v) {
      val = ((Math.round(v / 5) * 5) % 360 + 360) % 360;
      needle.setAttribute('transform', 'rotate(' + val + ')');
      var e = vec(val, 120), large = val > 180 ? 1 : 0;
      arc.setAttribute('d', val === 0 ? '' : 'M0 0 L0 -120 A120 120 0 ' + large + ' 1 ' + e.x + ' ' + e.y + ' Z');
      hit.setAttribute('aria-valuenow', val);
      var ro = document.getElementById('dialRead'); if (ro) ro.textContent = pad(val) + '°';
    }
    function fromEvt(evt) {
      var p = SvgUtil.svgPoint(dialSvg, evt);
      setVal(Math.atan2(p.x - c, -(p.y - c)) * 180 / Math.PI);
    }
    hit.addEventListener('pointerdown', function (e) { down = true; e.preventDefault(); try { hit.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } fromEvt(e); });
    hit.addEventListener('pointermove', function (e) { if (down) fromEvt(e); });
    hit.addEventListener('pointerup', function () { down = false; });
    hit.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { setVal(val + 5); e.preventDefault(); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { setVal(val - 5); e.preventDefault(); }
    });
    setVal(0);
    return { get: function () { return val; }, set: setVal };
  }

  // ---------------- map helpers ----------------
  function clearMarks() {
    for (var k in mapRefs.marks) { mapRefs.marks[k].setAttribute('class', 'mark'); mapRefs.marks[k].onclick = null; mapRefs.marks[k].onkeydown = null; mapRefs.marks[k].setAttribute('tabindex', '-1'); }
    while (guide.firstChild) guide.removeChild(guide.firstChild);
  }
  function drawGuide(kind, from, to) {
    var a = P[from], b = P[to], id = 'g-' + kind;
    var old = guide.querySelector('#' + id); if (old) { old.remove(); return false; }
    if (kind === 'ab') el('line', { id: id, x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: '#1B2541', 'stroke-width': 2.2 }, guide);
    if (kind === 'north') el('line', { id: id, x1: a.x, y1: a.y + 60, x2: a.x, y2: a.y - 260, stroke: '#1B2541', 'stroke-width': 2.2, 'stroke-dasharray': '9 7' }, guide);
    return true;
  }
  function onProto(st) {
    if (!S || S.level !== 2 || !S.cur) return;
    var a = P[S.cur[0]];
    var centred = Math.hypot(st.x - a.x, st.y - a.y) < 1;
    S.steps.s4 = centred && st.rot === 0;
    updateSteps();
  }
  function updateSteps() {
    var ul = document.getElementById('steps'); if (!ul) return;
    var flags = [true, !!S.steps.s2, !!S.steps.s3, !!S.steps.s4, !!S.steps.s5];
    Array.prototype.forEach.call(ul.children, function (li, i) { li.classList.toggle('done', flags[i]); });
  }

  // ---------------- render questions ----------------
  function renderQ() {
    hud(); S.tries = 0; clearMarks();
    if (S.q >= S.items.length) return levelDone();
    var it = S.items[S.q];
    if (S.level === 1) {
      if (!dial) dial = buildDial(); dial.set(0);
      panel.innerHTML = '<h3>Soalan ' + (S.q + 1) + ' / 6</h3><p>Seret jarum pedoman ke arah</p>' +
        '<p class="clue"><strong>' + it[0] + ' (' + it[1] + ')</strong></p>' +
        '<div class="dial-readout" id="dialRead">000°</div>' +
        '<button class="btn" id="btnOk">Sahkan</button><div id="fb"></div>';
      $('btnOk').onclick = function () { check(dial.get(), it[2], 0, 'Bearing ' + it[0] + ' ialah ' + pad(it[2]) + '°.'); };
      return;
    }
    if (S.level === 2) {
      var from = it[0], to = it[1]; S.cur = it; S.steps = {};
      mapRefs.marks[from].setAttribute('class', 'mark from'); mapRefs.marks[to].setAttribute('class', 'mark to');
      proto.set({ x: 870, y: 590, rot: [20, -25, 35, -15, 28, -30][S.q] });
      proto.show(true);
      // the protractor only snaps onto this leg's starting point
      proto.el.ownerSVGElement.appendChild(proto.el);
      snapPoint = { x: P[from].x, y: P[from].y };
      panel.innerHTML = '<h3>Laluan ' + (S.q + 1) + ' / 6</h3>' +
        '<p>Ukur <strong>bearing ' + to + ' (' + P[to].name.toLowerCase() + ')</strong> dari <strong>' + from + ' (' + P[from].name.toLowerCase() + ')</strong>.</p>' +
        '<p class="clue">Petunjuk: ' + it[2] + '</p>' +
        '<ul class="steps" id="steps">' +
        '<li class="done"><span class="n">1</span>Kenal pasti titik ' + from + ' dan ' + to + '</li>' +
        '<li><span class="n">2</span>Sambungkan ' + from + ' ke ' + to + '</li>' +
        '<li><span class="n">3</span>Lukis garis utara di ' + from + '</li>' +
        '<li><span class="n">4</span>Letak jangka sudut: pusat di ' + from + ', 0° di garis utara</li>' +
        '<li><span class="n">5</span>Baca ikut arah jam dan taip tiga digit</li></ul>' +
        '<div class="tools"><button class="iconbtn" id="tAB">Garis ' + from + to + '</button>' +
        '<button class="iconbtn" id="tN">Garis utara</button>' +
        '<button class="iconbtn" id="tP">Letak jangka sudut di ' + from + '</button></div>' +
        '<div class="answer"><label for="ans" class="sr-only">Bearing dalam tiga digit</label>' +
        '<input id="ans" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" placeholder="000"><span class="deg">°</span>' +
        '<button class="btn" id="btnOk">Semak</button></div><div id="fb"></div>';
      $('tAB').onclick = function () { S.steps.s2 = drawGuide('ab', from, to); updateSteps(); };
      $('tN').onclick = function () { S.steps.s3 = drawGuide('north', from, to); updateSteps(); };
      $('tP').onclick = function () { proto.set({ x: P[from].x, y: P[from].y }); toast('Putar pemegang oren sehingga 0° di atas garis utara.'); };
      wireAnswer(function (v) { return check(v, bearing(from, to), 3, 'Bearing ' + to + ' dari ' + from + ' ialah ' + pad(bearing(from, to)) + '°.', from, to); });
      return;
    }
    // level 3
    var t = it.type;
    panel.innerHTML = '<h3>Cabaran ' + (S.q + 1) + ' / 5</h3><p>' + it.q + '</p>' + (t === 'input' ?
      '<div class="answer"><label for="ans" class="sr-only">Jawapan dalam tiga digit</label><input id="ans" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" placeholder="000"><span class="deg">°</span><button class="btn" id="btnOk">Semak</button></div>' :
      t === 'mcq' ? '<div class="choices" id="choices"></div>' : '<p class="muted">Ketik huruf lokasi pada peta.</p>') + '<div id="fb"></div>';
    if (t === 'input') wireAnswer(function (v) { return check(v, it.ans, it.tol, it.explain); });
    if (t === 'mcq') {
      var order = shuffle(it.opts.map(function (o, i) { return i; }));
      order.forEach(function (i) {
        var b = document.createElement('button'); b.textContent = it.opts[i];
        b.onclick = function () { var ok = check(i === it.ans ? 1 : 0, 1, 0, it.explain); b.classList.add(ok ? 'ok' : 'no'); };
        $('choices').appendChild(b);
      });
    }
    if (t === 'pick') {
      if (it.from) mapRefs.marks[it.from].setAttribute('class', 'mark from');
      Object.keys(P).forEach(function (k) {
        if (k === it.from) return;
        var m = mapRefs.marks[k]; m.setAttribute('class', 'mark pick'); m.setAttribute('tabindex', '0');
        var go = function () { check(k === it.ans ? 1 : 0, 1, 0, it.explain); };
        m.onclick = go; m.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
      });
    }
  }
  var snapPoint = null;
  // snap the protractor to the active starting point only
  mapSvg.addEventListener('pointerup', function () {
    if (!S || S.level !== 2 || !snapPoint) return;
    var st = proto.get();
    if (Math.hypot(st.x - snapPoint.x, st.y - snapPoint.y) < 26) proto.set({ x: snapPoint.x, y: snapPoint.y });
  });
  function wireAnswer(fn) {
    var inp = $('ans');
    var go = function () {
      var raw = inp.value.trim();
      if (!/^\d{3}$/.test(raw)) { fb('info', 'Tulis jawapan dalam <strong>tiga digit</strong>, contohnya 045 atau 300.'); inp.focus(); return; }
      var v = parseInt(raw, 10);
      if (v >= 360) { fb('info', 'Nilai bearing mestilah antara 000° hingga 359°.'); return; }
      fn(v);
    };
    $('btnOk').onclick = go;
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    inp.focus({ preventScroll: true });
  }
  function fb(kind, html) { var f = $('fb'); if (f) f.innerHTML = '<div class="feedback ' + kind + '">' + html + '</div>'; }
  function hint(v, correct, from) {
    if (diff(v, (360 - correct) % 360) <= 4 && diff(v, correct) > 4) return 'Adakah anda mengukur <strong>lawan arah jam</strong>? Bearing sentiasa diukur mengikut arah putaran jam.';
    if (diff(v, (correct + 180) % 360) <= 4) return 'Bacaan anda berbeza 180°. Pastikan pusat jangka sudut di titik asal <strong>' + (from || '') + '</strong>, bukan di titik destinasi.';
    if (diff(v, (correct + 270) % 360) <= 4 || diff(v, (correct + 90) % 360) <= 4) return 'Adakah anda mula mengukur dari timur atau barat? Mula dari <strong>garis utara</strong>.';
    return 'Semak semula: garis 0° jangka sudut mesti berada di atas garis utara, kemudian baca mengikut arah jam.';
  }

  // ---------------- checking and scoring ----------------
  var POINTS = { 1: 100, 2: 200, 3: 150 };
  function check(v, correct, tol, explain, from, to) {
    var ok = diff(v, correct) <= tol;
    S.tries++;
    if (ok) {
      var first = S.tries === 1, pts = first ? POINTS[S.level] : POINTS[S.level] / 2;
      if (S.level === 2 && diff(v, correct) === 0) pts += 50;
      S.score += pts; if (first) { S.coins++; S.firstTry++; S.levelFirst[S.level - 1]++; Sfx.coin(); } else Sfx.ok();
      S.totalQ++;
      if (S.level === 2) {
        S.steps.s5 = true; updateSteps(); S.pieces++;
        el('line', { x1: P[from].x, y1: P[from].y, x2: P[to].x, y2: P[to].y, stroke: '#12908D', 'stroke-width': 5, 'stroke-dasharray': '14 8', 'stroke-linecap': 'round' }, routeLayer);
      }
      fb('ok', '<strong>Tepat!</strong> +' + pts + ' markah' + (first ? ' dan 1 syiling emas' : '') + '. ' + explain +
        (S.level === 2 ? '<br>Kepingan peta ' + S.pieces + '/6 ditemui!' : ''));
      next();
      return true;
    }
    Sfx.no();
    if (S.tries >= 2) {
      S.totalQ++;
      fb('no', '<strong>Belum tepat.</strong> ' + explain + ' Teruskan ke soalan seterusnya.');
      next();
    } else {
      fb('no', '<strong>Cuba sekali lagi.</strong> ' + (S.level === 2 ? hint(v, correct, from) : S.level === 1 ? 'Ingat: nilai bearing bertambah mengikut arah jam dari utara (000°).' : 'Ingat: bearing balik = bearing asal ± 180°.'));
    }
    hud();
    return false;
  }
  function next() {
    hud();
    var btn = document.createElement('button'); btn.className = 'btn orange'; btn.textContent = 'Seterusnya';
    btn.style.marginTop = '10px';
    var okBtn = $('btnOk'); if (okBtn) okBtn.disabled = true;
    var ch = $('choices'); if (ch) Array.prototype.forEach.call(ch.children, function (b) { b.disabled = true; });
    for (var k in mapRefs.marks) mapRefs.marks[k].onclick = null;
    btn.onclick = function () { Sfx.click(); S.q++; renderQ(); };
    $('fb').appendChild(btn); btn.focus({ preventScroll: true });
  }
  var TARGET = { 1: 90, 2: 420, 3: 200 };
  function levelDone() {
    var secs = Math.round((Date.now() - S.levelStart) / 1000), bonus = Math.max(0, TARGET[S.level] - secs) * 2;
    S.score += bonus; hud(); Sfx.win();
    var n = S.level;
    panel.innerHTML = '<h3>Tahap ' + n + ' selesai!</h3><p>Masa: ' + secs + ' saat • Bonus masa: +' + bonus + '</p>' +
      '<p>Jawapan tepat pada cubaan pertama: <strong>' + S.levelFirst[n - 1] + ' / ' + S.items.length + '</strong></p>' +
      (n === 2 ? '<p>Keenam-enam kepingan peta telah dicantumkan. Laluan misi kini lengkap di peta!</p>' : '') +
      '<button class="btn" id="btnNext">' + (n < 3 ? 'Teruskan ke Tahap ' + (n + 1) : 'Buka peti harta karun') + '</button>';
    proto.show(false);
    $('btnNext').onclick = function () { if (n < 3) startLevel(n + 1); else finish(); };
    $('btnNext').focus({ preventScroll: true });
  }
  function finish() {
    var total = Math.round((Date.now() - S.start) / 1000);
    var badges = [
      ['Navigator Muda', 'Selesai Tahap 1', true],
      ['Pakar Jangka Sudut', 'Tahap 2: sekurang-kurangnya 5 tepat pada cubaan pertama', S.levelFirst[1] >= 5],
      ['Juara Harta Karun', 'Selesai Tahap 3', true],
      ['Tepat Sempurna', 'Semua jawapan tepat pada cubaan pertama', S.firstTry === 17],
      ['Pantas Kilat', 'Selesai dalam masa kurang 10 minit', total < 600]
    ];
    var got = badges.filter(function (b) { return b[2]; }).length;
    drawChest($('chestArt'), true);
    $('endTitle').textContent = 'Tahniah, ' + S.team + '!';
    $('endText').textContent = 'Peti harta karun Seri Bayu telah dibuka. Anda mengumpul ' + S.coins + ' syiling emas dalam ' +
      Math.floor(total / 60) + ' minit ' + (total % 60) + ' saat.';
    $('endScore').textContent = S.score;
    var wrap = $('endBadges'); wrap.innerHTML = '';
    badges.forEach(function (b, i) {
      var d = document.createElement('div'); d.className = 'badge' + (b[2] ? '' : ' off');
      var colors = ['#12908D', '#2872B9', '#E4B323', '#6653A3', '#C9601A'];
      d.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="28" r="22" fill="' + (b[2] ? colors[i] : '#C9CED6') + '"/>' +
        '<path d="M20 46 l-6 16 l10 -5 l6 8 l2 -17 M44 46 l6 16 l-10 -5 l-6 8 l-2 -17" fill="' + (b[2] ? colors[i] : '#C9CED6') + '"/>' +
        '<path d="M32 14 l4 9 l10 1 l-7 7 l2 10 l-9 -5 l-9 5 l2 -10 l-7 -7 l10 -1 z" fill="#fff"/></svg>' +
        '<b>' + b[0] + '</b><span class="muted" style="font-size:.75em">' + b[1] + '</span>';
      wrap.appendChild(d);
    });
    var board = loadBoard();
    board.push({ team: S.team, score: S.score, badges: got, date: new Date().toLocaleDateString('ms-MY') });
    board.sort(function (a, b) { return b.score - a.score; });
    saveBoard(board.slice(0, 10));
    show('scrEnd');
  }
})();
