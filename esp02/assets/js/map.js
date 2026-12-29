/* Peta misi Kampung Seri Bayu (vector, drawn in code; no image files needed). viewBox 0 0 1000 720, north up. */
(function (global) {
  'use strict';
  var el = SvgUtil.el;
  var PLACES = {
    A: { x: 420, y: 430, name: 'Sekolah', icon: 'school' },
    B: { x: 880, y: 395, name: 'Jeti', icon: 'jetty' },
    C: { x: 470, y: 690, name: 'Stesen kereta api', icon: 'station' },
    D: { x: 280, y: 500, name: 'Puncak bukit', icon: 'peak' },
    E: { x: 640, y: 190, name: 'Menara telekomunikasi', icon: 'tower' },
    F: { x: 760, y: 665, name: 'Tokong', icon: 'temple' }
  };
  function bearing(from, to) {
    var a = PLACES[from], b = PLACES[to];
    var deg = Math.atan2(b.x - a.x, -(b.y - a.y)) * 180 / Math.PI;
    return Math.round((deg + 360) % 360);
  }
  function txt(parent, x, y, s, size, attrs) {
    var a = { x: x, y: y, 'font-size': size || 14, fill: '#3B4556', 'text-anchor': 'middle' };
    for (var k in (attrs || {})) a[k] = attrs[k];
    var t = el('text', a, parent); t.textContent = s; return t;
  }
  function pattern(defs, id, draw, w, h, bg) {
    var p = el('pattern', { id: id, width: w, height: h, patternUnits: 'userSpaceOnUse' }, defs);
    el('rect', { width: w, height: h, fill: bg }, p); draw(p); return p;
  }
  function drawMap(svg) {
    var defs = el('defs', {}, svg);
    pattern(defs, 'pPadi', function (p) {
      el('path', { d: 'M4 14 l3 -8 M8 14 l0 -9 M12 14 l-3 -8', stroke: '#B89A3E', 'stroke-width': 1.3, fill: 'none' }, p);
    }, 18, 18, '#F3E7B9');
    pattern(defs, 'pGetah', function (p) {
      el('circle', { cx: 9, cy: 7, r: 4, fill: '#9CCB8F' }, p); el('line', { x1: 9, y1: 11, x2: 9, y2: 15, stroke: '#6B8F5E', 'stroke-width': 1.5 }, p);
    }, 20, 20, '#E3F1DC');
    pattern(defs, 'pSawit', function (p) {
      el('path', { d: 'M10 14 l0 -6 M10 8 l-5 -2 M10 8 l5 -2 M10 8 l-3 -5 M10 8 l3 -5', stroke: '#4F8A4A', 'stroke-width': 1.4, fill: 'none' }, p);
    }, 20, 20, '#DCEBD4');
    pattern(defs, 'pHutan', function (p) {
      el('circle', { cx: 10, cy: 10, r: 6, fill: 'none', stroke: '#5E9C5A', 'stroke-width': 1.5 }, p);
    }, 22, 22, '#CFE6C8');
    var g = el('g', { 'class': 'map' }, svg);
    el('rect', { x: 0, y: 0, width: 1000, height: 720, fill: '#FBF8EE' }, g);
    // sea and beach
    el('path', { d: 'M905 0 C 890 160, 925 330, 900 470 C 880 590, 915 660, 905 720 L 1000 720 L 1000 0 Z', fill: '#F3E3B5' }, g);
    el('path', { d: 'M940 0 C 925 160, 955 330, 935 470 C 915 590, 950 660, 940 720 L 1000 720 L 1000 0 Z', fill: '#BFDDF0' }, g);
    txt(g, 975, 300, 'Laut', 15, { fill: '#2C6E99', 'font-style': 'italic', transform: 'rotate(-90 975 300)' });
    // forest reserve with hill (Bukit Lawang 362 m)
    el('ellipse', { cx: 170, cy: 130, rx: 160, ry: 115, fill: 'url(#pHutan)' }, g);
    [60, 40, 22].forEach(function (k, i) {
      el('ellipse', { cx: 175, cy: 125, rx: k * 2.1, ry: k * 1.5, fill: 'none', stroke: '#A0613A', 'stroke-width': 1.6 }, g);
    });
    el('path', { d: 'M175 112 l7 12 h-14 z', fill: '#2B2B2B' }, g); txt(g, 175, 104, '362', 12);
    txt(g, 175, 215, 'Hutan Simpan Bukit Lawang', 13, { 'font-style': 'italic' });
    // padi around E
    el('path', { d: 'M520 90 L 790 90 L 800 280 L 515 285 Z', fill: 'url(#pPadi)' }, g);
    txt(g, 700, 270, 'Sawah padi', 13, { 'font-style': 'italic' });
    // rubber and oil palm
    el('path', { d: 'M40 330 L 230 320 L 235 610 L 45 620 Z', fill: 'url(#pSawit)' }, g);
    txt(g, 135, 640, 'Ladang kelapa sawit', 13, { 'font-style': 'italic' });
    el('path', { d: 'M520 470 L 690 460 L 700 600 L 525 610 Z', fill: 'url(#pGetah)' }, g);
    txt(g, 610, 625, 'Ladang getah', 13, { 'font-style': 'italic' });
    // hill D (146 m)
    [70, 48, 26].forEach(function (k) { el('ellipse', { cx: 280, cy: 505, rx: k * 1.4, ry: k, fill: 'none', stroke: '#A0613A', 'stroke-width': 1.6 }, g); });
    txt(g, 300, 470, '146', 12);
    // river
    el('path', { d: 'M330 0 C 330 120, 380 230, 470 300 C 560 360, 700 330, 800 340 C 860 345, 900 360, 940 352', fill: 'none', stroke: '#7FB6DE', 'stroke-width': 9, 'stroke-linecap': 'round' }, g);
    txt(g, 560, 333, 'Sungai Bayu', 13, { fill: '#2C6E99', 'font-style': 'italic' });
    // roads
    el('path', { d: 'M0 470 C 200 460, 330 440, 420 418 C 560 385, 720 410, 900 398', fill: 'none', stroke: '#C8553D', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
    el('path', { d: 'M640 0 C 600 120, 520 300, 430 418', fill: 'none', stroke: '#C8553D', 'stroke-width': 7 }, g);
    txt(g, 300, 452, 'Jalan Seri Bayu', 13, { transform: 'rotate(-4 300 452)' });
    el('path', { d: 'M760 665 C 770 600, 800 480, 840 400', fill: 'none', stroke: '#6B4E2E', 'stroke-width': 2.5, 'stroke-dasharray': '8 6' }, g);
    // railway
    el('path', { d: 'M0 668 C 250 640, 600 700, 1000 640', fill: 'none', stroke: '#2B2B2B', 'stroke-width': 5 }, g);
    el('path', { d: 'M0 668 C 250 640, 600 700, 1000 640', fill: 'none', stroke: '#FFFFFF', 'stroke-width': 2.5, 'stroke-dasharray': '10 10' }, g);
    // village houses
    [[380, 395], [400, 378], [450, 392], [462, 452], [440, 470], [375, 452], [500, 420], [520, 445], [355, 420],
     [790, 640], [810, 620], [830, 650], [740, 630], [850, 610]].forEach(function (h) {
      el('rect', { x: h[0], y: h[1], width: 11, height: 9, fill: '#1B2541' }, g);
    });
    txt(g, 470, 500, 'Kampung Seri Bayu', 14, { 'font-weight': 700 });
    txt(g, 820, 600, 'Kg. Pantai', 13, { 'font-weight': 700 });
    // landmark icons
    function icon(k, x, y) {
      var ig = el('g', { transform: 'translate(' + x + ',' + y + ')' }, g);
      if (k === 'school') { el('rect', { x: -12, y: -10, width: 24, height: 16, fill: '#fff', stroke: '#1B2541', 'stroke-width': 2 }, ig); el('path', { d: 'M0 -10 v-14 l10 4 l-10 4', fill: '#C23A26', stroke: '#1B2541', 'stroke-width': 1.5 }, ig); }
      if (k === 'jetty') { el('path', { d: 'M-16 0 h32 M-12 0 v8 M0 0 v8 M12 0 v8', stroke: '#1B2541', 'stroke-width': 3, fill: 'none' }, ig); }
      if (k === 'station') { el('rect', { x: -14, y: -8, width: 28, height: 16, fill: '#fff', stroke: '#1B2541', 'stroke-width': 2.5 }, ig); }
      if (k === 'peak') { el('path', { d: 'M0 -12 l10 16 h-20 z', fill: '#1B2541' }, ig); }
      if (k === 'tower') { el('path', { d: 'M0 -22 L -9 8 M0 -22 L 9 8 M-6 -4 h12 M-8 4 h16', stroke: '#1B2541', 'stroke-width': 2.5, fill: 'none' }, ig); el('circle', { cx: 0, cy: -24, r: 3, fill: '#C23A26' }, ig); }
      if (k === 'temple') { el('path', { d: 'M-12 8 v-10 h24 v10 z M-16 -2 l16 -10 l16 10 z', fill: '#C23A26', stroke: '#1B2541', 'stroke-width': 1.5 }, ig); }
    }
    for (var key in PLACES) { var p = PLACES[key]; icon(p.icon, p.x, p.y - 26); }
    // north arrow and scale
    var na = el('g', { transform: 'translate(855,70)' }, g);
    el('circle', { r: 26, fill: '#fff', stroke: '#1B2541', 'stroke-width': 2 }, na);
    el('path', { d: 'M0 -18 L 9 12 L 0 6 L -9 12 Z', fill: '#1B2541' }, na);
    txt(na, 0, -32, 'U', 16, { 'font-weight': 700, fill: '#1B2541' });
    el('path', { d: 'M30 700 h200 M30 694 v12 M130 696 v8 M230 694 v12', stroke: '#1B2541', 'stroke-width': 2.5, fill: 'none' }, g);
    txt(g, 30, 690, '0', 12); txt(g, 130, 690, '500 m', 12); txt(g, 230, 690, '1 km', 12);
    // layer for lines, then labelled markers on top
    var lines = el('g', { 'class': 'lines' }, svg);
    var marks = el('g', { 'class': 'marks' }, svg);
    var markEls = {};
    for (var k in PLACES) {
      var q = PLACES[k];
      var mg = el('g', { 'class': 'mark', 'data-k': k, transform: 'translate(' + q.x + ',' + q.y + ')', role: 'button', tabindex: '-1',
        'aria-label': 'Lokasi ' + k + ': ' + q.name }, marks);
      el('circle', { r: 18, fill: '#fff', 'fill-opacity': 0.9 }, mg);
      el('circle', { r: 12, fill: '#C23A26', stroke: '#fff', 'stroke-width': 3 }, mg);
      var lt = el('text', { x: 0, y: 5, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: '#fff' }, mg); lt.textContent = k;
      markEls[k] = mg;
    }
    return { lines: lines, marks: markEls };
  }
  global.SeriBayu = { PLACES: PLACES, bearing: bearing, drawMap: drawMap };
})(window);
