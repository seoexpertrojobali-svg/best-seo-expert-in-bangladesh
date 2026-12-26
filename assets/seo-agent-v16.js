/* SEO Agent v16 (2026-12-26) — 6 advanced features, CORE UNCHANGED:
   1) auto 1 Best Keyword, 2) auto competitor research (v14/v15 delegated).
   Adds: predictive difficulty/viral matrix + estimated 30d views (ESTIMATE,
   labelled, never a guarantee), content gap from comments+titles, super
   outlier (views>=3x subs) + 1-line reason, ideal length, thumbnail
   forensics + 3 concepts, 0-30s hook script + chapter blueprint,
   ready-to-publish package, 24h cache, quota fallback, export
   Notion/Sheets/CSV/JSON. Missing data = null/unavailable, never invented.
   No inserted angle (mistakes/secret/income/viral) unless in keyword. */
(function(g){'use strict';
var CONFIG={version:'16.0.0',public:true,secretCodeRequired:false,
 cacheTtlMs:24*3600*1000,cachePrefix:'seo16:',
 superOutlier:{ratio:3,badge:'🔥 Super Outlier'},
 quota:{youtubeDailyUnits:10000,searchCostUnits:100,commentsCostUnits:1}};
function norm(s){return String(s||'').toLowerCase().replace(/\s+/g,' ').trim();}
function tc(s){return norm(s).replace(/\b\w/g,function(c){return c.toUpperCase();})
 .replace(/\bSeo\b/g,'SEO').replace(/\bYoutube\b/g,'YouTube').replace(/\bAi\b/g,'AI');}
var BANNED=['mistake','mistakes','ভুল','secret','income','viral','hack','trick','earn money','make money','rich','overnight','guaranteed','shocking','আয়','গোপন'];
function banned(t,kw){t=norm(t);kw=norm(kw);return BANNED.some(function(b){return t.indexOf(b)>=0&&kw.indexOf(b)<0;});}
function num(v){if(v==null||v==='')return null;var n=Number(String(v).replace(/[, ]/g,''));return isFinite(n)?n:null;}
function median(a){a=a.filter(function(x){return x!=null;}).sort(function(x,y){return x-y;});
 if(!a.length)return null;var m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2;}
function mean(a){a=a.filter(function(x){return x!=null;});return a.length?a.reduce(function(s,x){return s+x;},0)/a.length:null;}
function clamp(x,a,b){return Math.max(a,Math.min(b,x));}
function round1(x){return x==null?null:Math.round(x*10)/10;}
function durSec(c){var d=num(c.durationSec!=null?c.durationSec:c.durationSeconds);
 if(d!=null)return d;var s=String(c.duration||'');var m=s.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
 if(m&&(m[1]||m[2]||m[3]))return (+(m[1]||0))*3600+(+(m[2]||0))*60+(+(m[3]||0));
 var p=s.split(':').map(Number);if(p.length>=2&&p.every(isFinite))
  return p.reduce(function(a,x){return a*60+x;},0);return null;}
function fmtDur(s){if(s==null)return 'unavailable';s=Math.round(s);
 return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function ageHours(c,now){var t=c.publishedAt?new Date(c.publishedAt).getTime():NaN;
 return isFinite(t)?Math.max(0,(now-t)/3600000):null;}
function enrich(c,now){c=c||{};var views=num(c.views!=null?c.views:c.viewCount);
 var subs=num(c.subscribers!=null?c.subscribers:c.subscriberCount);
 var ah=ageHours(c,now),dur=durSec(c);
 var ratio=(views!=null&&subs!=null&&subs>0)?views/subs:null;
 var vph=(views!=null&&ah!=null&&ah>0)?views/Math.max(ah,1/60):null;
 return {title:c.title||'',channel:c.channel||c.channelTitle||'',views:views,
  subscribers:subs,durationSec:dur,durationLabel:fmtDur(dur),
  publishedAt:c.publishedAt||null,ageHours:round1(ah),
  ageLabel:ah==null?'unavailable':ah<24?Math.round(ah)+'h ago':Math.round(ah/24)+'d ago',
  vph:round1(vph),viewsPerSubscriber:round1(ratio),
  superOutlier:ratio!=null&&ratio>=CONFIG.superOutlier.ratio,
  badge:ratio!=null&&ratio>=CONFIG.superOutlier.ratio?CONFIG.superOutlier.badge:null,
  tags:Array.isArray(c.tags)?c.tags:[],thumbnail:c.thumbnail||null,
  thumbnailText:c.thumbnailText||'',thumbnailColors:c.thumbnailColors||c.colors||[],
  faceExpression:c.faceExpression||null,textPlacement:c.textPlacement||null};}
function titlePattern(t){t=norm(t);var p=[];
 if(/^how\b|কীভাবে|কিভাবে/.test(t))p.push('how-to');
 if(/\?/.test(t))p.push('question');if(/\b20\d\d\b/.test(t))p.push('year');
 if(/complete guide/.test(t))p.push('complete guide');
 if(/step by step/.test(t))p.push('step by step');
 if(/bangla|বাংলা/.test(t))p.push('bangla');if(/\d/.test(t))p.push('number');
 if(/[|\-–:]/.test(t))p.push('separator');return p;}
function outlierReason(v){var p=titlePattern(v.title),bits=[];
 if(p.length)bits.push('title pattern: '+p.join('+'));
 if(v.durationSec!=null)bits.push('length '+v.durationLabel);
 if(v.publishedAt){var h=new Date(v.publishedAt).getUTCHours();
  if(isFinite(h))bits.push('uploaded ~'+h+':00 UTC');}
 if(v.vph!=null)bits.push(v.vph+' views/hour');
 return (bits.length?bits.join(', '):'data unavailable')+
  ' — সম্ভাব্য কারণ (estimate, নিশ্চিত নয়)।';}

/* 1. Predictive intelligence + content gap */
function predictive(keyword,competitors,now){now=now||Date.now();
 var vs=(competitors||[]).map(function(c){return enrich(c,now);});
 var views=vs.map(function(v){return v.views;}),subs=vs.map(function(v){return v.subscribers;});
 var vphs=vs.map(function(v){return v.vph;});
 var medViews=median(views),medSubs=median(subs),medVph=median(vphs);
 var outliers=vs.filter(function(v){return v.superOutlier;}).length;
 var outlierRatio=vs.length?outliers/vs.length:null;
 if(medViews==null)return {keyword:keyword,status:'unavailable',
  reason:'competitor views unavailable — estimate বানানো হয়নি',
  difficulty:null,viralPotential:null,estimated30DayViews:null,matrix:null,
  disclaimer:'Estimate only — কোনো view/rank guarantee নয়।'};
 /* heuristic, transparent: difficulty from median subs+views scale;
    viral from outlier ratio + VPH relative to median views */
 var difficulty=Math.round(clamp(
   18+13*Math.log10(Math.max(medSubs||100,10)/100)+
   9*Math.log10(Math.max(medViews,10)/1000),5,95));
 var viral=Math.round(clamp(25+55*(outlierRatio||0)+
   (medVph!=null?clamp(medVph/Math.max(medViews,1)*720,0,25):0),5,95));
 var quadrant=difficulty<50&&viral>=50?'🟢 সুযোগ: সহজ + viral সম্ভাবনা'
  :difficulty<50?'🔵 সহজ, ধীরে বাড়বে':viral>=50?'🟠 কঠিন, কিন্তু viral সম্ভাবনা'
  :'🔴 কঠিন + কম সম্ভাবনা — long-tail ভাবুন';
 var est=null;
 if(medVph!=null){var base=medVph*24*30;
  est={low:Math.round(base*0.15),mid:Math.round(base*0.4),high:Math.round(base*0.9),
   basis:'median competitor VPH '+round1(medVph)+' × 720h, নতুন channel factor 0.15–0.9',
   label:'Estimated 30-Day Views (estimate, guarantee নয়)'};}
 return {keyword:keyword,status:'ok',competitorsAnalysed:vs.length,
  medianViews:medViews,medianSubscribers:medSubs,medianVph:round1(medVph),
  superOutliers:outliers,difficulty:difficulty,viralPotential:viral,
  matrix:{x:'Keyword Difficulty '+difficulty+'/100',y:'Viral Potential '+viral+'/100',
   quadrant:quadrant},estimated30DayViews:est,
  disclaimer:'Heuristic estimate competitor data থেকে — view/rank guarantee নয়।'};}
var STOP={the:1,a:1,an:1,is:1,are:1,to:1,for:1,of:1,in:1,on:1,and:1,or:1,i:1,you:1,my:1,me:1,please:1,video:1,thanks:1,thank:1,আমি:1,আমার:1,কী:1,কি:1,কেন:1,কীভাবে:1,কিভাবে:1};
function contentGap(keyword,competitors,comments){
 var titles=(competitors||[]).map(function(c){return norm(c.title);}).join(' ');
 var list=(comments||[]).map(function(c){return typeof c==='string'?c:(c.text||c.textDisplay||'');})
  .filter(Boolean);
 if(!list.length)return {status:'unavailable',
  reason:'comments unavailable (YouTube Data API commentThreads লাগবে) — gap বানানো হয়নি',
  gaps:[],heading:'🎯 Content Gap'};
 var themes={};
 list.forEach(function(text){var isQ=/\?|how|why|what|can i|কী|কেন|কীভাবে|কিভাবে|পারব|হবে/.test(norm(text));
  if(!isQ)return;
  var words=norm(text).replace(/[^\p{L}\p{N} ]/gu,' ').split(' ')
   .filter(function(w){return w.length>2&&!STOP[w];});
  var seen={};words.forEach(function(w){if(seen[w])return;seen[w]=1;
   themes[w]=themes[w]||{theme:w,mentions:0,examples:[]};
   themes[w].mentions++;if(themes[w].examples.length<2)themes[w].examples.push(text.slice(0,140));});});
 var gaps=Object.keys(themes).map(function(k){var t=themes[k];
   t.coveredInTitles=titles.indexOf(k)>=0;
   t.gapScore=t.mentions*(t.coveredInTitles?0.4:1);return t;})
  .filter(function(t){return t.mentions>=1;})
  .sort(function(a,b){return b.gapScore-a.gapScore;}).slice(0,8)
  .map(function(t){return {point:t.theme,mentions:t.mentions,
    coveredByCompetitorTitles:t.coveredInTitles,examples:t.examples,
    action:'ভিডিওতে "'+t.theme+'" পয়েন্টটা আলাদা chapter-এ clear করে দেখান'};});
 return {status:'ok',heading:'🎯 Content Gap (দর্শক জানতে চায়, competitor miss করেছে)',
  commentsAnalysed:list.length,gaps:gaps,
  disclaimer:'Comment/title analysis থেকে সাজেশন — rank guarantee নয়।'};}

/* 2. Forensic + ideal length */
function forensic(competitors,now){now=now||Date.now();
 var vs=(competitors||[]).map(function(c){return enrich(c,now);});
 vs.forEach(function(v){v.outlierReason=v.superOutlier?outlierReason(v):null;
  v.titlePatterns=titlePattern(v.title);});
 var top=vs.slice().sort(function(a,b){return (b.views||0)-(a.views||0);}).slice(0,10);
 var durs=top.map(function(v){return v.durationSec;});
 var med=median(durs),avg=mean(durs);
 return {videos:vs,superOutliers:vs.filter(function(v){return v.superOutlier;}),
  idealLength:med==null?{status:'unavailable',reason:'duration data নেই'}
   :{status:'ok',medianSec:Math.round(med),meanSec:Math.round(avg),
     medianLabel:fmtDur(med),suggestedRange:fmtDur(med*0.85)+'–'+fmtDur(med*1.15),
     basedOn:top.filter(function(v){return v.durationSec!=null;}).length+' top videos',
     note:'Top competitor-দের median — নিজের topic অনুযায়ী adjust করুন।'}};}

/* 3. Thumbnail forensics + 3 concepts */
function coreWords(kw){var w=norm(kw).split(' ').filter(function(x){
 return ['how','to','the','a','for','in','of','tutorial','guide'].indexOf(x)<0;});
 return tc((w.slice(0,2).join(' ')||kw));}
function thumbnailForensics(keyword,competitors){
 var vs=competitors||[],colors={},faces={},places={},words={};
 vs.forEach(function(c){(c.thumbnailColors||c.colors||[]).forEach(function(x){
   colors[norm(x)]=(colors[norm(x)]||0)+1;});
  if(c.faceExpression)faces[norm(c.faceExpression)]=(faces[norm(c.faceExpression)]||0)+1;
  if(c.textPlacement)places[norm(c.textPlacement)]=(places[norm(c.textPlacement)]||0)+1;
  norm(c.thumbnailText).split(' ').forEach(function(w){if(w.length>2)words[w]=(words[w]||0)+1;});});
 function top(o){return Object.keys(o).sort(function(a,b){return o[b]-o[a];})
  .slice(0,5).map(function(k){return {value:k,count:o[k]};});}
 var core=coreWords(keyword);
 var concepts=[
  {style:'Curiosity',hook:core+' আসলে কী?',background:'পরিষ্কার workspace, বড় প্রশ্নচিহ্ন-ভাবের composition, keyword-এর object সামনে',
   textPlacement:'বামে বড় text, ডানে object/face',colors:['dark green','white','yellow accent']},
  {style:'Fear/Warning',hook:core+' আগে দেখুন!',background:'warning stripe border, থামার ভঙ্গি, লাল accent (মিথ্যা ভয় নয়, সতর্কতা)',
   textPlacement:'উপরে বড় text, নিচে object',colors:['black','red accent','white']},
  {style:'Result-Oriented',hook:core+' ধাপে ধাপে',background:'before/after split, finished result ডানদিকে, tick mark',
   textPlacement:'ডানে result, বামে text',colors:['green','white','orange accent']}];
 concepts.forEach(function(c){c.hookWords=c.hook.split(' ').length;
  c.insertedAngle=banned(c.hook,keyword);});
 return {palette:top(colors),faceExpressions:Object.keys(faces).length?top(faces):'unavailable',
  textPlacements:Object.keys(places).length?top(places):'unavailable',
  commonTextWords:top(words),concepts:concepts,
  note:'Face/placement শুধু supplied data থাকলে; না থাকলে unavailable, বানানো নয়।'};}

/* 4. Script hook + blueprint */
function scriptBlueprint(keyword,gaps){
 var K=tc(keyword),core=coreWords(keyword);
 var gapPoints=(gaps&&gaps.gaps?gaps.gaps:[]).slice(0,3).map(function(g){return g.point;});
 var chapters=['00:00 Hook — '+core+'-এর result আগে দেখুন',
  '00:30 সমস্যাটা ঠিক কোথায়','01:30 Step 1 — setup ঠিক করুন',
  '03:00 Step 2 — মূল কাজ live demo','05:00 Step 3 — check করে verify করুন'];
 gapPoints.forEach(function(p,i){chapters.push('0'+(6+i)+':00 দর্শকের প্রশ্ন — '+p);});
 chapters.push('0'+(6+gapPoints.length)+':30 Checklist + পরের ভিডিও');
 return {hook30s:[
   {t:'0–5s',line:'Pattern interrupt: "'+K+' — শেষ result-টা আগে দেখুন, তারপর ধাপে ধাপে করছি।" (screen-এ result)'},
   {t:'5–15s',line:'"বেশিরভাগ মানুষ মাঝপথে আটকে যায় একটা জায়গায় — সেটা আজ live ঠিক করে দেখাব।"'},
   {t:'15–30s',line:'"শেষ পর্যন্ত থাকুন, শেষে একটা checklist দেব যাতে নিজে apply করতে পারেন। চলুন শুরু করি।"'}],
  blueprint:chapters.map(function(c,i){return {chapter:c,
   retention:'open loop: পরের step-এর hint দিয়ে শেষ করুন'};}),
  note:'Hook-এ মিথ্যা promise নয় — যা দেখাবেন তাই বলুন।'};}

/* 5. Ready-to-publish package */
function buildPackage(keyword,secondary,competitors){
 var K=tc(keyword),core=coreWords(keyword);
 var titles=[K+' - Complete Guide | ধাপে ধাপে শিখুন! 2026',
  K+' Bangla Tutorial - Step by Step Guide 2026',
  K+' - Practical Guide | নিজে করুন ধাপে ধাপে 2026']
  .map(function(t){while(t.length<60)t=t.replace(' 2026',' Guide 2026');
   return t.slice(0,75);});
 var sec=secondary||(norm(keyword)+' bangla');
 var first=K+' শিখুন ধাপে ধাপে — '+sec+' সহ practical demo, যাতে আজই নিজের কাজে apply করতে পারেন।';
 var body=' এই ভিডিওতে '+norm(keyword)+'-এর পুরো process live screen-এ দেখানো হয়েছে: প্রথমে সমস্যাটা চিহ্নিত করা, তারপর একে একে প্রতিটি step ঠিক করা, শেষে result verify করা। কোনো shortcut বা মিথ্যা promise নয় — যা দেখবেন তাই নিজে করতে পারবেন। মাঝখানে দর্শকদের সবচেয়ে বেশি জিজ্ঞাসা করা প্রশ্নগুলোর উত্তরও দেওয়া হয়েছে। শেষে একটা ছোট checklist আছে, সেটা ধরে নিজের কাজটা check করে নিন। প্রশ্ন থাকলে comment-এ লিখুন, পরের ভিডিওতে উত্তর দেব।';
 var desc=first+body;
 var tags=[norm(keyword),sec,norm(keyword)+' 2026',core.toLowerCase(),
  norm(keyword)+' bangla tutorial','step by step guide','complete guide',
  norm(keyword)+' tutorial bangla','bangla tutorial 2026','practical guide'];
 (competitors||[]).forEach(function(c){(c.tags||[]).forEach(function(t){
   t=norm(t);if(t&&!banned(t,keyword)&&tags.indexOf(t)<0)tags.push(t);});});
 var chosen=[],len=0;
 tags.forEach(function(t){var add=(chosen.length?2:0)+t.length;
  if(len+add<=498&&chosen.length<30){chosen.push(t);len+=add;}});
 var hashtags=['#'+core.replace(/ /g,''),'#BanglaTutorial','#SEO2026'];
 return {keyword:norm(keyword),titles:titles,description:desc+'\n'+hashtags.join(' '),
  descriptionFirst150:desc.slice(0,150),hashtags:hashtags,
  tags:chosen,tagsComma:chosen.join(', '),tagsChars:len,copyTags:chosen.join(', ')};}

/* 6. Cache, quota fallback, export */
var mem={};
function cacheKey(niche,intent){return CONFIG.cachePrefix+norm(niche)+'|'+norm(intent);}
function cacheGet(niche,intent,now){now=now||Date.now();var k=cacheKey(niche,intent),raw=null;
 try{raw=g.localStorage&&g.localStorage.getItem(k);}catch(e){}
 var hit=raw?JSON.parse(raw):mem[k];
 if(!hit)return null;
 if(now-hit.savedAt>CONFIG.cacheTtlMs){delete mem[k];
  try{g.localStorage&&g.localStorage.removeItem(k);}catch(e){}return null;}
 return {data:hit.data,cached:true,ageHours:round1((now-hit.savedAt)/3600000)};}
function cacheSet(niche,intent,data,now){now=now||Date.now();var k=cacheKey(niche,intent);
 mem[k]={savedAt:now,data:data};
 try{g.localStorage&&g.localStorage.setItem(k,JSON.stringify(mem[k]));}catch(e){}
 return {cached:false,savedAt:new Date(now).toISOString()};}
function runCached(niche,intent,producer,now){
 var hit=cacheGet(niche,intent,now);
 if(hit)return Promise.resolve(hit);
 return Promise.resolve().then(producer).then(function(data){
  cacheSet(niche,intent,data,now);return {data:data,cached:false};});}
function quotaManager(opts){opts=opts||{};
 var state={youtubeUnitsLeft:opts.youtubeUnitsLeft!=null?opts.youtubeUnitsLeft:CONFIG.quota.youtubeDailyUnits,
  vidiqCreditsLeft:opts.vidiqCreditsLeft!=null?opts.vidiqCreditsLeft:null,events:[]};
 function status(){return {youtubeUnitsLeft:state.youtubeUnitsLeft,
   youtubeDailyUnits:CONFIG.quota.youtubeDailyUnits,
   vidiqCreditsLeft:state.vidiqCreditsLeft,
   mode:state.youtubeUnitsLeft>=CONFIG.quota.searchCostUnits?'live':'fallback',
   events:state.events.slice(-10)};}
 function spend(units,label){if(state.youtubeUnitsLeft<units){
   state.events.push({label:label,result:'quota শেষ — fallback (cache/suggest/backend data)'});
   return false;}
  state.youtubeUnitsLeft-=units;state.events.push({label:label,result:'ok',units:units});return true;}
 /* never crash: try sources in order, return first ok or honest unavailable */
 function withFallback(sources){var chain=Promise.resolve(null);
  sources.forEach(function(s){chain=chain.then(function(prev){
   if(prev)return prev;
   return Promise.resolve().then(s.run).then(function(data){
     return data?{source:s.name,data:data}:null;})
    .catch(function(e){state.events.push({label:s.name,result:'failed: '+(e&&e.message||e)+' — পরের fallback'});
     return null;});});});
  return chain.then(function(r){return r||{source:'unavailable',data:null,
   reason:'সব source fail/quota শেষ — fake data দেওয়া হয়নি'};});}
 return {status:status,spend:spend,withFallback:withFallback};}
function escCsv(s){return '"'+String(s==null?'':s).replace(/"/g,'""')+'"';}
function exportAll(result){
 result=result||{};var p=result.package||{};
 var json=JSON.stringify(result,null,2);
 var rows=[['Field','Value'],['Best Keyword',result.keyword||p.keyword||''],
  ['Title 1',(p.titles||[])[0]||''],['Title 2',(p.titles||[])[1]||''],
  ['Title 3',(p.titles||[])[2]||''],['Description',p.description||''],
  ['Tags',p.tagsComma||''],
  ['Difficulty',result.predictive?result.predictive.difficulty:''],
  ['Viral Potential',result.predictive?result.predictive.viralPotential:'']];
 var csv=rows.map(function(r){return r.map(escCsv).join(',');}).join('\n');
 var tsv=rows.map(function(r){return r.join('\t');}).join('\n');
 var notion='# '+(result.keyword||p.keyword||'SEO Research')+'\n\n'+
  '## Titles\n'+(p.titles||[]).map(function(t){return '- '+t;}).join('\n')+
  '\n\n## Description\n'+(p.description||'')+'\n\n## Tags\n'+(p.tagsComma||'')+
  '\n\n## Content Gap\n'+((result.contentGap&&result.contentGap.gaps)||[])
   .map(function(g){return '- '+g.point+' ('+g.mentions+' mentions)';}).join('\n')+
  '\n\n## Script Hook\n'+((result.script&&result.script.hook30s)||[])
   .map(function(h){return '- '+h.t+': '+h.line;}).join('\n');
 return {json:json,csv:csv,sheetsTsv:tsv,notionMarkdown:notion,
  copyAll:notion,note:'Notion/Sheets: paste করুন (direct write-এ auth লাগে)।'};}
function runAll(input){input=input||{};var kw=input.keyword||'';
 var comps=input.competitors||[],now=input.now||Date.now();
 var pred=predictive(kw,comps,now),gap=contentGap(kw,comps,input.comments||[]);
 var fore=forensic(comps,now),thumb=thumbnailForensics(kw,comps);
 var script=scriptBlueprint(kw,gap),pkg=buildPackage(kw,input.secondary,comps);
 var result={keyword:norm(kw),coreLogic:'unchanged: auto 1 Best Keyword + auto competitor research',
  predictive:pred,contentGap:gap,forensic:fore,thumbnail:thumb,script:script,package:pkg};
 result.exports=exportAll(result);return result;}
var api={CONFIG:CONFIG,predictive:predictive,contentGap:contentGap,forensic:forensic,
 thumbnailForensics:thumbnailForensics,scriptBlueprint:scriptBlueprint,
 buildPackage:buildPackage,cacheGet:cacheGet,cacheSet:cacheSet,runCached:runCached,
 quotaManager:quotaManager,exportAll:exportAll,runAll:runAll,enrich:enrich};
if(typeof module==='object'&&module.exports)module.exports=api;
g.SEOAgentV16=api;})(typeof window!=='undefined'?window:globalThis);
