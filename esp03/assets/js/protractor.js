/* Draggable, rotatable 360° protractor for SVG (Pointer Events: mouse and touch).
   Usage: var p = Protractor(svg, {r: 220, x: 100, y: 100, snapTo: [{x,y}], onChange: fn});
   Bearings are measured clockwise from north (screen up). No external libraries. */
(function (global) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) { if (Object.prototype.hasOwnProperty.call(attrs, k)) e.setAttribute(k, attrs[k]); }
    if (parent) parent.appendChild(e);
    return e;
  }
  function vec(b, r) { var a = b * Math.PI / 180; return { x: Math.sin(a) * r, y: -Math.cos(a) * r }; }
  function svgPoint(svg, evt) {
    var pt = svg.createSVGPoint(); pt.x = evt.clientX; pt.y = evt.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  }

  function Protractor(svg, opt) {
    opt = opt || {};
    var r = opt.r || 220, state = { x: opt.x || 0, y: opt.y || 0, rot: opt.rot || 0 };
    var color = opt.color || '#2872B9';
    var g = el('g', { 'class': 'protractor', tabindex: '0', role: 'img',
      'aria-label': 'Jangka sudut 360 darjah. Seret untuk mengalih, gunakan pemegang oren untuk memutar. Kekunci anak panah kiri dan kanan memutar satu darjah.' }, svg);
    var body = el('g', {}, g);
    el('circle', { cx: 0, cy: 0, r: r, fill: '#E8F2FB', 'fill-opacity': 0.55, stroke: color, 'stroke-width': 2.5 }, body);
    el('circle', { cx: 0, cy: 0, r: r * 0.62, fill: 'none', stroke: color, 'stroke-width': 1, 'stroke-opacity': 0.6 }, body);
    for (var d = 0; d < 360; d++) {
      var L = d % 10 === 0 ? r * 0.12 : (d % 5 === 0 ? r * 0.08 : r * 0.045);
      var p1 = vec(d, r), p2 = vec(d, r - L);
      el('line', { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, stroke: color, 'stroke-width': d % 10 === 0 ? 1.6 : 0.8 }, body);
      if (d % 10 === 0) {
        var tp = vec(d, r * 0.80);
        var t = el('text', { x: tp.x, y: tp.y, 'text-anchor': 'middle', 'dominant-baseline': 'central',
          'font-size': d % 30 === 0 ? r * 0.075 : r * 0.058, 'font-weight': d % 30 === 0 ? 700 : 500, fill: color,
          transform: 'rotate(' + d + ' ' + tp.x + ' ' + tp.y + ')' }, body);
        t.textContent = String(d);
      }
    }
    el('line', { x1: 0, y1: 0, x2: 0, y2: -r, stroke: color, 'stroke-width': 1.4, 'stroke-dasharray': '4 4' }, body);
    el('line', { x1: -10, y1: 0, x2: 10, y2: 0, stroke: color, 'stroke-width': 2 }, body);
    el('line', { x1: 0, y1: -10, x2: 0, y2: 10, stroke: color, 'stroke-width': 2 }, body);
    var hp = vec(90, r + 22);
    var handle = el('g', { 'class': 'rot-handle', transform: 'translate(' + hp.x + ',' + hp.y + ')' }, g);
    el('circle', { r: 20, fill: '#E07B26', stroke: '#fff', 'stroke-width': 3 }, handle);
    el('path', { d: 'M -8 -4 A 9 9 0 1 1 -4 8 M -4 8 l -6 -1 M -4 8 l 1 -6', fill: 'none', stroke: '#fff', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, handle);

    function apply() {
      g.setAttribute('transform', 'translate(' + state.x + ',' + state.y + ') rotate(' + state.rot + ')');
      if (opt.onChange) opt.onChange(api.get());
    }
    var drag = null;
    function down(evt, mode) {
      evt.preventDefault(); evt.stopPropagation();
      var p = svgPoint(svg, evt);
      drag = { mode: mode, sx: p.x - state.x, sy: p.y - state.y };
      try { (evt.target).setPointerCapture(evt.pointerId); } catch (e) { /* ignore */ }
    }
    function move(evt) {
      if (!drag) return;
      var p = svgPoint(svg, evt);
      if (drag.mode === 'move') {
        state.x = p.x - drag.sx; state.y = p.y - drag.sy;
        (opt.snapTo || []).forEach(function (s) {
          if (Math.hypot(state.x - s.x, state.y - s.y) < (opt.snapDist || 22)) { state.x = s.x; state.y = s.y; }
        });
      } else {
        var ang = Math.atan2(p.x - state.x, -(p.y - state.y)) * 180 / Math.PI;   // bearing of pointer
        var rot = ((ang - 90) % 360 + 360) % 360;                                // handle sits at 90°
        if (rot < 2.5 || rot > 357.5) rot = 0;
        state.rot = Math.round(rot * 2) / 2;
      }
      apply();
    }
    function up() { drag = null; if (opt.onDrop) opt.onDrop(api.get()); }
    body.addEventListener('pointerdown', function (e) { down(e, 'move'); });
    handle.addEventListener('pointerdown', function (e) { down(e, 'rot'); });
    svg.addEventListener('pointermove', move);
    svg.addEventListener('pointerup', up);
    svg.addEventListener('pointercancel', up);
    g.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 5 : 1, used = true;
      if (e.key === 'ArrowLeft') state.rot = (state.rot - step + 360) % 360;
      else if (e.key === 'ArrowRight') state.rot = (state.rot + step) % 360;
      else used = false;
      if (used) { e.preventDefault(); apply(); }
    });
    var api = {
      el: g,
      get: function () { return { x: state.x, y: state.y, rot: state.rot }; },
      set: function (s) { if (s.x !== undefined) state.x = s.x; if (s.y !== undefined) state.y = s.y; if (s.rot !== undefined) state.rot = s.rot; apply(); },
      show: function (v) { g.style.display = v ? '' : 'none'; },
      aligned: function (pt) { return Math.hypot(state.x - pt.x, state.y - pt.y) < 1 && (state.rot === 0); }
    };
    apply();
    return api;
  }
  global.Protractor = Protractor;
  global.SvgUtil = { el: el, vec: vec, svgPoint: svgPoint };
})(window);
