/* YouTube SEO Agent upgrade v3 backend-data 2026-12-26 (Priya spec + boss: more)
   v3: expanded backend topic/tag/chapter/thumbnail/autocomplete-seed data (23 topics); v2: competitor tag frequency + autocomplete rank scoring with per-tag
   breakdown, title CTR variants (heuristic, NOT predicted CTR), description
   chapters + hashtag guards, thumbnail text guard, honest validation
   dashboard data (checklist completion, NOT an SEO score; unavailable
   metrics stay null).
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
  var PROFILES = [{"re": /keyword research/, "key": "keyword-research", "hashtags": ["#KeywordResearch", "#SEO", "#DigitalMarketing"], "related": ["search volume", "keyword difficulty", "search intent", "long tail keywords", "keyword planner", "allintitle check", "competitor keywords", "keyword tools", "focus keyword", "low competition keywords", "kgr keyword", "keyword research tools", "google keyword planner", "keyword research for beginners", "keyword clustering"], "steps": ["Niche ও intent ঠিক করা", "Autocomplete থেকে keyword বের করা", "Volume ও difficulty যাচাই", "allintitle দিয়ে competition দেখা", "Intent অনুযায়ী keyword বাছা"], "thumbnailTexts": ["Keyword Research শিখুন", "Keyword ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Niche ও intent ঠিক করা", "Autocomplete থেকে keyword বের করা", "Volume ও difficulty যাচাই", "allintitle দিয়ে competition দেখা", "Intent অনুযায়ী keyword বাছা", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["keyword research tutorial", "keyword research tutorial bangla", "keyword research for beginners", "how to keyword research", "keyword research step by step", "keyword research checklist", "best keyword research tools", "keyword research 2026"]}, {"re": /on page seo|on-page seo/, "key": "on-page-seo", "hashtags": ["#OnPageSEO", "#WordPressSEO", "#SEO"], "related": ["seo title", "meta description", "focus keyword", "internal links", "image alt text", "rank math", "wordpress seo", "heading structure", "url slug", "content optimization", "on page seo checklist", "title tag", "h1 h2 h3 tags", "keyword density", "content seo"], "steps": ["Focus keyword বসানো", "SEO title ও meta লেখা", "Heading structure সাজানো", "Internal link যোগ করা", "Alt text ও slug ঠিক করা"], "thumbnailTexts": ["On Page SEO শিখুন", "On ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Focus keyword বসানো", "SEO title ও meta লেখা", "Heading structure সাজানো", "Internal link যোগ করা", "Alt text ও slug ঠিক করা", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["on page seo tutorial", "on page seo tutorial bangla", "on page seo for beginners", "how to on page seo", "on page seo step by step", "on page seo checklist", "best on page seo tools", "on page seo 2026"]}, {"re": /technical seo|website indexing|indexing problem|google index/, "key": "technical-seo", "hashtags": ["#TechnicalSEO", "#SEO", "#GoogleSearchConsole"], "related": ["google search console", "sitemap xml", "robots txt", "canonical tag", "index coverage", "page speed", "core web vitals", "mobile friendly", "https ssl", "redirect chain", "404 error fix", "crawl budget", "structured data", "website audit", "technical seo checklist"], "steps": ["Search Console-এ index check", "Robots ও sitemap যাচাই", "Canonical ঠিক করা", "404 ও redirect fix", "Speed ও mobile test"], "thumbnailTexts": ["Index হচ্ছে না?", "Index ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Search Console-এ index check", "Robots ও sitemap যাচাই", "Canonical ঠিক করা", "404 ও redirect fix", "Speed ও mobile test", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["technical seo tutorial", "technical seo tutorial bangla", "technical seo for beginners", "how to technical seo", "technical seo step by step", "technical seo checklist", "best technical seo tools", "technical seo 2026"]}, {"re": /off page seo|backlink|link building/, "key": "off-page-seo", "hashtags": ["#OffPageSEO", "#Backlinks", "#SEO"], "related": ["white hat backlinks", "guest post", "domain authority", "anchor text", "dofollow backlink", "nofollow link", "link building strategy", "directory submission", "social bookmarking", "brand mentions", "backlink checker", "toxic backlinks", "link outreach", "off page seo checklist"], "steps": ["Competitor backlink দেখা", "Guest post target বাছা", "Anchor text plan", "Quality site-এ outreach", "Backlink monitor করা"], "thumbnailTexts": ["Backlink বানান ঠিকভাবে", "Backlink ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Competitor backlink দেখা", "Guest post target বাছা", "Anchor text plan", "Quality site-এ outreach", "Backlink monitor করা", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["off page seo tutorial", "off page seo tutorial bangla", "off page seo for beginners", "how to off page seo", "off page seo step by step", "off page seo checklist", "best off page seo tools", "off page seo 2026"]}, {"re": /local seo|google business profile|google maps ranking/, "key": "local-seo", "hashtags": ["#LocalSEO", "#GoogleBusinessProfile", "#SmallBusiness"], "related": ["google business profile", "google maps ranking", "local seo checklist", "nap consistency", "local citations", "google reviews", "service area business", "local keyword research", "map pack ranking", "gbp optimization", "local business seo", "near me search"], "steps": ["Profile complete করা", "Category ও service ঠিক করা", "Photo ও post দেওয়া", "Review reply দেওয়া", "Citation NAP মেলানো"], "thumbnailTexts": ["Maps-এ Rank করুন", "Maps-এ ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Profile complete করা", "Category ও service ঠিক করা", "Photo ও post দেওয়া", "Review reply দেওয়া", "Citation NAP মেলানো", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["local seo tutorial", "local seo tutorial bangla", "local seo for beginners", "how to local seo", "local seo step by step", "local seo checklist", "best local seo tools", "local seo 2026"]}, {"re": /youtube seo|youtube channel seo|video seo/, "key": "youtube-seo", "hashtags": ["#YouTubeSEO", "#YouTubeTips", "#SEO"], "related": ["youtube keyword research", "video title seo", "video tags", "youtube description", "thumbnail ctr", "watch time", "youtube analytics", "video ranking", "youtube search", "channel seo", "pinned comment", "end screen", "youtube chapters", "video hashtags"], "steps": ["Keyword research করা", "Title ও thumbnail সাজানো", "Description ও tags লেখা", "Chapters ও pinned comment", "Analytics দেখে improve"], "thumbnailTexts": ["YouTube SEO শিখুন", "YouTube ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Keyword research করা", "Title ও thumbnail সাজানো", "Description ও tags লেখা", "Chapters ও pinned comment", "Analytics দেখে improve", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["youtube seo tutorial", "youtube seo tutorial bangla", "youtube seo for beginners", "how to youtube seo", "youtube seo step by step", "youtube seo checklist", "best youtube seo tools", "youtube seo 2026"]}, {"re": /wordpress seo|rank math|wordpress website/, "key": "wordpress-seo", "hashtags": ["#WordPressSEO", "#RankMath", "#SEO"], "related": ["rank math settings", "wordpress permalink", "seo plugin", "wordpress speed", "image optimization", "wordpress sitemap", "schema markup", "wordpress security", "theme seo", "wordpress cache", "yoast seo", "wordpress checklist"], "steps": ["Rank Math setup", "Permalink ঠিক করা", "Sitemap submit", "Speed optimize", "Schema বসানো"], "thumbnailTexts": ["WordPress SEO শিখুন", "WordPress ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Rank Math setup", "Permalink ঠিক করা", "Sitemap submit", "Speed optimize", "Schema বসানো", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["wordpress seo tutorial", "wordpress seo tutorial bangla", "wordpress seo for beginners", "how to wordpress seo", "wordpress seo step by step", "wordpress seo checklist", "best wordpress seo tools", "wordpress seo 2026"]}, {"re": /search console|google search console/, "key": "search-console", "hashtags": ["#SearchConsole", "#SEO", "#Google"], "related": ["index coverage report", "performance report", "url inspection", "sitemap submission", "search queries", "impressions ctr", "core web vitals report", "mobile usability", "manual action", "rich results", "search console tutorial", "gsc setup"], "steps": ["Property verify করা", "Sitemap submit", "Performance report পড়া", "Index error fix", "Query দেখে content improve"], "thumbnailTexts": ["Search Console শিখুন", "Search ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Property verify করা", "Sitemap submit", "Performance report পড়া", "Index error fix", "Query দেখে content improve", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["search console tutorial", "search console tutorial bangla", "search console for beginners", "how to search console", "search console step by step", "search console checklist", "best search console tools", "search console 2026"]}, {"re": /facebook marketing|facebook ads|meta ads/, "key": "facebook-marketing", "hashtags": ["#FacebookMarketing", "#MetaAds", "#DigitalMarketing"], "related": ["facebook ads", "meta ads", "ads manager", "facebook page", "ad targeting", "audience targeting", "lead ads", "page growth", "custom audience", "facebook pixel", "ad creative", "retargeting ads", "facebook marketing strategy", "social media marketing"], "steps": ["Page ও Business setup", "Audience targeting", "Ad creative তৈরি", "Pixel tracking", "Result optimize করা"], "thumbnailTexts": ["Facebook Marketing শিখুন", "Facebook ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Page ও Business setup", "Audience targeting", "Ad creative তৈরি", "Pixel tracking", "Result optimize করা", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["facebook marketing tutorial", "facebook marketing tutorial bangla", "facebook marketing for beginners", "how to facebook marketing", "facebook marketing step by step", "facebook marketing checklist", "best facebook marketing tools", "facebook marketing 2026"]}, {"re": /instagram marketing|instagram growth|instagram reels/, "key": "instagram-marketing", "hashtags": ["#InstagramMarketing", "#Reels", "#SocialMedia"], "related": ["instagram reels", "instagram seo", "hashtag strategy", "instagram profile", "content calendar", "instagram analytics", "reels hook", "instagram followers", "bio optimization", "instagram ads", "social media growth", "short video marketing"], "steps": ["Profile optimize", "Reels hook তৈরি", "Caption ও hashtag", "Posting schedule", "Analytics improve"], "thumbnailTexts": ["Instagram Growth শিখুন", "Instagram ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Profile optimize", "Reels hook তৈরি", "Caption ও hashtag", "Posting schedule", "Analytics improve", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["instagram marketing tutorial", "instagram marketing tutorial bangla", "instagram marketing for beginners", "how to instagram marketing", "instagram marketing step by step", "instagram marketing checklist", "best instagram marketing tools", "instagram marketing 2026"]}, {"re": /email marketing|email automation/, "key": "email-marketing", "hashtags": ["#EmailMarketing", "#LeadGeneration", "#DigitalMarketing"], "related": ["email list building", "email automation", "welcome email", "email subject line", "open rate", "click through rate", "email campaign", "newsletter", "lead magnet", "email copywriting", "mailchimp", "email tools"], "steps": ["Lead magnet তৈরি", "Welcome sequence", "Subject line", "Automation চালু", "Open rate improve"], "thumbnailTexts": ["Email Marketing শিখুন", "Email ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Lead magnet তৈরি", "Welcome sequence", "Subject line", "Automation চালু", "Open rate improve", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["email marketing tutorial", "email marketing tutorial bangla", "email marketing for beginners", "how to email marketing", "email marketing step by step", "email marketing checklist", "best email marketing tools", "email marketing 2026"]}, {"re": /lead generation|b2b leads/, "key": "lead-generation", "hashtags": ["#LeadGeneration", "#DigitalMarketing", "#SmallBusiness"], "related": ["b2b lead generation", "lead magnet", "landing page", "sales funnel", "email outreach", "lead qualification", "crm pipeline", "cold email", "lead generation tools", "local business leads", "lead generation strategy", "appointment booking"], "steps": ["Audience বাছা", "Lead magnet তৈরি", "Landing page", "Outreach message", "Follow-up করা"], "thumbnailTexts": ["Lead Generation শিখুন", "Lead ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Audience বাছা", "Lead magnet তৈরি", "Landing page", "Outreach message", "Follow-up করা", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["lead generation tutorial", "lead generation tutorial bangla", "lead generation for beginners", "how to lead generation", "lead generation step by step", "lead generation checklist", "best lead generation tools", "lead generation 2026"]}, {"re": /content writing|blog seo|content marketing|blogging/, "key": "content-seo", "hashtags": ["#ContentSEO", "#Blogging", "#SEO"], "related": ["blog post seo", "content brief", "search intent", "content cluster", "pillar page", "internal linking", "content update", "eeat", "topical authority", "blog keyword research", "article writing", "content calendar"], "steps": ["Intent বোঝা", "Outline তৈরি", "Practical example লেখা", "Internal link", "Update ও measure"], "thumbnailTexts": ["Content SEO শিখুন", "Content ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Intent বোঝা", "Outline তৈরি", "Practical example লেখা", "Internal link", "Update ও measure", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["content seo tutorial", "content seo tutorial bangla", "content seo for beginners", "how to content seo", "content seo step by step", "content seo checklist", "best content seo tools", "content seo 2026"]}, {"re": /ecommerce seo|shopify seo|woocommerce seo|product seo/, "key": "ecommerce-seo", "hashtags": ["#EcommerceSEO", "#ShopifySEO", "#SEO"], "related": ["product page seo", "category page seo", "shopify seo", "woocommerce seo", "product description", "image alt text", "schema product", "site structure", "faceted navigation", "conversion rate", "ecommerce keyword research", "online store seo"], "steps": ["Category structure", "Product title ও description", "Image optimize", "Product schema", "Conversion improve"], "thumbnailTexts": ["Ecommerce SEO শিখুন", "Ecommerce ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Category structure", "Product title ও description", "Image optimize", "Product schema", "Conversion improve", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["ecommerce seo tutorial", "ecommerce seo tutorial bangla", "ecommerce seo for beginners", "how to ecommerce seo", "ecommerce seo step by step", "ecommerce seo checklist", "best ecommerce seo tools", "ecommerce seo 2026"]}, {"re": /schema markup|faq schema|structured data/, "key": "schema-seo", "hashtags": ["#SchemaMarkup", "#SEO", "#WordPress"], "related": ["faq schema", "article schema", "local business schema", "product schema", "review schema", "breadcrumb schema", "schema validator", "rich results", "json ld", "structured data testing", "wordpress schema", "schema generator"], "steps": ["Schema type বাছা", "JSON-LD তৈরি", "Validator test", "WordPress-এ বসানো", "Rich result check"], "thumbnailTexts": ["Schema Markup শিখুন", "Schema ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Schema type বাছা", "JSON-LD তৈরি", "Validator test", "WordPress-এ বসানো", "Rich result check", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["schema seo tutorial", "schema seo tutorial bangla", "schema seo for beginners", "how to schema seo", "schema seo step by step", "schema seo checklist", "best schema seo tools", "schema seo 2026"]}, {"re": /page speed|core web vitals|website speed/, "key": "page-speed", "hashtags": ["#PageSpeed", "#CoreWebVitals", "#SEO"], "related": ["largest contentful paint", "inp optimization", "cls fix", "image compression", "cache plugin", "cdn setup", "lazy load", "pagespeed insights", "mobile speed", "server response", "font optimization", "speed checklist"], "steps": ["PageSpeed test", "Image compress", "Cache চালু", "Lazy load", "আবার test করা"], "thumbnailTexts": ["Speed বাড়ান এখনই", "Speed ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "PageSpeed test", "Image compress", "Cache চালু", "Lazy load", "আবার test করা", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["page speed tutorial", "page speed tutorial bangla", "page speed for beginners", "how to page speed", "page speed step by step", "page speed checklist", "best page speed tools", "page speed 2026"]}, {"re": /ai seo|aeo|geo optimization|llm seo|chatgpt seo/, "key": "ai-seo", "hashtags": ["#AISEO", "#AEO", "#SEO"], "related": ["answer engine optimization", "generative engine optimization", "ai overview", "chatgpt search", "entity seo", "faq content", "structured data", "brand mentions", "topical authority", "ai search optimization", "llm visibility", "eeat signals"], "steps": ["Entity clear করা", "Direct answer লেখা", "FAQ ও schema", "Brand mention বাড়ানো", "AI result check"], "thumbnailTexts": ["AI Search-এ আসুন", "AI ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Entity clear করা", "Direct answer লেখা", "FAQ ও schema", "Brand mention বাড়ানো", "AI result check", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["ai seo tutorial", "ai seo tutorial bangla", "ai seo for beginners", "how to ai seo", "ai seo step by step", "ai seo checklist", "best ai seo tools", "ai seo 2026"]}, {"re": /internal linking|internal links/, "key": "internal-linking", "hashtags": ["#InternalLinking", "#SEO", "#WordPress"], "related": ["anchor text", "pillar page", "content cluster", "orphan pages", "link structure", "wordpress internal links", "related posts", "breadcrumb", "site architecture", "internal link audit", "link juice", "topical map"], "steps": ["Orphan page খোঁজা", "Pillar page বাছা", "Anchor text লেখা", "Related link যোগ", "Audit করা"], "thumbnailTexts": ["Internal Link শিখুন", "Internal ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Orphan page খোঁজা", "Pillar page বাছা", "Anchor text লেখা", "Related link যোগ", "Audit করা", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["internal linking tutorial", "internal linking tutorial bangla", "internal linking for beginners", "how to internal linking", "internal linking step by step", "internal linking checklist", "best internal linking tools", "internal linking 2026"]}, {"re": /heading tags|h1 h2 h3/, "key": "heading-tags", "hashtags": ["#HeadingTags", "#OnPageSEO", "#SEO"], "related": ["h1 tag", "h2 h3 structure", "heading hierarchy", "seo headings", "wordpress headings", "title tag", "content structure", "keyword in heading", "heading checklist", "on page seo", "rank math headings", "article outline"], "steps": ["একটা H1 রাখা", "H2 দিয়ে section", "H3 sub-topic", "Keyword natural রাখা", "Structure check"], "thumbnailTexts": ["H1 H2 ভুল!", "H1 ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "একটা H1 রাখা", "H2 দিয়ে section", "H3 sub-topic", "Keyword natural রাখা", "Structure check", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["heading tags tutorial", "heading tags tutorial bangla", "heading tags for beginners", "how to heading tags", "heading tags step by step", "heading tags checklist", "best heading tags tools", "heading tags 2026"]}, {"re": /google ads|sem|ppc/, "key": "google-ads", "hashtags": ["#GoogleAds", "#SEM", "#DigitalMarketing"], "related": ["google search ads", "keyword match type", "quality score", "ad copywriting", "conversion tracking", "landing page", "remarketing", "google ads budget", "ppc campaign", "ad extensions", "negative keywords", "google ads tutorial"], "steps": ["Campaign setup", "Keyword match type", "Ad copy লেখা", "Conversion tracking", "Budget optimize"], "thumbnailTexts": ["Google Ads শিখুন", "Google ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Campaign setup", "Keyword match type", "Ad copy লেখা", "Conversion tracking", "Budget optimize", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["google ads tutorial", "google ads tutorial bangla", "google ads for beginners", "how to google ads", "google ads step by step", "google ads checklist", "best google ads tools", "google ads 2026"]}, {"re": /social media marketing|smm/, "key": "social-media", "hashtags": ["#SocialMediaMarketing", "#SMM", "#DigitalMarketing"], "related": ["content calendar", "facebook page", "instagram reels", "linkedin marketing", "social media strategy", "post design", "video marketing", "audience engagement", "social media analytics", "brand awareness", "community management", "short video"], "steps": ["Audience বাছা", "Content calendar", "Post ও video তৈরি", "Engagement বাড়ানো", "Analytics দেখা"], "thumbnailTexts": ["Social Media শিখুন", "Social ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Audience বাছা", "Content calendar", "Post ও video তৈরি", "Engagement বাড়ানো", "Analytics দেখা", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["social media tutorial", "social media tutorial bangla", "social media for beginners", "how to social media", "social media step by step", "social media checklist", "best social media tools", "social media 2026"]}, {"re": /affiliate marketing/, "key": "affiliate-marketing", "hashtags": ["#AffiliateMarketing", "#DigitalMarketing", "#Blogging"], "related": ["affiliate blog", "amazon affiliate", "product review seo", "affiliate keyword research", "comparison article", "affiliate disclosure", "conversion rate", "niche website", "affiliate tools", "content monetization", "email list", "affiliate strategy"], "steps": ["Niche বাছা", "Keyword research", "Review article", "Disclosure দেওয়া", "Conversion improve"], "thumbnailTexts": ["Affiliate Marketing শিখুন", "Affiliate ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Niche বাছা", "Keyword research", "Review article", "Disclosure দেওয়া", "Conversion improve", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["affiliate marketing tutorial", "affiliate marketing tutorial bangla", "affiliate marketing for beginners", "how to affiliate marketing", "affiliate marketing step by step", "affiliate marketing checklist", "best affiliate marketing tools", "affiliate marketing 2026"]}, {"re": /fiverr gig|freelancing|fiverr seo/, "key": "fiverr-seo", "hashtags": ["#Fiverr", "#Freelancing", "#SEO"], "related": ["fiverr gig seo", "gig title", "gig tags", "gig thumbnail", "fiverr ranking", "buyer message", "gig description", "portfolio", "freelancer profile", "seo gig", "client communication", "gig pricing"], "steps": ["Gig keyword বাছা", "Title ও tags সাজানো", "Cover তৈরি", "Description লেখা", "Impression measure"], "thumbnailTexts": ["Fiverr Gig Rank", "Fiverr ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Gig keyword বাছা", "Title ও tags সাজানো", "Cover তৈরি", "Description লেখা", "Impression measure", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["fiverr seo tutorial", "fiverr seo tutorial bangla", "fiverr seo for beginners", "how to fiverr seo", "fiverr seo step by step", "fiverr seo checklist", "best fiverr seo tools", "fiverr seo 2026"]}];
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
    /* Supplied real signals only. Accepted shapes:
       [{tag, autocompleteRank, competitorFreq, volume, competitorCount}]
       or {signals:[...], competitors:[{tags:[...]}|[...tags]], autocomplete:[tag,...]}
       Competitor frequency = in how many competitor videos the tag appears
       (counted here from supplied lists, or caller-supplied competitorFreq).
       Autocomplete rank = best (lowest) supplied rank. Volume used ONLY if
       caller supplies it; never invented. */
    var agg=aggregateSignals(supplied);
    agg.list.forEach(function(s){
      var t=s.tag, coreToks=core.split(' ').filter(function(w){return w.length>2;});
      var rel=coreToks.some(function(w){return (' '+t+' ').indexOf(' '+w+' ')>-1;}) ||
        related.some(function(r){return t===r||t.indexOf(r)>-1||r.indexOf(t)>-1;});
      if(!rel)return; /* off-topic competitor/autocomplete tags never enter */
      var sc=scoreSignal(s,agg.competitorTotal);
      if(map[t]){ /* boost existing candidate, keep breakdown */
        map[t].score+=sc.total; map[t].source='supplied-signal';
        map[t].signals=sc; return;
      }
      add(t,600+sc.total,'supplied-signal');
      if(map[t])map[t].signals=sc;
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


  /* ---------- v2: signal scoring ---------- */
  function aggregateSignals(supplied){
    var map={},list=[],competitorTotal=0;
    function get(tag){tag=norm(tag);if(!tag)return null;
      if(!map[tag]){map[tag]={tag:tag,autocompleteRank:null,competitorFreq:0,
        competitorCount:null,volume:null,sources:[]};list.push(map[tag]);}
      return map[tag];}
    function addObj(o){
      if(!o)return; if(typeof o==='string')o={tag:o};
      var e=get(o.tag); if(!e)return;
      if(o.autocompleteRank!=null&&o.autocompleteRank>0)
        e.autocompleteRank=e.autocompleteRank==null?o.autocompleteRank:Math.min(e.autocompleteRank,o.autocompleteRank);
      if(o.competitorFreq!=null)e.competitorFreq=Math.max(e.competitorFreq,o.competitorFreq);
      if(o.competitorCount!=null)e.competitorCount=o.competitorCount;
      if(o.volume!=null&&o.volume>0)e.volume=o.volume; /* supplied only */
      if(e.sources.indexOf('supplied')<0)e.sources.push('supplied');
    }
    if(Array.isArray(supplied))supplied.forEach(addObj);
    else if(supplied&&typeof supplied==='object'){
      (supplied.signals||[]).forEach(addObj);
      (supplied.autocomplete||[]).forEach(function(t,i){
        var e=get(typeof t==='string'?t:t.tag); if(!e)return;
        var r=(t&&t.rank)||i+1;
        e.autocompleteRank=e.autocompleteRank==null?r:Math.min(e.autocompleteRank,r);
        if(e.sources.indexOf('autocomplete')<0)e.sources.push('autocomplete');});
      (supplied.competitors||[]).forEach(function(c){
        var tags=Array.isArray(c)?c:(c.tags||[]); competitorTotal++;
        var seen={};
        tags.forEach(function(t){var e=get(t);if(!e||seen[e.tag])return;seen[e.tag]=1;
          e.competitorFreq++; if(e.sources.indexOf('competitor')<0)e.sources.push('competitor');});
      });
    }
    list.forEach(function(e){if(e.competitorCount==null&&competitorTotal)e.competitorCount=competitorTotal;});
    return {list:list,competitorTotal:competitorTotal};
  }
  /* Transparent points, shown in dashboard. No volume => 0 + unavailable. */
  function scoreSignal(s,competitorTotal){
    var ac=s.autocompleteRank?Math.max(0,120-(s.autocompleteRank-1)*12):0;
    var total=s.competitorCount||competitorTotal||0;
    var ratio=total?s.competitorFreq/total:0;
    var comp=Math.min(140,Math.round(ratio*140)+(s.competitorFreq?Math.min(30,s.competitorFreq*5):0));
    var vol=s.volume?Math.min(80,Math.round(Math.log10(s.volume+1)*20)):0;
    return {autocompleteRank:s.autocompleteRank,autocompletePoints:ac,
      competitorFreq:s.competitorFreq,competitorCount:total||null,
      competitorRatio:total?Math.round(ratio*100)/100:null,competitorPoints:comp,
      volume:s.volume||null,volumePoints:vol,
      volumeStatus:s.volume?'supplied':'unavailable',
      sources:s.sources,total:ac+comp+vol};
  }

  /* ---------- v2: title CTR variants (heuristic only) ---------- */
  function titleVariants(best,n){
    best=norm(best); n=n||3;
    var head=titleCase(best.replace(/\s+2026$/,''));
    var powers=['Complete Guide','Step by Step Guide','Practical Guide','Easy Guide','Ultimate Guide','Full Guide'];
    var emotions=['ধাপে ধাপে শিখুন!','আজই শিখুন!','সহজে শিখুন!','আগে এটা দেখুন!',''];
    var out=[],seen={};
    powers.forEach(function(p){emotions.forEach(function(e){
      var t=head+' - '+p+(e?' | '+e:'')+' 2026';
      if(seen[t]||(BANNED_ANGLE.test(t)&&!BANNED_ANGLE.test(best)))return; seen[t]=1;
      var reasons=[],score=0;
      if(t.length>=60&&t.length<=75){score+=40;reasons.push('60-75 chars, no truncation');}
      else reasons.push('length '+t.length+' outside 60-75');
      if(norm(t).indexOf(best.replace(/\s+2026$/,''))===0){score+=30;reasons.push('exact keyword first');}
      if(e){score+=15;reasons.push('emotional hook');}
      if(/Step by Step|Complete|Practical/.test(p)){score+=15;reasons.push('clear promise: '+p);}
      out.push({title:t,chars:t.length,ctrHeuristic:score,reasons:reasons,
        note:'heuristic ranking only — not predicted CTR'});
    });});
    out.sort(function(a,b){return b.ctrHeuristic-a.ctrHeuristic||Math.abs(68-a.chars)-Math.abs(68-b.chars);});
    /* distinct power phrases for real A/B choice */
    var picked=[],usedPower={};
    out.forEach(function(v){var pw=v.title.split(' - ')[1].split(' |')[0];
      if(picked.length<n&&!usedPower[pw]){usedPower[pw]=1;picked.push(v);}});
    return picked;
  }

  /* ---------- v2: chapters + hashtag guards ---------- */
  function parseTime(t){if(typeof t==='number')return t;
    var m=String(t||'').match(/^(?:(\d+):)?(\d{1,2}):(\d{2})$/);if(!m)return null;
    return (+(m[1]||0))*3600+(+m[2])*60+(+m[3]);}
  function fmtTime(sec){sec=Math.round(sec);var h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),x=sec%60;
    var mm=(m<10?'0':'')+m,ss=(x<10?'0':'')+x;return (h?h+':':'')+mm+':'+ss;}
  function validateChapters(chapters,durationSec){
    var issues=[];
    if(!chapters||!chapters.length)return {ok:false,issues:['no chapters supplied'],chapters:[]};
    var normCh=chapters.map(function(c){return {time:parseTime(c.time),label:String(c.label||'').trim()};});
    if(normCh[0].time!==0)issues.push('first chapter must be 00:00');
    if(normCh.length<3)issues.push('need at least 3 chapters');
    normCh.forEach(function(c,i){
      if(c.time==null)issues.push('chapter '+(i+1)+' bad timestamp');
      if(!c.label)issues.push('chapter '+(i+1)+' empty label');
      if(i&&c.time!=null&&normCh[i-1].time!=null){
        if(c.time<=normCh[i-1].time)issues.push('chapters not ascending at '+(i+1));
        else if(c.time-normCh[i-1].time<10)issues.push('chapter '+(i+1)+' under 10s after previous');}
      if(durationSec&&c.time!=null&&c.time>=durationSec)issues.push('chapter '+(i+1)+' at/after video end');
    });
    return {ok:issues.length===0,issues:issues,
      chapters:normCh.map(function(c){return {time:c.time==null?null:fmtTime(c.time),seconds:c.time,label:c.label};})};
  }
  function chapterPlan(best){ /* labels only — timestamps must come from real edit */
    var prof=profileFor(norm(best));
    var labels=prof&&prof.chapterLabels?prof.chapterLabels.slice():['Intro: সমস্যাটা কী']; if(prof&&prof.chapterLabels)return {labels:labels,timestamps:'unavailable — fill from final edit, then validateChapters()'};
    (prof?prof.steps:['ধাপ ১','ধাপ ২','ধাপ ৩']).forEach(function(s){labels.push(s);});
    labels.push('Checklist ও শেষ কথা');
    return {labels:labels,timestamps:'unavailable — fill from final edit, then validateChapters()'};
  }
  function guardHashtags(description,hashtags){
    var tags=[];(hashtags||[]).forEach(function(h){h='#'+String(h).replace(/^#+/,'').replace(/\s+/g,'');
      if(h.length>1&&tags.indexOf(h)<0&&tags.length<3)tags.push(h);});
    var body=String(description||'').replace(/#[\p{L}\p{N}_]+/gu,'').replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
    return {description:body+'\n\n'+tags.join(' '),hashtags:tags,
      ok:tags.length===3,issue:tags.length===3?null:'hashtags '+tags.length+' != 3'};
  }

  /* ---------- v2: thumbnail text guard ---------- */
  function thumbnailText(best){var prof=profileFor(norm(best));if(prof&&prof.thumbnailTexts&&prof.thumbnailTexts[0])return prof.thumbnailTexts[0];
    var core=titleCase(coreOf(norm(best)));
    var words=core.split(' ');
    var text=words.slice(0,3).join(' ')+(words.length>3?'':' শিখুন!');
    if(text.split(' ').length>4)text=words.slice(0,4).join(' ');
    return text;
  }
  function validateThumbnailText(text,title,best){
    var issues=[],words=String(text||'').trim().split(/\s+/).filter(Boolean);
    if(!words.length)issues.push('empty thumbnail text');
    if(words.length>4)issues.push(words.length+' words > 4 (unreadable at small size)');
    if(String(text).length>28)issues.push('over 28 chars, truncation risk');
    if(title&&norm(text)===norm(title))issues.push('repeats full title');
    if(BANNED_ANGLE.test(text)&&!(best&&BANNED_ANGLE.test(best)))issues.push('inserted angle');
    return {ok:issues.length===0,issues:issues,words:words.length,chars:String(text||'').length};
  }

  /* ---------- v2: honest validation dashboard data ---------- */
  function dashboard(best,pkg){
    var v=pkg.validation;
    function row(id,label,value,target,ok){return {id:id,label:label,value:value,target:target,
      status:ok==null?'unavailable':(ok?'pass':'fail')};}
    var rows=[
      row('title-length','Title length',pkg.title.length,'60-75',pkg.title.length>=60&&pkg.title.length<=75),
      row('title-keyword','Exact keyword in title',norm(pkg.title).indexOf(norm(best).replace(/\s+2026$/,''))>-1,'yes',norm(pkg.title).indexOf(norm(best).replace(/\s+2026$/,''))>-1),
      row('tag-count','Tag count',pkg.tags.length,'25-30',pkg.tags.length>=25&&pkg.tags.length<=30),
      row('tag-chars','Tag characters',v.tagChars,'480-498',v.tagChars>=480&&v.tagChars<=498),
      row('best-first','Best keyword first tag',pkg.tags[0],'= keyword',pkg.tags[0]===norm(best)),
      row('hashtags','Hashtags',v.hashtagCount,'exactly 3',v.hashtagCount===3),
      row('tripled','Tripled (honest)',v.tripledCount,'report only',null),
      row('thumbnail','Thumbnail text',pkg.thumbnailText,'<=4 words',pkg.thumbnailValidation.ok),
      row('chapters','Chapters',pkg.chapters?pkg.chapters.chapters.length:0,'>=3, 00:00 first',pkg.chapters?pkg.chapters.ok:null),
      row('volume','Search volume',null,'supplied source only',null),
      row('ctr','Actual CTR',null,'YouTube Analytics after publish',null)
    ];
    var scored=rows.filter(function(r){return r.status!=='unavailable';});
    var passed=scored.filter(function(r){return r.status==='pass';}).length;
    return {rows:rows,checklistPassed:passed,checklistTotal:scored.length,
      checklistPercent:scored.length?Math.round(passed/scored.length*100):null,
      note:'checklist completion only — not an SEO score, not predicted views/CTR',
      signalCoverage:pkg.signalReport};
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

  function buildPackage(best,supplied,options){
    best=norm(best); options=options||{};
    var variants=titleVariants(best,3);
    var title=variants[0].title;
    var sel=selectTags(best,supplied);
    var d=buildDescription(best,title);
    var chapters=options.chapters?validateChapters(options.chapters,options.durationSec):null;
    var desc=d.description;
    if(chapters&&chapters.ok){ /* only real, valid timestamps enter description */
      desc=desc.replace(/\n\n#[^\n]*$/,'')+'\n\n⏱ Chapters:\n'+
        chapters.chapters.map(function(c){return c.time+' '+c.label;}).join('\n')+
        '\n\n'+d.hashtags.join(' ');
    }
    var guarded=guardHashtags(desc,d.hashtags);
    var thumb=options.thumbnailText||thumbnailText(best);
    var agg=aggregateSignals(supplied);
    var pkg={keyword:best,title:title,titleVariants:variants,
      description:guarded.description,hashtags:guarded.hashtags,
      tags:sel.tags,tagChars:sel.chars,tagSources:sel.sources||[],exactTagFit:sel.exact,
      chapters:chapters,chapterPlan:chapterPlan(best),
      thumbnailText:thumb,thumbnailValidation:validateThumbnailText(thumb,title,best),
      signalReport:{suppliedTags:agg.list.length,competitors:agg.competitorTotal,
        withAutocomplete:agg.list.filter(function(e){return e.autocompleteRank;}).length,
        withCompetitorFreq:agg.list.filter(function(e){return e.competitorFreq;}).length,
        withVolume:agg.list.filter(function(e){return e.volume;}).length,
        volumeStatus:agg.list.some(function(e){return e.volume;})?'supplied for some tags':'unavailable — not invented'}};
    pkg.validation=validate(best,pkg);
    if(!pkg.thumbnailValidation.ok)pkg.validation.issues.push('thumbnail: '+pkg.thumbnailValidation.issues.join(', '));
    if(chapters&&!chapters.ok)pkg.validation.issues.push('chapters: '+chapters.issues.join(', '));
    pkg.validation.ok=pkg.validation.issues.length===0;
    pkg.dashboard=dashboard(best,pkg);
    return pkg;
  }
  return {buildTitle:buildTitle,buildPackage:buildPackage,validate:validate,tagCandidates:tagCandidates,
    titleVariants:titleVariants,aggregateSignals:aggregateSignals,scoreSignal:scoreSignal,
    validateChapters:validateChapters,chapterPlan:chapterPlan,guardHashtags:guardHashtags,
    thumbnailText:thumbnailText,validateThumbnailText:validateThumbnailText,dashboard:dashboard,version:'3.0.0',backendData:{topics:23,relatedTags:291,autocompleteSeeds:184,volumeStatus:'unavailable - not invented'}};
});
