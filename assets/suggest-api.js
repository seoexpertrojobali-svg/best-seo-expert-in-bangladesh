/* SEO Agent Suggest API v5 (2026-12-26)
   Live autocomplete fetch helpers: Google, YouTube, Bing, DuckDuckGo, Wikipedia.
   Returned order = rank (source-labelled). Volume/CPC/difficulty are NEVER
   invented here - unavailable stays unavailable. Browser CORS may block some
   providers; those return {status:'unavailable', reason} honestly, and the
   caller can route through its own Worker/proxy via options.proxyUrl.
   UMD: window.SEOAgentSuggest in browser, module.exports in Node (tests). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SEOAgentSuggest = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var PROVIDERS = {
    google:    { label: 'Google Suggest',    url: function (q) { return 'https://suggestqueries.google.com/complete/search?client=firefox&q=' + encodeURIComponent(q); } },
    youtube:   { label: 'YouTube Suggest',   url: function (q) { return 'https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&q=' + encodeURIComponent(q); } },
    bing:      { label: 'Bing Suggest',      url: function (q) { return 'https://api.bing.com/osjson.aspx?query=' + encodeURIComponent(q); } },
    duckduckgo:{ label: 'DuckDuckGo Suggest',url: function (q) { return 'https://duckduckgo.com/ac/?type=list&q=' + encodeURIComponent(q); } },
    wikipedia: { label: 'Wikipedia OpenSearch', url: function (q) { return 'https://en.wikipedia.org/w/api.php?action=opensearch&limit=10&namespace=0&format=json&origin=*&search=' + encodeURIComponent(q); } }
  };
  /* OpenSearch-style payloads: [query, [suggestions...], ...].
     DuckDuckGo type=list returns the same shape; object rows {phrase} handled too. */
  function parse(provider, payload) {
    var list = [];
    if (Array.isArray(payload) && Array.isArray(payload[1])) list = payload[1];
    else if (Array.isArray(payload)) list = payload;
    else if (payload && Array.isArray(payload.suggestions)) list = payload.suggestions;
    return list.map(function (x) { return typeof x === 'string' ? x : (x && (x.phrase || x.text || x.title)) || ''; })
               .map(function (s) { return String(s).trim(); }).filter(Boolean);
  }

  function createClient(options) {
    options = options || {};
    var fetchFn = options.fetch || (typeof fetch !== 'undefined' ? fetch : null);
    var ttlMs = options.ttlMs != null ? options.ttlMs : 6 * 60 * 60 * 1000; // 6h
    var timeoutMs = options.timeoutMs != null ? options.timeoutMs : 6000;
    var proxyUrl = options.proxyUrl || null; // e.g. Worker: proxyUrl + '?url=' + encoded
    var storage = options.storage !== undefined ? options.storage
      : (typeof localStorage !== 'undefined' ? localStorage : null);
    var mem = new Map(), inflight = new Map();
    var stats = { hits: 0, misses: 0, fetches: 0, errors: 0 };
    var PREFIX = 'seoSuggestV5:';

    function key(provider, q) { return provider + '|' + q.trim().toLowerCase().replace(/\s+/g, ' '); }
    function cacheGet(k) {
      var now = Date.now(), hit = mem.get(k);
      if (hit && now - hit.at < ttlMs) { stats.hits++; return hit.value; }
      if (storage) {
        try {
          var raw = storage.getItem(PREFIX + k);
          if (raw) { var v = JSON.parse(raw);
            if (now - v.at < ttlMs) { mem.set(k, v); stats.hits++; return v.value; } }
        } catch (e) { /* storage unavailable - memory cache only */ }
      }
      stats.misses++; return null;
    }
    function cacheSet(k, value) {
      var entry = { at: Date.now(), value: value };
      mem.set(k, entry);
      if (storage) { try { storage.setItem(PREFIX + k, JSON.stringify(entry)); } catch (e) {} }
    }
    function clearCache() {
      mem.clear();
      if (storage) { try {
        var drop = [];
        for (var i = 0; i < storage.length; i++) { var k = storage.key(i); if (k && k.indexOf(PREFIX) === 0) drop.push(k); }
        drop.forEach(function (k) { storage.removeItem(k); });
      } catch (e) {} }
    }

    function fetchJson(url) {
      if (!fetchFn) return Promise.reject(new Error('fetch unavailable'));
      var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, timeoutMs) : null;
      return fetchFn(url, ctrl ? { signal: ctrl.signal } : undefined).then(function (res) {
        if (timer) clearTimeout(timer);
        if (!res || res.ok === false) throw new Error('HTTP ' + (res && res.status));
        return res.json();
      }, function (err) { if (timer) clearTimeout(timer); throw err; });
    }

    /* One provider. Never throws: failure = honest unavailable. */
    function suggest(provider, query, opts) {
      opts = opts || {};
      var p = PROVIDERS[provider];
      if (!p) return Promise.resolve({ provider: provider, query: query, status: 'unavailable', reason: 'unknown provider', suggestions: [] });
      var q = String(query || '').trim();
      if (!q) return Promise.resolve({ provider: provider, query: q, status: 'unavailable', reason: 'empty query', suggestions: [] });
      var k = key(provider, q);
      if (!opts.refresh) { var cached = cacheGet(k); if (cached) return Promise.resolve(Object.assign({}, cached, { cached: true })); }
      if (inflight.has(k)) return inflight.get(k);
      var url = p.url(q);
      if (proxyUrl) url = proxyUrl + (proxyUrl.indexOf('?') >= 0 ? '&' : '?') + 'url=' + encodeURIComponent(url);
      stats.fetches++;
      var job = fetchJson(url).then(function (payload) {
        var suggestions = parse(provider, payload).map(function (text, i) {
          return { text: text, rank: i + 1, source: p.label, volume: null, volumeStatus: 'unavailable - not invented' };
        });
        var result = { provider: provider, source: p.label, query: q, status: 'ok', cached: false,
                       fetchedAt: new Date().toISOString(), suggestions: suggestions };
        cacheSet(k, result);
        return result;
      }).catch(function (err) {
        stats.errors++;
        return { provider: provider, source: p.label, query: q, status: 'unavailable',
                 reason: String(err && err.message || err), suggestions: [] };
      }).then(function (r) { inflight.delete(k); return r; });
      inflight.set(k, job);
      return job;
    }

    /* All providers in parallel + merged ranking.
       Score = sum over sources of 1/rank; ties keep first-seen order.
       This is an autocomplete-rank signal only - NOT search volume. */
    function suggestAll(query, opts) {
      opts = opts || {};
      var names = opts.providers || Object.keys(PROVIDERS);
      return Promise.all(names.map(function (n) { return suggest(n, query, opts); })).then(function (results) {
        var merged = new Map();
        results.forEach(function (r) {
          r.suggestions.forEach(function (s) {
            var id = s.text.toLowerCase();
            var cur = merged.get(id) || { text: s.text, score: 0, sources: [], bestRank: s.rank, volume: null, volumeStatus: 'unavailable - not invented' };
            cur.score += 1 / s.rank;
            if (cur.sources.indexOf(s.source) < 0) cur.sources.push(s.source);
            cur.bestRank = Math.min(cur.bestRank, s.rank);
            merged.set(id, cur);
          });
        });
        var ranked = Array.from(merged.values()).sort(function (a, b) { return b.score - a.score || a.bestRank - b.bestRank; });
        ranked.forEach(function (r, i) { r.mergedRank = i + 1; r.score = Math.round(r.score * 1000) / 1000; });
        return { query: query, fetchedAt: new Date().toISOString(), providers: results, ranked: ranked };
      });
    }

    /* Expand many seed queries (e.g. backend-data-v5 seeds for one topic). */
    function expandSeeds(seeds, opts) {
      opts = opts || {};
      var list = (seeds || []).map(function (s) { return typeof s === 'string' ? s : s.seed; }).filter(Boolean);
      var limit = opts.limit || list.length;
      return Promise.all(list.slice(0, limit).map(function (q) { return suggestAll(q, opts); }));
    }

    return { suggest: suggest, suggestAll: suggestAll, expandSeeds: expandSeeds,
             clearCache: clearCache, stats: function () { return Object.assign({}, stats, { memoryEntries: mem.size }); },
             providers: Object.keys(PROVIDERS) };
  }

  var defaultClient = null;
  return { PROVIDERS: PROVIDERS, parse: parse, createClient: createClient,
           client: function (opts) { if (!defaultClient || opts) defaultClient = createClient(opts); return defaultClient; } };
});
