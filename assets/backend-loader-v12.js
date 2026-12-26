/* SEO Agent Backend Loader v12 (2026-12-26) - lazy-load chunks.
   Load manifest-v12.js first (small index: 12800 topics, no tag payloads),
   then load only the category chunk you need:
     SEOAgentBackendLoaderV12.loadTopic('keyword research tutorial')
       .then(function(topic){ ... });
     SEOAgentBackendLoaderV12.loadCategory('local-seo', {basePath:'assets/chunks/'})
   Browser: injects <script> for chunks/<file>. Node: require() (tests).
   Chunks register into window.SEOAgentBackendChunksV12[category].
   No fake volume: metrics stay null/unavailable until a real source. */
(function (g) {
  'use strict';
  var MANIFEST = g.SEOAgentBackendManifestV12 || null;
  if (!MANIFEST && typeof require === 'function') { try { MANIFEST = require('./manifest-v12.js'); } catch (e) {} }
  var cache = {};      // chunkId -> Promise<chunk>
  var loaded = {};     // chunkId -> chunk (resolved)
  function norm(s) { return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function chunkMeta(chunkId) {
    if (!MANIFEST) return null;
    for (var i = 0; i < MANIFEST.chunks.length; i++)
      if (MANIFEST.chunks[i].chunkId === chunkId) return MANIFEST.chunks[i];
    return null;
  }
  function chunksForCategory(category) {
    if (!MANIFEST) return [];
    return MANIFEST.chunks.filter(function (c) { return c.category === category; });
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
  function loadChunk(chunkId, opts) {
    opts = opts || {};
    if (loaded[chunkId]) return Promise.resolve(loaded[chunkId]);
    if (cache[chunkId]) return cache[chunkId];
    var meta = chunkMeta(chunkId);
    if (!meta) return Promise.reject(new Error('unknown chunk: ' + chunkId));
    var registry = g.SEOAgentBackendChunksV12 || {};
    if (registry[chunkId]) { loaded[chunkId] = registry[chunkId]; return Promise.resolve(loaded[chunkId]); }
    cache[chunkId] = new Promise(function (resolve, reject) {
      function done(chunk) { loaded[chunkId] = chunk; resolve(chunk); }
      if (typeof document !== 'undefined' && document.createElement) {
        var base = opts.basePath || 'chunks/';
        var s = document.createElement('script');
        s.src = base + meta.file; s.async = true;
        s.onload = function () {
          var c = (g.SEOAgentBackendChunksV12 || {})[chunkId];
          if (c) done(c); else reject(new Error('chunk did not register: ' + meta.file));
        };
        s.onerror = function () { delete cache[chunkId]; reject(new Error('chunk load failed: ' + s.src)); };
        document.head.appendChild(s);
      } else if (typeof require === 'function') {
        try { done(require('./chunks/' + meta.file)); }
        catch (e) { delete cache[chunkId]; reject(e); }
      } else reject(new Error('no script loader available'));
    });
    return cache[chunkId];
  }
  /* Loads all 32 chunks of a category; returns {category, topics[512]}. */
  function loadCategory(category, opts) {
    var metas = chunksForCategory(category);
    if (!metas.length) return Promise.reject(new Error('unknown category: ' + category));
    return Promise.all(metas.map(function (m) { return loadChunk(m.chunkId, opts); }))
      .then(function (chunks) {
        var topics = [];
        chunks.forEach(function (c) { topics = topics.concat(c.topics); });
        return { category: category, chunks: chunks.map(function (c) { return c.chunkId; }), topics: topics };
      });
  }
  function loadTopic(keyword, opts) {
    var entry = findInIndex(keyword);
    if (!entry) return Promise.resolve(null);
    return loadChunk(entry.chunkId, opts).then(function (chunk) {
      for (var i = 0; i < chunk.topics.length; i++)
        if (chunk.topics[i].id === entry.id) return chunk.topics[i];
      return null;
    });
  }
  function loadAll(opts) {
    if (!MANIFEST) return Promise.reject(new Error('manifest not loaded'));
    return Promise.all(MANIFEST.chunks.map(function (c) { return loadChunk(c.chunkId, opts); }))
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
    var cats = {};
    Object.keys(loaded).forEach(function (id) { cats[loaded[id].category] = 1; });
    return { version: '12.0.0', manifestCounts: MANIFEST ? MANIFEST.counts : null,
             loadedChunks: Object.keys(loaded), loadedCategories: Object.keys(cats),
             loadedTopicCount: loadedTopics().length };
  }
  var api = { version: '12.0.0', manifest: MANIFEST, findInIndex: findInIndex, loadChunk: loadChunk,
              loadCategory: loadCategory, loadTopic: loadTopic, loadAll: loadAll,
              loadedTopics: loadedTopics, stats: stats };
  g.SEOAgentBackendLoaderV12 = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
