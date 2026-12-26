/* SEO Agent CLEAN v8 (2026-12-26) — BROWSER JSONP SUGGEST + BROWSER
   COMPETITOR RESEARCH, inside this script (no page-level fetch override).
   Why: in the browser, fetch() to suggestqueries is CORS-blocked, so
   v7 returned only the best-keyword tag live even though Node gave
   29 tags. v8 loads YouTube/Google autocomplete via JSONP <script>
   callback in browser environments (the old suggest() path), falling
   back JSONP alt-host -> fetch; Node keeps plain fetch. Competitor
   research in the browser uses CORS-enabled public Piped/Invidious
   APIs (search + video-detail tags/subscribers), honest fallback when
   every instance fails — never invented competitor data.
   REAL-RESEARCH-ONLY TAGS.
   Tags come ONLY from research evidence: competitor video tags (with
   frequency) and/or autocomplete suggestions (with source + rank + seed).
   NO generated permutations, NO keyword-relevance filler, NO tripled-phrase
   padding. If real research returns too few tags to reach 25-30 tags /
   480-498 chars, the package reports tagStatus 'shortfall' (or
   'unavailable' when research returned nothing) with exact missing counts
   instead of filling the gap. Best keyword is always tag #1.
   Also kept from v2: topic hashtags, honest tripled (real phrases only),
   title Keyword+Power+Emotional if fits 60-75, public/secret gate OFF,
   core flow 1) auto 1 Best Keyword 2) auto competitor research.
   v6: seed expansion for SHORTER evidenced tags — short-core seeds
   (core pairs, truncated last word, single distinctive core word) plus
   alphabet-soup seeds (core + a..z, single core word + a..z), run in
   adaptive stages: expansion stops as soon as the evidenced pool can
   already exact-fit 25-30 / 480-498, so suggest requests are not
   burned when stage 1 already suffices. Seeds are queries only; a tag
   still needs a returned autocomplete item (source+rank+seed) or a
   competitor tag. Single-word-seed returns pass a stricter relevance
   lexicon so e.g. 'lead' cannot pull in unrelated phrases.
   v5: tag selection is a count x chars DP knapsack over ALL evidenced
   candidates (no top-N-by-score slice that drops shorter ranked tags);
   exact 25-30 / 480-498 fit first, then closest deficit, then max
   evidence score. Shorter evidenced tags are swapped in by the DP when
   long top-scored tags would overshoot chars before reaching 25 tags.
   v7: STRICT relevance guard on EVERY tag (autocomplete + competitor,
   any seed): a tag must match the core phrase / an adjacent core pair,
   a known synonym phrase for the topic intent, or a distinctive core
   word + a topic-intent word. Off-intent completions that merely share
   a word (facebook marketplace/lite/login/movie/game, mtg, apk,
   download, dating, job, meaning...) are hard-excluded unless the
   keyword itself contains them. Competitor consensus no longer
   bypasses relevance. Relevant seed expansion: synonym/intent seeds
   join stage 1; competitor research queries keyword + core + top
   synonym, default limit 30 (max 50), deduped.
   Honest data: volume/CPC/difficulty/KGR null/unavailable unless a real
   source returns them. No inserted angle unless in keyword. */
(function(g){'use strict';
var CONFIG={version:'clean-8.0.0',public:true,secretCodeRequired:false,
 removedSections:['Video Audit','Channel Audit','Search Ranking Power Check','More APIs: Search Suggestion Expansion'],
 workerProxyUrl:'',competitorEndpoint:'',competitorLimit:30,maxCompetitors:50,suggestConcurrency:6,
 suggestTransport:'auto',jsonpTimeoutMs:6000,competitorBrowser:true,
 competitorTimeoutMs:6000,competitorDetailLimit:12,
 pipedInstances:['https://pipedapi.kavin.rocks','https://pipedapi.adminforge.de','https://api.piped.yt','https://pipedapi.reallyaweso.me'],
 invidiousInstances:['https://inv.nadeko.net','https://invidious.nerdvpn.de','https://inv.tux.pizza','https://invidious.privacyredirect.com'],cacheTtlMs:24*3600*1000,cachePrefix:'seoCleanV8:',
 outlier:{maxSubscribers:5000,minViews:50000,badge:'🔥 Outlier'},
 superOutlier:{ratio:3,badge:'🔥 Super Outlier'},
 quota:{youtubeDailyUnits:10000,searchCostUnits:100,commentsCostUnits:1},
 seedExpansion:{alphabet:true,adaptive:true,maxSuggestRequests:260,batchLetters:13}};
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
 {source:'google',url:'https://suggestqueries.google.com/complete/search?client=firefox&q='+q}];}
function parseSuggest(source,raw){try{if(Array.isArray(raw)){
 /* YouTube JSONP returns data[1] as [phrase, ...] tuples; Google
    firefox returns plain strings. Handle both. */
 if(Array.isArray(raw[1]))return raw[1].map(function(x){
  return String(Array.isArray(x)?x[0]:(x&&x.phrase)||x);});
 return raw.map(function(x){return String(Array.isArray(x)?x[0]:(x&&x.phrase)||x);});}}catch(e){}return [];}
function fetchJson(url,fetchFn){var f=fetchFn||(typeof fetch!=='undefined'?fetch:null);
 if(!f)return Promise.reject(new Error('fetch unavailable'));
 var target=CONFIG.workerProxyUrl?CONFIG.workerProxyUrl.replace(/\/$/,'')+'/?url='+encodeURIComponent(url):url;
 return f(target).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();});}
/* ---- v8 browser JSONP suggest transport (inside this script) ----
   fetch() to suggestqueries.google.com is CORS-blocked in browsers;
   a <script> JSONP callback is not. Transport choice:
   opts.suggestTransport 'jsonp'|'fetch'|'auto' (default auto: JSONP
   when a document is available, fetch in Node). Injectable for tests:
   opts.document, opts.globalObject, opts.jsonpTimeoutMs. Fallback
   chain in browser: JSONP suggestqueries -> JSONP clients1 -> fetch.
   Every attempt is reported; failure stays honest unavailable. */
var jsonpSeq=0;
function browserDoc(opts){opts=opts||{};
 return opts.document||(typeof document!=='undefined'?document:null);}
function suggestTransport(opts){opts=opts||{};
 var t=opts.suggestTransport||CONFIG.suggestTransport||'auto';
 if(t==='jsonp'||t==='fetch')return t;
 return browserDoc(opts)?'jsonp':'fetch';}
function jsonpRequest(url,opts){opts=opts||{};
 var doc=browserDoc(opts),glob=opts.globalObject||g;
 if(!doc||!doc.createElement)return Promise.reject(new Error('JSONP unavailable: no document'));
 var cb='__seoCleanJsonp'+(++jsonpSeq)+'_'+Date.now().toString(36);
 var sep=url.indexOf('?')>=0?'&':'?';
 var src=url+sep+'jsonp='+encodeURIComponent(cb);
 return new Promise(function(resolve,reject){
  var script=doc.createElement('script'),done=false;
  var timer=setTimeout(function(){finish(new Error('JSONP timeout'));},
   opts.jsonpTimeoutMs||CONFIG.jsonpTimeoutMs);
  function cleanup(){clearTimeout(timer);
   try{delete glob[cb];}catch(e){glob[cb]=undefined;}
   try{if(script.remove)script.remove();
    else if(script.parentNode&&script.parentNode.removeChild)
     script.parentNode.removeChild(script);}catch(e){}}
  function finish(err,data){if(done)return;done=true;cleanup();
   if(err)reject(err);else resolve(data);}
  glob[cb]=function(data){finish(null,data);};
  script.async=true;script.src=src;
  script.onerror=function(){finish(new Error('JSONP script error'));};
  var host=doc.head||doc.documentElement||doc.body;
  if(!host||!host.appendChild){finish(new Error('JSONP unavailable: no script host'));return;}
  try{host.appendChild(script);}
  catch(e){finish(e);}});}
function fetchSuggestJson(url,opts){opts=opts||{};
 var transport=suggestTransport(opts);
 if(transport==='fetch')
  return fetchJson(url,opts.fetchFn).then(function(raw){
   return {raw:raw,transport:'fetch',attempts:['fetch']};});
 var alt=url.replace('suggestqueries.google.com','clients1.google.com');
 var attempts=[];
 function tryJsonp(u,label){attempts.push(label);
  return jsonpRequest(u,opts).then(function(raw){
   return {raw:raw,transport:label,attempts:attempts.slice()};});}
 return tryJsonp(url,'jsonp')
  .catch(function(){return alt!==url?tryJsonp(alt,'jsonp-alt')
   :Promise.reject(new Error('JSONP failed'));})
  .catch(function(){attempts.push('fetch');
   return fetchJson(url,opts.fetchFn).then(function(raw){
    return {raw:raw,transport:'fetch-fallback',attempts:attempts.slice()};});});}
/* Expanded seed plan (v6). Seeds are only queries; they never become
   tags. A tag still needs a returned autocomplete item or competitor
   tag. Why short/alphabet seeds: suggest completions extend the seed,
   so long seeds (keyword + bangla tutorial / step by step) return long
   phrases and the evidenced pool averages ~24+ chars/tag — 25 tags
   then overshoot 498 chars. Short seeds return short phrases:
   - short-core: core pairs + truncated last word ("keyword r" ->
     "keyword research", "keyword ranking"...)
   - single-core: first core word ("keyword" -> "keyword tool",
     "keyword planner"...) — stricter relevance lexicon applies
   - alphabet-soup: core + a..z and single core word + a..z, forcing
     completions across the alphabet instead of the same top-10. */
function coreKeyword(kw){var w=norm(kw).split(' ').filter(function(x){
 return ['how','to','the','a','an','for','of','in','on','tutorial','guide','course'].indexOf(x)<0;});
 return w.join(' ')||norm(kw);}
function shortCoreKeyword(kw){var w=coreKeyword(kw).split(' ');
 return w.slice(0,2).join(' ');}

/* ---- v7 STRICT relevance: core phrase / synonym / intent ----
   Sharing one word is NOT relevance. A tag passes only when it
   (a) contains the core phrase, short core, or an adjacent core pair,
   (b) contains a known synonym phrase for this topic's intent, or
   (c) pairs a distinctive core word with a topic-intent word
   (keyword+tools, facebook+ads, email+list, lead+magnet, page+seo).
   Hard-excluded off-intent terms reject even core-phrase tags
   (facebook marketing movie) unless the keyword contains them. */
var EXCLUDED_TERMS=['marketplace','login','log in','sign in','sign up','signup',
 'password','forgot','recovery','otp','verification code','movie','movies','film','films',
 'trailer','episode','drama','serial','cartoon','funny video','lite','game','games','gaming',
 'mtg','magic the gathering','free fire','pubg','casino','betting','lottery','apk','mod apk',
 'download','torrent','mp3','mp4','wallpaper','ringtone','song','songs','music video',
 'dating','cricket','football','weather','horoscope','recipe','job circular','salary',
 'near me','buy online','shop now','coupon','promo code','recharge','sim offer',
 'create account','account create','id create','email id','email address','meaning',
 'definition','poisoning','paint','singer','guitar','inbox','watch online','full hd'];
function matchNorm(s){return norm(s).replace(/-/g,' ').replace(/\s+/g,' ').trim();}
function hasPhrase(text,phrase){text=' '+matchNorm(text)+' ';phrase=matchNorm(phrase);
 return !!phrase&&text.indexOf(' '+phrase+' ')>=0;}
function excludedIn(tag,kw){var t=matchNorm(tag),k=matchNorm(kw);
 return EXCLUDED_TERMS.filter(function(x){
  return hasPhrase(t,x)&&!hasPhrase(k,x);});}
var INTENT_PROFILES=[
 {match:/keyword research|keyword tool|seo keyword/,
  synonyms:['keyword tool','keyword tools','keyword planner','google keyword planner',
   'search volume','keyword difficulty','keyword ideas','keyword finder','keyword intent',
   'seo keywords','keyword analysis','keyword metrics','keyword data','keyword traffic',
   'keyword ranking','keyword optimization','keyword strategy','keyword seo','keyword volume',
   'keyword search','keyword list','keyword basics','keyword checklist','keyword methods'],
  intentWords:'research tool tools planner volume difficulty ideas finder intent analysis metrics data traffic ranking optimization optimisation strategy seo search list basics checklist course examples guide tips methods bangla free google'.split(' '),
  distinctive:['keyword']},
 {match:/on page|onpage|page seo|technical seo|seo audit/,
  synonyms:['internal linking','meta description','meta title','title tag','heading tags',
   'h1 h2','image alt','alt text','url structure','schema markup','rank math','wordpress seo',
   'page speed','core web vitals','keyword density','on page optimization','on page seo',
   'seo headings','seo title','seo meta','seo schema','seo audit','seo checklist'],
  intentWords:'seo optimization optimisation audit structure headings heading title meta schema speed content keywords ranking alt internal linking factors'.split(' '),
  distinctive:['page','seo']},
 {match:/facebook|meta ads|social media marketing/,
  synonyms:['meta ads','facebook ads','facebook ad','ads manager','facebook business',
   'facebook leads','facebook lead ads','facebook page growth','facebook targeting',
   'facebook pixel','facebook campaign','facebook funnel','facebook sales','facebook boost',
   'facebook audience','facebook remarketing','fb ads','fb marketing','facebook ad copy',
   'facebook growth','facebook strategy'],
  intentWords:'marketing ads ad business leads lead campaign targeting pixel funnel sales audience growth boost remarketing strategy guide tips course bangla basics checklist examples analytics'.split(' '),
  distinctive:['facebook','fb','meta']},
 {match:/email marketing|cold email|newsletter/,
  synonyms:['cold email','email list','email automation','email newsletter','newsletter',
   'email campaign','email funnel','email copywriting','email subject line','email segmentation',
   'email deliverability','email template','email templates','email leads','email outreach',
   'email sequence','drip campaign','email open rate','email click rate','email tools',
   'email software','mailchimp'],
  intentWords:'marketing automation campaign funnel list leads outreach newsletter copywriting segmentation deliverability template templates sequence subject basics guide tips course bangla checklist examples strategy software tools growth sales ads copy design subscribers'.split(' '),
  distinctive:['email','newsletter']},
 {match:/lead generation|lead gen|b2b lead/,
  synonyms:['lead magnet','lead funnel','lead capture','lead qualification','lead nurturing',
   'lead scoring','b2b leads','lead ads','linkedin lead generation','facebook lead generation',
   'lead pipeline','lead outreach','lead campaign','lead quality','lead list','lead tools',
   'lead strategy','lead marketing','lead audience'],
  intentWords:'generation magnet funnel capture qualification nurturing scoring pipeline outreach campaign quality list ads marketing strategy guide tips course bangla basics checklist examples tools methods analytics audience sales business b2b'.split(' '),
  distinctive:['lead','leads']}];
var GENERIC_INTENT_WORDS='tutorial guide course tips strategy checklist examples bangla beginners tools marketing seo business sales growth analytics optimization optimisation ads leads content'.split(' ');
function intentProfile(kw){kw=norm(kw);var core=coreKeyword(kw);
 for(var i=0;i<INTENT_PROFILES.length;i++)
  if(INTENT_PROFILES[i].match.test(kw)||INTENT_PROFILES[i].match.test(core))
   return INTENT_PROFILES[i];
 return {synonyms:[],intentWords:GENERIC_INTENT_WORDS,
  distinctive:core.split(' ').filter(function(w){
   return ['seo','marketing','research','generation','page','online','digital','social','media'].indexOf(w)<0;})}; }
function relevanceReason(tag,kw){
 tag=norm(tag);kw=norm(kw);
 if(!tag)return {ok:false,reason:'empty'};
 var ex=excludedIn(tag,kw);
 if(ex.length)return {ok:false,reason:'excluded off-intent term: '+ex[0],excluded:ex};
 if(hasBanned(tag,kw))return {ok:false,reason:'banned inserted angle'};
 if(isFragmentTag(tag))return {ok:false,reason:'fragment/generic tag'};
 var core=coreKeyword(kw),short=shortCoreKeyword(kw),cw=core.split(' ');
 if(hasPhrase(tag,kw))return {ok:true,reason:'core phrase (full keyword)',matched:kw};
 if(hasPhrase(tag,core))return {ok:true,reason:'core phrase',matched:core};
 if(short!==core&&hasPhrase(tag,short))
  return {ok:true,reason:'short core phrase',matched:short};
 for(var i=0;i+1<cw.length;i++){var pair=cw[i]+' '+cw[i+1];
  if(hasPhrase(tag,pair))return {ok:true,reason:'adjacent core pair',matched:pair};}
 var prof=intentProfile(kw),w=matchNorm(tag).split(' ');
 for(var j=0;j<prof.synonyms.length;j++)
  if(hasPhrase(tag,prof.synonyms[j]))
   return {ok:true,reason:'synonym intent phrase',matched:prof.synonyms[j]};
 var dist=prof.distinctive.filter(function(d){return w.indexOf(d)>=0;})[0];
 var intent=w.filter(function(x){return prof.intentWords.indexOf(x)>=0;})[0];
 if(dist&&intent)return {ok:true,reason:'distinctive core word + intent word',
  matched:dist+'+'+intent};
 return {ok:false,reason:'no core phrase / synonym / intent match'};}
function relevantTag(tag,kw){return relevanceReason(tag,kw).ok;}
var ALPHABET='abcdefghijklmnopqrstuvwxyz'.split('');
function seedTiers(keyword,opts){opts=opts||{};
 var kw=norm(keyword),core=coreKeyword(kw),short=shortCoreKeyword(kw);
 var coreWords=core.split(' '),first=coreWords[0];
 function tier(name){var out=[],seen={};
  return {name:name,seeds:out,add:function(seed,kind){seed=norm(seed);
   if(!seed||seen[seed])return;seen[seed]=1;
   out.push({seed:seed,kind:kind,kinds:[kind],tier:name});}};}
 var base=tier('base'),shortT=tier('short');
 base.add(kw,'keyword');base.add(core,'core');
 base.add(kw+' bangla','bangla');base.add(core+' bangla','bangla');
 base.add(core+' tutorial','tutorial');if(kw.indexOf('tutorial')<0)base.add(kw+' tutorial','tutorial');
 base.add('how to '+core,'how');base.add('how to '+kw,'how');
 base.add(core+' guide','guide');base.add(core+' tips','tips');base.add(core+' tools','tools');
 base.add('best '+core,'best');base.add(core+' for beginners','beginners');
 base.add(core+' course','course');base.add(core+' 2026','year');
 base.add('learn '+core,'learn');base.add(core+' examples','examples');
 base.add(core+' checklist','checklist');base.add(core+' bangla tutorial','bangla-tutorial');
 base.add(core+' step by step','steps');
 /* short tier: shorter seeds -> shorter returned phrases */
 shortT.add(short,'short-core');
 for(var i=0;i+1<coreWords.length;i++)
  shortT.add(coreWords[i]+' '+coreWords[i+1],'core-pair');
 if(coreWords.length>1)
  shortT.add(coreWords.slice(0,-1).join(' ')+' '
   +coreWords[coreWords.length-1].charAt(0),'truncated');
 if(first&&first.length>=3)shortT.add(first,'single-core');
 shortT.add('how to '+short,'how-short');
 shortT.add(short+' bangla','short-bangla');
 /* v7 relevant seeds: synonym phrases + distinctive+intent combos are
    queries that return on-intent phrases (meta ads, lead magnet...).
    They join stage 1 so strict relevance still finds 25+ real tags. */
 var intentT=tier('intent'),prof=intentProfile(kw);
 prof.synonyms.forEach(function(syn){intentT.add(syn,'synonym');});
 prof.synonyms.slice(0,3).forEach(function(syn){
  intentT.add(syn+' bangla','synonym-bangla');});
 prof.distinctive.slice(0,2).forEach(function(d){
  prof.intentWords.slice(0,8).forEach(function(iw){
   if(iw!==d)intentT.add(d+' '+iw,'intent');});});
 var tiers=[{name:'base+short+intent',
  seeds:base.seeds.concat(shortT.seeds).concat(intentT.seeds)}];
 if(opts.alphabet!==false&&CONFIG.seedExpansion.alphabet){
  var batch=opts.batchLetters||CONFIG.seedExpansion.batchLetters;
  [['alphabet-single',first,'alphabet-single'],
   ['alphabet-core',core,'alphabet-core']].forEach(function(spec){
   if(!spec[1])return;
   for(var b=0;b<26;b+=batch){var t=tier(spec[0]);
    ALPHABET.slice(b,b+batch).forEach(function(ch){
     t.add(spec[1]+' '+ch,spec[2]);});
    tiers.push({name:spec[0]+'-'+ALPHABET[b]+'-'
     +ALPHABET[Math.min(25,b+batch-1)],seeds:t.seeds});}});}
 /* dedupe across tiers, first occurrence wins */
 var seenAll={};
 tiers.forEach(function(t){t.seeds=t.seeds.filter(function(sp){
  if(seenAll[sp.seed])return false;seenAll[sp.seed]=1;return true;});});
 return tiers.filter(function(t){return t.seeds.length;});}
function researchSeeds(keyword,opts){opts=opts||{};
 if(opts.tier){var tiers=seedTiers(keyword,opts);
  var hit=tiers.filter(function(t){return t.name===opts.tier;})[0];
  return hit?hit.seeds:[];}
 var out=[];seedTiers(keyword,opts).forEach(function(t){
  out=out.concat(t.seeds);});return out;}
/* v7: strict relevance applies to EVERY autocomplete return, whatever
   seed produced it — single-word and alphabet seeds get no looser
   pass, and core seeds cannot smuggle marketplace/login/movie tags. */
function relevantAutocomplete(tag,kw,seedKind){
 return relevantTag(tag,kw);}
function dedupeCompetitors(list,limit){var out=[],seen={};
 (list||[]).forEach(function(c){if(!c||out.length>=limit)return;
  var key=norm(c.videoId||c.id||c.url||((c.channel||c.channelTitle||'')+'|'+(c.title||'')));
  if(!key||seen[key])return;seen[key]=1;
  out.push(Object.assign({},c,{tags:Array.from(new Set((c.tags||[]).map(norm).filter(Boolean)))}));});
 return out;}

/* ---- v8 browser competitor research (Piped/Invidious public APIs) ----
   CORS-enabled JSON APIs usable directly from the browser: search for
   competitor videos, then video-detail calls for real tags +
   subscriber counts on the top results. Instances race (first success
   wins, others aborted where possible); if every instance fails the
   result is honest unavailable/fallback, never invented. Injectable:
   opts.pipedInstances / opts.invidiousInstances / opts.fetchFn /
   opts.competitorTimeoutMs / opts.competitorDetailLimit. */
function fetchJsonTimeout(url,opts){opts=opts||{};
 var f=opts.fetchFn||(typeof fetch!=='undefined'?fetch:null);
 if(!f)return Promise.reject(new Error('fetch unavailable'));
 var ms=opts.competitorTimeoutMs||CONFIG.competitorTimeoutMs;
 var ctrl=(typeof AbortController!=='undefined')?new AbortController():null;
 var timer=ctrl?setTimeout(function(){try{ctrl.abort();}catch(e){}},ms):null;
 var call;
 try{call=f(url,ctrl?{signal:ctrl.signal}:undefined);}
 catch(e){call=Promise.reject(e);}
 var raceTimer=null;
 return Promise.race([Promise.resolve(call),
   new Promise(function(_,rej){raceTimer=setTimeout(function(){
    rej(new Error('competitor timeout'));},ms+250);})])
  .then(function(r){if(timer)clearTimeout(timer);if(raceTimer)clearTimeout(raceTimer);
   if(!r||r.ok===false)throw new Error('HTTP '+(r&&r.status));
   return r.json();})
  .catch(function(e){if(timer)clearTimeout(timer);if(raceTimer)clearTimeout(raceTimer);throw e;});}
function videoIdFromUrl(u){var m=String(u||'').match(/[?&]v=([\w-]{4,})/)
 ||String(u||'').match(/\/watch\/([\w-]{4,})/);return m?m[1]:null;}
function normalizePipedItem(it,base){
 var id=it.videoId||videoIdFromUrl(it.url);
 return {videoId:id,title:it.title||'',channel:it.uploaderName||it.uploader||'',
  url:id?'https://www.youtube.com/watch?v='+id:(it.url||null),
  views:it.views!=null?it.views:it.viewCount,
  subscribers:it.uploaderSubscriberCount!=null?it.uploaderSubscriberCount:null,
  durationSec:it.duration!=null?it.duration:null,
  publishedAt:it.uploaded?new Date(it.uploaded).toISOString():(it.uploadedDate||null),
  tags:it.tags||[],thumbnail:it.thumbnail||null,
  _source:'piped',_base:base};}
function normalizeInvidiousItem(it,base){
 var id=it.videoId||videoIdFromUrl(it.url);
 return {videoId:id,title:it.title||'',channel:it.author||'',
  url:id?'https://www.youtube.com/watch?v='+id:null,
  views:it.viewCount!=null?it.viewCount:null,
  subscribers:it.subCount!=null?it.subCount:null,
  durationSec:it.lengthSeconds!=null?it.lengthSeconds:null,
  publishedAt:it.published?new Date(it.published*1000).toISOString():(it.publishedText||null),
  tags:it.keywords||[],thumbnail:(it.videoThumbnails&&it.videoThumbnails[0]
   &&it.videoThumbnails[0].url)||null,
  _source:'invidious',_base:base};}
function competitorSearchAttempts(query,limit,opts){
 var piped=opts.pipedInstances||CONFIG.pipedInstances;
 var inv=opts.invidiousInstances||CONFIG.invidiousInstances;
 var attempts=[];
 piped.forEach(function(base){attempts.push({source:'piped',base:base,
  url:base.replace(/\/$/,'')+'/search?q='+encodeURIComponent(query)+'&filter=videos',
  parse:function(raw){var items=(raw&&raw.items)||[];
   return items.filter(function(x){return x&&x.title;})
    .map(function(x){return normalizePipedItem(x,base);});}});});
 inv.forEach(function(base){attempts.push({source:'invidious',base:base,
  url:base.replace(/\/$/,'')+'/api/v1/search?q='+encodeURIComponent(query)+'&type=video',
  parse:function(raw){var items=Array.isArray(raw)?raw:[];
   return items.filter(function(x){return x&&(x.title||x.videoId);})
    .map(function(x){return normalizeInvidiousItem(x,base);});}});});
 return attempts;}
function raceFirstSuccess(attempts,opts){
 return new Promise(function(resolve,reject){
  var pending=attempts.length,errors=[];
  if(!pending){reject(new Error('no competitor instances configured'));return;}
  var settled=false;
  attempts.forEach(function(a){
   fetchJsonTimeout(a.url,opts).then(function(raw){
    var items=a.parse(raw);
    if(!items.length)throw new Error(a.source+' '+a.base+' returned no videos');
    if(settled)return;settled=true;
    resolve({items:items,source:a.source,base:a.base,errors:errors});})
   .catch(function(e){errors.push(a.source+' '+a.base+': '+String(e&&e.message||e));
    if(--pending===0&&!settled)
     reject(new Error('all competitor instances failed — '+errors.join('; ')));});});});}
function enrichCompetitorDetails(videos,opts){
 var limit=opts.competitorDetailLimit!=null?opts.competitorDetailLimit
  :CONFIG.competitorDetailLimit;
 var targets=videos.filter(function(v){return v.videoId&&v._base;}).slice(0,limit);
 if(!targets.length)return Promise.resolve(videos);
 return Promise.all(targets.map(function(v){
  var url=v._source==='piped'
   ?v._base.replace(/\/$/,'')+'/streams/'+encodeURIComponent(v.videoId)
   :v._base.replace(/\/$/,'')+'/api/v1/videos/'+encodeURIComponent(v.videoId);
  return fetchJsonTimeout(url,opts).then(function(raw){
   if(v._source==='piped'){
    if(Array.isArray(raw.tags)&&raw.tags.length)v.tags=raw.tags;
    if(v.subscribers==null&&raw.uploaderSubscriberCount!=null)
     v.subscribers=raw.uploaderSubscriberCount;
    if(v.views==null&&raw.views!=null)v.views=raw.views;
    if(v.durationSec==null&&raw.duration!=null)v.durationSec=raw.duration;
   }else{
    if(Array.isArray(raw.keywords)&&raw.keywords.length)v.tags=raw.keywords;
    if(v.subscribers==null&&raw.subCount!=null)v.subscribers=raw.subCount;
    if(v.views==null&&raw.viewCount!=null)v.views=raw.viewCount;
    if(v.durationSec==null&&raw.lengthSeconds!=null)
     v.durationSec=raw.lengthSeconds;
    if(!v.channel&&raw.author)v.channel=raw.author;}
   v._detail='live';return v;})
  .catch(function(e){v._detail='unavailable: '+String(e&&e.message||e);return v;});}))
  .then(function(){return videos;});}
function fetchCompetitorBrowser(query,limit,opts){opts=opts||{};
 var attempts=competitorSearchAttempts(query,limit,opts);
 return raceFirstSuccess(attempts,opts).then(function(hit){
  var videos=hit.items.slice(0,Math.max(limit,10));
  return enrichCompetitorDetails(videos,opts).then(function(enriched){
   return {status:'live',query:query,items:enriched,
    transport:'browser-'+hit.source,instance:hit.base,
    detailTags:enriched.filter(function(v){return (v.tags||[]).length;}).length,
    errors:hit.errors};});})
 .catch(function(e){return {status:'unavailable',query:query,items:[],
  transport:'browser-fallback',reason:String(e&&e.message||e)};});}
function fetchCompetitors(keyword,opts){
 var limit=Math.min(opts.competitorLimit||CONFIG.competitorLimit,CONFIG.maxCompetitors);
 var supplied=opts.competitors||[];
 /* v7 expanded competitor queries: keyword + core + top synonym,
    deduped, total capped at limit (default 30, max 50). */
 var queries=opts.competitorQueries||[keyword,coreKeyword(keyword),
  (intentProfile(keyword).synonyms||[])[0]];
 queries=Array.from(new Set(queries.map(norm).filter(Boolean))).slice(0,3);
 var perQuery=Math.max(10,Math.ceil(limit/Math.max(1,queries.length))+5);
 var jobs=[];
 if(typeof opts.competitorProvider==='function')
  queries.forEach(function(q){jobs.push(Promise.resolve().then(function(){
   return opts.competitorProvider(q,{limit:perQuery,query:q});})
   .then(function(r){return {status:'live',query:q,items:Array.isArray(r)?r:(r&&r.competitors)||[]};})
   .catch(function(e){return {status:'unavailable',query:q,items:[],reason:String(e&&e.message||e)};}));});
 var endpoint=opts.competitorEndpoint||CONFIG.competitorEndpoint;
 if(endpoint)queries.forEach(function(q){jobs.push(fetchJson(endpoint+(endpoint.indexOf('?')>=0?'&':'?')
   +'keyword='+encodeURIComponent(q)+'&limit='+perQuery,opts.fetchFn)
  .then(function(r){return {status:'live',query:q,items:Array.isArray(r)?r:(r&&r.competitors)||[]};})
  .catch(function(e){return {status:'unavailable',query:q,items:[],reason:String(e&&e.message||e)};}));});
 /* v8: browser competitor research — default ON in browser env when no
    provider/endpoint is configured; explicit opts.competitorBrowser
    true forces it (tests), false disables it. */
 var useBrowserCompetitor=opts.competitorBrowser===true
  ||(opts.competitorBrowser!==false&&CONFIG.competitorBrowser
     &&!!browserDoc(opts)&&typeof opts.competitorProvider!=='function'&&!endpoint);
 if(useBrowserCompetitor)queries.forEach(function(q){
  jobs.push(fetchCompetitorBrowser(q,perQuery,opts));});
 if(!jobs.length)return Promise.resolve({competitors:dedupeCompetitors(supplied,limit),
  status:supplied.length?'supplied':'unavailable',requestedLimit:limit,
  reason:supplied.length?null:'no competitor provider/endpoint/supplied competitors — competitor tags unavailable, not invented'});
 return Promise.all(jobs).then(function(parts){
  var all=supplied.slice();parts.forEach(function(x){all=all.concat(x.items||[]);});
  var deduped=dedupeCompetitors(all,limit);
  return {competitors:deduped,requestedLimit:limit,
   status:deduped.length?'live':'unavailable',
   queries:queries,sources:parts.map(function(x){return {status:x.status,query:x.query||null,count:(x.items||[]).length,transport:x.transport||null,instance:x.instance||null,detailTags:x.detailTags!=null?x.detailTags:null,reason:x.reason||null};}),
   reason:deduped.length?null:'competitor research returned none — unavailable, not invented'};});}
function runLimited(jobs,limit){var out=new Array(jobs.length),next=0;
 function worker(){if(next>=jobs.length)return Promise.resolve();
  var i=next++;return jobs[i]().then(function(r){out[i]=r;}).then(worker);}
 var workers=[];for(var i=0;i<Math.min(limit,jobs.length);i++)workers.push(worker());
 return Promise.all(workers).then(function(){return out;});}
/* Ranked-tag evidence: ONLY competitor tag frequency + YouTube/Google
   autocomplete source/rank/seed. Expanded seeds + more competitors only
   increase real returns; nothing is generated or backfilled. */
function fetchSuggestSeeds(seedPlan,kw,opts){
 var jobs=[];
 seedPlan.forEach(function(sp){suggestUrls(sp.seed).forEach(function(s){
  jobs.push(function(){
   var key='v8:'+s.source+':'+sp.seed,cached=opts.noCache?null:cacheGetRaw(key);
   if(cached)return Promise.resolve({source:s.source,seed:sp.seed,seedKind:sp.kind,tier:sp.tier||null,items:cached,status:'cache',transport:'cache'});
   return fetchSuggestJson(s.url,opts).then(function(res){
    var items=Array.from(new Set(parseSuggest(s.source,res.raw).map(norm).filter(Boolean)));
    if(!opts.noCache)cacheSetRaw(key,items);
    return {source:s.source,seed:sp.seed,seedKind:sp.kind,tier:sp.tier||null,items:items,status:'live',transport:res.transport,attempts:res.attempts};})
   .catch(function(e){return {source:s.source,seed:sp.seed,seedKind:sp.kind,tier:sp.tier||null,items:[],status:'unavailable',reason:String(e&&e.message||e)};});});});});
 return runLimited(jobs,opts.suggestConcurrency||CONFIG.suggestConcurrency);}
function buildRanked(results,competitors,kw){
 var ev={},rawCount=0,relevantCount=0,excludedCount=0,irrelevantCount=0;
 function ensure(tag){ev[tag]=ev[tag]||{tag:tag,score:0,sources:[],bestRank:null,
  competitorFreq:0,competitorTotal:competitors.length,autocomplete:[]};return ev[tag];}
 results.forEach(function(r){r.items.forEach(function(item,i){
  rawCount++;var tag=norm(item);
  var rr=relevanceReason(tag,kw);
  if(!rr.ok){if(rr.excluded)excludedCount++;else irrelevantCount++;return;}
  relevantCount++;
  var e=ensure(tag),source=r.source+'-suggest';
  if(e.sources.indexOf(source)<0)e.sources.push(source);
  var dup=e.autocomplete.some(function(a){
   return a.source===source&&a.seed===r.seed&&a.rank===i+1;});
  if(!dup)e.autocomplete.push({source:source,seed:r.seed,seedKind:r.seedKind,rank:i+1});
  if(e.bestRank==null||i+1<e.bestRank)e.bestRank=i+1;});});
 var compFreq={};
 competitors.forEach(function(c){var seen={};(c.tags||[]).forEach(function(t){
  t=norm(t);if(t&&!seen[t]){seen[t]=1;compFreq[t]=(compFreq[t]||0)+1;}});});
 Object.keys(compFreq).forEach(function(t){
  /* competitor consensus does NOT bypass strict relevance (v7) */
  var rr=relevanceReason(t,kw);
  if(!rr.ok){if(rr.excluded)excludedCount++;else irrelevantCount++;return;}
  var e=ensure(t);e.competitorFreq=compFreq[t];e.competitorTotal=competitors.length;
  if(e.sources.indexOf('competitor-tags')<0)e.sources.push('competitor-tags');});
 var ranked=Object.keys(ev).map(function(k){var e=ev[k];
  e.score=evidenceScore(e);return e;})
  .sort(function(a,b){return b.score-a.score||a.tag.localeCompare(b.tag);});
 return {ranked:ranked,rawCount:rawCount,relevantCount:relevantCount,excludedCount:excludedCount,irrelevantCount:irrelevantCount};}
function poolStats(ranked){
 var lens=ranked.map(function(r){return r.tag.length;});
 return {poolTags:ranked.length,
  shortTags:lens.filter(function(n){return n<=18;}).length,
  avgTagChars:lens.length?round1(lens.reduce(function(a,b){return a+b;},0)/lens.length):null};}
/* Adaptive staged expansion (v6): stage 1 = base+short seeds; alphabet
   stages run ONLY while the evidenced pool cannot yet exact-fit
   25-30 / 480-498 (checked with the same DP selectTags), subject to
   maxSuggestRequests. opts.seedExpansion===false restores v5 base
   seeds only; opts.adaptive===false runs every stage. If every
   request in a stage is unavailable, expansion stops (offline) and
   the result stays honest shortfall/unavailable — never filled. */
function autoResearch(keyword,opts){opts=opts||{};var kw=norm(keyword);
 var custom=!!opts.seeds;
 var tiers=custom?[{name:'custom',seeds:opts.seeds.map(function(x){
    return typeof x==='string'?{seed:norm(x),kind:'custom'}:x;})}]
  :opts.seedExpansion===false
   ?[{name:'base',seeds:seedTiers(kw,{alphabet:false})[0].seeds
      .filter(function(sp){return sp.tier==='base';})}]
   :seedTiers(kw,opts);
 var plannedSeeds=tiers.reduce(function(n,t){return n+t.seeds.length;},0);
 var maxReq=opts.maxSuggestRequests||CONFIG.seedExpansion.maxSuggestRequests;
 var adaptive=opts.adaptive!==false&&CONFIG.seedExpansion.adaptive&&!custom;
 return fetchCompetitors(kw,opts).then(function(comp){
  var competitors=comp.competitors,results=[],usedSeeds=[],stages=[];
  var stoppedEarly=false,stopReason=null,capped=false;
  function runStage(idx){
   if(idx>=tiers.length)return Promise.resolve();
   var tier=tiers[idx];
   var budget=maxReq-results.length;
   var seeds=tier.seeds;
   if(seeds.length*2>budget){
    seeds=seeds.slice(0,Math.max(0,Math.floor(budget/2)));
    capped=true;}
   if(!seeds.length){stopReason='maxSuggestRequests cap reached';return Promise.resolve();}
   return fetchSuggestSeeds(seeds,kw,opts).then(function(batch){
    results=results.concat(batch);usedSeeds=usedSeeds.concat(seeds);
    var built=buildRanked(results,competitors,kw);
    var sel=selectTags(kw,built.ranked,[]);
    var st=poolStats(built.ranked);
    stages.push({stage:tier.name,seeds:seeds.length,requests:batch.length,
     poolTags:st.poolTags,shortTags:st.shortTags,avgTagChars:st.avgTagChars,
     exactFitFeasible:sel.exact,
     unavailable:batch.filter(function(r){return r.status==='unavailable';}).length});
    if(sel.exact&&adaptive&&idx<tiers.length-1){
     stoppedEarly=true;
     stopReason='evidenced pool exact-fits 25-30 / 480-498 after stage '+tier.name;
     return;}
    if(batch.length&&batch.every(function(r){return r.status==='unavailable';})){
     stopReason='suggest sources unavailable — expansion stopped, not filled';
     return;}
    return runStage(idx+1);});}
  return runStage(0).then(function(){
   var built=buildRanked(results,competitors,kw);
   var ranked=built.ranked,sel=selectTags(kw,ranked,[]);
   var st=poolStats(ranked);
   var uniqueAutocomplete=ranked.filter(function(r){return r.autocomplete.length;}).length;
   return {keyword:kw,coreKeyword:coreKeyword(kw),
    shortCoreKeyword:shortCoreKeyword(kw),seedPlan:usedSeeds,
    rankedSuggestions:ranked,
    competitorTags:ranked.filter(function(r){return r.competitorFreq>0;}),
    competitorCount:competitors.length,competitors:competitors,
    competitorResearch:{status:comp.status,requestedLimit:comp.requestedLimit,
     returned:competitors.length,reason:comp.reason||null,queries:comp.queries||[],sources:comp.sources||[]},
    suggestResults:results.map(function(r){return {source:r.source,seed:r.seed,
     seedKind:r.seedKind,tier:r.tier,status:r.status,items:r.items};}),
    sources:results.map(function(r){return {source:r.source,seed:r.seed,seedKind:r.seedKind,
     status:r.status,count:r.items.length,reason:r.reason||null};}),
    researchMeta:{seedCount:usedSeeds.length,plannedSeedCount:plannedSeeds,
     requestCount:results.length,maxSuggestRequests:maxReq,capped:capped,
     stages:stages,stoppedEarly:stoppedEarly,stopReason:stopReason,
     poolTags:st.poolTags,shortTags:st.shortTags,avgPoolTagChars:st.avgTagChars,
     exactFitFeasible:sel.exact,
     sources:['youtube-suggest','google-suggest'],
     suggestTransport:suggestTransport(opts),
     transportsUsed:Array.from(new Set(results.map(function(r){return r.transport||r.status;}))),rawAutocompleteItems:built.rawCount,
     relevantAutocompleteItems:built.relevantCount,excludedItems:built.excludedCount,irrelevantItems:built.irrelevantCount,uniqueRelevantAutocompleteTags:uniqueAutocomplete,
     uniqueEvidenceTags:ranked.length,competitorCount:competitors.length,
     deduped:true,relevance:'strict v7/v8: core phrase / synonym intent / distinctive+intent, off-intent terms excluded, competitor consensus no bypass',
     note:'seeds are queries only; tags require returned evidence'},
    metrics:{volume:null,cpcUsd:null,difficulty:null,note:'unavailable until real source'}};});});}
/* Transparent evidence score: competitor frequency dominates, then
   autocomplete rank per distinct source (best rank per source only, so
   repeated seeds cannot inflate a tag). No other signal is invented. */
function evidenceScore(e){
 var score=(e.competitorFreq||0)*40,bestBySource={};
 (e.autocomplete||[]).forEach(function(a){
  if(a.rank!=null&&(bestBySource[a.source]==null||a.rank<bestBySource[a.source]))
   bestBySource[a.source]=a.rank;});
 Object.keys(bestBySource).forEach(function(s){
  score+=Math.max(1,11-bestBySource[s])*2;});
 var seeds={};(e.autocomplete||[]).forEach(function(a){if(a.seed)seeds[a.seed]=1;});
 score+=Math.min(6,Math.max(0,Object.keys(seeds).length-1));
 return score;}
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
function isFragmentTag(tag){tag=norm(tag);var w=tag.split(' ');
 if(w.length<2||FRAGMENT_TAGS.indexOf(tag)>=0)return true;
 if(new Set(w).size!==w.length)return true; /* repeated-word tag */
 return false;}
function sharesCore(tag,kw){var w=norm(tag).split(' ');
 var core=norm(kw).split(' ').filter(function(x){
  return ['how','to','the','a','for','of','in','on','tutorial','guide'].indexOf(x)<0;});
 return core.some(function(c){return w.indexOf(c)>=0;});}
function isRealTag(tag,kw){return relevantTag(tag,kw);}
/* REAL-RESEARCH-ONLY tag pool.
   A tag enters ONLY with evidence:
   - competitor evidence: it appears in competitor videos' tags, with
     frequency (counted from opts/research competitors, or supplied
     competitorFreq), or
   - autocomplete evidence: a suggest source returned it, with source,
     rank and seed (raw suggestResults, or rankedSuggestions entries
     carrying autocomplete[] / suggest sources + bestRank).
   Bare strings, tripled phrases and keyword permutations have no
   evidence and are rejected (counted in pool.meta.rejected).
   Relevance guard: autocomplete tags must share a core keyword word;
   competitor tags must share a core word OR be used by >=2 competitors
   (competitor consensus). Fragment/generic/banned tags are rejected.
   The best keyword itself is always present as tag #1 (selected keyword,
   merged with its research evidence when research returned it too). */
function tagPool(kw,research,phrases,opts){
 kw=norm(kw);research=research||{};opts=opts||{};
 var competitors=opts.competitors||research.competitors||[];
 var ev={},rejected={noEvidence:0,irrelevant:0,fragment:0,banned:0,excluded:0};
 function ensure(tag){ev[tag]=ev[tag]||{tag:tag,score:0,sources:[],bestRank:null,
  competitorFreq:0,competitorTotal:competitors.length||null,autocomplete:[],
  isBestKeyword:tag===kw};return ev[tag];}
 function guard(tag,allowConsensus,freq,seedKind){
  if(!tag||tag.length>60)return 'fragment';
  if(hasBanned(tag,kw))return 'banned';
  if(isFragmentTag(tag))return 'fragment';
  var rr=relevanceReason(tag,kw); /* strict for all, consensus no bypass */
  if(!rr.ok)return rr.excluded?'excluded':'irrelevant';
  return null;}
 function addAutocomplete(tag,source,rank,seed,seedKind){
  tag=norm(tag);
  if(rank==null||!source){rejected.noEvidence++;return;}
  var bad=guard(tag,false,0,seedKind);if(bad){rejected[bad]++;return;}
  var e=ensure(tag);
  if(e.sources.indexOf(source)<0)e.sources.push(source);
  var dup=e.autocomplete.some(function(a){
   return a.source===source&&a.seed===seed&&a.rank===rank;});
  if(!dup)e.autocomplete.push({source:source,seed:seed||null,seedKind:seedKind||null,rank:rank});
  if(e.bestRank==null||rank<e.bestRank)e.bestRank=rank;}
 function addCompetitor(tag,freq,total){
  tag=norm(tag);
  if(!freq||freq<1){rejected.noEvidence++;return;}
  var bad=guard(tag,true,freq);if(bad){rejected[bad]++;return;}
  var e=ensure(tag);
  e.competitorFreq=Math.max(e.competitorFreq,freq);
  if(total)e.competitorTotal=total;
  if(e.sources.indexOf('competitor-tags')<0)e.sources.push('competitor-tags');}
 /* 1) raw autocomplete returns: rank = returned position */
 var rawSuggest=research.suggestResults||research.autocompleteResults||[];
 rawSuggest.forEach(function(r){
  var source=/suggest$/.test(r.source||'')?r.source:(r.source||'suggest')+'-suggest';
  (r.items||[]).forEach(function(item,i){
   addAutocomplete(item,source,i+1,r.seed||null,r.seedKind||null);});});
 /* 2) ranked suggestion entries carrying evidence */
 (research.rankedSuggestions||[]).forEach(function(r){
  if(typeof r==='string'){rejected.noEvidence++;return;}
  var used=false;
  (r.autocomplete||[]).forEach(function(a){
   addAutocomplete(r.tag,a.source,a.rank,a.seed||null,a.seedKind||null);used=true;});
  if(!used)(r.sources||[]).forEach(function(s){
   if(/suggest/.test(s)&&r.bestRank!=null){
    addAutocomplete(r.tag,s,r.bestRank,r.seed||null);used=true;}});
  if(r.competitorFreq>0){addCompetitor(r.tag,r.competitorFreq,
   r.competitorTotal||competitors.length||null);used=true;}
  if(!used)rejected.noEvidence++;});
 /* 3) competitor tag entries with frequency */
 (research.competitorTags||[]).forEach(function(r){
  if(typeof r==='string'){rejected.noEvidence++;return;}
  if(r.competitorFreq>0)addCompetitor(r.tag,r.competitorFreq,
   r.competitorTotal||competitors.length||null);
  else rejected.noEvidence++;});
 /* 4) competitor videos themselves: frequency counted directly */
 if(competitors.length){var compFreq={};
  competitors.forEach(function(c){var seen={};(c.tags||[]).forEach(function(t){
   t=norm(t);if(t&&!seen[t]){seen[t]=1;compFreq[t]=(compFreq[t]||0)+1;}});});
  Object.keys(compFreq).forEach(function(t){
   addCompetitor(t,compFreq[t],competitors.length);});}
 /* best keyword anchor (tag #1); research evidence merged above if any */
 var best=ensure(kw);
 if(best.sources.indexOf('best-keyword')<0)best.sources.unshift('best-keyword');
 var pool=Object.keys(ev).map(function(k){var e=ev[k];
  e.score=e.isBestKeyword?10000+evidenceScore(e):evidenceScore(e);return e;})
  .sort(function(a,b){return b.score-a.score;});
 pool.meta={rejected:rejected,competitorTotal:competitors.length,
  researchTagCount:pool.filter(function(e){return !e.isBestKeyword
   &&(e.competitorFreq>0||e.autocomplete.length>0);}).length,
  note:'real research only — no generated permutations'};
 return pool;}
function tagProof(e){
 var parts=[];
 if(e.isBestKeyword)parts.push('best keyword (selected, tag #1)');
 if(e.competitorFreq>0)parts.push('competitor frequency '+e.competitorFreq
  +(e.competitorTotal?'/'+e.competitorTotal+' competitors':''));
 if(e.autocomplete&&e.autocomplete.length){
  var seen={},list=[];
  e.autocomplete.slice().sort(function(a,b){return a.rank-b.rank;})
   .forEach(function(a){var k=a.source+'|'+a.rank;
    if(seen[k])return;seen[k]=1;
    list.push(a.source+' rank '+a.rank
     +(a.seed?' (seed "'+a.seed+'")':''));});
  parts.push('autocomplete: '+list.slice(0,4).join(', ')+(list.length>4?' (+'+(list.length-4)+' more seed returns)':''));}
 if(parts.length===(e.isBestKeyword?1:0))
  parts.push('no research evidence returned for this tag');
 return parts.join('; ');}
/* v5 TAG SELECTION — DP knapsack over (tag count x total chars).
   Why: taking top-scored tags greedily (or slicing the pool to the
   top-N by score, as v4 did) picks long tags first, overshoots the
   498-char cap, and stalls below 25 tags even when shorter ranked
   evidenced tags in the pool would fit both limits. The DP explores
   every evidenced candidate and every reachable (count, chars) state,
   so if ANY subset of evidenced tags fits 25-30 tags / 480-498 chars
   (with best keyword #1), it is found; among exact fits the maximum
   total evidence score wins. No filler is ever added: when no exact
   subset exists, the closest real subset is returned with an honest
   shortfall/unavailable status.
   Candidate retention: all evidenced tags are considered. Only if the
   pool exceeds 900 (far beyond suggest+competitor returns) is it
   trimmed, and then by union of top-by-score, top-by-score-density
   (score per char) and shortest tags — never by score alone, so short
   ranked tags cannot be crowded out by long high-score ones. */
function selectTags(kw,pool,forced){
 kw=norm(kw);pool=pool||[];
 var byTag={};
 pool.forEach(function(e){if(!e||!e.tag)return;var t=norm(e.tag);
  if(!byTag[t]||(e.score||0)>(byTag[t].score||0))byTag[t]=e;});
 if(!byTag[kw])byTag[kw]={tag:kw,score:10000,sources:['best-keyword'],
  bestRank:null,competitorFreq:0,competitorTotal:null,autocomplete:[],
  isBestKeyword:true};
 function evidenced(e){return e&&(e.competitorFreq>0
  ||(e.autocomplete||[]).length>0);}
 /* forced tags honoured ONLY with research evidence and only while
    they still fit the caps; excess is dropped and reported */
 var start=[kw],startChars=kw.length,droppedForced=[],seenForced={};
 (forced||[]).map(norm).forEach(function(t){
  if(!t||t===kw||seenForced[t])return;seenForced[t]=1;
  if(!evidenced(byTag[t])){droppedForced.push(t+' (no evidence)');return;}
  if(start.length>=30||startChars+2+t.length>498){
   droppedForced.push(t+' (would exceed 30 tags / 498 chars)');return;}
  start.push(t);startChars+=2+t.length;});
 var allCands=Object.keys(byTag).map(function(t){return byTag[t];})
  .filter(function(e){return start.indexOf(norm(e.tag))<0&&evidenced(e);});
 var cands=allCands,truncated=0;
 if(allCands.length>900){
  var keep={};
  function retain(list,n){list.slice(0,n).forEach(function(e){
   keep[norm(e.tag)]=e;});}
  retain(allCands.slice().sort(function(a,b){
   return (b.score||0)-(a.score||0);}),300);
  retain(allCands.slice().sort(function(a,b){
   return (b.score||0)/(norm(b.tag).length+2)
    -(a.score||0)/(norm(a.tag).length+2);}),300);
  retain(allCands.slice().sort(function(a,b){
   return norm(a.tag).length-norm(b.tag).length
    ||(b.score||0)-(a.score||0);}),300);
  cands=Object.keys(keep).map(function(t){return keep[t];});
  truncated=allCands.length-cands.length;}
 /* DP: dp[count][chars] = best {score, cand, prev} state (immutable
    linked list for reconstruction). Snapshot per candidate = 0/1 use. */
 var startScore=start.reduce(function(s,t){
  return s+(byTag[t].score||0);},0);
 var dp=[];for(var i=0;i<=30;i++)dp.push(new Array(499).fill(null));
 dp[start.length][startChars]={score:startScore,cand:-1,prev:null};
 cands.forEach(function(c,idx){
  var cost=2+norm(c.tag).length,prevDp=dp.map(function(r){return r.slice();});
  for(var count=start.length;count<30;count++){
   for(var chars=0;chars+cost<=498;chars++){
    var prev=prevDp[count][chars];if(!prev)continue;
    var ns=prev.score+(c.score||0),cur=dp[count+1][chars+cost];
    if(!cur||ns>cur.score)
     dp[count+1][chars+cost]={score:ns,cand:idx,prev:prev};}}});
 /* Final ranking: exact fit > smallest normalized deficit
    (missing tags/25 + missing chars/480) > evidence score >
    more tags > more chars. */
 function deficit(count,chars){
  return Math.max(0,25-count)/25+Math.max(0,480-chars)/480;}
 var best=null;
 for(var count2=start.length;count2<=30;count2++)
  for(var chars2=0;chars2<=498;chars2++){
   var st=dp[count2][chars2];if(!st)continue;
   var exact2=count2>=25&&chars2>=480;
   var rank=[exact2?1:0,-deficit(count2,chars2),st.score,count2,chars2];
   var better=!best;
   if(best)for(var j=0;j<rank.length;j++){
    if(rank[j]!==best.rank[j]){better=rank[j]>best.rank[j];break;}}
   if(better)best={rank:rank,state:st,count:count2,chars:chars2};}
 var picked=[],node=best.state;
 while(node&&node.cand>=0){picked.push(norm(cands[node.cand].tag));
  node=node.prev;}
 var tags=start.concat(picked);
 var rest=tags.slice(1).sort(function(a,b){
  return ((byTag[b]||{}).score||0)-((byTag[a]||{}).score||0)
   ||a.length-b.length||a.localeCompare(b);});
 tags=[kw].concat(rest);
 var chars=tags.join(', ').length;
 var exact=tags.length>=25&&tags.length<=30&&chars>=480&&chars<=498;
 var researchCount=allCands.length
  +start.filter(function(t){return t!==kw;}).length;
 var status=exact?'ok':(researchCount===0?'unavailable':'shortfall');
 var shortfall={status:status,haveTags:tags.length,needMinTags:25,maxTags:30,
  missingTags:Math.max(0,25-tags.length),haveChars:chars,needMinChars:480,
  maxChars:498,missingChars:Math.max(0,480-chars),
  researchPoolSize:researchCount,
  reason:exact?'real research tags fit 25-30 / 480-498 (DP knapsack over evidenced tags)'
   :researchCount===0
    ?'unavailable: competitor/autocomplete research returned no usable tags — not filled with generated permutations'
    :'shortfall: no subset of the '+researchCount+' real research tags fits 25-30 / 480-498 — closest real subset shown, not filled with generated permutations'};
 /* Greedy baseline for honest comparison in diagnostics only. */
 var greedy=start.slice(),greedyChars=startChars;
 allCands.slice().sort(function(a,b){return (b.score||0)-(a.score||0);})
  .forEach(function(e){var t=norm(e.tag);
   if(greedy.length<30&&greedyChars+2+t.length<=498){
    greedy.push(t);greedyChars+=2+t.length;}});
 function avgLen(list){return list.length?round1(list.reduce(
  function(s,t){return s+norm(t).length;},0)/list.length):null;}
 var selectionMeta={method:'dp-knapsack count x chars over evidenced tags',
  objective:'exact 25-30/480-498, then min deficit, then max evidence score',
  evidencedPool:researchCount,candidatesConsidered:cands.length,
  candidatesTruncated:truncated,
  shortCandidates:cands.filter(function(e){
   return norm(e.tag).length<=16;}).length,
  selectedAvgTagChars:avgLen(tags.slice(1)),
  poolAvgTagChars:avgLen(allCands.map(function(e){return e.tag;})),
  greedyTopScore:{tags:greedy.length,chars:greedyChars,
   exact:greedy.length>=25&&greedy.length<=30
    &&greedyChars>=480&&greedyChars<=498},
  droppedForced:droppedForced,exactFitFound:exact};
 var evidence=tags.map(function(t,i){var e=byTag[t];
  return {position:i+1,tag:t,score:round1(e.score),sources:e.sources,
   bestSuggestRank:e.bestRank,competitorFreq:e.competitorFreq,
   competitorTotal:e.competitorTotal||null,
   autocomplete:e.autocomplete||[],isBestKeyword:!!e.isBestKeyword,
   relevance:relevanceReason(t,kw),
   proof:tagProof(e)};});
 return {tags:tags,chars:chars,exact:exact,status:status,
  shortfall:shortfall,evidence:evidence,selectionMeta:selectionMeta,
  poolMeta:pool.meta||{researchTagCount:researchCount}};}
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
 var competitors0=opts.competitors||research.competitors||[];
 var sel=selectTags(kw,tagPool(kw,research,phrases,{competitors:competitors0}),[]);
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
 if(!sel.exact)issues.push('tag '+sel.status+': '+sel.tags.length+' tags / '
  +sel.chars+' chars from real research (need 25-30 / 480-498) — '
  +sel.shortfall.reason);
 if(sel.tags[0]!==kw)issues.push('best keyword not first tag');
 if((desc.match(/#/g)||[]).length!==3)issues.push('hashtags');
 if(norm(desc.split('\n')[0]).indexOf(kw)<0)issues.push('keyword not in first line');
 var wc=wordCount(desc);if(wc<150||wc>200)issues.push('description words '+wc);
 if(hasBanned(titles.join(' ')+' '+desc+' '+sel.tags.join(' ')+' '+thumb.hooks.map(function(h){return h.text;}).join(' '),kw))
  issues.push('banned inserted angle');
 sel.tags.forEach(function(t){if(t!==kw&&isFragmentTag(t))issues.push('fragment tag: '+t);
  if(t!==kw&&!relevantTag(t,kw))issues.push('irrelevant/off-intent tag: '+t);});
 sel.evidence.forEach(function(e){if(!e.isBestKeyword
  &&!(e.competitorFreq>0||(e.autocomplete||[]).length>0))
  issues.push('tag without research evidence: '+e.tag);});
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
  exactTagFit:sel.exact,tagStatus:sel.status,tagShortfall:sel.shortfall,
  tagPoolMeta:sel.poolMeta,tagEvidence:sel.evidence,tagSelectionMeta:sel.selectionMeta,researchMeta:research.researchMeta||null,seedPlan:research.seedPlan||null,competitorResearch:research.competitorResearch||null,
  readyToUpload:issues.length===0,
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
  ['Hashtags',(pkg.hashtags||[]).join(' ')],['Tripled',pkg.tripledCount||0],
  ['Tag Status',pkg.tagStatus||''],
  ['Tag Shortfall',pkg.tagShortfall?pkg.tagShortfall.reason:''],
  ['Tag Evidence',(pkg.tagEvidence||[]).map(function(e){
   return e.position+'. '+e.tag+' — '+e.proof;}).join(' | ')]];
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
 tripledPhrases:tripledPhrases,tagPool:tagPool,selectTags:selectTags,optimizeTagSelection:selectTags,
 deepCompetitorInsights:deepCompetitorInsights,predictive:predictive,
 contentGap:contentGap,thumbnailOptions:thumbnailOptions,
 thumbnailAnalysis:thumbnailAnalysis,drawThumbnail:drawThumbnail,
 scriptBlueprint:scriptBlueprint,cacheGet:cacheGet,cacheSet:cacheSet,
 runCached:runCached,quotaManager:quotaManager,exportAll:exportAll,
 attachCopyButtons:attachCopyButtons,bannedIn:bannedIn,enrich:enrich,topicHashtags:topicHashtags,researchSeeds:researchSeeds,seedTiers:seedTiers,coreKeyword:coreKeyword,shortCoreKeyword:shortCoreKeyword,dedupeCompetitors:dedupeCompetitors,fetchCompetitors:fetchCompetitors,relevantAutocomplete:relevantAutocomplete,relevantTag:relevantTag,relevanceReason:relevanceReason,intentProfile:intentProfile,excludedIn:excludedIn,EXCLUDED_TERMS:EXCLUDED_TERMS,isRealTag:isRealTag,isFragmentTag:isFragmentTag,sharesCore:sharesCore,evidenceScore:evidenceScore,tagProof:tagProof,titleMeta:titleMeta,jsonpRequest:jsonpRequest,fetchSuggestJson:fetchSuggestJson,suggestTransport:suggestTransport,fetchCompetitorBrowser:fetchCompetitorBrowser,competitorSearchAttempts:competitorSearchAttempts};
g.SEOAgentClean=api;g.SEOAgentCleanV8=api;g.SEOAgentCleanV7=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
