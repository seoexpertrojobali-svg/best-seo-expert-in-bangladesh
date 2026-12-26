/* SEO Agent Upgrade v13 (2026-12-26)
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
  var LOADER = g.SEOAgentBackendLoaderV12 || null;
  if (!LOADER && typeof require === 'function') { try { LOADER = require('./backend-loader-v12.js'); } catch (e) {} }
  function norm(s){return String(s||'').toLowerCase().replace(/\s+/g,' ').trim();}
  function titleCase(s){return norm(s).replace(/\b\w/g,function(c){return c.toUpperCase();})
    .replace(/\bSeo\b/g,'SEO').replace(/\bGbp\b/g,'GBP').replace(/\bAeo\b/g,'AEO').replace(/\bGeo\b/g,'GEO')
    .replace(/\bLlm\b/g,'LLM').replace(/\bKgr\b/g,'KGR').replace(/\bCwv\b/g,'CWV').replace(/\bGa4\b/g,'GA4')
    .replace(/\bCrm\b/g,'CRM').replace(/\bApi\b/g,'API').replace(/\bCss\b/g,'CSS').replace(/\bHttps\b/g,'HTTPS')
    .replace(/\bInp\b/g,'INP').replace(/\bKpi\b/g,'KPI').replace(/\bLcp\b/g,'LCP').replace(/\bCls\b/g,'CLS')
    .replace(/\bYoutube\b/g,'YouTube').replace(/\bAi\b/g,'AI').replace(/\bShopify\b/g,'Shopify');}

  /* v13 keyword-matching fix (screenshot 2026-12-26): never insert an angle
     (mistakes/secret/income/viral/hack/...) that is not in the keyword itself.
     "how to start ecommerce business" must not become "... ৫টা ভুল করছেন?". */
  var BANNED_ANGLES=['mistake','mistakes','ভুল','secret','income','viral','hack','hacks','trick','tricks',
    'earn money','make money','rich','overnight','guaranteed','100%','shocking','আয়','টাকা আয়','গোপন'];
  function bannedIn(text,kw){
    var t=norm(text),k=norm(kw);
    return BANNED_ANGLES.filter(function(b){return t.indexOf(b)>=0&&k.indexOf(b)<0;});
  }
  function hasBanned(text,kw){return bannedIn(text,kw).length>0;}
  function sanitizeTitle(input,kw){
    var t=String(input||'');
    // drop any segment (split by | or - or ?) containing a banned angle not in kw
    var parts=t.split(/\s*[|?]\s*/).filter(function(seg){return seg&&!hasBanned(seg,kw);});
    t=parts.join(' | ').replace(/\s+/g,' ').trim();
    if(hasBanned(t,kw)||norm(t).indexOf(norm(kw))<0)return buildTitles(kw)[0];
    return t;
  }
  /* Meaningful phrases that will be TRIPLED: present verbatim (normalized) in
     title AND description AND tags. Derived only from the keyword + neutral
     guide words already in the title — no inserted angle. */
  function tripledPhrases(kw,title){
    var words=norm(kw).split(' '),out=[],seen={};
    var STOP=['how','to','the','a','an','for','of','in','on','and','with'];
    function add(ph){ph=norm(ph);var w=ph.split(' ');
      if(ph&&w.length>=2&&ph.length>=12&&STOP.indexOf(w[0])<0&&STOP.indexOf(w[w.length-1])<0&&!seen[ph]&&norm(title).indexOf(ph)>=0&&!hasBanned(ph,kw)){seen[ph]=1;out.push(ph);}}
    if(!seen[norm(kw)]&&norm(title).indexOf(norm(kw))>=0){seen[norm(kw)]=1;out.push(norm(kw));}
    for(var n=Math.min(4,words.length);n>=2;n--)
      for(var i=0;i+n<=words.length;i++)add(words.slice(i,i+n).join(' '));
    ['complete guide','step by step','tutorial bangla','bangla tutorial'].forEach(add);
    return out.slice(0,7);
  }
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
    var suffixes=[' Bangla - Complete Guide Step by Step 2026',' - Complete Guide Step by Step 2026',
      ' Bangla Tutorial - Complete Guide 2026',' - Step by Step Complete Guide 2026',
      ' Bangla - Step by Step Guide 2026',' Tutorial Bangla - Complete Guide 2026',
      ' - Complete Bangla Guide Step by Step 2026',' Bangla Guide Step by Step 2026',
      ' - Complete Guide Bangla 2026',' Bangla Tutorial Guide 2026',' - Complete Guide 2026'];
    var out=[];
    suffixes.forEach(function(suf){
      var t=(base+suf).replace(/Bangla Bangla/g,'Bangla').replace(/Tutorial Tutorial/g,'Tutorial');
      if(t.length>=60&&t.length<=75&&!hasBanned(t,kw)&&out.indexOf(t)<0)out.push(t);
    });
    // rank: most tripled phrases first, then closest to 68 chars
    out.sort(function(a,b){
      var d=tripledPhrases(kw,b).length-tripledPhrases(kw,a).length;
      return d||Math.abs(a.length-68)-Math.abs(b.length-68);
    });
    if(!out.length)out.push((base+' - Complete Guide 2026').slice(0,75));
    return out.slice(0,3);
  }
  /* Exact DP subset: first tag fixed, then 24-29 more, total 480-498. */
  function selectTags(first,pool,forced,kw){
    var seen={},cands=[];
    pool.forEach(function(t,i){t=norm(t);if(t&&t!==first&&!seen[t]&&t.length<=60&&!hasBanned(t,kw||first)){seen[t]=1;cands.push({tag:t,score:1000-i});}});
    (forced||[]).slice().reverse().forEach(function(t){t=norm(t);if(t&&t!==first&&!seen[t]){seen[t]=1;cands.unshift({tag:t,score:5000});}});
    cands=cands.slice(0,40).concat(cands.slice(40).sort(function(a,b){return a.tag.length-b.tag.length;}).slice(0,80));
    var forcedTags=(forced||[]).map(norm).filter(function(t){return t&&t!==first;});
    var startTags=[first].concat(forcedTags);
    var dp={}; dp[startTags.length+'|'+startTags.join(', ').length]={score:10000,prev:null,idx:-1,seed:startTags};
    cands=cands.filter(function(c){return forcedTags.indexOf(c.tag)<0;});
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
      var tags=startTags.slice(),chars=tags.join(', ').length;
      cands.forEach(function(c){if(tags.length<30&&chars+2+c.tag.length<=498){tags.push(c.tag);chars+=2+c.tag.length;}});
      return {tags:tags,chars:chars,exact:false};
    }
    var idxs=[],key=bestKey;
    while(key&&dp[key].idx>=0){idxs.push(dp[key].idx);key=dp[key].prev;}
    idxs.reverse();
    var seedTags=[];var kk=bestKey;while(kk){if(dp[kk].seed)seedTags=dp[kk].seed;kk=dp[kk].prev;}
    var tags2=seedTags.concat(idxs.map(function(i){return cands[i].tag;}));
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
    pool=pool.concat([kw+' bangla',kw+' tutorial',kw+' guide',kw+' tips',kw+' checklist',kw+' step by step',
      kw+' complete guide',kw+' bangla tutorial',kw+' tutorial bangla','seo bangla','digital marketing bangla',
      'bangla tutorial','complete guide','step by step']);
    var cw=kw.split(' ').filter(function(w){return ['how','to','the','a','for','of','in','on'].indexOf(w)<0;});
    for(var ci=0;ci<cw.length;ci++)for(var cj=ci+2;cj<=cw.length;cj++){
      var sub=cw.slice(ci,cj).join(' ');
      pool.push(sub,sub+' bangla',sub+' tutorial',sub+' guide',sub+' tips');}
    cw.forEach(function(w){pool.push(w,w+' bangla',w+' tutorial',w+' guide',w+' tips',w+' seo',w+' checklist');});
    pool.push('seo tutorial','seo guide','seo tips','seo checklist','digital marketing','marketing bangla','tutorial bangla','bangla guide');
    var phrases=tripledPhrases(kw,titles[0]);
    var sel=selectTags(kw,pool,phrases,kw);
    var hashtags=topic?topic.hashtags.slice(0,3):['#SEOBangla','#DigitalMarketing','#Tutorial'];
    var steps=topic?topic.stepsBn:['লক্ষ্য ঠিক করুন','ধাপে ধাপে কাজ করুন','ফলাফল মাপুন'];
    var desc=[titleCase(kw)+' — ধাপে ধাপে practical উদাহরণসহ শিখুন।','',
      'এই ভিডিওতে থাকছে: '+phrases.join(', ')+'.','']
      .concat(steps.map(function(s,i){return (i+1)+'. '+s;}))
      .concat(['',hashtags.join(' ')]).join('\n');
    var coreWords=kw.split(' ').filter(function(w){return ['how','to','the','a','for','of','in','on'].indexOf(w)<0;});
    var thumb=titleCase(coreWords.slice(-2).join(' '))+' শিখুন';
    if(hasBanned(thumb,kw)||thumb.split(/\s+/).length>4)thumb='ধাপে ধাপে শিখুন';
    var issues=[];
    if(titles[0].length<60||titles[0].length>75)issues.push('title chars '+titles[0].length);
    if(sel.tags.length<25||sel.tags.length>30)issues.push('tag count '+sel.tags.length);
    if(sel.chars<480||sel.chars>498)issues.push('tag chars '+sel.chars);
    if((desc.match(/#/g)||[]).length!==3)issues.push('hashtags != 3');
    if(thumb.split(/\s+/).length>4)issues.push('thumbnail >4 words');
    var tripled=phrases.filter(function(ph){
      return norm(titles[0]).indexOf(ph)>=0&&norm(desc).indexOf(ph)>=0&&sel.tags.indexOf(ph)>=0;});
    if(tripled.length<5)issues.push('tripled '+tripled.length+' < 5');
    ['title','description','thumbnail'].forEach(function(f){});
    if(hasBanned(titles[0],kw))issues.push('banned angle in title: '+bannedIn(titles[0],kw).join(','));
    if(hasBanned(desc,kw))issues.push('banned angle in description');
    if(hasBanned(thumb,kw))issues.push('banned angle in thumbnail');
    if(sel.tags.some(function(t){return hasBanned(t,kw);}))issues.push('banned angle in tags');
    return {version:'13.0.0',keyword:kw,tripledPhrases:tripled,tripledCount:tripled.length,topicId:topic?topic.id:null,category:topic?topic.category:null,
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
  var api={version:'13.0.0',buildPackage:buildPackage,buildPackageAsync:buildPackageAsync,sanitizeTitle:sanitizeTitle,tripledPhrases:tripledPhrases,bannedIn:bannedIn,
    findLoadedTopic:findLoadedTopic,loader:LOADER,
    counts:LOADER&&LOADER.manifest?LOADER.manifest.counts:null,
    nichePacks:LOADER&&LOADER.manifest?LOADER.manifest.nichePacks:[]};
  g.SEOAgentUpgradeV13=api;
  if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
