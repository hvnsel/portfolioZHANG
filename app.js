/* Tabs, project picker, and automatic <img> → <video> upgrade. */

(function () {
  'use strict';

  var VIDEO = /\.(mp4|webm|ogv|m4v|mov)(\?.*)?$/i;

  /* Any media written as <img src="clip.mp4"> becomes a looping video,
     so the same tag works for a png, a gif, or a video file. */
  function upgradeVideos() {
    var imgs = document.querySelectorAll('.media img');
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      if (!VIDEO.test(img.getAttribute('src') || '')) continue;

      var v = document.createElement('video');
      v.src = img.getAttribute('src');
      v.autoplay = true;
      v.loop = true;
      v.muted = true;
      v.playsInline = true;
      v.controls = true;
      v.setAttribute('muted', '');
      v.setAttribute('playsinline', '');
      if (img.getAttribute('alt')) v.setAttribute('aria-label', img.getAttribute('alt'));
      img.parentNode.replaceChild(v, img);
    }
  }

  /* --- tabs --- */

  var TABS = ['research', 'cv', 'about'];
  var links = document.querySelectorAll('.tabs a');

  function showTab(name) {
    if (TABS.indexOf(name) === -1) name = 'research';
    for (var i = 0; i < TABS.length; i++) {
      var panel = document.getElementById('panel-' + TABS[i]);
      if (panel) panel.hidden = TABS[i] !== name;
    }
    for (var j = 0; j < links.length; j++) {
      var on = links[j].getAttribute('data-tab') === name;
      links[j].classList.toggle('active', on);
      if (on) { links[j].setAttribute('aria-current', 'page'); }
      else { links[j].removeAttribute('aria-current'); }
    }
  }

  /* the hash carries the tab and, on research, the open project:
     #research/steering — so a reload comes back where you were */
  function parseHash() {
    var parts = (location.hash || '').replace(/^#/, '').split('/');
    return {
      tab: TABS.indexOf(parts[0]) === -1 ? 'research' : parts[0],
      project: parts[1] || null
    };
  }

  function writeHash(tab, project) {
    var want = '#' + tab + (tab === 'research' && project ? '/' + project : '');
    if (location.hash !== want && history.replaceState) {
      history.replaceState(null, '', want);   /* no hashchange, no history spam */
    }
  }

  /* --- project picker --- */

  var select = document.getElementById('project-select');

  function showProject(id) {
    var projects = document.querySelectorAll('.project');
    for (var i = 0; i < projects.length; i++) {
      projects[i].hidden = projects[i].id !== id;
    }
  }

  function hasProject(id) {
    if (!select) return false;
    for (var i = 0; i < select.options.length; i++) {
      if (select.options[i].value === id) return true;
    }
    return false;
  }

  function apply() {
    var st = parseHash();
    showTab(st.tab);
    if (select) {
      if (st.project && hasProject(st.project)) select.value = st.project;
      showProject(select.value);
      writeHash(st.tab, select.value);
    }
  }

  window.addEventListener('hashchange', function () {
    apply();
    window.scrollTo(0, 0);
  });

  if (select) {
    select.addEventListener('change', function () {
      showProject(select.value);
      writeHash('research', select.value);
      var picker = select.closest ? select.closest('.picker') : null;
      if (picker && picker.getBoundingClientRect().top < 0) picker.scrollIntoView(true);
    });
  }

  /* --- video pairs: start together, and replay on demand --- */

  function restartPair(pairEl) {
    var vids = pairEl.querySelectorAll('video');
    for (var i = 0; i < vids.length; i++) {
      try { vids[i].currentTime = 0; } catch (e) {}
    }
    for (var j = 0; j < vids.length; j++) {
      var p = vids[j].play();
      if (p && p.catch) p.catch(function () {});
    }
  }

  var replays = document.querySelectorAll('.replay');
  for (var r = 0; r < replays.length; r++) {
    replays[r].addEventListener('click', function (ev) {
      var pairEl = ev.target.closest('.pair');
      if (pairEl) restartPair(pairEl);
    });
  }

  /* once both clips of a pair can play, line them up on the same frame */
  var pairs = document.querySelectorAll('.pair');
  for (var q = 0; q < pairs.length; q++) {
    (function (pairEl) {
      var vids = pairEl.querySelectorAll('video');
      var ready = 0;
      for (var k = 0; k < vids.length; k++) {
        vids[k].addEventListener('loadeddata', function () {
          if (++ready === vids.length) restartPair(pairEl);
        });
      }
    })(pairs[q]);
  }

  upgradeVideos();
  apply();
})();
