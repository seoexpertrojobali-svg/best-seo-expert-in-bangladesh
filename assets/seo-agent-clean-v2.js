/* SEO Agent CLEAN v2 (2026-12-26) — Priya fixes: topic hashtags, real ranked tags (competitor+autocomplete, no fragments), honest tripled (real phrases only), title Keyword+Power+Emotional if fits 60-75. — ONE single version consolidating v14+v15+v16.
   Boss order: PUBLIC, secret gate OFF (secret code later when stronger).
   No duplicate loaders: this file loads nothing, requires nothing, and is the
   only script to include. Core flow unchanged: 1) auto 1 Best Keyword,
   2) auto competitor research on it. Manual sections removed from UI; their
   work runs auto internally. Honest data: volume/CPC/difficulty/KGR are
   null/unavailable unless a real source returns them; generated relevance
   tags are labelled generated and never claimed ranked/high-volume.
   No inserted angle (mistakes/secret/income/viral...) unless in keyword. */
(function(g){'use strict';
var CONFIG={version:'clean-2.0.0',public:true,secretCodeRequired:false,
 removedSections:['Video Audit','Channel Audit','Search Ranking Power Check','More APIs: Search Suggestion Expansion'],
 workerProxyUrl:'',cacheTtlMs:24*3600*1000,cachePrefix:'seoClean:',
 outlier:{maxSubscribers:5000,minViews:50000,badge:'🔥 Outlier'},
 superOutlier:{ratio:3,badge:'🔥 Super Outlier'},
 quota:{youtubeDailyUnits:10000,searchCostUnits:100,commentsCostUnits:1}};
function norm(s){return String(s||'').toLowerCase().replace(/\s+/g,' ').trim();}
function tc(s){return norm(s).replace(/\b\w/g,function(c){return c.toUpperCase();})
 .replace(/\bSeo\b/g,'SEO').replace(/\bYoutube\b/g,'YouTube').replace(/\bAi\b/g,'AI')
 .replace(/\bGbp\b/g,'GBP').replace(/\bAeo\b/g,'AEO').replace(/\bGeo\b/g,'GEO').replace(/\bLlm\b/g,'LLM');}
var BANNED=['mistake','mistakes','ভুল','secret','income','viral','hack','hacks','trick','tricks','earn money','make money','rich','overnight','guaranteed','100%','shocking','আয়','গোপন'];
function bannedIn(t,kw){t=norm(t);kw=norm(kw);return BANNED.filter(function(b){return t.indexOf(b)>=0&&kw.indexOf(b)<0;});}
function hasBanned(t,kw){return bannedIn(t,kw).length>0;}
function sanitizeTitle(title,kw){var parts=String(title||'').split('|').map(function(p){return p.trim();})
 .filter(function(p){return p&&!hasBanned(p,kw);});
 var t=parts.join(' | ');if(!t||norm(t).indexOf(norm(kw))<0)t=buildTitles(kw)[0];
 if(t.length>75)t=t.slice(0,75).replace(/\s+\S*$/,'');
 return t;}
function num(v){if(v==null||v==='')return null;var n=Number(String(v).replace(/[, ]/g,''));return isFinite(n)?n:null;}
function median(a){a=a.filter(function(x){return x!=null;}).sort(function(x,y){return x-y;});
 if(!a.length)return null;var m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2;}
function clamp(x,a,b){return Math.max(a,Math.min(b,x));}
function round1(x){return x==null?null:Math.round(x*10)/10;}

/* ---- Public UI: remove manual sections, secret gate off ---- */
function removeManualSections(doc){
 doc=doc||(typeof document!=='undefined'?document:null);if(!doc)return {removed:[]};
 var removed=[];
 CONFIG.removedSections.forEach(function(name){
  var els=doc.querySelectorAll('section,div,article,form');
  for(var i=0;i<els.length;i++){var el=els[i];
   var h=el.querySelector&&el.querySelector('h1,h2,h3,h4,legend');
   var txt=h?h.textContent.trim():'';
   if(txt===name||txt.indexOf(name)===0){el.remove();removed.push(name);break;}}});
 doc.querySelectorAll('[id*="secret" i],[class*="secret" i],[id*="lock" i],[class*="lock" i]').forEach(function(el){
  if(/secret|code|unlock/i.test(el.textContent||''))el.style.display='none';});
 doc.querySelectorAll('[disabled]').forEach(function(el){el.removeAttribute('disabled');});
 return {removed:removed,public:true,secretCodeRequired:false};}

/* ---- Auto competitor research (suggest sources, source-labelled) ---- */
var memCache={};
function cacheGetRaw(k){try{var r=memCache[k];if(r&&Date.now()-r.t<CONFIG.cacheTtlMs)return r.v;
 if(typeof localStorage!=='undefined'){var s=localStorage.getItem(CONFIG.cachePrefix+k);
  if(s){var p=JSON.parse(s);if(Date.now()-p.t<CONFIG.cacheTtlMs)return p.v;}}}catch(e){}return null;}
function cacheSetRaw(k,v){memCache[k]={t:Date.now(),v:v};
 try{if(typeof localStorage!=='undefined')localStorage.setItem(CONFIG.cachePrefix+k,JSON.stringify({t:Date.now(),v:v}));}catch(e){}}
function suggestUrls(seed){var q=encodeURIComponent(seed);return [
 {source:'youtube',url:'https://suggestqueries.google.com/complete/search?client=youtube&ds=yt&q='+q},
 {source:'google',url:'https://suggestqueries.google.com/complete/search?client=firefox&q='+q},
 {source:'bing',url:'https://api.bing.com/osjson.aspx?query='+q},
 {source:'duckduckgo',url:'https://duckduckgo.com/ac/?q='+q+'&type=list'},
 {source:'wikipedia',url:'https://en.wikipedia.org/w/api.php?action=opensearch&search='+q+'&limit=10&format=json&origin=*'}];}
function parseSuggest(source,raw){try{if(Array.isArray(raw)){
 if(Array.isArray(raw[1]))return raw[1].map(String);
 return raw.map(function(x){return String(x.phrase||x);});}}catch(e){}return [];}
function fetchJson(url,fetchFn){var f=fetchFn||(typeof fetch!=='undefined'?fetch:null);
 if(!f)return Promise.reject(new Error('fetch unavailable'));
 var target=CONFIG.workerProxyUrl?CONFIG.workerProxyUrl.replace(/\/$/,'')+'/?url='+encodeURIComponent(url):url;
 return f(target).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();});}
/* Ranked-tag evidence: score from returned order per source (rank) +
   competitor tag frequency. Generated tags get low relevance score and are
   labelled generated — they are NOT ranked/high-volume proof. */
function autoResearch(keyword,opts){opts=opts||{};var kw=norm(keyword);
 var seeds=[kw,kw+' bangla',kw+' tutorial','how to '+kw,'best '+kw],jobs=[];
 seeds.forEach(function(seed){suggestUrls(seed).forEach(function(s){
  var key=s.source+':'+seed,cached=cacheGetRaw(key);
  if(cached){jobs.push(Promise.resolve({source:s.source,seed:seed,items:cached,status:'cache'}));return;}
  jobs.push(fetchJson(s.url,opts.fetchFn).then(function(raw){
   var items=parseSuggest(s.source,raw).map(norm).filter(Boolean);cacheSetRaw(key,items);
   return {source:s.source,seed:seed,items:items,status:'live'};})
  .catch(function(e){return {source:s.source,seed:seed,items:[],status:'unavailable',reason:String(e&&e.message||e)};}));});});
 return Promise.all(jobs).then(function(results){
  var ev={};
  function add(tag,score,source,rank){tag=norm(tag);if(!tag||hasBanned(tag,kw))return;
   ev[tag]=ev[tag]||{tag:tag,score:0,sources:[],bestRank:null,competitorFreq:0};
   ev[tag].score+=score;if(ev[tag].sources.indexOf(source)<0)ev[tag].sources.push(source);
   if(rank!=null&&(ev[tag].bestRank==null||rank<ev[tag].bestRank))ev[tag].bestRank=rank;}
  results.forEach(function(r){r.items.forEach(function(item,i){
   add(item,Math.max(1,10-i),r.source+'-suggest',i+1);});});
  var competitors=opts.competitors||[],compFreq={};
  competitors.forEach(function(c){var seen={};(c.tags||[]).forEach(function(t){t=norm(t);
   if(t&&!seen[t]){seen[t]=1;compFreq[t]=(compFreq[t]||0)+1;}});});
  Object.keys(compFreq).forEach(function(t){add(t,compFreq[t]*40,'competitor-tags',null);
   if(ev[t])ev[t].competitorFreq=compFreq[t];});
  var ranked=Object.keys(ev).map(function(k){return ev[k];})
   .sort(function(a,b){return b.score-a.score;});
  return {keyword:kw,rankedSuggestions:ranked,
   competitorTags:ranked.filter(function(r){return r.competitorFreq>0;}),
   competitorCount:competitors.length,competitors:competitors,
   sources:results.map(function(r){return {source:r.source,seed:r.seed,status:r.status,count:r.items.length};}),
   metrics:{volume:null,cpcUsd:null,difficulty:null,note:'unavailable until real source'}};});}
/* Core 1: auto 1 Best Keyword from candidates with real signals only. */
function chooseBestKeyword(candidates){var list=(candidates||[]).map(function(c){
  if(typeof c==='string')c={keyword:c};
  var score=0,reasons=[];
  if(c.suggestRank!=null){score+=Math.max(0,20-c.suggestRank);reasons.push('suggest rank '+c.suggestRank);}
  if(c.competitorFreq!=null){score+=c.competitorFreq*5;reasons.push('competitor freq '+c.competitorFreq);}
  if(c.volume!=null){score+=Math.log10(Math.max(c.volume,1))*10;reasons.push('volume '+c.volume+' ('+(c.volumeSource||'supplied')+')');}
  if(c.competition!=null){score-=c.competition/10;reasons.push('competition '+c.competition);}
  return {keyword:norm(c.keyword),score:round1(score),reasons:reasons,
   volume:c.volume!=null?c.volume:null,volumeSource:c.volumeSource||null};})
 .filter(function(c){return c.keyword;}).sort(function(a,b){return b.score-a.score;});
 return {bestKeyword:list.length?list[0].keyword:null,ranked:list,
  note:'volume only when a real source supplied it; otherwise null'};}

/* ---- Titles / tripled / tags with evidence / description ---- */
var POWER=['Complete','Ultimate','Practical','Step-by-Step'];
var EMOTIONAL=['Beginner-Friendly','সহজে শিখুন','Easy to Follow','ধাপে ধাপে শিখুন'];
function titleMeta(t){return {title:t,chars:t.length,
 power:POWER.filter(function(w){return t.indexOf(w)>=0;})[0]||null,
 emotional:EMOTIONAL.filter(function(w){return t.indexOf(w)>=0;})[0]||null};}
function buildTitles(kw){var base=tc(kw),cands=[];
 /* Keyword + Power + Emotional, only if the whole title fits 60-75;
    otherwise drop Emotional first, then shorten Power. No inserted angle. */
 [': Complete Beginner-Friendly Guide 2026',' - Complete Guide সহজে শিখুন 2026',
  ' Bangla: Complete Beginner-Friendly Guide 2026',' - Practical Beginner-Friendly Guide 2026',
  ': Ultimate Beginner-Friendly Tutorial 2026',' Bangla - Complete Guide সহজে শিখুন 2026',
  ' - Complete Step-by-Step Guide 2026',' Bangla - Complete Practical Guide 2026',
  ' - Complete Guide Step by Step 2026',' Bangla - Step by Step Guide 2026',
  ' - Complete Guide 2026',' Bangla Tutorial - Complete Guide 2026'].forEach(function(suf){
  var t=(base+suf).replace(/Bangla Bangla/g,'Bangla').replace(/Tutorial Tutorial/g,'Tutorial');
  if(t.length>=60&&t.length<=75&&!hasBanned(t,kw)&&cands.indexOf(t)<0)cands.push(t);});
 cands.sort(function(a,b){var ma=titleMeta(a),mb=titleMeta(b);
  return ((mb.power?1:0)+(mb.emotional?1:0))-((ma.power?1:0)+(ma.emotional?1:0));});
 if(!cands.length)cands.push((base+' - Complete Guide 2026').slice(0,75));
 return cands.slice(0,3);}
function tripledPhrases(kw,title){/* HONEST: only real contiguous keyword phrases
   actually present in the title. Generic filler (complete guide / step by
   step / tutorial bangla) is NOT counted. */
 var words=norm(kw).split(' '),out=[],seen={};
 var STOP=['how','to','the','a','an','for','of','in','on','and','with'];
 function add(ph){ph=norm(ph);var w=ph.split(' ');
  if(ph&&w.length>=2&&STOP.indexOf(w[0])<0&&STOP.indexOf(w[w.length-1])<0
   &&!seen[ph]&&norm(title).indexOf(ph)>=0&&!hasBanned(ph,kw)){seen[ph]=1;out.push(ph);}}
 if(norm(title).indexOf(norm(kw))>=0&&!seen[norm(kw)]){seen[norm(kw)]=1;out.push(norm(kw));}
 for(var n=Math.min(4,words.length);n>=2;n--)
  for(var i=0;i+n<=words.length;i++)add(words.slice(i,i+n).join(' '));
 return out;}
var FRAGMENT_TAGS=['complete guide','step by step','tutorial bangla','bangla tutorial',
 'seo bangla','digital marketing bangla','bangla guide','seo tutorial','seo guide','seo tips',
 'digital marketing','tutorial','guide','bangla','tips','checklist','research tutorial',
 'marketing tutorial','generation tutorial','page seo','seo tutorial bangla'];
function isRealTag(tag,kw){tag=norm(tag);var w=tag.split(' ');
 if(w.length<2||FRAGMENT_TAGS.indexOf(tag)>=0)return false;
 if(new Set(w).size!==w.length)return false; /* no repeated-word tags */
 /* a tag must carry topic meaning: share a content word with the keyword,
    or be a competitor/autocomplete phrase of 3+ words */
 var core=norm(kw).split(' ').filter(function(x){
  return ['how','to','the','a','for','of','in','on','tutorial','guide'].indexOf(x)<0;});
 var shares=core.some(function(c){return w.indexOf(c)>=0;});
 return shares||w.length>=3;}
function tagPool(kw,research,phrases){
 var ev={};
 function add(tag,score,source,rank,compFreq){tag=norm(tag);
  if(!tag||tag.length>60||hasBanned(tag,kw)||!isRealTag(tag,kw))return;
  ev[tag]=ev[tag]||{tag:tag,score:0,sources:[],bestRank:null,competitorFreq:0};
  ev[tag].score+=score;if(ev[tag].sources.indexOf(source)<0)ev[tag].sources.push(source);
  if(rank!=null&&(ev[tag].bestRank==null||rank<ev[tag].bestRank))ev[tag].bestRank=rank;
  if(compFreq)ev[tag].competitorFreq=Math.max(ev[tag].competitorFreq,compFreq);}
 add(kw,10000,'best-keyword',1,0);
 (phrases||[]).forEach(function(p){add(p,900,'tripled-phrase',null,0);});
 ((research&&research.rankedSuggestions)||[]).forEach(function(r,i){
  if(typeof r==='string'){add(r,500-i,'suggest',i+1,0);return;}
  (r.sources&&r.sources.length?r.sources:['suggest']).forEach(function(s){
   add(r.tag,(r.score||Math.max(1,100-i))*10,s,r.bestRank!=null?r.bestRank:i+1,r.competitorFreq||0);});});
 ((research&&research.competitorTags)||[]).forEach(function(r){
  if(typeof r==='string')add(r,400,'competitor-tags',null,1);
  else add(r.tag,(r.competitorFreq||1)*400,'competitor-tags',null,r.competitorFreq||0);});
 var core2=kw.split(' ').slice(0,2).join(' ');
 var gen=[kw+' bangla',kw+' in bangla',kw+' for beginners',kw+' step by step',
  kw+' complete guide',kw+' practical guide',kw+' 2026',kw+' guide bangla',kw+' tips bangla',kw+' checklist bangla',
  'learn '+kw,'how to learn '+core2,core2+' bangla',core2+' tutorial bangla',
  core2+' guide bangla',core2+' for beginners',core2+' step by step bangla',
  core2+' complete guide bangla',core2+' practical guide',core2+' tips for beginners',
  kw+' explained in bangla',kw+' full tutorial bangla',kw+' beginner guide bangla',
  core2+' tools',core2+' basics',core2+' strategy',core2+' examples',core2+' checklist',
  core2+' tutorial for beginners',core2+' guide for beginners',
  kw+' tutorial for beginners',kw+' guide for beginners'];
 var coreWords=kw.split(' ').filter(function(w){
  return ['how','to','the','a','for','of','in','on','tutorial','guide'].indexOf(w)<0;});
 coreWords.forEach(function(w){['tools','guide','tips','bangla','basics','strategy',
  'methods','examples','checklist','tutorial'].forEach(function(m){
   gen.push(w+' '+m,w+' '+m+' bangla');});});
 gen.forEach(function(t,i){add(t,Math.max(1,60-i),'keyword-relevance-generated',null,0);});
 return Object.keys(ev).map(function(k){return ev[k];})
  .sort(function(a,b){return b.score-a.score;});}
function selectTags(kw,pool,forced){
 var forcedTags=(forced||[]).map(norm).filter(function(t){return t&&t!==kw;});
 var byTag={};pool.forEach(function(e){byTag[e.tag]=e;});
 var start=[kw].concat(forcedTags),dp={};
 function seedScore(tags){return tags.reduce(function(s,t){return s+(byTag[t]?byTag[t].score:0);},0);}
 dp[start.length+'|'+start.join(', ').length]={score:seedScore(start),idxs:[],seed:start};
 var cands=pool.filter(function(e){return start.indexOf(e.tag)<0;});
 cands=cands.slice(0,50).concat(cands.slice(50).sort(function(a,b){return a.tag.length-b.tag.length;}).slice(0,90));
 cands.forEach(function(c,idx){
  Object.keys(dp).sort(function(a,b){return +b.split('|')[0]-+a.split('|')[0];}).forEach(function(key){
   var p=key.split('|'),count=+p[0],cost=+p[1];if(count>=30)return;
   var nc=cost+2+c.tag.length;if(nc>498)return;
   var nk=(count+1)+'|'+nc,ns=dp[key].score+c.score;
   if(!dp[nk]||ns>dp[nk].score)dp[nk]={score:ns,idxs:dp[key].idxs.concat(idx)};});});
 var bestKey=null,best=-1;
 Object.keys(dp).forEach(function(key){var p=key.split('|');
  if(+p[0]>=25&&+p[0]<=30&&+p[1]>=480&&+p[1]<=498&&dp[key].score>best){best=dp[key].score;bestKey=key;}});
 var tags,exact=true;
 if(!bestKey){exact=false;tags=start.slice();var chars=tags.join(', ').length;
  cands.forEach(function(c){if(tags.length<30&&chars+2+c.tag.length<=498){tags.push(c.tag);chars+=2+c.tag.length;}});}
 else{tags=start.concat(dp[bestKey].idxs.map(function(i){return cands[i].tag;}));}
 /* best keyword first; rest ordered by evidence score (ranked proof) */
 var rest=tags.slice(1).sort(function(a,b){
  return ((byTag[b]||{}).score||0)-((byTag[a]||{}).score||0);});
 tags=[kw].concat(rest);
 var evidence=tags.map(function(t,i){var e=byTag[t]||{score:0,sources:['unknown'],bestRank:null,competitorFreq:0};
  return {position:i+1,tag:t,score:round1(e.score),sources:e.sources,
   bestSuggestRank:e.bestRank,competitorFreq:e.competitorFreq,
   proof:e.sources.indexOf('keyword-relevance-generated')>=0&&e.sources.length===1
    ?'generated relevance only — not ranked/high-volume proof'
    :'source-labelled: '+e.sources.join(' + ')};});
 return {tags:tags,chars:tags.join(', ').length,exact:exact,evidence:evidence};}
function topicHashtags(kw){function camel(ph){return tc(ph).replace(/[^A-Za-z0-9 ]/g,'')
  .split(' ').filter(Boolean).map(function(w){return w.charAt(0).toUpperCase()+w.slice(1);}).join('');}
 var w=norm(kw).split(' '),out=[];
 [kw,w.filter(function(x){return x!=='on';}).slice(0,2).join(' '),w.slice(-2).join(' ')+' bangla'].forEach(function(ph){
  var h='#'+camel(ph);if(h.length>2&&out.indexOf(h)<0)out.push(h);});
 return out.slice(0,3);}
function wordCount(s){return String(s||'').trim().split(/\s+/).filter(Boolean).length;}
function buildDescription(kw,phrases,hashtags){
 var T=tc(kw);
 var lines=[T+' — এই ভিডিওতে ধাপে ধাপে practical উদাহরণসহ শিখুন।',
  T+' ঠিকভাবে করলে আপনার কাজের ফলাফল পরিমাপ করা সহজ হবে।','',
  'এই ভিডিওতে যা যা থাকছে: '+phrases.join(', ')+'.',''];
 phrases.forEach(function(ph,i){lines.push((i+1)+'. '+tc(ph)+' — বাস্তব উদাহরণ দিয়ে বোঝানো হয়েছে।');});
 lines.push('','কীভাবে শুরু করবেন:',
  'প্রথমে লক্ষ্য ঠিক করুন, তারপর প্রতিটি ধাপ একে একে অনুসরণ করুন।',
  'প্রতিটি ধাপ শেষ করে ফলাফল যাচাই করুন, সমস্যা হলে আগের ধাপে ফিরে ঠিক করুন।',
  'নিয়মিত অনুশীলন করলে দক্ষতা বাড়বে এবং কাজের মান ধীরে ধীরে উন্নত হবে।',
  'ভিডিওটি শেষ পর্যন্ত দেখুন, নোট নিন, তারপর নিজের কাজে প্রয়োগ করুন।',
  'কোনো ধাপে সমস্যা হলে কমেন্টে আপনার প্রশ্নটি পরিষ্কার করে লিখুন।',
  'পরের ভিডিওতে আরও গভীর practical উদাহরণ নিয়ে আলোচনা করা হবে।','',
  'Chapters:','00:00 Introduction','00:45 Step by step process','04:30 Checklist and summary','');
 var desc=lines.join('\n');
 var extra=['মনে রাখুন, একবারে সব বদলাতে যাবেন না; একটি করে পরিবর্তন করুন এবং ফলাফল মাপুন।',
  'ভালো ফলাফলের জন্য ধারাবাহিকতা সবচেয়ে গুরুত্বপূর্ণ, তাই প্রতিদিন অল্প অল্প করে এগিয়ে যান।',
  'এই পদ্ধতি নতুন ও অভিজ্ঞ সবার জন্যই উপযোগী, শুধু ধৈর্য ধরে অনুসরণ করতে হবে।'];
 var i=0;
 while(wordCount(desc+' '+hashtags.join(' '))<160&&i<extra.length){desc+='\n'+extra[i++];}
 desc+='\n\n'+hashtags.join(' ');
 while(wordCount(desc)>200){var parts=desc.split('\n');var idx=parts.length-3;
  if(idx<4)break;parts.splice(idx,1);desc=parts.join('\n');}
 return desc;}

/* ---- Competitor enrichment: outlier/super-outlier/VPH/forensics ---- */
function durSec(c){var d=num(c.durationSec!=null?c.durationSec:c.durationSeconds);
 if(d!=null)return d;var s=String(c.duration||'');
 var m=s.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
 if(m&&(m[1]||m[2]||m[3]))return (+(m[1]||0))*3600+(+(m[2]||0))*60+(+(m[3]||0));
 var p=s.split(':').map(Number);
 if(p.length>=2&&p.every(isFinite))return p.reduce(function(a,x){return a*60+x;},0);
 return null;}
function fmtDur(s){if(s==null)return 'unavailable';s=Math.round(s);
 return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function enrich(c,now){c=c||{};now=now||Date.now();
 var views=num(c.views!=null?c.views:c.viewCount);
 var subs=num(c.subscribers!=null?c.subscribers:(c.subscriberCount!=null?c.subscriberCount:c.channelSubscribers));
 var t=c.publishedAt?new Date(c.publishedAt).getTime():NaN;
 var ah=isFinite(t)?Math.max(0,(now-t)/3600000):null;
 var ratio=(views!=null&&subs!=null&&subs>0)?views/subs:null;
 var outlier=subs!=null&&views!=null&&subs<CONFIG.outlier.maxSubscribers&&views>CONFIG.outlier.minViews;
 var sup=ratio!=null&&ratio>=CONFIG.superOutlier.ratio;
 return {title:c.title||'',channel:c.channel||c.channelTitle||'',url:c.url||null,
  views:views,subscribers:subs,durationSec:durSec(c),durationLabel:fmtDur(durSec(c)),
  publishedAt:c.publishedAt||null,ageHours:round1(ah),
  ageLabel:ah==null?'unavailable':ah<24?Math.round(ah)+'h ago':Math.round(ah/24)+'d ago',
  vph:(views!=null&&ah!=null&&ah>0)?round1(views/Math.max(ah,1/60)):null,
  viewsPerSubscriber:round1(ratio),outlier:outlier,superOutlier:sup,
  badge:sup?CONFIG.superOutlier.badge:(outlier?CONFIG.outlier.badge:null),
  tags:(c.tags||[]).map(norm).filter(Boolean),thumbnail:c.thumbnail||null,
  thumbnailText:c.thumbnailText||'',thumbnailColors:c.thumbnailColors||c.colors||[],
  faceExpression:c.faceExpression||null,textPlacement:c.textPlacement||null};}
function freqList(items,minCount,limit){var f={};
 items.forEach(function(x){if(x)f[x]=(f[x]||0)+1;});
 return Object.keys(f).filter(function(k){return f[k]>=(minCount||1);})
  .sort(function(a,b){return f[b]-f[a]||a.localeCompare(b);})
  .slice(0,limit||20).map(function(k){return {value:k,count:f[k]};});}
function deepCompetitorInsights(competitors,kw,opts){opts=opts||{};
 var videos=(competitors||[]).map(function(c){return enrich(c,opts.now);})
  .sort(function(a,b){return (b.vph||0)-(a.vph||0)||(b.views||0)-(a.views||0);});
 var allTags=[];videos.forEach(function(v){var seen={};v.tags.forEach(function(t){
  if(!seen[t]&&!hasBanned(t,kw)){seen[t]=1;allTags.push(t);}});});
 var titles=videos.map(function(v){return v.title;}).filter(Boolean),n=titles.length||1;
 function pct(re){var c=titles.filter(function(t){return re.test(t);}).length;
  return {count:c,ratio:Math.round(c/n*100)/100};}
 var top=videos.slice().sort(function(a,b){return (b.views||0)-(a.views||0);}).slice(0,10);
 var medDur=median(top.map(function(v){return v.durationSec;}));
 return {keyword:norm(kw),competitorCount:videos.length,videos:videos,
  outliers:videos.filter(function(v){return v.outlier;}),
  superOutliers:videos.filter(function(v){return v.superOutlier;}),
  commonHiddenTags:freqList(allTags,Math.min(2,videos.length||1),30)
   .map(function(x){return {tag:x.value,competitorCount:x.count,
    ratio:videos.length?Math.round(x.count/videos.length*100)/100:null};}),
  titlePatterns:{sampleSize:titles.length,startsHowTo:pct(/^how to\b/i),
   question:pct(/\?/),hasYear:pct(/\b20\d\d\b/),hasBangla:pct(/bangla|বাংলা/i),
   completeGuide:pct(/complete guide/i),stepByStep:pct(/step by step/i),
   separatorPipe:pct(/\|/),hasNumber:pct(/\b\d+\b/)},
  idealLength:medDur==null?{status:'unavailable',reason:'duration data নেই'}
   :{status:'ok',medianSec:Math.round(medDur),medianLabel:fmtDur(medDur),
     suggestedRange:fmtDur(medDur*0.85)+'–'+fmtDur(medDur*1.15)},
  note:'missing views/subs/date/tags = unavailable, never invented'};}
function predictive(keyword,competitors,now){
 var vs=(competitors||[]).map(function(c){return enrich(c,now);});
 var medViews=median(vs.map(function(v){return v.views;}));
 var medSubs=median(vs.map(function(v){return v.subscribers;}));
 var medVph=median(vs.map(function(v){return v.vph;}));
 if(medViews==null)return {keyword:keyword,status:'unavailable',
  reason:'competitor views unavailable — estimate বানানো হয়নি',
  difficulty:null,viralPotential:null,estimated30DayViews:null,
  disclaimer:'Estimate only — কোনো view/rank guarantee নয়।'};
 var outlierRatio=vs.length?vs.filter(function(v){return v.superOutlier;}).length/vs.length:0;
 var difficulty=Math.round(clamp(18+13*Math.log10(Math.max(medSubs||100,10)/100)
  +9*Math.log10(Math.max(medViews,10)/1000),5,95));
 var viral=Math.round(clamp(25+55*outlierRatio
  +(medVph!=null?clamp(medVph/Math.max(medViews,1)*720,0,25):0),5,95));
 var est=null;
 if(medVph!=null){var base=medVph*720;
  est={low:Math.round(base*0.15),mid:Math.round(base*0.4),high:Math.round(base*0.9),
   label:'Estimated 30-Day Views (estimate, guarantee নয়)',
   basis:'median competitor VPH '+round1(medVph)+' × 720h × 0.15–0.9'};}
 return {keyword:keyword,status:'ok',difficulty:difficulty,viralPotential:viral,
  matrix:{x:'Keyword Difficulty '+difficulty+'/100',y:'Viral Potential '+viral+'/100'},
  estimated30DayViews:est,medianViews:medViews,medianSubscribers:medSubs,
  disclaimer:'Heuristic estimate — view/rank guarantee নয়।'};}
var STOP={the:1,a:1,an:1,is:1,are:1,to:1,for:1,of:1,in:1,on:1,and:1,or:1,i:1,you:1,my:1,me:1,please:1,video:1,thanks:1,thank:1};
function contentGap(keyword,competitors,comments){
 var titles=(competitors||[]).map(function(c){return norm(c.title);}).join(' ');
 var list=(comments||[]).map(function(c){return typeof c==='string'?c:(c.text||c.textDisplay||'');}).filter(Boolean);
 if(!list.length)return {status:'unavailable',heading:'🎯 Content Gap',gaps:[],
  reason:'comments unavailable (commentThreads লাগবে) — gap বানানো হয়নি'};
 var themes={};
 list.forEach(function(text){
  if(!/\?|how|why|what|can i|কী|কেন|কীভাবে|কিভাবে|পারব|হবে/.test(norm(text)))return;
  var seen={};norm(text).replace(/[^\p{L}\p{N} ]/gu,' ').split(' ')
   .filter(function(w){return w.length>2&&!STOP[w];}).forEach(function(w){
    if(seen[w])return;seen[w]=1;themes[w]=themes[w]||{theme:w,mentions:0,examples:[]};
    themes[w].mentions++;if(themes[w].examples.length<2)themes[w].examples.push(text.slice(0,140));});});
 var gaps=Object.keys(themes).map(function(k){var t=themes[k];
   t.covered=titles.indexOf(k)>=0;t.score=t.mentions*(t.covered?0.4:1);return t;})
  .sort(function(a,b){return b.score-a.score;}).slice(0,8)
  .map(function(t){return {point:t.theme,mentions:t.mentions,
   coveredByCompetitorTitles:t.covered,examples:t.examples,
   action:'ভিডিওতে "'+t.theme+'" আলাদা chapter-এ clear করে দেখান'};});
 return {status:'ok',heading:'🎯 Content Gap (দর্শক জানতে চায়, competitor miss করেছে)',
  commentsAnalysed:list.length,gaps:gaps,disclaimer:'সাজেশন — rank guarantee নয়।'};}
/* ---- Thumbnail: matching hooks + 3 concepts + canvas ---- */
function coreWords(kw){var w=norm(kw).split(' ').filter(function(x){
 return ['how','to','the','a','for','in','of','tutorial','guide'].indexOf(x)<0;});
 return tc(w.slice(-2).join(' ')||kw);}
function thumbnailOptions(kw,title,description){
 var core=coreWords(kw);
 var opts=[core+' শিখুন','ধাপে ধাপে '+core,core+' Bangla',core+' Guide'];
 var hay=norm(kw+' '+title+' '+description);
 opts=opts.filter(function(o,i){if(o.split(/\s+/).length>4||hasBanned(o,kw)||opts.indexOf(o)!==i)return false;
  return norm(o).replace(/শিখুন|bangla|guide|ধাপে/g,'').trim().split(' ')
   .every(function(w){return !w||hay.indexOf(w)>=0;});});
 if(!opts.length)opts=['ধাপে ধাপে শিখুন'];
 return opts.slice(0,4).map(function(text,i){return {text:text,
  words:text.split(/\s+/).length,
  style:{width:1280,height:720,bg:i%2?'#0b3d2e':'#101828',accent:'#22c55e',
   fg:'#ffffff',highlight:'#facc15',contrast:'high',mobileReadable:true,safeMarginPx:64},
  ctrNotes:['<=4 big words','keyword/title/description meaning match','not full title repeat','mobile readable']};});}
function thumbnailAnalysis(videos,kw,title,description){
 var texts=videos.map(function(v){return v.thumbnailText;}).filter(Boolean);
 var colors=[];videos.forEach(function(v){(v.thumbnailColors||[]).forEach(function(c){colors.push(norm(c));});});
 var words=[];texts.forEach(function(t){norm(t).split(' ').forEach(function(w){if(w.length>2)words.push(w);});});
 var core=coreWords(kw);
 var concepts=[
  {style:'Curiosity',hook:core+' আসলে কী?',background:'পরিষ্কার workspace, keyword-এর object সামনে',textPlacement:'বামে বড় text, ডানে object/face',colors:['dark green','white','yellow accent']},
  {style:'Fear/Warning',hook:core+' আগে দেখুন!',background:'warning stripe border, লাল accent (মিথ্যা ভয় নয়)',textPlacement:'উপরে বড় text',colors:['black','red accent','white']},
  {style:'Result-Oriented',hook:core+' ধাপে ধাপে',background:'before/after split, finished result ডানদিকে',textPlacement:'ডানে result, বামে text',colors:['green','white','orange accent']}];
 concepts.forEach(function(c){c.hookWords=c.hook.split(' ').length;c.insertedAngle=hasBanned(c.hook,kw);});
 return {sampleSize:texts.length,commonTextWords:freqList(words,1,10),
  commonColors:freqList(colors,1,10),
  avgThumbnailWords:texts.length?round1(texts.reduce(function(s,t){return s+t.split(/\s+/).length;},0)/texts.length):null,
  hooks:thumbnailOptions(kw,title,description).slice(0,2),
  concepts:concepts,
  note:texts.length?'supplied competitor thumbnail data থেকে':'unavailable: competitor thumbnail text/colors not supplied; hooks from keyword meaning'};}
function drawThumbnail(canvas,option,keyword){
 if(!canvas||!canvas.getContext)return null;
 canvas.width=1280;canvas.height=720;
 var x=canvas.getContext('2d'),s=option.style;
 x.fillStyle=s.bg;x.fillRect(0,0,1280,720);
 x.fillStyle=s.accent;x.fillRect(0,640,1280,80);
 x.fillStyle=s.highlight;x.fillRect(64,64,220,18);
 x.fillStyle=s.fg;x.textAlign='left';x.textBaseline='middle';
 var words=option.text.split(/\s+/),lines=[];
 for(var i=0;i<words.length;i+=2)lines.push(words.slice(i,i+2).join(' '));
 var size=lines.some(function(l){return l.length>14;})?110:150;
 x.font='900 '+size+'px Arial, sans-serif';
 lines.forEach(function(line,i){x.fillText(line,64,240+i*(size+30));});
 x.font='700 44px Arial, sans-serif';x.fillStyle=s.highlight;
 x.fillText(tc(keyword).slice(0,42),64,680);
 return canvas.toDataURL?canvas.toDataURL('image/png'):null;}
function scriptBlueprint(keyword,gap){
 var K=tc(keyword),core=coreWords(keyword);
 var pts=(gap&&gap.gaps?gap.gaps:[]).slice(0,3).map(function(x){return x.point;});
 var chapters=['00:00 Hook — '+core+'-এর result আগে দেখুন','00:30 সমস্যাটা ঠিক কোথায়',
  '01:30 Step 1 — setup ঠিক করুন','03:00 Step 2 — মূল কাজ live demo','05:00 Step 3 — verify করুন'];
 pts.forEach(function(p,i){chapters.push('0'+(6+i)+':00 দর্শকের প্রশ্ন — '+p);});
 chapters.push('0'+(6+pts.length)+':30 Checklist + পরের ভিডিও');
 return {hook30s:[
  {t:'0–5s',line:'Pattern interrupt: "'+K+' — শেষ result-টা আগে দেখুন, তারপর ধাপে ধাপে করছি।"'},
  {t:'5–15s',line:'"বেশিরভাগ মানুষ মাঝপথে আটকে যায় একটা জায়গায় — সেটা আজ live ঠিক করে দেখাব।"'},
  {t:'15–30s',line:'"শেষ পর্যন্ত থাকুন, শেষে checklist দেব যাতে নিজে apply করতে পারেন।"'}],
  blueprint:chapters.map(function(c){return {chapter:c,retention:'open loop: পরের step-এর hint'};}),
  note:'মিথ্যা promise নয় — যা দেখাবেন তাই বলুন।'};}

/* ---- 1-click ready-to-upload package ---- */
function buildPackage(keyword,research,opts){opts=opts||{};research=research||{};
 var kw=norm(keyword),titles=buildTitles(kw);
 var phrases=tripledPhrases(kw,titles[0]);
 var sel=selectTags(kw,tagPool(kw,research,phrases),[]);
 var hashtags=topicHashtags(kw);
 var desc=buildDescription(kw,phrases,hashtags);
 var competitors=opts.competitors||research.competitors||[];
 var insights=deepCompetitorInsights(competitors,kw,opts);
 var thumb=thumbnailAnalysis(insights.videos,kw,titles[0],desc);
 var gap=contentGap(kw,competitors,opts.comments||research.comments||[]);
 var tripled=phrases.filter(function(ph){
  return norm(titles[0]).indexOf(ph)>=0&&norm(desc).indexOf(ph)>=0
   &&norm(sel.tags.join(', ')).indexOf(ph)>=0;});
 var issues=[];
 titles.forEach(function(t){if(t.length<60||t.length>75)issues.push('title chars '+t.length);});
 if(sel.tags.length<25||sel.tags.length>30)issues.push('tag count '+sel.tags.length);
 if(sel.chars<480||sel.chars>498)issues.push('tag chars '+sel.chars);
 if(sel.tags[0]!==kw)issues.push('best keyword not first tag');
 if((desc.match(/#/g)||[]).length!==3)issues.push('hashtags');
 if(norm(desc.split('\n')[0]).indexOf(kw)<0)issues.push('keyword not in first line');
 var wc=wordCount(desc);if(wc<150||wc>200)issues.push('description words '+wc);
 if(hasBanned(titles.join(' ')+' '+desc+' '+sel.tags.join(' ')+' '+thumb.hooks.map(function(h){return h.text;}).join(' '),kw))
  issues.push('banned inserted angle');
 sel.tags.forEach(function(t){if(!isRealTag(t,kw))issues.push('fragment tag: '+t);});
 if(new Set(sel.tags).size!==sel.tags.length)issues.push('duplicate tags');
 hashtags.forEach(function(h){var words=kw.split(' ').filter(function(w){
   return ['on','tutorial','guide','how','to'].indexOf(w)<0;});
  if(!words.some(function(w){return h.toLowerCase().indexOf(w)>=0;}))
   issues.push('hashtag not topic: '+h);});
 thumb.hooks.forEach(function(h){if(h.words>4)issues.push('thumbnail hook words');});
 return {version:CONFIG.version,public:true,secretCodeRequired:false,
  keyword:kw,bestKeyword:kw,title:titles[0],titles:titles,titleVariants:titles,titleMeta:titles.map(titleMeta),
  description:desc,descriptionFirstLine:desc.split('\n')[0],descriptionWords:wc,
  hashtags:hashtags,tags:sel.tags,tagsText:sel.tags.join(', '),tagChars:sel.chars,
  exactTagFit:sel.exact,tagEvidence:sel.evidence,
  copyTags:{label:'Copy Tags',text:sel.tags.join(', ')},
  tripledPhrases:tripled,tripledCount:tripled.length,tripledMethod:'real keyword phrases present in title + description + tags text; generic filler not counted',
  thumbnail:thumb.hooks[0],thumbnailHooks:thumb.hooks,thumbnailAnalysis:thumb,
  competitorInsights:insights,predictive:predictive(kw,competitors,opts.now),
  contentGap:gap,script:scriptBlueprint(kw,gap),
  removedManualSections:CONFIG.removedSections,
  metrics:{volume:null,cpcUsd:null,difficulty:null,note:'unavailable until real source'},
  validation:{ok:issues.length===0,issues:issues}};}
/* ---- 24h cache (niche+intent), quota fallback, export ---- */
function cacheKey(niche,intent){return 'pkg:'+norm(niche)+'|'+norm(intent);}
function cacheGet(niche,intent,now){now=now||Date.now();
 var v=cacheGetRaw(cacheKey(niche,intent));
 return v?{data:v,cached:true}:null;}
function cacheSet(niche,intent,data){cacheSetRaw(cacheKey(niche,intent),data);
 return {cached:false};}
function runCached(niche,intent,producer,opts){opts=opts||{};
 if(!opts.force){var hit=cacheGet(niche,intent,opts.now);
  if(hit)return Promise.resolve({result:hit.data,cacheHit:true,niche:norm(niche),intent:norm(intent)});}
 return Promise.resolve().then(producer).then(function(result){
  cacheSet(niche,intent,result);
  return {result:result,cacheHit:false,niche:norm(niche),intent:norm(intent)};});}
function quotaManager(o){o=o||{};
 var state={youtubeUnitsLeft:o.youtubeUnitsLeft!=null?o.youtubeUnitsLeft:CONFIG.quota.youtubeDailyUnits,
  vidiqCreditsLeft:o.vidiqCreditsLeft!=null?o.vidiqCreditsLeft:null,events:[]};
 function status(){return {youtubeUnitsLeft:state.youtubeUnitsLeft,
  youtubeDailyUnits:CONFIG.quota.youtubeDailyUnits,vidiqCreditsLeft:state.vidiqCreditsLeft,
  mode:state.youtubeUnitsLeft>=CONFIG.quota.searchCostUnits?'live':'fallback',
  events:state.events.slice(-10)};}
 function spend(units,label){if(state.youtubeUnitsLeft<units){
   state.events.push({label:label,result:'quota শেষ — fallback (cache/suggest/backend)'});return false;}
  state.youtubeUnitsLeft-=units;state.events.push({label:label,result:'ok',units:units});return true;}
 function withFallback(sources){var chain=Promise.resolve(null);
  sources.forEach(function(s){chain=chain.then(function(prev){if(prev)return prev;
   return Promise.resolve().then(s.run).then(function(data){return data?{source:s.name,data:data}:null;})
   .catch(function(e){state.events.push({label:s.name,result:'failed: '+(e&&e.message||e)});return null;});});});
  return chain.then(function(r){return r||{source:'unavailable',data:null,
   reason:'সব source fail/quota শেষ — fake data দেওয়া হয়নি'};});}
 return {status:status,spend:spend,withFallback:withFallback};}
function escCsv(s){return '"'+String(s==null?'':s).replace(/"/g,'""')+'"';}
function exportAll(pkg){pkg=pkg||{};
 var rows=[['Field','Value'],['Best Keyword',pkg.bestKeyword||''],
  ['Title 1',(pkg.titles||[])[0]||''],['Title 2',(pkg.titles||[])[1]||''],
  ['Title 3',(pkg.titles||[])[2]||''],['Description',pkg.description||''],
  ['Tags',pkg.tagsText||''],['Tag Chars',pkg.tagChars||''],
  ['Hashtags',(pkg.hashtags||[]).join(' ')],['Tripled',pkg.tripledCount||0]];
 var csv=rows.map(function(r){return r.map(escCsv).join(',');}).join('\n');
 var tsv=rows.map(function(r){return r.map(function(c){return String(c).replace(/\t/g,' ').replace(/\n/g,' ');}).join('\t');}).join('\n');
 var notion='# '+(pkg.bestKeyword||'SEO Research')+'\n\n## Titles\n'
  +(pkg.titles||[]).map(function(t){return '- '+t;}).join('\n')
  +'\n\n## Description\n'+(pkg.description||'')+'\n\n## Tags\n'+(pkg.tagsText||'')
  +'\n\n## Content Gap\n'+((pkg.contentGap&&pkg.contentGap.gaps)||[])
   .map(function(x){return '- '+x.point+' ('+x.mentions+' mentions)';}).join('\n')
  +'\n\n## Script Hook\n'+((pkg.script&&pkg.script.hook30s)||[])
   .map(function(h){return '- '+h.t+': '+h.line;}).join('\n');
 return {json:JSON.stringify(pkg,null,2),csv:csv,sheetsTsv:tsv,
  notionMarkdown:notion,copyAll:notion,
  note:'Notion/Sheets: paste করুন (direct write-এ auth লাগে)।'};}
function attachCopyButtons(doc,pkg){
 doc=doc||(typeof document!=='undefined'?document:null);if(!doc)return [];
 var ex=exportAll(pkg),map={'copy-tags-btn':pkg.tagsText,'copy-all-btn':ex.copyAll,
  'copy-sheets-btn':ex.sheetsTsv},done=[];
 Object.keys(map).forEach(function(id){var el=doc.getElementById&&doc.getElementById(id);
  if(!el)return;el.addEventListener('click',function(){
   if(g.navigator&&g.navigator.clipboard)g.navigator.clipboard.writeText(map[id]);});
  done.push(id);});
 var dl=doc.getElementById&&doc.getElementById('export-csv-btn');
 if(dl){dl.addEventListener('click',function(){
  var blob=new Blob([ex.csv],{type:'text/csv'}),a=doc.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download=pkg.bestKeyword.replace(/\s+/g,'-')+'-seo-package.csv';a.click();});
  done.push('export-csv-btn');}
 return done;}
/* Full auto flow: user gives niche/intent/keyword only. */
function runAuto(keyword,opts){opts=opts||{};
 var producer=function(){return autoResearch(keyword,opts).then(function(r){
  var pkg=buildPackage(keyword,r,opts);pkg.exports=exportAll(pkg);return pkg;});};
 if(opts.niche||opts.intent)return runCached(opts.niche||keyword,opts.intent||'tutorial',producer,opts)
  .then(function(x){return x.result;});
 return producer();}
var api={version:CONFIG.version,config:CONFIG,removeManualSections:removeManualSections,
 chooseBestKeyword:chooseBestKeyword,autoResearch:autoResearch,runAuto:runAuto,
 buildPackage:buildPackage,buildTitles:buildTitles,sanitizeTitle:sanitizeTitle,
 tripledPhrases:tripledPhrases,tagPool:tagPool,selectTags:selectTags,
 deepCompetitorInsights:deepCompetitorInsights,predictive:predictive,
 contentGap:contentGap,thumbnailOptions:thumbnailOptions,
 thumbnailAnalysis:thumbnailAnalysis,drawThumbnail:drawThumbnail,
 scriptBlueprint:scriptBlueprint,cacheGet:cacheGet,cacheSet:cacheSet,
 runCached:runCached,quotaManager:quotaManager,exportAll:exportAll,
 attachCopyButtons:attachCopyButtons,bannedIn:bannedIn,enrich:enrich,topicHashtags:topicHashtags,isRealTag:isRealTag,titleMeta:titleMeta};
g.SEOAgentClean=api;g.SEOAgentCleanV2=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
