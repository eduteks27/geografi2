/* Kuiz pantas: anggar dan ukur bearing (G2-U1-I01). Static, offline; results stay on this device. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var el = SvgUtil.el, vec = SvgUtil.vec;
  var N = 10, T_EST = 15, T_MEAS = 60, BEST_KEY = 'dimensi_g2u1i01_terbaik';
  var LETTERS = ['P', 'Q', 'R', 'S', 'K', 'L', 'M', 'N', 'X', 'Y'];
  var O = { x: 300, y: 300 };
  var Q, qi, score, phase, timer, tLeft, proto, dia = $('dia'), panel = $('panel');

  function pad(n) { n = ((Math.round(n) % 360) + 360) % 360; return (n < 10 ? '00' : n < 100 ? '0' : '') + n; }
  function diff(a, b) { var d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function show(id) { ['scrStart', 'scrQuiz', 'scrResult'].forEach(function (s) { $(s).classList.toggle('hidden', s !== id); }); window.scrollTo(0, 0); }
  function getBest() { try { return JSON.parse(localStorage.getItem(BEST_KEY) || 'null'); } catch (e) { return null; } }
  function setBest(v) { try { localStorage.setItem(BEST_KEY, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  (function () { var b = getBest(); if (b) $('best').textContent = 'Skor terbaik dalam peranti ini: ' + b.score + '/30 (' + b.date + ')'; })();

  function syncSound() { var on = !Sfx.isMuted(); $('btnSound').textContent = on ? 'Bunyi: Hidup' : 'Bunyi: Senyap'; $('btnSound').setAttribute('aria-pressed', on ? 'true' : 'false'); }
  $('btnSound').onclick = function () { Sfx.setMuted(!Sfx.isMuted()); syncSound(); }; syncSound();

  // bearings spread around the circle, never too close to the eight main directions
  function makeSet() {
    var out = [], sectors = shuffle([0, 1, 2, 3, 4, 5, 6, 7]).concat(shuffle([0, 1, 2, 3, 4, 5, 6, 7])).slice(0, N);
    sectors.forEach(function (s, i) {
      var b;
      do { b = s * 45 + 7 + Math.floor(Math.random() * 31); } while (out.some(function (o) { return diff(o.b, b) < 12; }));
      out.push({ b: b % 360, L: LETTERS[i] });
    });
    // estimation options: correct, ±45°, and the mirror value that an anticlockwise reading gives
    out.forEach(function (q) {
      var c = Math.round(q.b / 5) * 5, cand = [c, c + 45, c - 45, 360 - c, c + 90, c + 180];
      var opts = [];
      cand.forEach(function (v) { v = ((v % 360) + 360) % 360; if (opts.length < 4 && opts.every(function (o) { return diff(o, v) >= 25; })) opts.push(v); });
      q.opts = shuffle(opts); q.correctOpt = c % 360;
    });
    return out;
  }

  function drawDiagram(q, reveal, given) {
    dia.innerHTML = '';
    var g = el('g', {}, dia);
    el('rect', { x: 0, y: 0, width: 600, height: 600, fill: '#FBFAF4', rx: 18 }, g);
    el('line', { x1: 300, y1: 560, x2: 300, y2: 40, stroke: '#1B2541', 'stroke-width': 2.5 }, g);
    el('line', { x1: 40, y1: 300, x2: 560, y2: 300, stroke: '#1B2541', 'stroke-width': 2.5 }, g);
    [['U', 300, 30], ['T', 578, 307], ['S', 300, 592], ['B', 22, 307]].forEach(function (a) {
      var t = el('text', { x: a[1], y: a[2], 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: '#1B2541' }, g); t.textContent = a[0];
    });
    var e = vec(q.b, 230);
    el('line', { x1: O.x, y1: O.y, x2: O.x + e.x, y2: O.y + e.y, stroke: '#C23A26', 'stroke-width': 3.5 }, g);
    el('circle', { cx: O.x + e.x, cy: O.y + e.y, r: 9, fill: '#C23A26', stroke: '#fff', 'stroke-width': 3 }, g);
    var lp = vec(q.b, 262);
    var tl = el('text', { x: O.x + lp.x, y: O.y + lp.y + 9, 'text-anchor': 'middle', 'font-size': 28, 'font-weight': 700, fill: '#C23A26' }, g); tl.textContent = q.L;
    el('circle', { cx: O.x, cy: O.y, r: 8, fill: '#1B2541', stroke: '#fff', 'stroke-width': 3 }, g);
    var to = el('text', { x: O.x - 24, y: O.y + 30, 'font-size': 24, 'font-weight': 700, fill: '#1B2541' }, g); to.textContent = 'O';
    if (reveal) {
      var r = 90, end = vec(q.b, r), large = q.b > 180 ? 1 : 0;
      el('path', { d: 'M300 300 L300 ' + (300 - r) + ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + (300 + end.x) + ' ' + (300 + end.y) + ' Z', fill: '#E07B26', 'fill-opacity': .2, stroke: '#E07B26', 'stroke-width': 4 }, g);
      var lab = vec(q.b / 2, 125);
      var t2 = el('text', { x: 300 + lab.x, y: 300 + lab.y + 8, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: '#C9601A' }, g); t2.textContent = pad(q.b) + '°';
      if (given !== null && given !== undefined && diff(given, q.b) > 2) {
        var gv = vec(given, 230);
        el('line', { x1: 300, y1: 300, x2: 300 + gv.x, y2: 300 + gv.y, stroke: '#6653A3', 'stroke-width': 3, 'stroke-dasharray': '8 6' }, g);
      }
    }
  }

  $('btnStart').onclick = function () { Sfx.click(); Q = makeSet(); qi = 0; score = 0; Q.forEach(function (q) { q.est = null; q.meas = null; q.pts = 0; q.estOk = false; }); show('scrQuiz'); ask(); };
  $('btnRetry').onclick = function () { show('scrStart'); };
  $('btnPrint').onclick = function () { window.print(); };

  function startTimer(sec, onEnd) {
    clearInterval(timer); tLeft = sec; var bar = $('timerBar');
    bar.style.width = '100%'; bar.classList.remove('warn');
    timer = setInterval(function () {
      tLeft -= 0.1; bar.style.width = Math.max(0, 100 * tLeft / sec) + '%';
      if (tLeft < sec * 0.3) bar.classList.add('warn');
      if (tLeft <= 0) { clearInterval(timer); onEnd(); }
    }, 100);
  }

  function ask() {
    if (qi >= N) return results();
    var q = Q[qi]; phase = 1;
    $('qNum').textContent = 'Soalan ' + (qi + 1) + ' / ' + N; $('qPhase').textContent = 'Langkah 1: Anggar'; $('qScore').textContent = score;
    drawDiagram(q, false);
    if (proto) proto.show(false);
    panel.innerHTML = '<h3>Anggarkan bearing ' + q.L + ' dari O.</h3><p class="muted">Pilih nilai yang paling hampir.</p><div class="choices" id="choices"></div><div id="fb"></div>';
    q.opts.forEach(function (v) {
      var b = document.createElement('button'); b.textContent = pad(v) + '°';
      b.onclick = function () { estimate(v, b); };
      $('choices').appendChild(b);
    });
    startTimer(T_EST, function () { estimate(null, null); });
  }
  function estimate(v, btn) {
    clearInterval(timer);
    var q = Q[qi]; q.est = v; q.estOk = v !== null && diff(v, q.correctOpt) === 0;
    Array.prototype.forEach.call($('choices').children, function (b) {
      b.disabled = true; if (b.textContent === pad(q.correctOpt) + '°') b.classList.add('ok');
    });
    if (btn && !q.estOk) btn.classList.add('no');
    if (q.estOk) { score += 1; Sfx.ok(); } else Sfx.no();
    $('qScore').textContent = score;
    var msg = v === null ? 'Masa tamat.' : q.estOk ? 'Anggaran yang baik!' : 'Anggaran belum tepat.';
    if (v !== null && !q.estOk && diff(v, 360 - q.correctOpt) === 0) msg += ' Anda mungkin membaca lawan arah jam.';
    $('fb').innerHTML = '<div class="feedback ' + (q.estOk ? 'ok' : 'no') + '">' + msg + ' Sekarang, ukur dengan jangka sudut.</div>';
    var b = document.createElement('button'); b.className = 'btn orange'; b.textContent = 'Langkah 2: Ukur'; b.style.marginTop = '10px';
    b.onclick = measure; $('fb').appendChild(b); b.focus({ preventScroll: true });
  }
  function measure() {
    var q = Q[qi]; phase = 2; $('qPhase').textContent = 'Langkah 2: Ukur';
    if (!proto) proto = Protractor(dia, { r: 230, x: 300, y: 300, rot: 0, snapTo: [O] });
    proto.set({ x: 420, y: 380, rot: [15, -20, 30, -10, 25][qi % 5] }); proto.show(true);
    dia.appendChild(proto.el);
    panel.innerHTML = '<h3>Ukur bearing ' + q.L + ' dari O.</h3>' +
      '<ol class="small"><li>Seret jangka sudut supaya pusatnya tepat di O.</li><li>Putar pemegang oren sehingga 0° berada di atas garis utara.</li><li>Baca ikut arah jam dan taip jawapan dalam tiga digit.</li></ol>' +
      '<div class="tools"><button class="iconbtn" id="tSnap">Letak di O</button><button class="iconbtn" id="tAlign">Tetapkan 0° ke utara</button></div>' +
      '<div class="answer"><label for="ans" class="sr-only">Bearing dalam tiga digit</label><input id="ans" inputmode="numeric" pattern="[0-9]*" maxlength="3" placeholder="000" autocomplete="off"><span class="deg">°</span><button class="btn" id="btnOk">Hantar</button></div><div id="fb"></div>';
    $('tSnap').onclick = function () { proto.set({ x: O.x, y: O.y }); };
    $('tAlign').onclick = function () { proto.set({ rot: 0 }); };
    var go = function () {
      var raw = $('ans').value.trim();
      if (!/^\d{3}$/.test(raw) || parseInt(raw, 10) > 359) { $('fb').innerHTML = '<div class="feedback info">Taip nilai antara 000 hingga 359 dalam <strong>tiga digit</strong>.</div>'; return; }
      submit(parseInt(raw, 10));
    };
    $('btnOk').onclick = go; $('ans').addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    $('ans').focus({ preventScroll: true });
    startTimer(T_MEAS, function () { submit(null); });
  }
  function submit(v) {
    clearInterval(timer);
    var q = Q[qi]; q.meas = v;
    var d = v === null ? 999 : diff(v, q.b);
    q.pts = d <= 2 ? 2 : d <= 5 ? 1 : 0; score += q.pts; $('qScore').textContent = score;
    if (q.pts) Sfx.ok(); else Sfx.no();
    proto.show(false); drawDiagram(q, true, v);
    var msg = v === null ? 'Masa tamat.' : q.pts === 2 ? 'Tepat!' : q.pts === 1 ? 'Hampir tepat.' : 'Belum tepat.';
    if (v !== null && q.pts === 0) {
      if (diff(v, 360 - q.b) <= 5) msg += ' Anda mungkin mengukur lawan arah jam.';
      else if (diff(v, q.b + 180) <= 5) msg += ' Bacaan berbeza 180°: semak skala yang dibaca.';
      else msg += ' Pastikan 0° berada di atas garis utara.';
    }
    $('fb').innerHTML = '<div class="feedback ' + (q.pts ? 'ok' : 'no') + '">' + msg + ' Bearing ' + q.L + ' dari O ialah <strong>' + pad(q.b) + '°</strong>. +' + q.pts + ' markah.</div>';
    $('btnOk').disabled = true;
    var b = document.createElement('button'); b.className = 'btn orange'; b.style.marginTop = '10px';
    b.textContent = qi + 1 < N ? 'Soalan seterusnya' : 'Lihat keputusan';
    b.onclick = function () { qi++; ask(); }; $('fb').appendChild(b); b.focus({ preventScroll: true });
  }
  function results() {
    clearInterval(timer); Sfx.win();
    var name = $('stuName').value.trim() || 'Murid', kelas = $('stuClass').value.trim();
    var pct = Math.round(100 * score / (N * 3));
    $('resWho').textContent = name + (kelas ? ' • ' + kelas : '') + ' • ' + new Date().toLocaleString('ms-MY');
    $('resScore').textContent = score + ' / ' + (N * 3) + '  (' + pct + '%)';
    $('resBand').textContent = pct >= 85 ? 'Cemerlang! Anda sudah menguasai bearing sudutan.' : pct >= 65 ? 'Baik. Teruskan berlatih untuk lebih tepat.' :
      pct >= 40 ? 'Memuaskan. Ulang kaji lima langkah mengukur bearing.' : 'Perlu bimbingan. Tonton semula video G2-U1-V01 dan cuba lagi.';
    var tb = $('resTable').querySelector('tbody'); tb.innerHTML = '';
    Q.forEach(function (q, i) {
      var tr = document.createElement('tr');
      tr.innerHTML = '<td>' + (i + 1) + ' (' + q.L + ')</td><td>' + pad(q.b) + '°</td><td>' + (q.est === null ? '–' : pad(q.est) + '°') + ' <span class="' + (q.estOk ? 'tick">betul' : 'cross">salah') + '</span></td><td>' +
        (q.meas === null ? '–' : pad(q.meas) + '°') + '</td><td>' + ((q.estOk ? 1 : 0) + q.pts) + ' / 3</td>';
      tb.appendChild(tr);
    });
    var best = getBest();
    if (!best || score > best.score) setBest({ score: score, date: new Date().toLocaleDateString('ms-MY') });
    show('scrResult');
  }
})();
