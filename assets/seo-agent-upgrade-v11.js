/* SEO Agent Upgrade v11 (2026-12-26)
   Backend: 6400 topics, 354112 unique tags, 108596 autocomplete seed queries,
   400 lazy-load chunks (25 categories x 16 chunks x 16 topics) (manifest index first, chunk on demand),
   Bangla script + roman, niche packs clinic/ecommerce/local.
   Rules: title 60-75 chars meaning-match; tags 25-30 / 480-498 chars best
   keyword first; description exactly 3 hashtags; thumbnail <=4 words.
   No fake volume/CPC/score: metrics null/unavailable until real source.
   Usage: buildPackageAsync(keyword, supplied, {basePath}) loads the needed
   chunk first; buildPackage(keyword, supplied) is sync over loaded chunks. */
(function (g) {
  'use strict';
  var LOADER = g.SEOAgentBackendLoaderV11 || null;
  if (!LOADER && typeof require === 'function') { try { LOADER = require('./backend-loader-v11.js'); } catch (e) {} }
  function norm(s){return String(s||'').toLowerCase().replace(/\s+/g,' ').trim();}
  function titleCase(s){return norm(s).replace(/\b\w/g,function(c){return c.toUpperCase();})
    .replace(/\bSeo\b/g,'SEO').replace(/\bGbp\b/g,'GBP').replace(/\bAeo\b/g,'AEO').replace(/\bGeo\b/g,'GEO')
    .replace(/\bLlm\b/g,'LLM').replace(/\bKgr\b/g,'KGR').replace(/\bCwv\b/g,'CWV').replace(/\bGa4\b/g,'GA4')
    .replace(/\bCrm\b/g,'CRM').replace(/\bApi\b/g,'API').replace(/\bCss\b/g,'CSS').replace(/\bHttps\b/g,'HTTPS')
    .replace(/\bInp\b/g,'INP').replace(/\bKpi\b/g,'KPI').replace(/\bLcp\b/g,'LCP').replace(/\bCls\b/g,'CLS')
    .replace(/\bYoutube\b/g,'YouTube').replace(/\bAi\b/g,'AI').replace(/\bShopify\b/g,'Shopify');}
  function findLoadedTopic(kw){
    if(!LOADER) return null; var k=norm(kw),best=null,score=-1;
    LOADER.loadedTopics().forEach(function(t){
      var s=0; if(t.keyword===k)s=100;
      else if(k.indexOf(t.keyword)>=0||t.keyword.indexOf(k)>=0)s=60;
      else t.keyword.split(' ').forEach(function(w){if(w.length>2&&k.indexOf(w)>=0)s+=5;});
      if(s>score){score=s;best=t;}
    });
    return score>=10?best:null;
  }
  function buildTitles(kw){
    var base=titleCase(kw);
    var suffixes=[' - Complete Guide | ধাপে ধাপে শিখুন! 2026',' - Step by Step Guide | ধাপে ধাপে শিখুন! 2026',
      ' Bangla Tutorial | ধাপে ধাপে শিখুন! 2026',' | ধাপে ধাপে শিখুন! 2026',' - Complete Bangla Guide 2026',
      ' Bangla Tutorial Guide 2026',' Tutorial Bangla Guide 2026',' Bangla Guide 2026',' Guide Bangla 2026',
      ' Bangla Tutorial 2026',' Tutorial 2026 Bangla',' Bangla 2026',' - Guide 2026'];
    var out=[];
    suffixes.forEach(function(s){
      var t=base+s;
      if(t.length<60&&!/tutorial$/i.test(base))t=base+' Tutorial'+s;
      if(t.length<60)t=base+' Bangla'+s;
      t=t.replace(/Bangla Bangla/g,'Bangla');
      if(t.length>=60&&t.length<=75&&out.indexOf(t)<0)out.push(t);
    });
    if(!out.length){var t=base+' | ধাপে ধাপে শিখুন! 2026';out.push(t.slice(0,75));}
    return out.slice(0,3);
  }
  /* Exact DP subset: first tag fixed, then 24-29 more, total 480-498. */
  function selectTags(first,pool){
    var seen={},cands=[];
    pool.forEach(function(t,i){t=norm(t);if(t&&t!==first&&!seen[t]&&t.length<=60){seen[t]=1;cands.push({tag:t,score:1000-i});}});
    cands=cands.slice(0,40).concat(cands.slice(40).sort(function(a,b){return a.tag.length-b.tag.length;}).slice(0,80));
    var dp={}; dp['1|'+first.length]={score:10000,prev:null,idx:-1};
    cands.forEach(function(c,idx){
      var keys=Object.keys(dp).sort(function(a,b){return +b.split('|')[0]-+a.split('|')[0];});
      keys.forEach(function(key){
        var p=key.split('|'),count=+p[0],cost=+p[1];
        if(count>=30)return;
        var nc=cost+2+c.tag.length; if(nc>498)return;
        var nk=(count+1)+'|'+nc,ns=dp[key].score+c.score;
        if(!dp[nk]||ns>dp[nk].score)dp[nk]={score:ns,prev:key,idx:idx};
      });
    });
    var bestKey=null,bestScore=-1;
    Object.keys(dp).forEach(function(key){
      var p=key.split('|'),count=+p[0],cost=+p[1];
      if(count>=25&&count<=30&&cost>=480&&cost<=498&&dp[key].score>bestScore){bestScore=dp[key].score;bestKey=key;}
    });
    if(!bestKey){
      var tags=[first],chars=first.length;
      cands.forEach(function(c){if(tags.length<30&&chars+2+c.tag.length<=498){tags.push(c.tag);chars+=2+c.tag.length;}});
      return {tags:tags,chars:chars,exact:false};
    }
    var idxs=[],key=bestKey;
    while(key&&dp[key].idx>=0){idxs.push(dp[key].idx);key=dp[key].prev;}
    idxs.reverse();
    var tags2=[first].concat(idxs.map(function(i){return cands[i].tag;}));
    return {tags:tags2,chars:tags2.join(', ').length,exact:true};
  }
  function buildPackage(keyword,supplied,topicOverride){
    supplied=supplied||{};
    var kw=norm(keyword),topic=topicOverride||findLoadedTopic(kw);
    var titles=buildTitles(kw);
    var pool=[];
    (supplied.tags||[]).forEach(function(t){pool.push(typeof t==='string'?t:t.tag);});
    (supplied.autocomplete||[]).forEach(function(t){pool.push(t);});
    (supplied.competitors||[]).forEach(function(c){(c.tags||[]).forEach(function(t){pool.push(t);});});
    if(topic)pool=pool.concat(topic.tags);
    pool=pool.concat([kw+' bangla',kw+' tutorial',kw+' guide',kw+' tips',kw+' checklist','seo bangla','digital marketing bangla']);
    var sel=selectTags(kw,pool);
    var hashtags=topic?topic.hashtags.slice(0,3):['#SEOBangla','#DigitalMarketing','#Tutorial'];
    var steps=topic?topic.stepsBn:['লক্ষ্য ঠিক করুন','ধাপে ধাপে কাজ করুন','ফলাফল মাপুন'];
    var desc=[titleCase(kw)+' — ধাপে ধাপে practical উদাহরণসহ শিখুন।','']
      .concat(steps.map(function(s,i){return (i+1)+'. '+s;}))
      .concat(['',hashtags.join(' ')]).join('\n');
    var thumb=topic?topic.thumbnailTexts[0]:'ধাপে ধাপে শিখুন';
    var issues=[];
    if(titles[0].length<60||titles[0].length>75)issues.push('title chars '+titles[0].length);
    if(sel.tags.length<25||sel.tags.length>30)issues.push('tag count '+sel.tags.length);
    if(sel.chars<480||sel.chars>498)issues.push('tag chars '+sel.chars);
    if((desc.match(/#/g)||[]).length!==3)issues.push('hashtags != 3');
    if(thumb.split(/\s+/).length>4)issues.push('thumbnail >4 words');
    return {version:'11.0.0',keyword:kw,topicId:topic?topic.id:null,category:topic?topic.category:null,
      keywordBn:topic?topic.keywordBn:null,keywordRoman:topic?topic.keywordRoman:null,
      title:titles[0],titleVariants:titles,description:desc,hashtags:hashtags,
      tags:sel.tags,tagChars:sel.chars,exactTagFit:sel.exact,
      thumbnailText:thumb,thumbnailRoman:topic?topic.thumbnailRoman[0]:null,
      chapterPlan:topic?topic.chapters:[],chapterPlanRoman:topic?topic.chaptersRoman:[],
      autocompleteSeeds:topic?topic.autocompleteSeeds:[],
      metrics:{volume:null,cpcUsd:null,difficulty:null,note:'unavailable until real source'},
      validation:{ok:issues.length===0,issues:issues}};
  }
  function buildPackageAsync(keyword,supplied,opts){
    if(!LOADER)return Promise.resolve(buildPackage(keyword,supplied));
    return LOADER.loadTopic(keyword,opts).then(function(topic){
      return buildPackage(keyword,supplied,topic);
    });
  }
  var api={version:'11.0.0',buildPackage:buildPackage,buildPackageAsync:buildPackageAsync,
    findLoadedTopic:findLoadedTopic,loader:LOADER,
    counts:LOADER&&LOADER.manifest?LOADER.manifest.counts:null,
    nichePacks:LOADER&&LOADER.manifest?LOADER.manifest.nichePacks:[]};
  g.SEOAgentUpgradeV11=api;
  if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
