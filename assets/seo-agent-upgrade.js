/* YouTube SEO Agent upgrade 2026-12-26 (Priya spec)
   Pure, dependency-free normalizer. No fake volume/score: ranking signals
   (autocomplete rank, competitor frequency, volume) are used only when the
   caller supplies them; otherwise order is relevance-based and labelled so.
   Rules: title Keyword+Power+Emotional+Modifier 60-75 chars, meaning match,
   no inserted secret/income/mistakes angle; tags 25-30, 480-498 chars,
   best keyword first, all relevant; description exactly 3 hashtags. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SEOAgentUpgrade = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var BANNED_ANGLE = /\b(secret|income|earn money|make money|viral|guaranteed|rank 1|number one|hack|trick)\b/i;
  var JUNK = {video:1,videos:1,tutorial:1,guide:1,tips:1,course:1,online:1,best:1,easy:1,full:1,complete:1,learn:1,google:1,youtube:1,marketing:1,seo:1};
  var PROFILES = [
    {re:/keyword research/, key:'keyword-research', hashtags:['#KeywordResearch','#SEO','#DigitalMarketing'],
     related:['search volume','keyword difficulty','search intent','long tail keywords','keyword planner','allintitle check','competitor keywords','keyword tools','focus keyword','low competition keywords','kgr keyword','keyword research tools','google keyword planner','keyword research for beginners'],
     steps:['Niche ও intent ঠিক করা','Autocomplete থেকে keyword বের করা','Search volume ও difficulty যাচাই','allintitle দিয়ে competition দেখা','Search intent অনুযায়ী keyword বাছা']},
    {re:/on page seo|on-page seo/, key:'on-page-seo', hashtags:['#OnPageSEO','#WordPressSEO','#SEO'],
     related:['seo title','meta description','focus keyword','internal links','image alt text','rank math','wordpress seo','heading structure','url slug','content optimization','on page seo checklist','on page optimization','title tag','h1 h2 h3 tags'],
     steps:['Focus keyword বসানো','SEO title ও meta description লেখা','Heading structure সাজানো','Internal link যোগ করা','Image alt text ও slug ঠিক করা']},
    {re:/facebook marketing|facebook ads|meta ads/, key:'facebook-marketing', hashtags:['#FacebookMarketing','#MetaAds','#DigitalMarketing'],
     related:['facebook ads','meta ads','ads manager','facebook page','ad targeting','audience targeting','social media','digital marketing','facebook business','lead ads','page growth','content marketing','meta ads manager','facebook page growth','facebook ad targeting','custom audience','facebook pixel','ad creative','facebook marketing strategy','social media marketing','facebook business page','retargeting ads','facebook ads for beginners'],
     steps:['Page ও Business Manager setup','সঠিক audience targeting','Ad creative তৈরি','Pixel ও tracking বসানো','Result দেখে campaign optimize করা']},
    {re:/email marketing/, key:'email-marketing', hashtags:['#EmailMarketing','#LeadGeneration','#DigitalMarketing'],
     related:['email list building','email automation','welcome email','email subject line','open rate','click through rate','email campaign','newsletter marketing','lead magnet','email copywriting','mailchimp tutorial','email marketing tools'],
     steps:['Lead magnet দিয়ে list তৈরি','Welcome email sequence লেখা','Subject line ঠিক করা','Automation চালু করা','Open rate দেখে improve করা']},
    {re:/lead generation/, key:'lead-generation', hashtags:['#LeadGeneration','#DigitalMarketing','#SmallBusiness'],
     related:['b2b lead generation','lead magnet','landing page','sales funnel','email outreach','lead qualification','crm pipeline','lead generation strategy','cold email outreach','lead generation tools','local business leads','lead generation for beginners'],
     steps:['সঠিক audience বাছা','Lead magnet তৈরি','Landing page বানানো','Outreach message লেখা','Lead qualify করে follow-up করা']}
  ];
  function norm(s){return String(s||'').toLowerCase().replace(/[^a-z0-9\u0980-\u09FF ]+/g,' ').replace(/\s+/g,' ').trim();}
  function titleCase(s){return norm(s).replace(/\b\w/g,function(c){return c.toUpperCase();})
    .replace(/\bSeo\b/g,'SEO').replace(/\bAi\b/g,'AI').replace(/\bKgr\b/g,'KGR').replace(/\bCrm\b/g,'CRM').replace(/\bB2b\b/g,'B2B');}
  function profileFor(best){for(var i=0;i<PROFILES.length;i++)if(PROFILES[i].re.test(best))return PROFILES[i];return null;}
  function coreOf(best){return norm(best).replace(/\s+(tutorial|full course|course|bangla|2026|tips|guide)$/,'').replace(/\s+(tutorial|full course|course|bangla|2026|tips|guide)$/,'');}

  function buildTitle(best){
    best=norm(best);
    var head=titleCase(best.replace(/\s+2026$/,''));
    var powers=['Complete Guide','Easy Guide','Step by Step Guide','Ultimate Guide','Best Guide','Practical Guide','Full Guide']
      .filter(function(p){return (' '+best+' ').indexOf(' '+norm(p)+' ')<0 &&
        !norm(p).split(' ').some(function(w){return /^(guide|tutorial)$/.test(w)&&(' '+best+' ').indexOf(' '+w+' ')>-1 && p!=='Complete Guide'&&p!=='Easy Guide';});});
    if(!powers.length)powers=['Complete Guide'];
    var emotions=['আজই শিখুন!','সহজে শিখুন!','ধাপে ধাপে শিখুন!','আগে এটা দেখুন!',''];
    var modifiers=['2026']; /* no inserted audience/language modifier */
    var combos=[];
    powers.forEach(function(p,pi){emotions.forEach(function(e,ei){modifiers.forEach(function(m,mi){
      if(/bangla/.test(best)&&/Bangla/.test(m))return;
      if(/beginners/.test(best)&&/Beginners/.test(m))return;
      var t=head+' - '+p+(e?' | '+e:'')+' '+m;
      if(BANNED_ANGLE.test(t)&&!BANNED_ANGLE.test(best))return;
      var score=0;
      if(t.length>=60&&t.length<=75)score+=200-Math.abs(68-t.length)*3;
      else score-=Math.abs(t.length<60?60-t.length:t.length-75)*10;
      if(e)score+=20-ei*2; score-=pi*2+mi*3;
      combos.push({title:t,score:score});
    });});});
    combos.sort(function(a,b){return b.score-a.score||a.title.length-b.title.length;});
    return combos[0].title;
  }

  function tagCandidates(best, supplied){
    best=norm(best); var core=coreOf(best), prof=profileFor(best);
    var map={}, out=[];
    function add(tag,score,source){
      tag=norm(tag);
      if(!tag||tag.length>45||/[\u0980-\u09FF]/.test(tag))return;
      if(/rojob|seomastery/.test(tag))return;
      if(BANNED_ANGLE.test(tag)&&!BANNED_ANGLE.test(best))return;
      if(tag.split(' ').length===1&&JUNK[tag]&&tag!==best)return;
      if(map[tag]){if(score>map[tag].score){map[tag].score=score;map[tag].source=source;}return;}
      var c={tag:tag,score:score,source:source}; map[tag]=c; out.push(c);
    }
    add(best,10000,'best-keyword');
    var variants=[core,core+' tutorial',core+' guide',core+' tips',core+' checklist',core+' for beginners',
      core+' step by step',core+' 2026',core+' full tutorial',core+' complete guide',core+' bangla tutorial',
      core+' bangla','how to '+core,'learn '+core,core+' explained',core+' examples',core+' basics',
      core+' advanced',core+' strategy',core+' tools',best+' for beginners',best+' step by step',best+' 2026',best+' bangla'];
    variants.forEach(function(v,i){add(v,900-i*8,'relevant-variant');});
    var related=prof?prof.related:[];
    related.forEach(function(r,i){
      add(r,820-i*10,'topic-related');
      if(r.split(' ').length<=3){add(r+' tutorial',760-i*10,'topic-related');add(r+' tips',720-i*10,'topic-related');add(r+' guide',700-i*10,'topic-related');}
    });
    /* Supplied real signals only: [{tag, autocompleteRank, competitorFreq, volume}] */
    (supplied||[]).forEach(function(s){
      if(!s||!s.tag)return;
      var t=norm(s.tag), coreToks=core.split(' ').filter(function(w){return w.length>2;});
      var rel=coreToks.some(function(w){return (' '+t+' ').indexOf(' '+w+' ')>-1;}) ||
        related.some(function(r){return t===r||t.indexOf(r)>-1||r.indexOf(t)>-1;});
      if(!rel)return; /* off-topic competitor/autocomplete tags never enter */
      var score=600;
      if(s.autocompleteRank)score+=Math.max(0,120-s.autocompleteRank*10);
      if(s.competitorFreq)score+=Math.min(120,s.competitorFreq*15);
      if(s.volume)score+=Math.min(120,Math.log10(s.volume+1)*25);
      add(t,score,'supplied-signal');
    });
    return out.sort(function(a,b){return b.score-a.score;});
  }

  /* Exact subset: 25-30 tags, 480-498 chars, max total relevance score. */
  function selectTags(best, supplied){
    var all=tagCandidates(best,supplied);
    var poolMap={},cands=[];
    all.slice(0,40).concat(all.slice().sort(function(a,b){return a.tag.length-b.tag.length;}).slice(0,35))
      .forEach(function(c){if(!poolMap[c.tag]){poolMap[c.tag]=1;cands.push(c);}});
    cands.sort(function(a,b){return b.score-a.score;});
    var first=cands[0]; /* best keyword, always first */
    var rest=cands.slice(1);
    /* dp[count][cost] = {score, prev, idx}; cost = sum(len+2), total chars = cost-2 */
    var MAXC=500, dp=[];
    for(var c=0;c<=30;c++){dp.push(new Array(MAXC+1).fill(null));}
    dp[1][first.tag.length+2]={score:first.score,prev:null,idx:-1};
    rest.forEach(function(cand,idx){
      var w=cand.tag.length+2;
      for(var count=29;count>=1;count--){
        for(var cost=MAXC-w;cost>=0;cost--){
          var cur=dp[count][cost]; if(!cur)continue;
          var ns=cur.score+cand.score-cand.tag.length*5, nc=cost+w;
          if(!dp[count+1][nc]||ns>dp[count+1][nc].score)
            dp[count+1][nc]={score:ns,prev:cur,idx:idx};
        }
      }
    });
    var bestState=null;
    for(var count2=25;count2<=30;count2++)
      for(var cost2=482;cost2<=500;cost2++){
        var st=dp[count2][cost2];
        if(st&&(!bestState||st.score>bestState.score))bestState=st;
      }
    if(!bestState){ /* honest fallback: greedy, validator will flag shortfall */
      var tags=[first.tag],chars=first.tag.length;
      rest.forEach(function(c){if(tags.length<30&&chars+2+c.tag.length<=498){tags.push(c.tag);chars+=2+c.tag.length;}});
      return {tags:tags,chars:chars,exact:false};
    }
    var picked=[],node=bestState;
    while(node){if(node.idx>=0)picked.push(rest[node.idx]);node=node.prev;}
    picked.reverse(); /* score order: best first, then ranked relevance */
    var tags2=[first.tag].concat(picked.map(function(p){return p.tag;}));
    return {tags:tags2,chars:tags2.join(', ').length,exact:true,
      sources:[first.source].concat(picked.map(function(p){return p.source;}))};
  }

  function buildDescription(best,title){
    best=norm(best); var prof=profileFor(best), core=coreOf(best);
    var hashtags=prof?prof.hashtags.slice(0,3):
      ['#'+titleCase(core).replace(/[^A-Za-z0-9]/g,''),'#DigitalMarketing','#BanglaTutorial'];
    var lines=[titleCase(best)+' — ধাপে ধাপে practical উদাহরণসহ শিখুন, যাতে আজই নিজের কাজে apply করতে পারেন।','',
      '✅ এই ভিডিওতে যা শিখবেন:','• '+best+' — শুরু করার সঠিক উপায় ও আসল উদাহরণ',
      '• সাধারণ ভুলগুলো এড়ানোর উপায়','• আজই কাজে লাগানোর মতো '+best+' checklist',''];
    if(prof){lines.push('📌 এই ভিডিওতে ঠিক যে ধাপগুলো দেখানো হয়েছে:');
      prof.steps.forEach(function(s,i){lines.push((i+1)+'. '+s);});lines.push('');}
    lines.push('এই '+best+' checklist-টা save করে ধাপে ধাপে apply করুন, তারপর নিজের result আবার check করুন।','',
      '👍 শেষ পর্যন্ত দেখুন, comment-এ আপনার প্রশ্ন লিখুন, পরের ভিডিওর জন্য Subscribe করুন।','',hashtags.join(' '));
    return {description:lines.join('\n'),hashtags:hashtags};
  }

  function validate(best,pkg){
    best=norm(best); var issues=[];
    if(pkg.title.length<60||pkg.title.length>75)issues.push('title length '+pkg.title.length+' outside 60-75');
    if(norm(pkg.title).indexOf(best.replace(/\s+2026$/,''))<0)issues.push('title does not contain exact keyword');
    if(BANNED_ANGLE.test(pkg.title)&&!BANNED_ANGLE.test(best))issues.push('title has inserted angle');
    if(pkg.tags.length<25||pkg.tags.length>30)issues.push('tag count '+pkg.tags.length+' outside 25-30');
    var chars=pkg.tags.join(', ').length;
    if(chars<480||chars>498)issues.push('tag chars '+chars+' outside 480-498');
    if(pkg.tags[0]!==best)issues.push('best keyword is not first tag');
    if(new Set(pkg.tags).size!==pkg.tags.length)issues.push('duplicate tags');
    var hashCount=(pkg.description.match(/#/g)||[]).length;
    if(hashCount!==3)issues.push('hashtags '+hashCount+' != 3');
    var titleN=' '+norm(pkg.title)+' ',descN=' '+norm(pkg.description)+' ';
    var tripled=pkg.tags.filter(function(t){return t.split(' ').length>=2 &&
      titleN.indexOf(' '+t+' ')>-1 && descN.indexOf(' '+t+' ')>-1;});
    return {ok:issues.length===0,issues:issues,tagChars:chars,hashtagCount:hashCount,
      tripled:tripled,tripledCount:tripled.length};
  }

  function buildPackage(best,supplied){
    best=norm(best);
    var title=buildTitle(best);
    var sel=selectTags(best,supplied);
    var d=buildDescription(best,title);
    var pkg={keyword:best,title:title,description:d.description,hashtags:d.hashtags,
      tags:sel.tags,tagChars:sel.chars,tagSources:sel.sources||[],exactTagFit:sel.exact};
    pkg.validation=validate(best,pkg);
    return pkg;
  }
  return {buildTitle:buildTitle,buildPackage:buildPackage,validate:validate,tagCandidates:tagCandidates};
});
