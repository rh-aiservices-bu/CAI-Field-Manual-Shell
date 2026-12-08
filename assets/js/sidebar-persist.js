/** Persist left-nav fold state across full-page navigations.
 * Keys are the stable oink IDs (aria-controls ids derived from RelPermalink,
 * e.g. m-cai-field-manual-hello-worldhello-worldrtfm-children). One JSON map
 * under td-sidebar-fold:v1; shape (A) — full {id: expanded} from user clicks
 * so future cascade flips still replay correctly. Inert on pages without a
 * sidebar (print, taxonomy) via the td-sidebar-menu guard. */
(function () {
  'use strict';
  if (!document.getElementById('td-sidebar-menu')) return;
  var KEY = 'td-sidebar-fold:v1';
  try {
    localStorage.setItem('__td-sidebar-probe__', '1');
    localStorage.removeItem('__td-sidebar-probe__');
  } catch (_) { return; }
  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) { return {}; }
  }
  function write(map) {
    try { localStorage.setItem(KEY, JSON.stringify(map)); } catch (_) {}
  }
  document.addEventListener('oink:sidebar-disclosure', function (event) {
    if (!event.detail || event.detail.source !== 'user') return;
    var map = read();
    map[event.detail.id] = event.detail.expanded;
    write(map);
  });
  function replay() {
    var map = read();
    var ids = Object.keys(map);
    if (!ids.length) return;
    var stale = false;
    ids.forEach(function (id) {
      var expanded = map[id];
      if (typeof expanded !== 'boolean') {
        delete map[id];
        stale = true;
        return;
      }
      if (!window.OinkSidebar || !window.OinkSidebar.setExpanded) return;
      var ok = window.OinkSidebar.setExpanded(id, expanded, { source: 'api' });
      if (!ok) {
        delete map[id];
        stale = true;
      }
    });
    if (stale) write(map);
  }
  function noop() {}
  if (window.OinkSidebar && window.OinkSidebar.ready) window.OinkSidebar.ready.then(replay, noop);
  else document.addEventListener('DOMContentLoaded', replay);
})();
