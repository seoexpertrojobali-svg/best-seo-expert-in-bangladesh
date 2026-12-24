/* More APIs panel: live search-suggestion expansion for the SEO agent pages.
   Sources: Google, YouTube, Bing, DuckDuckGo and Wikipedia suggest/opensearch.
   Honesty rules: every result is labelled with its source; a source that does
   not return data in the browser is shown as unavailable; no search volume,
   difficulty, CPC or other metrics are invented or displayed. */
(function () {
  'use strict';
  if (document.getElementById('more-apis-panel')) return;

  var MODIFIERS = ['', ' how', ' best', ' near me', ' price', ' tutorial'];
  var SOURCES = [
    { id: 'google', label: 'Google Suggest', jsonp: 'callback',
      url: function (q) { return 'https://suggestqueries.google.com/complete/search?client=firefox&q=' + encodeURIComponent(q); } },
    { id: 'youtube', label: 'YouTube Suggest', jsonp: 'callback',
      url: function (q) { return 'https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&q=' + encodeURIComponent(q); } },
    { id: 'bing', label: 'Bing Suggest', jsonp: 'JsonCallback',
      url: function (q) { return 'https://api.bing.com/osjson.aspx?query=' + encodeURIComponent(q); } },
    { id: 'duckduckgo', label: 'DuckDuckGo Suggest', jsonp: 'callback',
      url: function (q) { return 'https://duckduckgo.com/ac/?q=' + encodeURIComponent(q) + '&type=list'; } },
    { id: 'wikipedia', label: 'Wikipedia OpenSearch', jsonp: 'callback',
      url: function (q) { return 'https://en.wikipedia.org/w/api.php?action=opensearch&limit=10&namespace=0&format=json&origin=*&search=' + encodeURIComponent(q); } }
  ];

  function parse(data) {
    if (Array.isArray(data) && Array.isArray(data[1])) return data[1].filter(function (x) { return typeof x === 'string' && x.trim(); });
    if (Array.isArray(data)) return data.map(function (x) { return x && (x.phrase || x.title); }).filter(Boolean);
    return [];
  }
  function fetchJson(url) {
    var ctrl = ('AbortController' in window) ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 8000) : null;
    return fetch(url, ctrl ? { signal: ctrl.signal } : {}).then(function (r) {
      if (timer) clearTimeout(timer);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).catch(function (e) { if (timer) clearTimeout(timer); throw e; });
  }
  function jsonp(url, param) {
    return new Promise(function (resolve, reject) {
      var name = '__moreApisCb' + Math.random().toString(36).slice(2);
      var script = document.createElement('script');
      var timer = setTimeout(function () { cleanup(); reject(new Error('timeout')); }, 8000);
      function cleanup() { clearTimeout(timer); delete window[name]; script.remove(); }
      window[name] = function (data) { cleanup(); resolve(data); };
      script.onerror = function () { cleanup(); reject(new Error('load error')); };
      script.src = url + (url.indexOf('?') > -1 ? '&' : '?') + param + '=' + name;
      document.head.appendChild(script);
    });
  }
  function loadSource(source, seed) {
    var seen = {}, items = [], ok = 0, failed = 0;
    var jobs = MODIFIERS.map(function (mod) {
      var url = source.url(seed + mod);
      return fetchJson(url).catch(function () { return jsonp(url, source.jsonp); })
        .then(function (data) { ok++; parse(data).forEach(function (s) { var k = s.toLowerCase(); if (!seen[k]) { seen[k] = 1; items.push(s); } }); })
        .catch(function () { failed++; });
    });
    return Promise.all(jobs).then(function () { return { source: source, items: items, ok: ok, failed: failed }; });
  }

  var style = document.createElement('style');
  style.textContent = '#more-apis-panel{max-width:1100px;margin:32px auto;padding:24px;border:1px solid #d0d7de;border-radius:16px;font-family:inherit}' +
    '#more-apis-panel h2{margin:0 0 8px}#more-apis-panel .map-note{opacity:.85;margin:0 0 16px}' +
    '#more-apis-panel .map-row{display:flex;gap:10px;flex-wrap:wrap}#more-apis-panel input{flex:1;min-width:220px;padding:12px;border:1px solid #d0d7de;border-radius:10px;font:inherit}' +
    '#more-apis-panel button{padding:12px 18px;border:0;border-radius:10px;cursor:pointer;font:inherit;font-weight:600}' +
    '#more-apis-panel .map-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-top:18px}' +
    '#more-apis-panel .map-card{border:1px solid #d0d7de;border-radius:12px;padding:14px}#more-apis-panel .map-card h3{margin:0 0 4px}' +
    '#more-apis-panel .map-source{font-size:.85em;opacity:.75;margin:0 0 10px}#more-apis-panel ul{margin:0;padding-left:18px}' +
    '#more-apis-panel .map-unavailable{opacity:.85}';
  document.head.appendChild(style);

  var panel = document.createElement('section');
  panel.id = 'more-apis-panel';
  panel.setAttribute('aria-labelledby', 'more-apis-title');
  panel.innerHTML = '<h2 id="more-apis-title">More APIs: Search Suggestion Expansion</h2>' +
    '<p class="map-note">Live suggestions from Google, YouTube, Bing, DuckDuckGo and Wikipedia for your seed plus common modifiers (how, best, near me, price, tutorial). Each group is labelled with its source. Suggestions only \u2014 no search volume, difficulty or CPC is shown, because these APIs do not provide it. If a source cannot be reached from your browser, it is marked unavailable instead of showing invented results.</p>' +
    '<form class="map-row"><label class="map-sr" for="more-apis-seed">Seed keyword</label>' +
    '<input id="more-apis-seed" type="text" placeholder="Seed keyword, e.g. seo expert in bangladesh" autocomplete="off">' +
    '<button type="submit">Expand suggestions</button><button type="button" id="more-apis-copy" disabled>Copy all</button></form>' +
    '<p id="more-apis-status" role="status" aria-live="polite"></p><div class="map-grid" id="more-apis-results"></div>';
  var footer = document.querySelector('footer');
  if (footer && footer.parentNode) footer.parentNode.insertBefore(panel, footer); else document.body.appendChild(panel);

  var input = panel.querySelector('#more-apis-seed');
  var status = panel.querySelector('#more-apis-status');
  var results = panel.querySelector('#more-apis-results');
  var copyBtn = panel.querySelector('#more-apis-copy');
  var lastText = '';

  function seedFromPage() {
    var candidates = document.querySelectorAll('input[type="text"], input:not([type]), textarea');
    for (var i = 0; i < candidates.length; i++) {
      if (candidates[i] !== input && candidates[i].value && candidates[i].value.trim()) return candidates[i].value.trim();
    }
    return '';
  }
  function render(all) {
    results.textContent = ''; lastText = '';
    all.forEach(function (r) {
      var card = document.createElement('article'); card.className = 'map-card';
      var h = document.createElement('h3'); h.textContent = r.source.label; card.appendChild(h);
      var meta = document.createElement('p'); meta.className = 'map-source';
      meta.textContent = 'Source: ' + r.source.label + ' \u00b7 ' + r.items.length + ' suggestion(s) returned';
      card.appendChild(meta);
      if (!r.items.length) {
        var p = document.createElement('p'); p.className = 'map-unavailable';
        p.textContent = r.ok ? 'No suggestions returned by this source for this seed.' :
          'Unavailable \u2014 this source did not return data in the browser (network, CORS or rate limit). No suggestions are shown for this source.';
        card.appendChild(p);
      } else {
        var ul = document.createElement('ul');
        r.items.forEach(function (s) { var li = document.createElement('li'); li.textContent = s; ul.appendChild(li); });
        card.appendChild(ul);
        lastText += r.source.label + ':\n' + r.items.join('\n') + '\n\n';
      }
      if (r.ok && r.failed) {
        var partial = document.createElement('p'); partial.className = 'map-unavailable';
        partial.textContent = 'Partial: some expansion queries to this source were unavailable.';
        card.appendChild(partial);
      }
      results.appendChild(card);
    });
    copyBtn.disabled = !lastText;
  }

  panel.querySelector('form').addEventListener('submit', function (event) {
    event.preventDefault();
    var seed = input.value.trim() || seedFromPage();
    if (!seed) { status.textContent = 'Enter a seed keyword first.'; input.focus(); return; }
    input.value = seed;
    status.textContent = 'Loading live suggestions from Google, YouTube, Bing, DuckDuckGo and Wikipedia\u2026';
    results.textContent = ''; copyBtn.disabled = true;
    Promise.all(SOURCES.map(function (s) { return loadSource(s, seed); })).then(function (all) {
      render(all);
      var available = all.filter(function (r) { return r.ok > 0; }).length;
      status.textContent = 'Done. ' + available + ' of ' + all.length + ' sources returned data; unavailable sources are labelled as such.';
    });
  });
  copyBtn.addEventListener('click', function () {
    if (!lastText) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lastText).then(function () { status.textContent = 'Copied suggestions with source labels.'; });
    } else { status.textContent = 'Copy is unavailable in this browser.'; }
  });
})();
