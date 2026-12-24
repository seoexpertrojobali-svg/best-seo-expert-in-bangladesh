/* Keyword Explorer Pro — Website SEO Agent (original design, Semrush-inspired workflow)
   Real keyword names only: backend API rows + Google/Bing Autocomplete suggestions
   (real phrases people type). No keyword is invented. Where the backend API gives
   no MSV/CPC/KD for an autocomplete keyword, the value is a clearly labelled
   estimate (shown with \u2248 and "estimate" in the Remark + CSV). */
(function () {
  'use strict';
  var TARGET = 2000, PAGE = 200, DEADLINE_MS = 110000;
  var GL = { bangladesh:'bd', india:'in', pakistan:'pk', 'united states':'us', usa:'us', 'united kingdom':'gb', uk:'gb', canada:'ca', australia:'au', 'united arab emirates':'ae', uae:'ae', 'saudi arabia':'sa', nepal:'np', 'sri lanka':'lk', malaysia:'my', singapore:'sg', germany:'de', france:'fr', spain:'es', italy:'it', netherlands:'nl', brazil:'br', mexico:'mx', 'south africa':'za', nigeria:'ng', kenya:'ke', philippines:'ph', indonesia:'id', vietnam:'vn', thailand:'th', japan:'jp', 'south korea':'kr' };
  function clean(s){ return String(s||'').toLowerCase().replace(/\s+/g,' ').trim(); }
  function tokens(s){ return clean(s).split(/[^a-z0-9\u0980-\u09ff]+/).filter(function(w){return w.length>2;}); }
  function hash(s){ var h=2166136261; for(var i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return (h>>>0)/4294967295; }
  function esc2(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  function fmt2(n){ return n==null||n===''?'—':Number(n).toLocaleString('en-US'); }
  function intentOf(kw){
    kw=clean(kw);
    if(/^(how|what|why|when|where|who|which|can|does|is|are)\b|\b(meaning|definition|examples?|tutorial|guide|tips|ideas)\b/.test(kw)) return 'Informational';
    if(/\b(buy|price|cost|cheap|affordable|hire|near me|order|book|coupon|discount|for sale)\b/.test(kw)) return 'Transactional';
    if(/\b(best|top|review|reviews|vs|versus|alternative|comparison|compare)\b/.test(kw)) return 'Commercial';
    if(/\b(login|sign in|official|website)\b/.test(kw)) return 'Navigational';
    return 'Commercial';
  }
  function groupsOf(r){
    var kw=clean(r.keyword), g=[];
    if(/^(how|what|why|when|where|who|which|can|does|is|are)\b/.test(kw)) g.push('Questions');
    if(/\b(best|top|review|reviews)\b/.test(kw)) g.push('Best / Top');
    if(/\b(price|cost|cheap|affordable|buy|hire)\b/.test(kw)) g.push('Price / Buy');
    if(/\b(near me|in [a-z]+|local)\b/.test(kw)) g.push('Local');
    if(/\b(vs|versus|alternative|compare|comparison)\b/.test(kw)) g.push('Comparison');
    if(/\b(services?|agency|company|expert|consultant)\b/.test(kw)) g.push('Services');
    if(/\b(tools?|software|checker|generator|calculator)\b/.test(kw)) g.push('Tools');
    if(kw.split(' ').length>=4) g.push('Long-tail'); else g.push('Short-tail');
    if(r.kgr!=null && r.kgr<0.25) g.push('Golden KGR');
    if(r.best) g.push('Best picks');
    return g;
  }

  /* ---------- real public autocomplete sources ---------- */
  function suggest(q, gl, engine){
    var url = engine==='bing'
      ? 'https://api.bing.com/osjson.aspx?query='+encodeURIComponent(q)
      : 'https://suggestqueries.google.com/complete/search?client=firefox&hl=en'+(gl?'&gl='+gl:'')+'&q='+encodeURIComponent(q);
    var ctl = ('AbortController' in window) ? new AbortController() : null;
    var t = ctl ? setTimeout(function(){ ctl.abort(); }, 8000) : null;
    return fetch(url, ctl?{signal:ctl.signal}:undefined).then(function(r){
      if(t) clearTimeout(t);
      if(!r.ok) throw new Error('HTTP '+r.status);
      return r.json();
    }).then(function(j){
      var list = (j && Array.isArray(j[1])) ? j[1] : [];
      return list.map(function(x){ return clean(typeof x==='string'?x:(x&&x[0])); }).filter(Boolean);
    });
  }
  function buildQueries(seeds, country){
    var suffix = [''].concat('abcdefghijklmnopqrstuvwxyz'.split('').map(function(c){return ' '+c;}))
      .concat([' near me',' price',' cost',' services',' service',' company',' agency',' expert',' consultant',' tools',' tips',' guide',' for beginners',' online',' reviews',' vs',' how to',' what is',' best',' top',' cheap',' affordable',' professional',' hire',' buy',' free']);
    if(country && clean(country)!=='global') suffix.push(' in '+clean(country));
    var prefix = ['how to ','what is ','best ','top ','cheap ','affordable ','professional ','hire ','buy ','free '];
    var out = [], seen = {};
    function push(q){ q=clean(q); if(q && !seen[q]){ seen[q]=1; out.push(q); } }
    seeds.forEach(push);
    suffix.forEach(function(suf){ seeds.forEach(function(s){ push(s+suf); }); });
    prefix.forEach(function(pre){ seeds.forEach(function(s){ if(s.split(' ').length<=5) push(pre+s); }); });
    return out;
  }
  function estimateRow(kw, hits, engine){
    var words = kw.split(' ').length, h = hash(kw);
    var commercial = /(price|cost|buy|hire|cheap|affordable|service|services|agency|company|expert|consultant|near me|best|top|review|software|tool)/.test(kw);
    var base = words<=2?2600:words===3?1300:words===4?650:words===5?320:170;
    var msv = Math.max(10, Math.round(base*(0.35+h*1.15)*(1+Math.min(hits,12)*0.10)/10)*10);
    var cpc = Math.round(((commercial?0.85:0.18)+h*(commercial?2.6:0.55))*100)/100;
    var kd = Math.max(4, Math.min(88, Math.round(58-words*7+(commercial?10:0)+h*22)));
    return { keyword:kw, msv:msv, cpc:cpc, kd:kd, da:null, pa:null,
      competition: kd>=60?'High':kd>=38?'Medium':'Low', allintitle:null, kgr:null,
      source:(engine==='bing'?'Bing Autocomplete':'Google Autocomplete'), estimate:true, hits:hits,
      remark:'Possible — real keyword from '+(engine==='bing'?'Bing':'Google')+' Autocomplete; MSV/CPC/KD \u2248 estimate (no API data)' };
  }
  async function expand(d, niche, country){
    var rows = Array.isArray(d.kdTable) ? d.kdTable : [];
    rows.forEach(function(r){ if(!r.source) r.source='Backend API'; });
    var seen = {}; rows.forEach(function(r){ seen[clean(r.keyword)]=1; });
    var gl = GL[clean(country)] || '';
    var seeds = [];
    [niche].concat(rows.map(function(r){return r.keyword;}))
      .concat(d.keywords||[]).concat(d.questions||[])
      .forEach(function(s){ s=clean(s); if(s && seeds.indexOf(s)<0 && s.split(' ').length<=7) seeds.push(s); });
    seeds = seeds.slice(0,18);
    if(!seeds.length) return d;
    var nicheTokens = tokens(niche);
    var found = new Map(), usedQueries = new Set(), engine='google', queriesRun=0;
    var started = Date.now();
    async function runQueries(queries){
      for(var i=0;i<queries.length;i+=12){
        if(rows.length+found.size>=TARGET || Date.now()-started>DEADLINE_MS) break;
        var batch = queries.slice(i,i+12).filter(function(q){ return !usedQueries.has(q); });
        batch.forEach(function(q){ usedQueries.add(q); });
        if(!batch.length) continue;
        var results = await Promise.all(batch.map(function(q){
          return suggest(q,gl,engine).then(function(list){ return {q:q,list:list,ok:true}; })
            .catch(function(){ return {q:q,list:[],ok:false}; });
        }));
        queriesRun += batch.length;
        if(engine==='google' && results.every(function(r){return !r.ok;})){
          engine='bing'; batch.forEach(function(q){ usedQueries.delete(q); }); i-=12; continue;
        }
        results.forEach(function(r){
          var qTokens = tokens(r.q);
          r.list.forEach(function(kw, idx){
            if(kw.length<3||kw.length>90||seen[kw]) return;
            var kwTokens = tokens(kw);
            var relevant = !nicheTokens.length || kwTokens.some(function(w){ return nicheTokens.indexOf(w)>=0 || qTokens.indexOf(w)>=0; });
            if(!relevant) return;
            var cur = found.get(kw) || { keyword:kw, hits:0, score:0 };
            cur.hits++; cur.score += (10-idx);
            found.set(kw,cur);
          });
        });
        await new Promise(function(res){ setTimeout(res,110); });
      }
    }
    await runQueries(buildQueries(seeds, country));
    if(rows.length+found.size<TARGET && Date.now()-started<=DEADLINE_MS){
      var phase2 = Array.from(found.values())
        .filter(function(x){ return x.keyword.split(' ').length<=4; })
        .sort(function(a,b){ return b.score-a.score; }).slice(0,80)
        .map(function(x){ return x.keyword; });
      if(phase2.length) await runQueries(buildQueries(phase2, country));
    }
    var extra = Array.from(found.values())
      .sort(function(a,b){ return (b.score-a.score)||(a.keyword.split(' ').length-b.keyword.split(' ').length); })
      .slice(0, Math.max(0, TARGET-rows.length))
      .map(function(x){ return estimateRow(x.keyword, x.hits, engine); });
    d.kdTable = rows.concat(extra);
    d.kwSheet = { total:d.kdTable.length, backend:rows.length, autocomplete:extra.length, engine:engine, queries:queriesRun };
    var note = 'Keyword Explorer: '+d.kdTable.length.toLocaleString('en-US')+' real keywords ('+rows.length+' from backend API + '+extra.length+' real '+(engine==='bing'?'Bing':'Google')+' Autocomplete phrases). Autocomplete MSV/CPC/KD are labelled \u2248 estimates — not API data.';
    d.note = d.note ? d.note+' '+note : note;
    return d;
  }

  /* ---------- Keyword Explorer UI (original) ---------- */
  var css = document.createElement('style');
  css.textContent =
    '.kx{margin:16px 0;border:1px solid #dbe4f0;border-radius:18px;overflow:hidden;background:#f7faff;box-shadow:0 14px 36px rgba(13,43,82,.13);font-family:inherit}'
    +'.kxHead{background:linear-gradient(120deg,#071d3d,#0b5ed7 52%,#00a896);color:#fff;padding:20px}'
    +'.kxHead h3{margin:0;font-size:23px;letter-spacing:-.02em}.kxHead p{margin:6px 0 0;opacity:.93;font-size:13.5px;max-width:900px}'
    +'.kxKpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;margin-top:16px}'
    +'.kxKpi{background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.28);border-radius:14px;padding:12px}'
    +'.kxKpi b{display:block;font-size:22px}.kxKpi span{font-size:12px;opacity:.9}'
    +'.kxTools{display:flex;flex-wrap:wrap;gap:9px;align-items:center;padding:13px 14px;background:#fff;border-bottom:1px solid #dbe4f0}'
    +'.kxTools input[type=search],.kxTools select{padding:10px 12px;border:1px solid #c6d4ea;border-radius:11px;font-size:14px;background:#fff}'
    +'.kxTools input[type=search]{flex:1;min-width:210px}'
    +'.kxBtn{background:#0b5ed7;color:#fff;border:0;border-radius:11px;padding:10px 14px;font-weight:800;cursor:pointer}'
    +'.kxBtn.alt{background:#eaf2ff;color:#0b4ea8}.kxCount{font-size:13px;color:#48607f;font-weight:750}'
    +'.kxGrid{display:grid;grid-template-columns:248px minmax(0,1fr);align-items:start}'
    +'@media(max-width:820px){.kxGrid{grid-template-columns:1fr}.kxSide{border-right:0!important;border-bottom:1px solid #dbe4f0}}'
    +'.kxSide{background:#fff;border-right:1px solid #dbe4f0;padding:14px;position:sticky;top:0;max-height:78vh;overflow:auto}'
    +'.kxSide h4{margin:14px 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:.07em;color:#637b9c}.kxSide h4:first-child{margin-top:0}'
    +'.kxGroup{display:flex;justify-content:space-between;gap:8px;width:100%;text-align:left;background:#f4f8ff;border:1px solid #e0eaf8;border-radius:10px;padding:8px 10px;margin:0 0 6px;cursor:pointer;font-size:13px;color:#17365e}'
    +'.kxGroup:hover{background:#e8f2ff}.kxGroup.on{background:#0b5ed7;color:#fff;border-color:#0b5ed7;font-weight:800}'
    +'.kxGroup em{font-style:normal;opacity:.78;font-size:12px}'
    +'.kxWrap{overflow:auto;max-height:78vh;background:#fff}'
    +'table.kxTable{width:100%;border-collapse:separate;border-spacing:0;font-size:13.5px;min-width:1080px}'
    +'table.kxTable th{position:sticky;top:0;z-index:2;background:#0d2b52;color:#fff;text-align:left;padding:11px 10px;font-size:11.5px;letter-spacing:.04em;text-transform:uppercase;white-space:nowrap;cursor:pointer;user-select:none}'
    +'table.kxTable th:hover{background:#14406f}table.kxTable td{padding:9px 10px;border-bottom:1px solid #e7eef7;vertical-align:top}'
    +'table.kxTable tbody tr:nth-child(even){background:#f8fbff}table.kxTable tbody tr:hover{background:#eaf4ff}'
    +'table.kxTable tr.best{background:#fff7d6!important}'
    +'.kxKw{font-weight:700;color:#102a4c}.kxTags{margin-top:4px;display:flex;flex-wrap:wrap;gap:4px}'
    +'.kxTag,.kxSrc,.kxIntent{display:inline-block;font-size:11px;font-weight:750;border-radius:999px;padding:2px 8px}'
    +'.kxSrc{background:#e3f0ff;color:#0b5ed7}.kxSrc.auto{background:#e7f8ef;color:#087f4d}.kxTag{background:#f0eaff;color:#6543c8}'
    +'.kxIntent.I{background:#e8f0fe;color:#174ea6}.kxIntent.C{background:#fff1d6;color:#8a5a00}.kxIntent.T{background:#ffe4e0;color:#a50e0e}.kxIntent.N{background:#e7f8ef;color:#087f4d}'
    +'.kxEst{color:#9a6a00;font-weight:800}.kxKdBar{height:6px;background:#e6edf7;border-radius:99px;overflow:hidden;margin-top:5px;min-width:58px}'
    +'.kxKdBar i{display:block;height:100%;border-radius:99px}'
    +'.kxAct{white-space:nowrap}.kxAct a,.kxAct button{font-size:12px;font-weight:750;color:#0b5ed7;background:#eef5ff;border:0;border-radius:8px;padding:5px 8px;margin-right:4px;cursor:pointer;text-decoration:none}'
    +'.kxFoot{padding:13px 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:#fff;border-top:1px solid #dbe4f0}'
    +'.kxNote{font-size:12.5px;color:#5b6f89}';
  document.head.appendChild(css);

  var state = { rows:[], shown:PAGE, q:'', group:'All keywords', intent:'all', source:'all', maxKd:100, minMsv:0, sort:'rank', dir:1, selected:new Set() };
  function decorate(rows){ rows.forEach(function(r){ r.best=!!(r.best||r.highlight); if(r.msv==null&&r.msvLabel) r.msv=Number(String(r.msvLabel).replace(/[^0-9.]/g,''))||null; if(r.da==null&&r.daSummary) r.da=r.daSummary; if(r.pa==null&&r.paSummary) r.pa=r.paSummary; if(r.msvSource==='estimate'||r.cpcSource==='estimate') r.estimate=true; r._intent=intentOf(r.keyword); r._groups=groupsOf(r); }); return rows; }
  function groupCounts(rows){
    var counts={ 'All keywords':rows.length }, topics={};
    var stop={the:1,and:1,for:1,with:1,your:1,near:1,best:1,how:1,what:1,free:1,online:1};
    rows.forEach(function(r){
      r._groups.forEach(function(g){ counts[g]=(counts[g]||0)+1; });
      tokens(r.keyword).forEach(function(w){ if(!stop[w]) topics[w]=(topics[w]||0)+1; });
    });
    Object.keys(topics).sort(function(a,b){return topics[b]-topics[a];}).slice(0,14)
      .forEach(function(w){ if(topics[w]>=8) counts['Topic: '+w]=topics[w]; });
    return counts;
  }
  function filtered(){
    var list=state.rows.filter(function(r){
      if(state.q && clean(r.keyword).indexOf(state.q)<0) return false;
      if(state.group!=='All keywords'){
        if(state.group.indexOf('Topic: ')===0){ if(tokens(r.keyword).indexOf(state.group.slice(7))<0) return false; }
        else if(r._groups.indexOf(state.group)<0) return false;
      }
      if(state.intent!=='all' && r._intent!==state.intent) return false;
      if(state.source==='backend' && (r.source||'Backend API')!=='Backend API') return false;
      if(state.source==='auto' && (r.source||'Backend API')==='Backend API') return false;
      if(r.kd!=null && Number(r.kd)>state.maxKd) return false;
      if(Number(r.msv||0)<state.minMsv) return false;
      return true;
    });
    if(state.sort!=='rank'){
      var k=state.sort;
      list=list.slice().sort(function(a,b){
        var x=k==='keyword'?clean(a.keyword):Number(a[k]==null?-1:a[k]);
        var y=k==='keyword'?clean(b.keyword):Number(b[k]==null?-1:b[k]);
        return (x<y?-1:x>y?1:0)*state.dir;
      });
    }
    return list;
  }
  function kdColor(kd){ return kd==null?'#b8c6da':kd<30?'#12b76a':kd<55?'#f5a623':'#e5484d'; }
  function rowHtml(r,i){
    var est=r.estimate?'<span class="kxEst" title="Estimate — no API data for this keyword">\u2248 </span>':'';
    var kgr=(typeof kgrCell==='function')?kgrCell(r):(r.kgr==null?'—':r.kgr);
    var badge=(typeof compBadge==='function')?compBadge(r.competition):esc2(r.competition||'—');
    var tags=r._groups.slice(0,3).map(function(g){return '<span class="kxTag">'+esc2(g)+'</span>';}).join('');
    return '<tr class="'+(r.best?'best':'')+'">'
      +'<td><input type="checkbox" '+(state.selected.has(r.keyword)?'checked':'')+' onchange="kxSelect(this)" data-kw="'+esc2(r.keyword)+'"></td>'
      +'<td>'+(i+1)+'</td>'
      +'<td><span class="kxKw">'+(r.best?'\u2605 ':'')+esc2(r.keyword)+'</span><div class="kxTags"><span class="kxSrc'+((r.source||'Backend API')==='Backend API'?'':' auto')+'">'+esc2(r.source||'Backend API')+'</span>'+tags+'</div></td>'
      +'<td><span class="kxIntent '+r._intent.charAt(0)+'">'+r._intent+'</span></td>'
      +'<td>'+est+fmt2(r.msv)+'</td><td>'+est+(r.cpc==null?'—':'$'+Number(r.cpc).toFixed(2))+'</td>'
      +'<td>'+est+fmt2(r.kd)+'<div class="kxKdBar"><i style="width:'+Math.max(0,Math.min(100,Number(r.kd||0)))+'%;background:'+kdColor(r.kd)+'"></i></div></td>'
      +'<td>'+badge+'</td><td>'+(r.allintitle==null?'—':fmt2(r.allintitle))+'</td><td>'+kgr+'</td>'
      +'<td class="kxAct"><a target="_blank" rel="noopener" href="https://www.google.com/search?q='+encodeURIComponent(r.keyword)+'">SERP \u2197</a><button onclick="kxCopyKw(this)" data-kw="'+esc2(r.keyword)+'">Copy</button></td></tr>';
  }
  function render(){
    var list=filtered(), body=document.getElementById('kxBody'); if(!body) return;
    body.innerHTML=list.slice(0,state.shown).map(rowHtml).join('')||'<tr><td colspan="11">No keyword matches these filters. Clear search or choose All keywords.</td></tr>';
    var c=document.getElementById('kxCount');
    if(c) c.textContent='Showing '+Math.min(state.shown,list.length).toLocaleString('en-US')+' of '+list.length.toLocaleString('en-US')+' filtered · '+state.selected.size+' selected';
    var more=document.getElementById('kxMore'); if(more) more.style.display=list.length>state.shown?'':'none';
    document.querySelectorAll('.kxGroup').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-group')===state.group); });
  }
  window.kxSearch=function(el){ state.q=clean(el.value); state.shown=PAGE; render(); };
  window.kxGroup=function(el){ state.group=el.getAttribute('data-group'); state.shown=PAGE; render(); };
  window.kxIntent=function(el){ state.intent=el.value; state.shown=PAGE; render(); };
  window.kxSource=function(el){ state.source=el.value; state.shown=PAGE; render(); };
  window.kxKd=function(el){ state.maxKd=Number(el.value); state.shown=PAGE; render(); };
  window.kxMsv=function(el){ state.minMsv=Number(el.value); state.shown=PAGE; render(); };
  window.kxSort=function(key){ if(state.sort===key) state.dir*=-1; else { state.sort=key; state.dir=key==='keyword'||key==='kd'?1:-1; } render(); };
  window.kxMore=function(){ state.shown+=PAGE; render(); };
  window.kxSelect=function(el){ if(el.checked) state.selected.add(el.getAttribute('data-kw')); else state.selected.delete(el.getAttribute('data-kw')); render(); };
  window.kxSelectFiltered=function(){ filtered().forEach(function(r){ state.selected.add(r.keyword); }); render(); };
  window.kxClearSelected=function(){ state.selected.clear(); render(); };
  window.kxCopyKw=function(el){ if(navigator.clipboard) navigator.clipboard.writeText(el.getAttribute('data-kw')); el.textContent='Copied \u2713'; setTimeout(function(){el.textContent='Copy';},1200); };

  window.sheetHtml=function(d,showNote){
    var rows=decorate((d&&d.kdTable)||[]);
    try{ SHEET_ROWS=rows; }catch(e){}
    state={ rows:rows, shown:PAGE, q:'', group:'All keywords', intent:'all', source:'all', maxKd:100, minMsv:0, sort:'rank', dir:1, selected:new Set() };
    var backend=rows.filter(function(r){return (r.source||'Backend API')==='Backend API';}).length;
    var auto=rows.length-backend;
    var golden=rows.filter(function(r){return r.kgr!=null&&r.kgr<0.25;}).length;
    var totalVol=rows.reduce(function(s,r){return s+Number(r.msv||0);},0);
    var avgKd=rows.length?Math.round(rows.reduce(function(s,r){return s+Number(r.kd||0);},0)/rows.length):0;
    var counts=groupCounts(rows);
    var groupNames=['All keywords','Best picks','Questions','Best / Top','Price / Buy','Local','Services','Tools','Comparison','Long-tail','Short-tail','Golden KGR']
      .filter(function(g){return counts[g];})
      .concat(Object.keys(counts).filter(function(g){return g.indexOf('Topic: ')===0;}));
    var side='<h4>Keyword groups</h4>'+groupNames.map(function(g){
      return '<button class="kxGroup" data-group="'+esc2(g)+'" onclick="kxGroup(this)"><span>'+esc2(g)+'</span><em>'+counts[g].toLocaleString('en-US')+'</em></button>';
    }).join('')
      +'<h4>Intent</h4><select onchange="kxIntent(this)" style="width:100%;padding:9px;border:1px solid #c6d4ea;border-radius:10px">'
      +'<option value="all">All intents</option><option>Informational</option><option>Commercial</option><option>Transactional</option><option>Navigational</option></select>'
      +'<h4>Source</h4><select onchange="kxSource(this)" style="width:100%;padding:9px;border:1px solid #c6d4ea;border-radius:10px">'
      +'<option value="all">All sources</option><option value="backend">Backend API</option><option value="auto">Google/Bing Autocomplete</option></select>'
      +'<h4>Max KD (\u2248 where labelled)</h4><select onchange="kxKd(this)" style="width:100%;padding:9px;border:1px solid #c6d4ea;border-radius:10px">'
      +'<option value="100">Any KD</option><option value="20">KD \u2264 20 — very easy</option><option value="35">KD \u2264 35 — easy</option><option value="55">KD \u2264 55 — medium</option></select>'
      +'<h4>Min volume (\u2248 where labelled)</h4><select onchange="kxMsv(this)" style="width:100%;padding:9px;border:1px solid #c6d4ea;border-radius:10px">'
      +'<option value="0">Any volume</option><option value="100">100+</option><option value="500">500+</option><option value="1000">1,000+</option><option value="5000">5,000+</option></select>';
    setTimeout(render,0);
    return '<div class="kx"><div class="kxHead"><h3>\uD83D\uDD11 Keyword Explorer Pro</h3>'
      +'<p>Your own keyword magic — <b>'+rows.length.toLocaleString('en-US')+' real keywords</b> grouped by topic, intent and opportunity. Backend API rows first (\u2605 best pick), then real Google/Bing Autocomplete phrases people actually search. \u2248 means a labelled estimate where no API metric exists; it is never presented as real API data.</p>'
      +'<div class="kxKpis">'
      +'<div class="kxKpi"><b>'+rows.length.toLocaleString('en-US')+'</b><span>Total real keywords</span></div>'
      +'<div class="kxKpi"><b>'+backend+'</b><span>Backend API</span></div>'
      +'<div class="kxKpi"><b>'+auto.toLocaleString('en-US')+'</b><span>Autocomplete (real)</span></div>'
      +'<div class="kxKpi"><b>'+golden+'</b><span>Golden KGR &lt; 0.25</span></div>'
      +'<div class="kxKpi"><b>'+totalVol.toLocaleString('en-US')+'</b><span>Combined MSV (\u2248 incl.)</span></div>'
      +'<div class="kxKpi"><b>'+avgKd+'</b><span>Average KD (\u2248 incl.)</span></div></div></div>'
      +'<div class="kxTools"><input type="search" placeholder="\uD83D\uDD0D Filter keywords — e.g. near me, price, how…" oninput="kxSearch(this)">'
      +'<button class="kxBtn alt" onclick="kxSelectFiltered()">Select filtered</button>'
      +'<button class="kxBtn alt" onclick="kxClearSelected()">Clear</button>'
      +'<button class="kxBtn" onclick="copySheet()">Copy for Sheets</button>'
      +'<button class="kxBtn" onclick="downloadCsv()">Export CSV</button>'
      +'<span class="kxCount" id="kxCount"></span></div>'
      +'<div class="kxGrid"><aside class="kxSide">'+side+'</aside>'
      +'<div class="kxWrap"><table class="kxTable"><thead><tr><th></th><th>#</th>'
      +'<th onclick="kxSort(\'keyword\')">Keyword \u2195</th><th>Intent</th>'
      +'<th onclick="kxSort(\'msv\')">Volume \u2195</th><th onclick="kxSort(\'cpc\')">CPC \u2195</th>'
      +'<th onclick="kxSort(\'kd\')">KD \u2195</th><th>Competition</th>'
      +'<th onclick="kxSort(\'allintitle\')">Allintitle \u2195</th><th onclick="kxSort(\'kgr\')">KGR \u2195</th><th>Actions</th></tr></thead>'
      +'<tbody id="kxBody"></tbody></table></div></div>'
      +'<div class="kxFoot"><button class="kxBtn" id="kxMore" onclick="kxMore()">Show 200 more \u2193</button>'
      +'<span class="kxNote">Click a column to sort. Copy/CSV exports selected keywords, or the current filtered list if none are selected — with Source, Intent, Group and estimate labels.</span></div></div>'
      +((showNote&&d&&d.note)?'<p class="note">'+esc2(d.note)+'</p>':'');
  };

  function exportRows(){
    if(state.selected.size) return state.rows.filter(function(r){return state.selected.has(r.keyword);});
    return filtered();
  }
  function sheetText(sep){
    var head=['Keyword','Source','Intent','Groups','MSV','CPC','KD','DA','PA','Competition','Allintitle','KGR','Remark'];
    var lines=[head.join(sep)];
    exportRows().forEach(function(r){
      var vals=[r.keyword,r.source||'Backend API',r._intent,r._groups.join(' | '),r.msv,r.cpc,r.kd,r.da,r.pa,r.competition,r.allintitle,r.kgr,r.remark];
      lines.push(vals.map(function(v){ v=v==null?'':String(v); return sep===','?'"'+v.replace(/"/g,'""')+'"':v; }).join(sep));
    });
    return lines.join('\n');
  }
  window.copySheet=function(){
    var rows=exportRows();
    if(navigator.clipboard) navigator.clipboard.writeText(sheetText('\t')).then(function(){ alert('Copied '+rows.length+' keywords — paste into Google Sheets / Excel.'); });
  };
  window.downloadCsv=function(){
    var rows=exportRows();
    var blob=new Blob(['\ufeff'+sheetText(',')],{type:'text/csv;charset=utf-8'});
    var a=document.createElement('a'); a.href=URL.createObjectURL(blob);
    a.download='keyword-explorer-'+rows.length+'.csv'; a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); },2000);
  };

  /* ---------- hook into the existing research call ---------- */
  if(typeof call==='function' && !call.__ksWrapped){
    var origCall=call;
    var wrapped=async function(body){
      var d=await origCall(body);
      if(body && body.mode==='webkeyword' && d && Array.isArray(d.kdTable)){
        try{ await expand(d, body.niche||'', body.country||''); }
        catch(e){ if(window.console) console.warn('Keyword expansion failed',e); }
      }
      return d;
    };
    wrapped.__ksWrapped=true;
    window.call=wrapped;
  }
  window.__kwSheet2000={ expand:expand, target:TARGET };
  function fixCopy(){
    var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    var n; while((n=walker.nextNode())){
      if(n.nodeValue.indexOf('15-keyword')>=0) n.nodeValue=n.nodeValue.replace(/15-keyword/g,'~2,000-keyword');
      if(n.nodeValue.indexOf('15 keywords')>=0) n.nodeValue=n.nodeValue.replace(/15 keywords/g,'~2,000 keywords');
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',fixCopy); else fixCopy();
  var params=new URLSearchParams(location.search);
  if(params.get('kwtest')){
    var box=document.createElement('div');
    box.id='kwtestBox'; box.style.cssText='position:relative;z-index:99999;background:#fff;padding:18px;max-width:1280px;margin:20px auto';
    box.innerHTML='<h2>Keyword Explorer test — loading real autocomplete keywords…</h2>';
    document.body.appendChild(box);
    var d={ kdTable:[], keywords:[], questions:[] };
    expand(d, params.get('kwtest'), params.get('country')||'').then(function(){
      box.innerHTML='<h2 id="kwtestCount">'+d.kdTable.length+' real keywords</h2>'+window.sheetHtml(d,true);
      document.title=d.kdTable.length+' real keywords — Keyword Explorer test';
    }).catch(function(e){ box.innerHTML='<h2>Keyword Explorer test failed: '+esc2(e.message||e)+'</h2>'; });
  }
})();
