/* SEO Agent Backend Loader v7 (2026-12-26) - lazy-load chunks.
   Load manifest-v7.js first (small index: 400 topics, no tag payloads),
   then load only the category chunk you need:
     SEOAgentBackendLoaderV7.loadTopic('keyword research tutorial')
       .then(function(topic){ ... });
     SEOAgentBackendLoaderV7.loadCategory('local-seo', {basePath:'assets/chunks/'})
   Browser: injects <script> for chunks/<file>. Node: require() (tests).
   Chunks register into window.SEOAgentBackendChunksV7[category].
   No fake volume: metrics stay null/unavailable until a real source. */
(function (g) {
  'use strict';
  var MANIFEST = g.SEOAgentBackendManifestV7 || null;
  if (!MANIFEST && typeof require === 'function') { try { MANIFEST = require('./manifest-v7.js'); } catch (e) {} }
  var cache = {};      // category -> Promise<chunk>
  var loaded = {};     // category -> chunk (resolved)
  function norm(s) { return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function chunkMeta(category) {
    if (!MANIFEST) return null;
    for (var i = 0; i < MANIFEST.chunks.length; i++)
      if (MANIFEST.chunks[i].category === category) return MANIFEST.chunks[i];
    return null;
  }
  /* Sync index search over the manifest only - loads nothing. */
  function findInIndex(keyword) {
    if (!MANIFEST) return null;
    var k = norm(keyword), best = null, score = -1;
    MANIFEST.index.forEach(function (e) {
      var s = 0;
      if (e.keyword === k || e.id === k) s = 100;
      else if (k.indexOf(e.keyword) >= 0 || e.keyword.indexOf(k) >= 0) s = 60;
      else e.keyword.split(' ').forEach(function (w) { if (w.length > 2 && k.indexOf(w) >= 0) s += 5; });
      if (s > score) { score = s; best = e; }
    });
    return score >= 10 ? best : null;
  }
  function loadCategory(category, opts) {
    opts = opts || {};
    if (loaded[category]) return Promise.resolve(loaded[category]);
    if (cache[category]) return cache[category];
    var meta = chunkMeta(category);
    if (!meta) return Promise.reject(new Error('unknown category: ' + category));
    var registry = g.SEOAgentBackendChunksV7 || {};
    if (registry[category]) { loaded[category] = registry[category]; return Promise.resolve(loaded[category]); }
    cache[category] = new Promise(function (resolve, reject) {
      function done(chunk) { loaded[category] = chunk; resolve(chunk); }
      if (typeof document !== 'undefined' && document.createElement) {
        var base = opts.basePath || 'chunks/';
        var s = document.createElement('script');
        s.src = base + meta.file; s.async = true;
        s.onload = function () {
          var c = (g.SEOAgentBackendChunksV7 || {})[category];
          if (c) done(c); else reject(new Error('chunk did not register: ' + meta.file));
        };
        s.onerror = function () { delete cache[category]; reject(new Error('chunk load failed: ' + s.src)); };
        document.head.appendChild(s);
      } else if (typeof require === 'function') {
        try { done(require('./chunks/' + meta.file)); }
        catch (e) { delete cache[category]; reject(e); }
      } else reject(new Error('no script loader available'));
    });
    return cache[category];
  }
  function loadTopic(keyword, opts) {
    var entry = findInIndex(keyword);
    if (!entry) return Promise.resolve(null);
    return loadCategory(entry.category, opts).then(function (chunk) {
      for (var i = 0; i < chunk.topics.length; i++)
        if (chunk.topics[i].id === entry.id) return chunk.topics[i];
      return null;
    });
  }
  function loadAll(opts) {
    if (!MANIFEST) return Promise.reject(new Error('manifest not loaded'));
    return Promise.all(MANIFEST.chunks.map(function (c) { return loadCategory(c.category, opts); }))
      .then(function (chunks) {
        var topics = [];
        chunks.forEach(function (c) { topics = topics.concat(c.topics); });
        return topics;
      });
  }
  /* Sync access to whatever is already loaded (no fetching). */
  function loadedTopics() {
    var out = [];
    Object.keys(loaded).forEach(function (c) { out = out.concat(loaded[c].topics); });
    return out;
  }
  function stats() {
    return { version: '7.0.0', manifestCounts: MANIFEST ? MANIFEST.counts : null,
             loadedCategories: Object.keys(loaded), loadedTopicCount: loadedTopics().length };
  }
  var api = { version: '7.0.0', manifest: MANIFEST, findInIndex: findInIndex,
              loadCategory: loadCategory, loadTopic: loadTopic, loadAll: loadAll,
              loadedTopics: loadedTopics, stats: stats };
  g.SEOAgentBackendLoaderV7 = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
