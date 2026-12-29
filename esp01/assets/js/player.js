/* Offline HTML5 video player with chapters, teacher pause points, transcript, AU01 glossary and worksheet. */
(function () {
  'use strict';
  var D = window.ESP, $ = function (id) { return document.getElementById(id); };
  var vid = $('vid');
  function fmt(t) { t = Math.max(0, Math.floor(t)); return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }

  // tabs (keyboard: arrows move between tabs)
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role=tab]'));
  function select(tab) {
    tabs.forEach(function (t) {
      var on = t === tab; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1;
      var pane = $(t.getAttribute('aria-controls')); if (pane) pane.classList.toggle('hidden', !on);
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(t); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        var n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; select(n); n.focus(); e.preventDefault();
      }
    });
  });
  select(tabs[0]);

  // chapters
  var ul = $('chapters');
  D.chapters.forEach(function (c, i) {
    var li = document.createElement('li'), b = document.createElement('button');
    b.innerHTML = '<span class="t">' + fmt(c.t) + '</span><span class="l"></span>' + (c.q ? '<span class="pz" title="Titik henti">II</span>' : '');
    b.querySelector('.l').textContent = c.label;
    b.onclick = function () { vid.currentTime = c.t + 0.05; vid.play().catch(function () { /* user gesture needed */ }); };
    li.appendChild(b); ul.appendChild(li);
  });

  // transcript
  var tr = $('transcript');
  D.cues.forEach(function (c, i) {
    var p = document.createElement('p'); p.dataset.i = i;
    p.innerHTML = '<button class="ts">' + fmt(c.s) + '</button> <span></span>';
    p.querySelector('span').textContent = c.t;
    p.querySelector('.ts').onclick = function () { vid.currentTime = c.s; };
    tr.appendChild(p);
  });

  // pause points: a chapter with a question pauses the video when the *next* chapter begins (end of that section)
  var pausePts = [];
  D.chapters.forEach(function (c, i) { if (c.q) { var nxt = D.chapters[i + 1]; pausePts.push({ t: nxt ? nxt.t - 0.3 : null, q: c.q, done: false }); } });
  var lastT = 0;
  vid.addEventListener('timeupdate', function () {
    var t = vid.currentTime;
    // highlight chapter and transcript
    var ci = 0; D.chapters.forEach(function (c, i) { if (t >= c.t) ci = i; });
    Array.prototype.forEach.call(ul.children, function (li, i) { li.classList.toggle('on', i === ci); });
    Array.prototype.forEach.call(tr.children, function (p, i) { var c = D.cues[i]; p.classList.toggle('on', t >= c.s && t <= c.e); });
    if ($('autoPause').checked) {
      pausePts.forEach(function (p) {
        var end = p.t === null ? vid.duration - 0.4 : p.t;
        if (!p.done && lastT < end && t >= end) { p.done = true; vid.pause(); $('pauseQ').textContent = p.q; $('pauseBox').classList.remove('hidden'); $('btnResume').focus(); }
      });
    }
    if (t < lastT - 1) pausePts.forEach(function (p) { if (p.t !== null && p.t > t) p.done = false; });
    lastT = t;
  });
  $('btnResume').onclick = function () { $('pauseBox').classList.add('hidden'); vid.play().catch(function () {}); };

  // AU01 glossary
  if (D.glossary && $('gloss')) {
    var audio = new Audio();
    D.glossary.forEach(function (g) {
      var li = document.createElement('li');
      li.innerHTML = '<button class="play" aria-label="Dengar istilah ' + g.term + '">&#9654;</button><div><b></b><span></span></div>';
      li.querySelector('b').textContent = g.term; li.querySelector('span').textContent = g.def;
      li.querySelector('.play').onclick = function () { vid.pause(); audio.src = 'assets/audio/' + g.slug + '.mp3'; audio.play().catch(function () {}); };
      $('gloss').appendChild(li);
    });
  }

  // printable worksheet (V01)
  if ($('ws')) {
    var NS = 'http://www.w3.org/2000/svg', items = [['P', 64], ['Q', 147], ['R', 238], ['S', 312]];
    items.forEach(function (it) {
      var d = document.createElement('div'); d.className = 'wsitem';
      var s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 300 300'); s.setAttribute('role', 'img');
      s.setAttribute('aria-label', 'Rajah: ukur bearing ' + it[0] + ' dari O');
      var a = it[1] * Math.PI / 180, x = 150 + Math.sin(a) * 115, y = 150 - Math.cos(a) * 115;
      s.innerHTML = '<line x1="150" y1="285" x2="150" y2="15" stroke="#1B2541" stroke-width="2"/><line x1="15" y1="150" x2="285" y2="150" stroke="#1B2541" stroke-width="2"/>' +
        '<text x="150" y="12" text-anchor="middle" font-size="14" font-weight="700">U</text>' +
        '<line x1="150" y1="150" x2="' + x + '" y2="' + y + '" stroke="#C23A26" stroke-width="2.5"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="5" fill="#C23A26"/><text x="' + (150 + Math.sin(a) * 135) + '" y="' + (155 - Math.cos(a) * 135) + '" text-anchor="middle" font-size="16" font-weight="700" fill="#C23A26">' + it[0] + '</text>' +
        '<circle cx="150" cy="150" r="4" fill="#1B2541"/><text x="135" y="170" font-size="14" font-weight="700">O</text>';
      d.appendChild(s);
      var p = document.createElement('p'); p.innerHTML = 'Bearing ' + it[0] + ' dari O = ________ <span class="key hidden">(' + ('00' + it[1]).slice(-3) + '°)</span>';
      d.appendChild(p); $('ws').appendChild(d);
    });
    $('showKey').onchange = function () { Array.prototype.forEach.call(document.querySelectorAll('.key'), function (k) { k.classList.toggle('hidden', !$('showKey').checked); }); };
    $('btnPrintWs').onclick = function () { document.body.classList.add('print-ws'); window.print(); setTimeout(function () { document.body.classList.remove('print-ws'); }, 500); };
  }
})();
