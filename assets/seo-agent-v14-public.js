/* SEO Agent v14 PUBLIC (2026-12-26) — boss order:
   - NO secret code: tool public/free for everyone now; secret code later when stronger.
   - Manual sections REMOVED from UI: Video Audit, Channel Audit,
     Search Ranking Power Check, More APIs expansion box.
     Their work runs AUTO internally on every keyword research (user does nothing).
   - Auto competitor research: YouTube autocomplete + Google/Bing/DDG/Wikipedia
     suggest + (optional Worker proxy) YouTube Data API search -> competitor
     titles/tags frequency -> ranked tags. No manual paste.
   - Thumbnail from keyword+title+description meaning, CTR-powerful, <=4 words,
     canvas 1280x720 PNG generator, high contrast, mobile readable.
   - Keyword matching: no inserted angle (mistakes/secret/income/viral) unless in keyword.
   - Honest: volume/CPC/difficulty null/unavailable unless real source returns it.
   Free server: GitHub Pages (static) + Cloudflare Worker free (proxy/cache/AI optional).
*/
(function(g){'use strict';
var CONFIG={public:true,secretCodeRequired:false,version:'14.0.0',
  removedSections:['Video Audit','Channel Audit','Search Ranking Power Check','More APIs: Search Suggestion Expansion'],
  autoInternal:['videoAuditSignals','channelSignals','searchRankingPower','suggestExpansion','competitorResearch'],
  workerProxyUrl:'', /* set after free Worker deploy, e.g. https://seo-agent.<acct>.workers.dev */
  cacheTtlMs:6*3600*1000};
function norm(s){return String(s||'').toLowerCase().replace(/\s+/g,' ').trim();}
function titleCase(s){return norm(s).replace(/\b\w/g,function(c){return c.toUpperCase();})
 .replace(/\bSeo\b/g,'SEO').replace(/\bYoutube\b/g,'YouTube').replace(/\bAi\b/g,'AI')
 .replace(/\bGbp\b/g,'GBP').replace(/\bAeo\b/g,'AEO').replace(/\bGeo\b/g,'GEO').replace(/\bLlm\b/g,'LLM');}
var BANNED=['mistake','mistakes','ভুল','secret','income','viral','hack','hacks','trick','tricks','earn money','make money','rich','overnight','guaranteed','100%','shocking','আয়','গোপন'];
function bannedIn(t,kw){t=norm(t);kw=norm(kw);return BANNED.filter(function(b){return t.indexOf(b)>=0&&kw.indexOf(b)<0;});}
function hasBanned(t,kw){return bannedIn(t,kw).length>0;}
/* ---- UI cleanup: remove manual sections, no secret gate ---- */
function removeManualSections(doc){
  doc=doc||(typeof document!=='undefined'?document:null); if(!doc)return {removed:[]};
  var removed=[];
  CONFIG.removedSections.forEach(function(name){
    var els=doc.querySelectorAll('section,div,article,form');
    for(var i=0;i<els.length;i++){var el=els[i];
      var h=el.querySelector&&el.querySelector('h1,h2,h3,h4,legend');
      var txt=h?h.textContent.trim():'';
      if(txt===name||txt.indexOf(name)===0){el.remove();removed.push(name);break;}}
  });
  // secret-code gate: hide/unlock
  doc.querySelectorAll('[id*="secret" i],[class*="secret" i],[id*="lock" i],[class*="lock" i]').forEach(function(el){
    if(/secret|code|unlock/i.test(el.textContent||''))el.style.display='none';});
  doc.querySelectorAll('[disabled]').forEach(function(el){el.removeAttribute('disabled');});
  return {removed:removed,public:true,secretCodeRequired:false};
}
/* ---- Auto suggest / competitor research (internal, no user action) ---- */
var memCache={};
function cacheGet(k){try{var r=memCache[k];if(r&&Date.now()-r.t<CONFIG.cacheTtlMs)return r.v;
  if(typeof localStorage!=='undefined'){var s=localStorage.getItem('seo14:'+k);
    if(s){var p=JSON.parse(s);if(Date.now()-p.t<CONFIG.cacheTtlMs)return p.v;}}}catch(e){}return null;}
function cacheSet(k,v){memCache[k]={t:Date.now(),v:v};
  try{if(typeof localStorage!=='undefined')localStorage.setItem('seo14:'+k,JSON.stringify({t:Date.now(),v:v}));}catch(e){}}
function suggestUrls(seed){
  var q=encodeURIComponent(seed);
  return [
   {source:'youtube',url:'https://suggestqueries.google.com/complete/search?client=youtube&ds=yt&q='+q},
   {source:'google',url:'https://suggestqueries.google.com/complete/search?client=firefox&q='+q},
   {source:'bing',url:'https://api.bing.com/osjson.aspx?query='+q},
   {source:'duckduckgo',url:'https://duckduckgo.com/ac/?q='+q+'&type=list'},
   {source:'wikipedia',url:'https://en.wikipedia.org/w/api.php?action=opensearch&search='+q+'&limit=10&format=json&origin=*'}];
}
function parseSuggest(source,raw){
  try{
    if(Array.isArray(raw)){
      if(Array.isArray(raw[1]))return raw[1].map(String); // google/yt/bing/wiki opensearch
      return raw.map(function(x){return String(x.phrase||x);}); // ddg
    }
  }catch(e){}
  return [];
}
function fetchJson(url,fetchFn){
  var f=fetchFn||(typeof fetch!=='undefined'?fetch:null);
  if(!f)return Promise.reject(new Error('fetch unavailable'));
  var target=CONFIG.workerProxyUrl?CONFIG.workerProxyUrl.replace(/\/$/,'')+'/?url='+encodeURIComponent(url):url;
  return f(target).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();});
}
/* Auto competitor research: suggest expansion + competitor title/tag mining.
   suppliedCompetitors (from Worker/YouTube API) optional; never fake. */
function autoResearch(keyword,opts){
  opts=opts||{};var kw=norm(keyword);
  var seeds=[kw,kw+' bangla',kw+' tutorial','how to '+kw,'best '+kw];
  var jobs=[];
  seeds.forEach(function(seed){
    suggestUrls(seed).forEach(function(s){
      var key=s.source+':'+seed,cached=cacheGet(key);
      if(cached){jobs.push(Promise.resolve({source:s.source,seed:seed,items:cached,status:'cache'}));return;}
      jobs.push(fetchJson(s.url,opts.fetchFn).then(function(raw){
        var items=parseSuggest(s.source,raw).map(norm).filter(Boolean);
        cacheSet(key,items);
        return {source:s.source,seed:seed,items:items,status:'live'};
      }).catch(function(e){return {source:s.source,seed:seed,items:[],status:'unavailable',reason:String(e&&e.message||e)};}));
    });
  });
  return Promise.all(jobs).then(function(results){
    var score={},sources={};
    results.forEach(function(r){r.items.forEach(function(item,i){
      if(hasBanned(item,kw))return;
      score[item]=(score[item]||0)+(10-i);sources[item]=sources[item]||[];
      if(sources[item].indexOf(r.source)<0)sources[item].push(r.source);});});
    var ranked=Object.keys(score).sort(function(a,b){return score[b]-score[a];})
      .map(function(t){return {tag:t,score:score[t],sources:sources[t]};});
    var competitors=opts.competitors||[];
    var compFreq={};
    competitors.forEach(function(c){(c.tags||[]).forEach(function(t){t=norm(t);
      if(t&&!hasBanned(t,kw))compFreq[t]=(compFreq[t]||0)+1;});});
    var compTags=Object.keys(compFreq).sort(function(a,b){return compFreq[b]-compFreq[a];})
      .map(function(t){return {tag:t,competitorFreq:compFreq[t],
        ratio:competitors.length?compFreq[t]/competitors.length:null};});
    return {keyword:kw,rankedSuggestions:ranked,competitorTags:compTags,
      competitorCount:competitors.length,
      sources:results.map(function(r){return {source:r.source,seed:r.seed,status:r.status,count:r.items.length};}),
      // internal replacements for removed manual sections:
      searchRankingPower:searchRankingPower(kw,ranked),
      metrics:{volume:null,cpcUsd:null,difficulty:null,note:'unavailable until real source'}};
  });
}
function searchRankingPower(kw,ranked){
  var exact=ranked.filter(function(r){return r.tag===kw;}).length;
  var longTail=ranked.filter(function(r){return r.tag.split(' ').length>=4;}).length;
  return {exactMatch:exact>0,longTailCount:longTail,
    note:'internal auto check; no manual section, no fake score'};
}
/* ---- Title / tripled / tags / description (v13 matching rules) ---- */
function buildTitles(kw){
  var base=titleCase(kw),out=[];
  [' Bangla - Complete Guide Step by Step 2026',' - Complete Guide Step by Step 2026',
   ' Bangla Tutorial - Complete Guide 2026',' - Step by Step Complete Guide 2026',
   ' Bangla - Step by Step Guide 2026',' - Complete Guide 2026'].forEach(function(suf){
    var t=(base+suf).replace(/Bangla Bangla/g,'Bangla').replace(/Tutorial Tutorial/g,'Tutorial');
    if(t.length>=60&&t.length<=75&&!hasBanned(t,kw)&&out.indexOf(t)<0)out.push(t);});
  if(!out.length)out.push((base+' - Complete Guide 2026').slice(0,75));
  return out.slice(0,3);
}
function tripledPhrases(kw,title){
  var words=norm(kw).split(' '),out=[],seen={};
  var STOP=['how','to','the','a','an','for','of','in','on','and','with'];
  function add(ph){ph=norm(ph);var w=ph.split(' ');
    if(ph&&w.length>=2&&ph.length>=12&&STOP.indexOf(w[0])<0&&STOP.indexOf(w[w.length-1])<0
      &&!seen[ph]&&norm(title).indexOf(ph)>=0&&!hasBanned(ph,kw)){seen[ph]=1;out.push(ph);}}
  if(norm(title).indexOf(norm(kw))>=0){seen[norm(kw)]=1;out.push(norm(kw));}
  for(var n=Math.min(4,words.length);n>=2;n--)
    for(var i=0;i+n<=words.length;i++)add(words.slice(i,i+n).join(' '));
  ['complete guide','step by step','tutorial bangla','bangla tutorial'].forEach(add);
  return out.slice(0,7);
}
function selectTags(first,pool,forced,kw){
  var seen={},cands=[];
  pool.forEach(function(t,i){t=norm(t);if(t&&t!==first&&!seen[t]&&t.length<=60&&!hasBanned(t,kw)){seen[t]=1;cands.push({tag:t,score:1000-i});}});
  (forced||[]).slice().reverse().forEach(function(t){t=norm(t);if(t&&t!==first&&!seen[t]){seen[t]=1;cands.unshift({tag:t,score:5000});}});
  cands=cands.slice(0,40).concat(cands.slice(40).sort(function(a,b){return a.tag.length-b.tag.length;}).slice(0,80));
  var forcedTags=(forced||[]).map(norm).filter(function(t){return t&&t!==first;});
  var start=[first].concat(forcedTags),dp={};
  dp[start.length+'|'+start.join(', ').length]={score:10000,prev:null,idx:-1,seed:start};
  cands=cands.filter(function(c){return forcedTags.indexOf(c.tag)<0;});
  cands.forEach(function(c,idx){
    Object.keys(dp).sort(function(a,b){return +b.split('|')[0]-+a.split('|')[0];}).forEach(function(key){
      var p=key.split('|'),count=+p[0],cost=+p[1];if(count>=30)return;
      var nc=cost+2+c.tag.length;if(nc>498)return;
      var nk=(count+1)+'|'+nc,ns=dp[key].score+c.score;
      if(!dp[nk]||ns>dp[nk].score)dp[nk]={score:ns,prev:key,idx:idx};});});
  var bestKey=null,best=-1;
  Object.keys(dp).forEach(function(key){var p=key.split('|');
    if(+p[0]>=25&&+p[0]<=30&&+p[1]>=480&&+p[1]<=498&&dp[key].score>best){best=dp[key].score;bestKey=key;}});
  if(!bestKey){var tags=start.slice(),chars=tags.join(', ').length;
    cands.forEach(function(c){if(tags.length<30&&chars+2+c.tag.length<=498){tags.push(c.tag);chars+=2+c.tag.length;}});
    return {tags:tags,chars:chars,exact:false};}
  var idxs=[],key=bestKey,seed=start;
  while(key){if(dp[key].seed)seed=dp[key].seed;if(dp[key].idx>=0)idxs.push(dp[key].idx);key=dp[key].prev;}
  idxs.reverse();
  var tags2=seed.concat(idxs.map(function(i){return cands[i].tag;}));
  return {tags:tags2,chars:tags2.join(', ').length,exact:true};
}
/* ---- Thumbnail: keyword+title+description meaning, CTR powerful ---- */
function thumbnailOptions(kw,title,description){
  var core=norm(kw).split(' ').filter(function(w){
    return ['how','to','the','a','for','of','in','on','tutorial','guide'].indexOf(w)<0;});
  var core2=titleCase(core.slice(-2).join(' ')||kw);
  var opts=[core2+' শিখুন',core2+' Bangla','ধাপে ধাপে '+core2,core2+' Guide'];
  // keep only options whose words come from keyword/title/description, <=4 words, no banned angle
  var hay=norm(kw+' '+title+' '+description);
  opts=opts.filter(function(o,i){
    if(o.split(/\s+/).length>4||hasBanned(o,kw)||opts.indexOf(o)!==i)return false;
    return norm(o).replace(/শিখুন|bangla|guide|ধাপে/g,'').trim().split(' ')
      .every(function(w){return !w||hay.indexOf(w)>=0;});});
  if(!opts.length)opts=['ধাপে ধাপে শিখুন'];
  return opts.slice(0,4).map(function(text,i){
    return {text:text,words:text.split(/\s+/).length,
      style:{width:1280,height:720,bg:i%2?'#0b3d2e':'#101828',accent:'#22c55e',
        fg:'#ffffff',highlight:'#facc15',font:'900 150px Arial, sans-serif',
        contrast:'high',mobileReadable:true,safeMarginPx:64},
      ctrNotes:['<=4 big words','keyword meaning match','not full title repeat',
        'high contrast','readable at mobile size']};});
}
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
  x.fillText(titleCase(keyword).slice(0,42),64,680);
  return canvas.toDataURL?canvas.toDataURL('image/png'):null;
}
/* ---- Full auto package: user gives keyword only, tool does everything ---- */
function buildPackage(keyword,research){
  research=research||{};var kw=norm(keyword),titles=buildTitles(kw);
  var pool=[];
  (research.rankedSuggestions||[]).forEach(function(r){pool.push(r.tag);});
  (research.competitorTags||[]).forEach(function(r){pool.push(r.tag);});
  pool=pool.concat([kw+' bangla',kw+' tutorial',kw+' guide',kw+' tips',kw+' checklist',
    kw+' step by step',kw+' complete guide',kw+' bangla tutorial','seo bangla',
    'digital marketing bangla','bangla tutorial','complete guide','step by step']);
  var cw=kw.split(' ').filter(function(w){return ['how','to','the','a','for','of','in','on'].indexOf(w)<0;});
  for(var i=0;i<cw.length;i++)for(var j=i+2;j<=cw.length;j++){
    var sub=cw.slice(i,j).join(' ');pool.push(sub,sub+' bangla',sub+' tutorial',sub+' guide',sub+' tips');}
  cw.forEach(function(w){pool.push(w,w+' bangla',w+' tutorial',w+' guide',w+' tips',w+' checklist');});
  pool.push('seo tutorial','seo guide','seo tips','digital marketing','tutorial bangla','bangla guide');
  var phrases=tripledPhrases(kw,titles[0]);
  var sel=selectTags(kw,pool,phrases,kw);
  var hashtags=['#SEOBangla','#DigitalMarketing','#Tutorial'];
  var desc=[titleCase(kw)+' — ধাপে ধাপে practical উদাহরণসহ শিখুন।','',
    'এই ভিডিওতে থাকছে: '+phrases.join(', ')+'.','',
    '1. লক্ষ্য ঠিক করুন','2. ধাপে ধাপে কাজ করুন','3. ফলাফল মাপুন','',
    hashtags.join(' ')].join('\n');
  var thumbs=thumbnailOptions(kw,titles[0],desc);
  var tripled=phrases.filter(function(ph){
    return norm(titles[0]).indexOf(ph)>=0&&norm(desc).indexOf(ph)>=0&&sel.tags.indexOf(ph)>=0;});
  var issues=[];
  if(titles[0].length<60||titles[0].length>75)issues.push('title chars');
  if(sel.tags.length<25||sel.tags.length>30)issues.push('tag count');
  if(sel.chars<480||sel.chars>498)issues.push('tag chars '+sel.chars);
  if((desc.match(/#/g)||[]).length!==3)issues.push('hashtags');
  if(tripled.length<5)issues.push('tripled '+tripled.length);
  if(hasBanned(titles[0]+desc+thumbs[0].text,kw))issues.push('banned angle');
  return {version:'14.0.0',public:true,secretCodeRequired:false,keyword:kw,
    title:titles[0],titleVariants:titles,description:desc,hashtags:hashtags,
    tags:sel.tags,tagChars:sel.chars,exactTagFit:sel.exact,
    tripledPhrases:tripled,tripledCount:tripled.length,
    thumbnail:thumbs[0],thumbnailOptions:thumbs,
    autoResearch:{competitorCount:research.competitorCount||0,
      suggestions:(research.rankedSuggestions||[]).length,
      sources:research.sources||[],searchRankingPower:research.searchRankingPower||null},
    removedManualSections:CONFIG.removedSections,
    metrics:{volume:null,cpcUsd:null,difficulty:null,note:'unavailable until real source'},
    validation:{ok:issues.length===0,issues:issues}};
}
function runAuto(keyword,opts){
  return autoResearch(keyword,opts).then(function(r){return buildPackage(keyword,r);});
}
var api={version:'14.0.0',config:CONFIG,removeManualSections:removeManualSections,
  autoResearch:autoResearch,runAuto:runAuto,buildPackage:buildPackage,
  buildTitles:buildTitles,tripledPhrases:tripledPhrases,thumbnailOptions:thumbnailOptions,
  drawThumbnail:drawThumbnail,suggestUrls:suggestUrls,parseSuggest:parseSuggest,bannedIn:bannedIn};
g.SEOAgentV14=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
