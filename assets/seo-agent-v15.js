/* SEO Agent v15 (2026-12-26) — 4 upgrades, core logic UNCHANGED:
   1) auto 1 Best Keyword, 2) auto competitor research on it (v14 runAuto/
      autoResearch delegated as-is; v15 only enriches its output).
   Adds: Deep Competitor Insights (🔥 Outlier subs<5,000 & views>50,000,
   VPH + video age, common hidden tags + title patterns), thumbnail pattern
   analysis + 2 text hooks, 1-click ready-to-upload package (3 titles,
   150-200w description, comma tags <=500 + Copy Tags), 24h niche+intent
   cache, 1-click copy / CSV / Google Sheets (TSV) export.
   Honest: missing views/subs/date/tags/colors = null/unavailable, never invented.
   No inserted angle (mistakes/secret/income/viral) unless in keyword. */
(function(g){'use strict';
var CONFIG={version:'15.0.0',public:true,secretCodeRequired:false,
  outlier:{maxSubscribers:5000,minViews:50000,badge:'🔥 Outlier'},
  cacheTtlMs:24*3600*1000,cachePrefix:'seo15:'};
function norm(s){return String(s||'').toLowerCase().replace(/\s+/g,' ').trim();}
function titleCase(s){return norm(s).replace(/\b\w/g,function(c){return c.toUpperCase();})
 .replace(/\bSeo\b/g,'SEO').replace(/\bYoutube\b/g,'YouTube').replace(/\bAi\b/g,'AI');}
var BANNED=['mistake','mistakes','ভুল','secret','income','viral','hack','hacks','trick','tricks','earn money','make money','rich','overnight','guaranteed','shocking','আয়','গোপন'];
function hasBanned(t,kw){t=norm(t);kw=norm(kw);
  return BANNED.some(function(b){return t.indexOf(b)>=0&&kw.indexOf(b)<0;});}
function num(v){if(v===null||v===undefined||v==='')return null;
  var n=Number(String(v).replace(/[, ]/g,''));return isFinite(n)?n:null;}
function v14(){if(g.SEOAgentV14)return g.SEOAgentV14;
  try{if(typeof require==='function')
    return require('../seo-agent-v14-public-2026-12-26/seo-agent-v14-public.js');}catch(e){}
  return null;}

/* ---------- 1. Deep Competitor Insights ---------- */
function ageInfo(publishedAt,now){
  var t=publishedAt?new Date(publishedAt).getTime():NaN;
  if(!isFinite(t))return {ageHours:null,ageLabel:'unavailable',publishedAt:publishedAt||null};
  var h=Math.max(0,(now-t)/3600000);
  var label=h<1?Math.max(1,Math.round(h*60))+'m ago':h<24?Math.round(h)+'h ago'
    :h<24*30?Math.round(h/24)+'d ago':h<24*365?Math.round(h/(24*30))+'mo ago'
    :Math.round(h/(24*365)*10)/10+'y ago';
  return {ageHours:Math.round(h*10)/10,ageLabel:label,publishedAt:new Date(t).toISOString()};}
function enrichCompetitor(c,now){
  c=c||{};var views=num(c.views!=null?c.views:c.viewCount);
  var subs=num(c.subscribers!=null?c.subscribers:(c.subscriberCount!=null?c.subscriberCount:c.channelSubscribers));
  var age=ageInfo(c.publishedAt||c.published||c.date,now);
  var outlier=(subs!==null&&views!==null&&subs<CONFIG.outlier.maxSubscribers&&views>CONFIG.outlier.minViews);
  var vph=(views!==null&&age.ageHours!==null&&age.ageHours>0)
    ?Math.round(views/Math.max(age.ageHours,1/60)*10)/10:null;
  return {title:c.title||'',channel:c.channel||c.channelTitle||'',url:c.url||c.link||null,
    views:views,subscribers:subs,publishedAt:age.publishedAt,
    ageHours:age.ageHours,ageLabel:age.ageLabel,vph:vph,
    vphLabel:vph===null?'unavailable':vph.toLocaleString('en-US')+' views/hour',
    outlier:outlier,badge:outlier?CONFIG.outlier.badge:null,
    viewsPerSubscriber:(views!==null&&subs)?Math.round(views/subs*10)/10:null,
    tags:(c.tags||[]).map(norm).filter(Boolean),
    thumbnail:c.thumbnail||null,
    thumbnailText:c.thumbnailText||(c.thumbnail&&c.thumbnail.text)||null,
    thumbnailColors:c.thumbnailColors||(c.thumbnail&&c.thumbnail.colors)||
      (c.thumbnail&&c.thumbnail.dominantColor?[c.thumbnail.dominantColor]:[])};
}
function freqList(items,minCount,limit){
  var f={};items.forEach(function(x){if(x)f[x]=(f[x]||0)+1;});
  return Object.keys(f).filter(function(k){return f[k]>=(minCount||1);})
    .sort(function(a,b){return f[b]-f[a]||a.localeCompare(b);})
    .slice(0,limit||20).map(function(k){return {value:k,count:f[k]};});}
function commonHiddenTags(videos,kw){
  var all=[];videos.forEach(function(v){var seen={};
    v.tags.forEach(function(t){if(!seen[t]&&!hasBanned(t,kw)){seen[t]=1;all.push(t);}});});
  var n=videos.length;
  return freqList(all,Math.min(2,n),30).map(function(x){
    return {tag:x.value,competitorCount:x.count,
      ratio:n?Math.round(x.count/n*100)/100:null};});
}
function titlePatterns(videos,kw){
  var titles=videos.map(function(v){return v.title;}).filter(Boolean),n=titles.length||1;
  function pct(re){var c=titles.filter(function(t){return re.test(t);}).length;
    return {count:c,ratio:Math.round(c/n*100)/100};}
  var ngrams=[];
  titles.forEach(function(t){var w=norm(t).replace(/[^a-z0-9\u0980-\u09FF ]/g,'').split(' ').filter(Boolean),seen={};
    for(var len=2;len<=3;len++)for(var i=0;i+len<=w.length;i++){
      var ph=w.slice(i,i+len).join(' ');
      if(!seen[ph]&&ph!==norm(kw)&&!hasBanned(ph,kw)){seen[ph]=1;ngrams.push(ph);}}});
  return {sampleSize:titles.length,
    startsHowTo:pct(/^how to\b/i),question:pct(/\?/),hasYear:pct(/\b20\d\d\b/),
    hasBangla:pct(/bangla|বাংলা/i),completeGuide:pct(/complete guide/i),
    stepByStep:pct(/step by step/i),tutorial:pct(/tutorial/i),
    separatorPipe:pct(/\|/),separatorDash:pct(/\s-\s/),hasNumber:pct(/\b\d+\b/),
    commonPhrases:freqList(ngrams,Math.min(2,n),15)
      .map(function(x){return {phrase:x.value,count:x.count};})};
}
function deepCompetitorInsights(competitors,kw,opts){
  opts=opts||{};var now=opts.now||Date.now();
  var videos=(competitors||[]).map(function(c){return enrichCompetitor(c,now);})
    .sort(function(a,b){return (b.vph||0)-(a.vph||0)||(b.views||0)-(a.views||0);});
  return {keyword:norm(kw),competitorCount:videos.length,videos:videos,
    outliers:videos.filter(function(v){return v.outlier;}),
    outlierCount:videos.filter(function(v){return v.outlier;}).length,
    commonHiddenTags:commonHiddenTags(videos,kw),
    titlePatterns:titlePatterns(videos,kw),
    note:'Outlier = subscribers <5,000 AND views >50,000; VPH = views / age hours; missing data = unavailable'};
}

/* ---------- 2. Thumbnail pattern analysis + 2 hooks ---------- */
function thumbnailAnalysis(videos,kw,title,description){
  var texts=videos.map(function(v){return v.thumbnailText;}).filter(Boolean);
  var colors=[];videos.forEach(function(v){(v.thumbnailColors||[]).forEach(function(c){colors.push(norm(c));});});
  var words=[];texts.forEach(function(t){norm(t).split(' ').forEach(function(w){if(w.length>2)words.push(w);});});
  var avgWords=texts.length?Math.round(texts.reduce(function(s,t){return s+t.split(/\s+/).length;},0)/texts.length*10)/10:null;
  var core=norm(kw).split(' ').filter(function(w){
    return ['how','to','the','a','for','of','in','on','tutorial','guide'].indexOf(w)<0;});
  var core2=titleCase(core.slice(-2).join(' ')||kw);
  var hooks=[core2+' শিখুন','ধাপে ধাপে '+core2].filter(function(h,i,a){
    return h.split(/\s+/).length<=4&&!hasBanned(h,kw)&&a.indexOf(h)===i;});
  while(hooks.length<2)hooks.push(core2+' Bangla');
  return {sampleSize:texts.length,
    competitorThumbnails:videos.filter(function(v){return v.thumbnail;})
      .map(function(v){return {title:v.title,thumbnail:v.thumbnail,text:v.thumbnailText,colors:v.thumbnailColors};}),
    commonTextWords:freqList(words,1,10),commonColors:freqList(colors,1,10),
    avgThumbnailWords:avgWords,
    patternNote:texts.length?'based on supplied competitor thumbnail text/colors'
      :'unavailable: competitor thumbnail text/colors not supplied; hooks from keyword meaning',
    hooks:hooks.slice(0,2).map(function(text){return {text:text,
      words:text.split(/\s+/).length,
      style:{width:1280,height:720,contrast:'high',mobileReadable:true,
        suggestedColors:freqList(colors,1,3).map(function(c){return c.value;})},
      notes:['3-4 big words','keyword/title/description meaning match','not full title repeat']};})};
}

/* ---------- 3. 1-click ready-to-upload package ---------- */
function wordCount(s){return String(s||'').trim().split(/\s+/).filter(Boolean).length;}
function buildDescription(kw,titles,phrases,hashtags){
  var T=titleCase(kw);
  var lines=[T+' — এই ভিডিওতে ধাপে ধাপে practical উদাহরণসহ শিখুন।',
    T+' ঠিকভাবে করলে আপনার কাজের ফলাফল পরিমাপ করা সহজ হবে।','',
    'এই ভিডিওতে যা যা থাকছে:'];
  phrases.forEach(function(ph,i){lines.push((i+1)+'. '+titleCase(ph)+' — বাস্তব উদাহরণ দিয়ে বোঝানো হয়েছে।');});
  lines.push('','কীভাবে শুরু করবেন:',
    'প্রথমে লক্ষ্য ঠিক করুন, তারপর প্রতিটি ধাপ একে একে অনুসরণ করুন।',
    'প্রতিটি ধাপ শেষ করে ফলাফল যাচাই করুন, ভুল হলে আগের ধাপে ফিরে ঠিক করুন।',
    'নিয়মিত অনুশীলন করলে দক্ষতা বাড়বে এবং কাজের মান ধীরে ধীরে উন্নত হবে।',
    'ভিডিওটি শেষ পর্যন্ত দেখুন, নোট নিন, তারপর নিজের কাজে প্রয়োগ করুন।',
    'কোনো ধাপে সমস্যা হলে কমেন্টে আপনার প্রশ্নটি পরিষ্কার করে লিখুন।',
    'আপনার ওয়েবসাইট বা চ্যানেলের SEO audit চাইলে বিবরণের যোগাযোগে বার্তা পাঠান।',
    'পরের ভিডিওতে আরও গভীর practical উদাহরণ নিয়ে আলোচনা করা হবে।','',
    'Chapters:','00:00 Introduction','00:45 Step by step process','04:30 Checklist and summary','');
  var desc=lines.join('\n');
  var extra=['মনে রাখুন, একবারে সব বদলাতে যাবেন না; একটি করে পরিবর্তন করুন এবং ফলাফল মাপুন।',
    'ভালো ফলাফলের জন্য ধারাবাহিকতা সবচেয়ে গুরুত্বপূর্ণ, তাই প্রতিদিন অল্প অল্প করে এগিয়ে যান।',
    'এই পদ্ধতি নতুন ও অভিজ্ঞ সবার জন্যই উপযোগী, শুধু ধৈর্য ধরে অনুসরণ করতে হবে।'];
  var i=0;
  while(wordCount(desc+' '+hashtags.join(' '))<160&&i<extra.length){desc+='\n'+extra[i++];}
  desc+='\n\n'+hashtags.join(' ');
  while(wordCount(desc)>200){var parts=desc.split('\n');
    var idx=parts.length-3; if(idx<4)break; parts.splice(idx,1); desc=parts.join('\n');}
  return desc;
}
function buildPackage(bestKeyword,research,competitors,opts){
  opts=opts||{};var kw=norm(bestKeyword),base=null,engine=v14();
  if(engine&&engine.buildPackage)base=engine.buildPackage(kw,research||{});
  if(!base)throw new Error('v14 engine unavailable: load seo-agent-v14-public.js first (core logic unchanged)');
  var insights=deepCompetitorInsights(competitors||(research&&research.competitors)||[],kw,opts);
  // merge common hidden tags into tag pool evidence (best keyword stays first)
  var hashtags=base.hashtags.slice(0,3);
  var desc=buildDescription(kw,base.titleVariants,base.tripledPhrases,hashtags);
  var thumb=thumbnailAnalysis(insights.videos,kw,base.title,desc);
  var tagsText=base.tags.join(', ');
  var issues=[];
  if(base.titleVariants.length!==3)issues.push('titles '+base.titleVariants.length);
  var wc=wordCount(desc); if(wc<150||wc>200)issues.push('description words '+wc);
  var first2=desc.split('\n').slice(0,2).join(' ');
  if(norm(first2).indexOf(kw)<0)issues.push('keyword not in first 2 lines');
  if((desc.match(/#/g)||[]).length!==3)issues.push('hashtags');
  if(tagsText.length>500)issues.push('tags chars '+tagsText.length);
  if(base.tags[0]!==kw)issues.push('best keyword not first tag');
  if(thumb.hooks.length!==2)issues.push('thumbnail hooks');
  return {version:'15.0.0',bestKeyword:kw,keyword:kw,
    titles:base.titleVariants,title:base.title,
    description:desc,descriptionWords:wc,hashtags:hashtags,
    tags:base.tags,tagsText:tagsText,tagChars:tagsText.length,
    copyTags:{label:'Copy Tags',text:tagsText},
    tripledPhrases:base.tripledPhrases,tripledCount:base.tripledCount,
    competitorInsights:insights,thumbnailAnalysis:thumb,
    thumbnailHooks:thumb.hooks,thumbnail:base.thumbnail,
    metrics:base.metrics,validation:{ok:issues.length===0,issues:issues}};
}

/* ---------- 4. 24h cache (niche+intent) + export ---------- */
var mem={};
function cacheKey(niche,intent){return CONFIG.cachePrefix+norm(niche)+'|'+norm(intent);}
function cacheGet(niche,intent,now){
  now=now||Date.now();var k=cacheKey(niche,intent);
  try{var r=mem[k];if(r&&now-r.t<CONFIG.cacheTtlMs)return {value:r.v,ageMs:now-r.t};
    if(typeof localStorage!=='undefined'){var s=localStorage.getItem(k);
      if(s){var p=JSON.parse(s);if(now-p.t<CONFIG.cacheTtlMs)return {value:p.v,ageMs:now-p.t};}}}catch(e){}
  return null;}
function cacheSet(niche,intent,value,now){
  now=now||Date.now();var k=cacheKey(niche,intent);mem[k]={t:now,v:value};
  try{if(typeof localStorage!=='undefined')
    localStorage.setItem(k,JSON.stringify({t:now,v:value}));}catch(e){}
  return value;}
function clearCache(){mem={};try{if(typeof localStorage!=='undefined'){
  Object.keys(localStorage).filter(function(k){return k.indexOf(CONFIG.cachePrefix)===0;})
    .forEach(function(k){localStorage.removeItem(k);});}}catch(e){}}
/* producer = existing unchanged best-keyword + auto competitor research */
function runCached(niche,intent,producer,opts){
  opts=opts||{};var now=opts.now||Date.now();
  if(!opts.force){var hit=cacheGet(niche,intent,now);
    if(hit)return Promise.resolve({result:hit.value,cacheHit:true,ageMs:hit.ageMs,
      niche:norm(niche),intent:norm(intent)});}
  return Promise.resolve().then(producer).then(function(result){
    cacheSet(niche,intent,result,now);
    return {result:result,cacheHit:false,ageMs:0,niche:norm(niche),intent:norm(intent)};});
}
function csvCell(v){v=String(v==null?'':v);
  return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}
function exportRows(pkg){
  var rows=[['section','field','value'],
    ['keyword','best_keyword',pkg.bestKeyword]];
  pkg.titles.forEach(function(t,i){rows.push(['title','title_'+(i+1),t]);});
  rows.push(['description','description',pkg.description],
    ['description','words',pkg.descriptionWords],
    ['tags','tags_comma_separated',pkg.tagsText],
    ['tags','tag_chars',pkg.tagChars],
    ['hashtags','hashtags',pkg.hashtags.join(' ')]);
  pkg.thumbnailHooks.forEach(function(h,i){rows.push(['thumbnail','hook_'+(i+1),h.text]);});
  pkg.competitorInsights.videos.forEach(function(v,i){
    rows.push(['competitor','video_'+(i+1),
      [v.badge||'',v.title,v.channel,'views='+(v.views==null?'unavailable':v.views),
       'subs='+(v.subscribers==null?'unavailable':v.subscribers),
       'vph='+(v.vph==null?'unavailable':v.vph),'age='+v.ageLabel].join(' | ')]);});
  pkg.competitorInsights.commonHiddenTags.forEach(function(t){
    rows.push(['hidden_tag',t.tag,t.competitorCount+' competitors']);});
  return rows;}
function toCSV(pkg){return exportRows(pkg).map(function(r){return r.map(csvCell).join(',');}).join('\n');}
function toTSV(pkg){return exportRows(pkg).map(function(r){
  return r.map(function(c){return String(c==null?'':c).replace(/\t/g,' ').replace(/\n/g,' ');}).join('\t');}).join('\n');}
function copyAllText(pkg){
  return ['Best Keyword: '+pkg.bestKeyword,'','Titles:']
    .concat(pkg.titles.map(function(t,i){return (i+1)+'. '+t;}))
    .concat(['','Description:',pkg.description,'','Tags:',pkg.tagsText,'',
      'Thumbnail Hooks:'].concat(pkg.thumbnailHooks.map(function(h){return '- '+h.text;})))
    .join('\n');}
function downloadCSV(pkg,doc){
  doc=doc||(typeof document!=='undefined'?document:null);if(!doc)return null;
  var blob=new Blob([toCSV(pkg)],{type:'text/csv'}),a=doc.createElement('a');
  a.href=URL.createObjectURL(blob);a.download=pkg.bestKeyword.replace(/\s+/g,'-')+'-seo-package.csv';
  a.click();return a.download;}
function attachCopyButtons(doc,pkg){
  doc=doc||(typeof document!=='undefined'?document:null);if(!doc)return [];
  var map={'copy-tags-btn':pkg.tagsText,'copy-all-btn':copyAllText(pkg),
    'copy-sheets-btn':toTSV(pkg)},done=[];
  Object.keys(map).forEach(function(id){var el=doc.getElementById&&doc.getElementById(id);
    if(!el)return;el.addEventListener('click',function(){
      if(g.navigator&&g.navigator.clipboard)g.navigator.clipboard.writeText(map[id]);});
    done.push(id);});
  var dl=doc.getElementById&&doc.getElementById('export-csv-btn');
  if(dl){dl.addEventListener('click',function(){downloadCSV(pkg,doc);});done.push('export-csv-btn');}
  return done;}
/* Full flow: cache -> (unchanged v14 best keyword/auto research via producer
   or v14.runAuto) -> v15 package. Competitors supplied by research result. */
function runAutoV15(niche,intent,opts){
  opts=opts||{};
  var producer=opts.producer||function(){
    var engine=v14();if(!engine)throw new Error('v14 engine unavailable');
    return engine.autoResearch(opts.keyword||niche,opts).then(function(r){
      return buildPackage(opts.keyword||niche,r,r.competitors||opts.competitors||[],opts);});};
  return runCached(niche,intent,producer,opts);
}
var api={version:'15.0.0',config:CONFIG,deepCompetitorInsights:deepCompetitorInsights,
  enrichCompetitor:enrichCompetitor,thumbnailAnalysis:thumbnailAnalysis,
  buildPackage:buildPackage,buildDescription:buildDescription,wordCount:wordCount,
  runCached:runCached,runAutoV15:runAutoV15,cacheGet:cacheGet,cacheSet:cacheSet,
  clearCache:clearCache,toCSV:toCSV,toTSV:toTSV,copyAllText:copyAllText,
  exportRows:exportRows,downloadCSV:downloadCSV,attachCopyButtons:attachCopyButtons};
g.SEOAgentV15=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
