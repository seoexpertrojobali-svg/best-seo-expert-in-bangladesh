/* YouTube SEO Agent upgrade v4 backend-data 2026-12-26 (Priya spec + boss: more)
   v4: 50 topics/600+ tags/400 seeds Bangla+English + autocomplete/competitor integration helpers; v3: expanded backend topic/tag/chapter/thumbnail/autocomplete-seed data (23 topics); v2: competitor tag frequency + autocomplete rank scoring with per-tag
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
  var PROFILES = [{"re": /wordpress speed optimization|wordpress cache/, "key": "wordpress-speed", "hashtags": ["#WordPressSpeed", "#PageSpeed", "#WordPress"], "related": ["wordpress cache plugin", "image optimization wordpress", "hosting speed", "database cleanup", "lazy load wordpress", "cdn wordpress", "theme speed", "plugin audit", "core web vitals wordpress", "font optimization", "minify css js", "wordpress speed checklist", "server response time"], "steps": ["Speed test করা", "Cache চালু করা", "Image compress", "Plugin audit", "আবার test"], "thumbnailTexts": ["WordPress Speed বাড়ান", "সহজে শিখুন!", "আজই শুরু করুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Speed test করা", "Cache চালু করা", "Image compress", "Plugin audit", "আবার test", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["wordpress speed optimization tutorial", "wordpress speed optimization tutorial bangla", "wordpress speed optimization for beginners", "how to wordpress speed optimization", "wordpress speed optimization step by step", "wordpress speed optimization checklist", "best wordpress speed optimization tools", "wordpress speed optimization 2026"], "banglaSeeds": ["wordpress speed optimization banglay", "kivabe wordpress speed optimization korbo", "wordpress speed optimization shikhun bangla", "wordpress speed optimization bangla guide"]}, {"re": /digital marketing strategy|marketing plan/, "key": "digital-strategy", "hashtags": ["#MarketingStrategy", "#DigitalMarketing", "#Growth"], "related": ["marketing plan", "channel strategy", "content strategy", "budget planning", "kpi dashboard", "funnel strategy", "90 day plan", "audience persona", "offer strategy", "campaign calendar", "growth experiments", "marketing audit", "strategy checklist"], "steps": ["Goal ও KPI ঠিক", "Audience persona", "Channel বাছা", "90 দিনের plan", "Weekly measure"], "thumbnailTexts": ["Strategy বানান ঠিকভাবে", "সহজে শিখুন!", "আজই শুরু করুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Goal ও KPI ঠিক", "Audience persona", "Channel বাছা", "90 দিনের plan", "Weekly measure", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["digital marketing strategy tutorial", "digital marketing strategy tutorial bangla", "digital marketing strategy for beginners", "how to digital marketing strategy", "digital marketing strategy step by step", "digital marketing strategy checklist", "best digital marketing strategy tools", "digital marketing strategy 2026"], "banglaSeeds": ["digital marketing strategy banglay", "kivabe digital marketing strategy korbo", "digital marketing strategy shikhun bangla", "digital marketing strategy bangla guide"]}, {"re": /landing page optimization|landing page design/, "key": "landing-page", "hashtags": ["#LandingPage", "#CRO", "#DigitalMarketing"], "related": ["landing page copy", "above the fold", "call to action", "lead form", "social proof", "page speed", "mobile landing page", "a b testing", "conversion rate", "headline writing", "offer clarity", "trust badges", "landing page checklist"], "steps": ["Offer clear করা", "Headline ও CTA লেখা", "Form ছোট রাখা", "Social proof বসানো", "A/B test করা"], "thumbnailTexts": ["Landing Page ঠিক করুন", "সহজে শিখুন!", "আজই শুরু করুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Offer clear করা", "Headline ও CTA লেখা", "Form ছোট রাখা", "Social proof বসানো", "A/B test করা", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["landing page optimization tutorial", "landing page optimization tutorial bangla", "landing page optimization for beginners", "how to landing page optimization", "landing page optimization step by step", "landing page optimization checklist", "best landing page optimization tools", "landing page optimization 2026"], "banglaSeeds": ["landing page optimization banglay", "kivabe landing page optimization korbo", "landing page optimization shikhun bangla", "landing page optimization bangla guide"]}, {"re": /local seo|google business profile|google maps ranking/, "key": "local-seo", "hashtags": ["#LocalSEO", "#GoogleBusinessProfile", "#SmallBusiness"], "related": ["google business profile", "google maps ranking", "local seo checklist", "nap consistency", "local citations", "google reviews", "service area business", "local keyword research", "map pack ranking", "gbp optimization", "local business seo", "near me search", "local seo strategy", "local seo mistakes to avoid", "local seo examples", "local seo bangla guide"], "steps": ["Profile complete করা", "Category ও service ঠিক করা", "Photo ও post দেওয়া", "Review reply দেওয়া", "Citation NAP মেলানো"], "thumbnailTexts": ["Maps-এ Rank করুন", "Maps-এ ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Profile complete করা", "Category ও service ঠিক করা", "Photo ও post দেওয়া", "Review reply দেওয়া", "Citation NAP মেলানো", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["local seo tutorial", "local seo tutorial bangla", "local seo for beginners", "how to local seo", "local seo step by step", "local seo checklist", "best local seo tools", "local seo 2026"], "banglaSeeds": ["local seo banglay", "kivabe local seo korbo", "local seo shikhun bangla", "local seo bangla guide"]}, {"re": /youtube monetization|youtube partner program/, "key": "youtube-monetization", "hashtags": ["#YouTubeMonetization", "#Creator", "#YouTubeTips"], "related": ["partner program", "watch hours", "subscriber requirement", "adsense setup", "reused content policy", "monetization review", "channel memberships", "super chat", "youtube premium revenue", "rpm cpm", "copyright claim", "community guidelines", "monetization checklist"], "steps": ["Eligibility check", "Original content রাখা", "AdSense link করা", "Policy মেনে চলা", "Revenue report পড়া"], "thumbnailTexts": ["Monetization শিখুন", "সহজে শিখুন!", "আজই শুরু করুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Eligibility check", "Original content রাখা", "AdSense link করা", "Policy মেনে চলা", "Revenue report পড়া", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["youtube monetization tutorial", "youtube monetization tutorial bangla", "youtube monetization for beginners", "how to youtube monetization", "youtube monetization step by step", "youtube monetization checklist", "best youtube monetization tools", "youtube monetization 2026"], "banglaSeeds": ["youtube monetization banglay", "kivabe youtube monetization korbo", "youtube monetization shikhun bangla", "youtube monetization bangla guide"]}, {"re": /review marketing|google reviews strategy/, "key": "review-marketing", "hashtags": ["#Reviews", "#LocalSEO", "#Reputation"], "related": ["google reviews", "review request", "review reply", "star rating", "reputation management", "review link", "customer feedback", "negative review reply", "review schema", "local trust", "testimonial marketing", "review campaign", "review checklist"], "steps": ["Review link তৈরি", "Customer-কে request", "সব review-এর reply", "Negative review সামলানো", "Rating monitor"], "thumbnailTexts": ["Review বাড়ান ঠিকভাবে", "সহজে শিখুন!", "আজই শুরু করুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Review link তৈরি", "Customer-কে request", "সব review-এর reply", "Negative review সামলানো", "Rating monitor", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["review marketing tutorial", "review marketing tutorial bangla", "review marketing for beginners", "how to review marketing", "review marketing step by step", "review marketing checklist", "best review marketing tools", "review marketing 2026"], "banglaSeeds": ["review marketing banglay", "kivabe review marketing korbo", "review marketing shikhun bangla", "review marketing bangla guide"]}, {"re": /social media marketing|smm/, "key": "social-media", "hashtags": ["#SocialMediaMarketing", "#SMM", "#DigitalMarketing"], "related": ["content calendar", "facebook page", "instagram reels", "linkedin marketing", "social media strategy", "post design", "video marketing", "audience engagement", "social media analytics", "brand awareness", "community management", "short video", "social media marketing strategy", "social media marketing mistakes to avoid", "social media marketing examples", "social media marketing bangla guide"], "steps": ["Audience বাছা", "Content calendar", "Post ও video তৈরি", "Engagement বাড়ানো", "Analytics দেখা"], "thumbnailTexts": ["Social Media শিখুন", "Social ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Audience বাছা", "Content calendar", "Post ও video তৈরি", "Engagement বাড়ানো", "Analytics দেখা", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["social media tutorial", "social media tutorial bangla", "social media for beginners", "how to social media", "social media step by step", "social media checklist", "best social media tools", "social media 2026"], "banglaSeeds": ["social media marketing banglay", "kivabe social media marketing korbo", "social media marketing shikhun bangla", "social media marketing bangla guide"]}, {"re": /video editing tutorial|capcut editing/, "key": "video-editing", "hashtags": ["#VideoEditing", "#CapCut", "#Creator"], "related": ["capcut tutorial", "video cuts", "subtitles editing", "b roll", "color correction", "audio cleanup", "video pacing", "hook editing", "thumbnail frame", "export settings", "short video editing", "long video editing", "editing checklist"], "steps": ["Footage সাজানো", "Cut ও pacing", "Subtitle বসানো", "Audio clean করা", "Export settings"], "thumbnailTexts": ["Video Editing শিখুন", "সহজে শিখুন!", "আজই শুরু করুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Footage সাজানো", "Cut ও pacing", "Subtitle বসানো", "Audio clean করা", "Export settings", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["video editing tutorial tutorial", "video editing tutorial tutorial bangla", "video editing tutorial for beginners", "how to video editing tutorial", "video editing tutorial step by step", "video editing tutorial checklist", "best video editing tutorial tools", "video editing tutorial 2026"], "banglaSeeds": ["video editing tutorial banglay", "kivabe video editing tutorial korbo", "video editing tutorial shikhun bangla", "video editing tutorial bangla guide"]}, {"re": /search console|google search console/, "key": "search-console", "hashtags": ["#SearchConsole", "#SEO", "#Google"], "related": ["index coverage report", "performance report", "url inspection", "sitemap submission", "search queries", "impressions ctr", "core web vitals report", "mobile usability", "manual action", "rich results", "search console tutorial", "gsc setup", "search console strategy", "search console mistakes to avoid", "search console examples", "search console bangla guide"], "steps": ["Property verify করা", "Sitemap submit", "Performance report পড়া", "Index error fix", "Query দেখে content improve"], "thumbnailTexts": ["Search Console শিখুন", "Search ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Property verify করা", "Sitemap submit", "Performance report পড়া", "Index error fix", "Query দেখে content improve", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["search console tutorial", "search console tutorial bangla", "search console for beginners", "how to search console", "search console step by step", "search console checklist", "best search console tools", "search console 2026"], "banglaSeeds": ["search console banglay", "kivabe search console korbo", "search console shikhun bangla", "search console bangla guide"]}, {"re": /crm marketing|customer relationship/, "key": "crm-marketing", "hashtags": ["#CRM", "#DigitalMarketing", "#SmallBusiness"], "related": ["crm software", "lead pipeline", "customer segmentation", "email automation crm", "sales pipeline", "contact management", "follow up system", "crm dashboard", "lead scoring", "customer retention", "whatsapp crm", "crm checklist", "small business crm"], "steps": ["Contact import করা", "Pipeline stage সাজানো", "Follow-up reminder", "Segment তৈরি", "Report দেখা"], "thumbnailTexts": ["CRM Setup শিখুন", "সহজে শিখুন!", "আজই শুরু করুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Contact import করা", "Pipeline stage সাজানো", "Follow-up reminder", "Segment তৈরি", "Report দেখা", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["crm marketing tutorial", "crm marketing tutorial bangla", "crm marketing for beginners", "how to crm marketing", "crm marketing step by step", "crm marketing checklist", "best crm marketing tools", "crm marketing 2026"], "banglaSeeds": ["crm marketing banglay", "kivabe crm marketing korbo", "crm marketing shikhun bangla", "crm marketing bangla guide"]}, {"re": /google business posts|gbp posts/, "key": "google-business-posts", "hashtags": ["#GoogleBusinessProfile", "#LocalSEO", "#SmallBusiness"], "related": ["gbp post ideas", "google post offer", "local seo posts", "gbp photos", "google reviews reply", "gbp services", "map ranking factors", "local post schedule", "gbp insights", "near me visibility", "business profile optimization", "local content", "gbp checklist"], "steps": ["Post topic বাছা", "Photo সহ post দেওয়া", "Offer clear লেখা", "Review reply দেওয়া", "Insights check"], "thumbnailTexts": ["GBP Post শিখুন", "সহজে শিখুন!", "আজই শুরু করুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Post topic বাছা", "Photo সহ post দেওয়া", "Offer clear লেখা", "Review reply দেওয়া", "Insights check", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["google business posts tutorial", "google business posts tutorial bangla", "google business posts for beginners", "how to google business posts", "google business posts step by step", "google business posts checklist", "best google business posts tools", "google business posts 2026"], "banglaSeeds": ["google business posts banglay", "kivabe google business posts korbo", "google business posts shikhun bangla", "google business posts bangla guide"]}, {"re": /ai content writing|chatgpt for marketing/, "key": "ai-content", "hashtags": ["#AIContent", "#ChatGPT", "#ContentMarketing"], "related": ["chatgpt prompts", "ai blog writing", "ai content editing", "prompt engineering", "ai seo content", "content brief ai", "ai image generation", "human editing ai", "eeat ai content", "ai tools marketing", "content workflow ai", "fact check ai", "ai content checklist"], "steps": ["Brief তৈরি", "Prompt লেখা", "Draft generate", "Human edit ও fact check", "SEO optimize"], "thumbnailTexts": ["AI Content শিখুন", "সহজে শিখুন!", "আজই শুরু করুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Brief তৈরি", "Prompt লেখা", "Draft generate", "Human edit ও fact check", "SEO optimize", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["ai content writing tutorial", "ai content writing tutorial bangla", "ai content writing for beginners", "how to ai content writing", "ai content writing step by step", "ai content writing checklist", "best ai content writing tools", "ai content writing 2026"], "banglaSeeds": ["ai content writing banglay", "kivabe ai content writing korbo", "ai content writing shikhun bangla", "ai content writing bangla guide"]}, {"re": /seo for restaurants|restaurant marketing/, "key": "seo-for-restaurants", "hashtags": ["#RestaurantMarketing", "#LocalSEO", "#SmallBusiness"], "related": ["restaurant seo", "menu seo", "google maps restaurant", "food delivery marketing", "restaurant reviews", "local food search", "restaurant website", "online ordering", "restaurant social media", "menu photos", "restaurant offers", "local keyword restaurant", "restaurant checklist"], "steps": ["Menu page optimize", "Maps profile সাজানো", "Photo ও offer post", "Review reply", "Online order CTA"], "thumbnailTexts": ["Restaurant Marketing শিখুন", "সহজে শিখুন!", "আজই শুরু করুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Menu page optimize", "Maps profile সাজানো", "Photo ও offer post", "Review reply", "Online order CTA", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["seo for restaurants tutorial", "seo for restaurants tutorial bangla", "seo for restaurants for beginners", "how to seo for restaurants", "seo for restaurants step by step", "seo for restaurants checklist", "best seo for restaurants tools", "seo for restaurants 2026"], "banglaSeeds": ["seo for restaurants banglay", "kivabe seo for restaurants korbo", "seo for restaurants shikhun bangla", "seo for restaurants bangla guide"]}, {"re": /shopify marketing|shopify store growth/, "key": "shopify-marketing", "hashtags": ["#Shopify", "#Ecommerce", "#DigitalMarketing"], "related": ["shopify seo", "product page conversion", "shopify apps", "email marketing shopify", "abandoned cart", "shopify ads", "store speed", "product photography", "shopify analytics", "discount strategy", "shopify blog", "customer reviews shopify", "shopify checklist"], "steps": ["Store structure সাজানো", "Product page improve", "Cart recovery চালু", "Email flow বসানো", "Analytics দেখা"], "thumbnailTexts": ["Shopify Growth শিখুন", "সহজে শিখুন!", "আজই শুরু করুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Store structure সাজানো", "Product page improve", "Cart recovery চালু", "Email flow বসানো", "Analytics দেখা", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["shopify marketing tutorial", "shopify marketing tutorial bangla", "shopify marketing for beginners", "how to shopify marketing", "shopify marketing step by step", "shopify marketing checklist", "best shopify marketing tools", "shopify marketing 2026"], "banglaSeeds": ["shopify marketing banglay", "kivabe shopify marketing korbo", "shopify marketing shikhun bangla", "shopify marketing bangla guide"]}, {"re": /youtube seo|youtube channel seo|video seo/, "key": "youtube-seo", "hashtags": ["#YouTubeSEO", "#YouTubeTips", "#SEO"], "related": ["youtube keyword research", "video title seo", "video tags", "youtube description", "thumbnail ctr", "watch time", "youtube analytics", "video ranking", "youtube search", "channel seo", "pinned comment", "end screen", "youtube chapters", "video hashtags", "youtube seo strategy", "youtube seo mistakes to avoid", "youtube seo examples", "youtube seo bangla guide"], "steps": ["Keyword research করা", "Title ও thumbnail সাজানো", "Description ও tags লেখা", "Chapters ও pinned comment", "Analytics দেখে improve"], "thumbnailTexts": ["YouTube SEO শিখুন", "YouTube ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Keyword research করা", "Title ও thumbnail সাজানো", "Description ও tags লেখা", "Chapters ও pinned comment", "Analytics দেখে improve", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["youtube seo tutorial", "youtube seo tutorial bangla", "youtube seo for beginners", "how to youtube seo", "youtube seo step by step", "youtube seo checklist", "best youtube seo tools", "youtube seo 2026"], "banglaSeeds": ["youtube seo banglay", "kivabe youtube seo korbo", "youtube seo shikhun bangla", "youtube seo bangla guide"]}, {"re": /instagram marketing|instagram growth|instagram reels/, "key": "instagram-marketing", "hashtags": ["#InstagramMarketing", "#Reels", "#SocialMedia"], "related": ["instagram reels", "instagram seo", "hashtag strategy", "instagram profile", "content calendar", "instagram analytics", "reels hook", "instagram followers", "bio optimization", "instagram ads", "social media growth", "short video marketing", "instagram marketing strategy", "instagram marketing mistakes to avoid", "instagram marketing examples", "instagram marketing bangla guide"], "steps": ["Profile optimize", "Reels hook তৈরি", "Caption ও hashtag", "Posting schedule", "Analytics improve"], "thumbnailTexts": ["Instagram Growth শিখুন", "Instagram ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Profile optimize", "Reels hook তৈরি", "Caption ও hashtag", "Posting schedule", "Analytics improve", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["instagram marketing tutorial", "instagram marketing tutorial bangla", "instagram marketing for beginners", "how to instagram marketing", "instagram marketing step by step", "instagram marketing checklist", "best instagram marketing tools", "instagram marketing 2026"], "banglaSeeds": ["instagram marketing banglay", "kivabe instagram marketing korbo", "instagram marketing shikhun bangla", "instagram marketing bangla guide"]}, {"re": /affiliate marketing/, "key": "affiliate-marketing", "hashtags": ["#AffiliateMarketing", "#DigitalMarketing", "#Blogging"], "related": ["affiliate blog", "amazon affiliate", "product review seo", "affiliate keyword research", "comparison article", "affiliate disclosure", "conversion rate", "niche website", "affiliate tools", "content monetization", "email list", "affiliate strategy", "affiliate marketing strategy", "affiliate marketing mistakes to avoid", "affiliate marketing examples", "affiliate marketing bangla guide"], "steps": ["Niche বাছা", "Keyword research", "Review article", "Disclosure দেওয়া", "Conversion improve"], "thumbnailTexts": ["Affiliate Marketing শিখুন", "Affiliate ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Niche বাছা", "Keyword research", "Review article", "Disclosure দেওয়া", "Conversion improve", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["affiliate marketing tutorial", "affiliate marketing tutorial bangla", "affiliate marketing for beginners", "how to affiliate marketing", "affiliate marketing step by step", "affiliate marketing checklist", "best affiliate marketing tools", "affiliate marketing 2026"], "banglaSeeds": ["affiliate marketing banglay", "kivabe affiliate marketing korbo", "affiliate marketing shikhun bangla", "affiliate marketing bangla guide"]}, {"re": /market research|competitor analysis/, "key": "market-research", "hashtags": ["#MarketResearch", "#DigitalMarketing", "#Strategy"], "related": ["competitor analysis", "target audience research", "market size", "customer survey", "swot analysis", "pricing research", "demand validation", "niche research", "competitor keywords", "audience pain points", "research tools", "positioning strategy", "research checklist"], "steps": ["Audience define করা", "Competitor list তৈরি", "Keyword ও offer তুলনা", "Survey করা", "Positioning ঠিক করা"], "thumbnailTexts": ["Market Research শিখুন", "সহজে শিখুন!", "আজই শুরু করুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Audience define করা", "Competitor list তৈরি", "Keyword ও offer তুলনা", "Survey করা", "Positioning ঠিক করা", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["market research tutorial", "market research tutorial bangla", "market research for beginners", "how to market research", "market research step by step", "market research checklist", "best market research tools", "market research 2026"], "banglaSeeds": ["market research banglay", "kivabe market research korbo", "market research shikhun bangla", "market research bangla guide"]}, {"re": /facebook marketing|facebook ads|meta ads/, "key": "facebook-marketing", "hashtags": ["#FacebookMarketing", "#MetaAds", "#DigitalMarketing"], "related": ["facebook ads", "meta ads", "ads manager", "facebook page", "ad targeting", "audience targeting", "lead ads", "page growth", "custom audience", "facebook pixel", "ad creative", "retargeting ads", "facebook marketing strategy", "social media marketing", "facebook marketing mistakes to avoid", "facebook marketing examples", "facebook marketing bangla guide"], "steps": ["Page ও Business setup", "Audience targeting", "Ad creative তৈরি", "Pixel tracking", "Result optimize করা"], "thumbnailTexts": ["Facebook Marketing শিখুন", "Facebook ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Page ও Business setup", "Audience targeting", "Ad creative তৈরি", "Pixel tracking", "Result optimize করা", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["facebook marketing tutorial", "facebook marketing tutorial bangla", "facebook marketing for beginners", "how to facebook marketing", "facebook marketing step by step", "facebook marketing checklist", "best facebook marketing tools", "facebook marketing 2026"], "banglaSeeds": ["facebook marketing banglay", "kivabe facebook marketing korbo", "facebook marketing shikhun bangla", "facebook marketing bangla guide"]}, {"re": /google tag manager|gtm setup/, "key": "google-tag-manager", "hashtags": ["#GTM", "#GoogleTagManager", "#Analytics"], "related": ["gtm container", "tag trigger variable", "conversion tag", "meta pixel setup", "ga4 tag", "click tracking", "form tracking", "preview mode", "data layer", "server side tracking", "tag firing", "gtm checklist", "tracking audit"], "steps": ["Container তৈরি", "GA4 tag বসানো", "Trigger ঠিক করা", "Preview mode-এ test", "Publish ও verify"], "thumbnailTexts": ["GTM Setup শিখুন", "সহজে শিখুন!", "আজই শুরু করুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Container তৈরি", "GA4 tag বসানো", "Trigger ঠিক করা", "Preview mode-এ test", "Publish ও verify", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["google tag manager tutorial", "google tag manager tutorial bangla", "google tag manager for beginners", "how to google tag manager", "google tag manager step by step", "google tag manager checklist", "best google tag manager tools", "google tag manager 2026"], "banglaSeeds": ["google tag manager banglay", "kivabe google tag manager korbo", "google tag manager shikhun bangla", "google tag manager bangla guide"]}, {"re": /linkedin marketing|linkedin ads/, "key": "linkedin-marketing", "hashtags": ["#LinkedInMarketing", "#B2B", "#DigitalMarketing"], "related": ["linkedin profile", "linkedin content", "b2b marketing", "linkedin lead generation", "company page", "linkedin ads", "personal branding", "connection strategy", "linkedin post ideas", "thought leadership", "linkedin analytics", "outreach message", "linkedin checklist"], "steps": ["Profile optimize", "Content plan তৈরি", "Post ও comment করা", "Connection বাড়ানো", "Lead follow-up"], "thumbnailTexts": ["LinkedIn Marketing শিখুন", "সহজে শিখুন!", "আজই শুরু করুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Profile optimize", "Content plan তৈরি", "Post ও comment করা", "Connection বাড়ানো", "Lead follow-up", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["linkedin marketing tutorial", "linkedin marketing tutorial bangla", "linkedin marketing for beginners", "how to linkedin marketing", "linkedin marketing step by step", "linkedin marketing checklist", "best linkedin marketing tools", "linkedin marketing 2026"], "banglaSeeds": ["linkedin marketing banglay", "kivabe linkedin marketing korbo", "linkedin marketing shikhun bangla", "linkedin marketing bangla guide"]}, {"re": /whatsapp marketing|whatsapp business/, "key": "whatsapp-marketing", "hashtags": ["#WhatsAppMarketing", "#SmallBusiness", "#DigitalMarketing"], "related": ["whatsapp business profile", "broadcast message", "whatsapp catalog", "quick replies", "whatsapp automation", "click to whatsapp ads", "customer support whatsapp", "whatsapp labels", "order on whatsapp", "whatsapp marketing strategy", "opt in list", "whatsapp checklist", "local business whatsapp"], "steps": ["Business profile সাজানো", "Catalog তৈরি", "Quick reply বসানো", "Broadcast plan", "Order follow-up"], "thumbnailTexts": ["WhatsApp Marketing শিখুন", "সহজে শিখুন!", "আজই শুরু করুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Business profile সাজানো", "Catalog তৈরি", "Quick reply বসানো", "Broadcast plan", "Order follow-up", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["whatsapp marketing tutorial", "whatsapp marketing tutorial bangla", "whatsapp marketing for beginners", "how to whatsapp marketing", "whatsapp marketing step by step", "whatsapp marketing checklist", "best whatsapp marketing tools", "whatsapp marketing 2026"], "banglaSeeds": ["whatsapp marketing banglay", "kivabe whatsapp marketing korbo", "whatsapp marketing shikhun bangla", "whatsapp marketing bangla guide"]}, {"re": /website security|wordpress security/, "key": "website-security", "hashtags": ["#WebsiteSecurity", "#WordPress", "#SEO"], "related": ["wordpress security plugin", "ssl certificate", "malware scan", "backup website", "strong password", "two factor authentication", "firewall setup", "spam protection", "update wordpress", "security headers", "hack recovery", "login protection", "security checklist"], "steps": ["Backup নেওয়া", "Update করা", "Security plugin বসানো", "2FA চালু", "Scan করে verify"], "thumbnailTexts": ["Website Secure করুন", "সহজে শিখুন!", "আজই শুরু করুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Backup নেওয়া", "Update করা", "Security plugin বসানো", "2FA চালু", "Scan করে verify", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["website security tutorial", "website security tutorial bangla", "website security for beginners", "how to website security", "website security step by step", "website security checklist", "best website security tools", "website security 2026"], "banglaSeeds": ["website security banglay", "kivabe website security korbo", "website security shikhun bangla", "website security bangla guide"]}, {"re": /domain hosting|buy domain hosting/, "key": "domain-hosting", "hashtags": ["#Domain", "#Hosting", "#Website"], "related": ["buy domain name", "web hosting types", "shared hosting", "vps hosting", "domain extension", "ssl included", "hosting speed", "nameserver setup", "domain transfer", "hosting renewal", "website launch checklist", "cpanel basics", "hosting for beginners"], "steps": ["Domain নাম বাছা", "Hosting plan তুলনা", "Nameserver বসানো", "SSL চালু", "Site launch check"], "thumbnailTexts": ["Domain Hosting শিখুন", "সহজে শিখুন!", "আজই শুরু করুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Domain নাম বাছা", "Hosting plan তুলনা", "Nameserver বসানো", "SSL চালু", "Site launch check", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["domain hosting tutorial", "domain hosting tutorial bangla", "domain hosting for beginners", "how to domain hosting", "domain hosting step by step", "domain hosting checklist", "best domain hosting tools", "domain hosting 2026"], "banglaSeeds": ["domain hosting banglay", "kivabe domain hosting korbo", "domain hosting shikhun bangla", "domain hosting bangla guide"]}, {"re": /wordpress seo|rank math|wordpress website/, "key": "wordpress-seo", "hashtags": ["#WordPressSEO", "#RankMath", "#SEO"], "related": ["rank math settings", "wordpress permalink", "seo plugin", "wordpress speed", "image optimization", "wordpress sitemap", "schema markup", "wordpress security", "theme seo", "wordpress cache", "yoast seo", "wordpress checklist", "wordpress seo strategy", "wordpress seo mistakes to avoid", "wordpress seo examples", "wordpress seo bangla guide"], "steps": ["Rank Math setup", "Permalink ঠিক করা", "Sitemap submit", "Speed optimize", "Schema বসানো"], "thumbnailTexts": ["WordPress SEO শিখুন", "WordPress ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Rank Math setup", "Permalink ঠিক করা", "Sitemap submit", "Speed optimize", "Schema বসানো", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["wordpress seo tutorial", "wordpress seo tutorial bangla", "wordpress seo for beginners", "how to wordpress seo", "wordpress seo step by step", "wordpress seo checklist", "best wordpress seo tools", "wordpress seo 2026"], "banglaSeeds": ["wordpress seo banglay", "kivabe wordpress seo korbo", "wordpress seo shikhun bangla", "wordpress seo bangla guide"]}, {"re": /content writing|blog seo|content marketing|blogging/, "key": "content-seo", "hashtags": ["#ContentSEO", "#Blogging", "#SEO"], "related": ["blog post seo", "content brief", "search intent", "content cluster", "pillar page", "internal linking", "content update", "eeat", "topical authority", "blog keyword research", "article writing", "content calendar", "content writing strategy", "content writing mistakes to avoid", "content writing examples", "content writing bangla guide"], "steps": ["Intent বোঝা", "Outline তৈরি", "Practical example লেখা", "Internal link", "Update ও measure"], "thumbnailTexts": ["Content SEO শিখুন", "Content ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Intent বোঝা", "Outline তৈরি", "Practical example লেখা", "Internal link", "Update ও measure", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["content seo tutorial", "content seo tutorial bangla", "content seo for beginners", "how to content seo", "content seo step by step", "content seo checklist", "best content seo tools", "content seo 2026"], "banglaSeeds": ["content writing banglay", "kivabe content writing korbo", "content writing shikhun bangla", "content writing bangla guide"]}, {"re": /youtube thumbnail|thumbnail design/, "key": "youtube-thumbnail", "hashtags": ["#YouTubeThumbnail", "#CTR", "#YouTubeTips"], "related": ["thumbnail ctr", "thumbnail text", "thumbnail design", "face expression", "color contrast", "thumbnail ab test", "canva thumbnail", "mobile thumbnail", "thumbnail checklist", "title thumbnail match", "thumbnail size", "click through rate", "thumbnail mistakes"], "steps": ["৩-৪ শব্দের text", "Contrast বাড়ানো", "Title-এর সাথে মিল", "Mobile-এ check", "CTR দেখে বদলানো"], "thumbnailTexts": ["Thumbnail CTR বাড়ান", "সহজে শিখুন!", "আজই শুরু করুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "৩-৪ শব্দের text", "Contrast বাড়ানো", "Title-এর সাথে মিল", "Mobile-এ check", "CTR দেখে বদলানো", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["youtube thumbnail tutorial", "youtube thumbnail tutorial bangla", "youtube thumbnail for beginners", "how to youtube thumbnail", "youtube thumbnail step by step", "youtube thumbnail checklist", "best youtube thumbnail tools", "youtube thumbnail 2026"], "banglaSeeds": ["youtube thumbnail banglay", "kivabe youtube thumbnail korbo", "youtube thumbnail shikhun bangla", "youtube thumbnail bangla guide"]}, {"re": /youtube analytics|channel analytics/, "key": "youtube-analytics", "hashtags": ["#YouTubeAnalytics", "#YouTubeTips", "#Creator"], "related": ["impressions ctr", "watch time", "audience retention", "traffic sources", "subscriber growth", "average view duration", "youtube studio", "video performance", "search terms report", "audience demographics", "returning viewers", "content report", "analytics checklist"], "steps": ["Impressions ও CTR দেখা", "Retention graph পড়া", "Traffic source বোঝা", "Top video analyse", "পরের video plan"], "thumbnailTexts": ["Analytics পড়ুন ঠিকভাবে", "সহজে শিখুন!", "আজই শুরু করুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Impressions ও CTR দেখা", "Retention graph পড়া", "Traffic source বোঝা", "Top video analyse", "পরের video plan", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["youtube analytics tutorial", "youtube analytics tutorial bangla", "youtube analytics for beginners", "how to youtube analytics", "youtube analytics step by step", "youtube analytics checklist", "best youtube analytics tools", "youtube analytics 2026"], "banglaSeeds": ["youtube analytics banglay", "kivabe youtube analytics korbo", "youtube analytics shikhun bangla", "youtube analytics bangla guide"]}, {"re": /podcast marketing|podcast seo/, "key": "podcast-marketing", "hashtags": ["#Podcast", "#ContentMarketing", "#DigitalMarketing"], "related": ["podcast seo", "podcast hosting", "episode title", "show notes", "podcast promotion", "spotify podcast", "apple podcasts", "podcast recording", "guest outreach", "podcast analytics", "transcript seo", "podcast cover", "podcast checklist"], "steps": ["Topic ও format ঠিক", "Recording setup", "Title ও show notes", "Platform-এ publish", "Promotion plan"], "thumbnailTexts": ["Podcast শুরু করুন", "সহজে শিখুন!", "আজই শুরু করুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Topic ও format ঠিক", "Recording setup", "Title ও show notes", "Platform-এ publish", "Promotion plan", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["podcast marketing tutorial", "podcast marketing tutorial bangla", "podcast marketing for beginners", "how to podcast marketing", "podcast marketing step by step", "podcast marketing checklist", "best podcast marketing tools", "podcast marketing 2026"], "banglaSeeds": ["podcast marketing banglay", "kivabe podcast marketing korbo", "podcast marketing shikhun bangla", "podcast marketing bangla guide"]}, {"re": /keyword research/, "key": "keyword-research", "hashtags": ["#KeywordResearch", "#SEO", "#DigitalMarketing"], "related": ["search volume", "keyword difficulty", "search intent", "long tail keywords", "keyword planner", "allintitle check", "competitor keywords", "keyword tools", "focus keyword", "low competition keywords", "kgr keyword", "keyword research tools", "google keyword planner", "keyword research for beginners", "keyword clustering", "keyword research strategy", "keyword research mistakes to avoid", "keyword research examples", "keyword research bangla guide"], "steps": ["Niche ও intent ঠিক করা", "Autocomplete থেকে keyword বের করা", "Volume ও difficulty যাচাই", "allintitle দিয়ে competition দেখা", "Intent অনুযায়ী keyword বাছা"], "thumbnailTexts": ["Keyword Research শিখুন", "Keyword ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Niche ও intent ঠিক করা", "Autocomplete থেকে keyword বের করা", "Volume ও difficulty যাচাই", "allintitle দিয়ে competition দেখা", "Intent অনুযায়ী keyword বাছা", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["keyword research tutorial", "keyword research tutorial bangla", "keyword research for beginners", "how to keyword research", "keyword research step by step", "keyword research checklist", "best keyword research tools", "keyword research 2026"], "banglaSeeds": ["keyword research banglay", "kivabe keyword research korbo", "keyword research shikhun bangla", "keyword research bangla guide"]}, {"re": /technical seo|website indexing|indexing problem|google index/, "key": "technical-seo", "hashtags": ["#TechnicalSEO", "#SEO", "#GoogleSearchConsole"], "related": ["google search console", "sitemap xml", "robots txt", "canonical tag", "index coverage", "page speed", "core web vitals", "mobile friendly", "https ssl", "redirect chain", "404 error fix", "crawl budget", "structured data", "website audit", "technical seo checklist", "technical seo strategy", "technical seo mistakes to avoid", "technical seo examples", "technical seo bangla guide"], "steps": ["Search Console-এ index check", "Robots ও sitemap যাচাই", "Canonical ঠিক করা", "404 ও redirect fix", "Speed ও mobile test"], "thumbnailTexts": ["Index হচ্ছে না?", "Index ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Search Console-এ index check", "Robots ও sitemap যাচাই", "Canonical ঠিক করা", "404 ও redirect fix", "Speed ও mobile test", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["technical seo tutorial", "technical seo tutorial bangla", "technical seo for beginners", "how to technical seo", "technical seo step by step", "technical seo checklist", "best technical seo tools", "technical seo 2026"], "banglaSeeds": ["technical seo banglay", "kivabe technical seo korbo", "technical seo shikhun bangla", "technical seo bangla guide"]}, {"re": /email marketing|email automation/, "key": "email-marketing", "hashtags": ["#EmailMarketing", "#LeadGeneration", "#DigitalMarketing"], "related": ["email list building", "email automation", "welcome email", "email subject line", "open rate", "click through rate", "email campaign", "newsletter", "lead magnet", "email copywriting", "mailchimp", "email tools", "email marketing strategy", "email marketing mistakes to avoid", "email marketing examples", "email marketing bangla guide"], "steps": ["Lead magnet তৈরি", "Welcome sequence", "Subject line", "Automation চালু", "Open rate improve"], "thumbnailTexts": ["Email Marketing শিখুন", "Email ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Lead magnet তৈরি", "Welcome sequence", "Subject line", "Automation চালু", "Open rate improve", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["email marketing tutorial", "email marketing tutorial bangla", "email marketing for beginners", "how to email marketing", "email marketing step by step", "email marketing checklist", "best email marketing tools", "email marketing 2026"], "banglaSeeds": ["email marketing banglay", "kivabe email marketing korbo", "email marketing shikhun bangla", "email marketing bangla guide"]}, {"re": /ai seo|aeo|geo optimization|llm seo|chatgpt seo/, "key": "ai-seo", "hashtags": ["#AISEO", "#AEO", "#SEO"], "related": ["answer engine optimization", "generative engine optimization", "ai overview", "chatgpt search", "entity seo", "faq content", "structured data", "brand mentions", "topical authority", "ai search optimization", "llm visibility", "eeat signals", "ai seo strategy", "ai seo mistakes to avoid", "ai seo examples", "ai seo bangla guide"], "steps": ["Entity clear করা", "Direct answer লেখা", "FAQ ও schema", "Brand mention বাড়ানো", "AI result check"], "thumbnailTexts": ["AI Search-এ আসুন", "AI ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Entity clear করা", "Direct answer লেখা", "FAQ ও schema", "Brand mention বাড়ানো", "AI result check", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["ai seo tutorial", "ai seo tutorial bangla", "ai seo for beginners", "how to ai seo", "ai seo step by step", "ai seo checklist", "best ai seo tools", "ai seo 2026"], "banglaSeeds": ["ai seo banglay", "kivabe ai seo korbo", "ai seo shikhun bangla", "ai seo bangla guide"]}, {"re": /internal linking|internal links/, "key": "internal-linking", "hashtags": ["#InternalLinking", "#SEO", "#WordPress"], "related": ["anchor text", "pillar page", "content cluster", "orphan pages", "link structure", "wordpress internal links", "related posts", "breadcrumb", "site architecture", "internal link audit", "link juice", "topical map", "internal linking strategy", "internal linking mistakes to avoid", "internal linking examples", "internal linking bangla guide"], "steps": ["Orphan page খোঁজা", "Pillar page বাছা", "Anchor text লেখা", "Related link যোগ", "Audit করা"], "thumbnailTexts": ["Internal Link শিখুন", "Internal ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Orphan page খোঁজা", "Pillar page বাছা", "Anchor text লেখা", "Related link যোগ", "Audit করা", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["internal linking tutorial", "internal linking tutorial bangla", "internal linking for beginners", "how to internal linking", "internal linking step by step", "internal linking checklist", "best internal linking tools", "internal linking 2026"], "banglaSeeds": ["internal linking banglay", "kivabe internal linking korbo", "internal linking shikhun bangla", "internal linking bangla guide"]}, {"re": /google analytics|ga4/, "key": "google-analytics", "hashtags": ["#GA4", "#GoogleAnalytics", "#DigitalMarketing"], "related": ["ga4 setup", "analytics report", "traffic sources", "conversion tracking", "events setup", "audience report", "engagement rate", "utm parameters", "realtime report", "funnel exploration", "data stream", "google tag manager", "analytics dashboard"], "steps": ["GA4 property তৈরি", "Data stream বসানো", "Event ও conversion setup", "Traffic report পড়া", "UTM দিয়ে campaign মাপা"], "thumbnailTexts": ["GA4 শিখুন সহজে", "সহজে শিখুন!", "আজই শুরু করুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "GA4 property তৈরি", "Data stream বসানো", "Event ও conversion setup", "Traffic report পড়া", "UTM দিয়ে campaign মাপা", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["google analytics tutorial", "google analytics tutorial bangla", "google analytics for beginners", "how to google analytics", "google analytics step by step", "google analytics checklist", "best google analytics tools", "google analytics 2026"], "banglaSeeds": ["google analytics banglay", "kivabe google analytics korbo", "google analytics shikhun bangla", "google analytics bangla guide"]}, {"re": /tiktok marketing|tiktok seo/, "key": "tiktok-marketing", "hashtags": ["#TikTokMarketing", "#ShortVideo", "#SocialMedia"], "related": ["tiktok seo", "tiktok hook", "short video script", "tiktok algorithm", "video retention", "tiktok profile", "hashtag strategy", "trending sound", "tiktok analytics", "content pillars", "posting schedule", "tiktok ads", "creator marketplace"], "steps": ["Profile সাজানো", "Hook দিয়ে শুরু", "Retention ধরে রাখা", "Caption ও hashtag", "Analytics দেখে improve"], "thumbnailTexts": ["TikTok Marketing শিখুন", "সহজে শিখুন!", "আজই শুরু করুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Profile সাজানো", "Hook দিয়ে শুরু", "Retention ধরে রাখা", "Caption ও hashtag", "Analytics দেখে improve", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["tiktok marketing tutorial", "tiktok marketing tutorial bangla", "tiktok marketing for beginners", "how to tiktok marketing", "tiktok marketing step by step", "tiktok marketing checklist", "best tiktok marketing tools", "tiktok marketing 2026"], "banglaSeeds": ["tiktok marketing banglay", "kivabe tiktok marketing korbo", "tiktok marketing shikhun bangla", "tiktok marketing bangla guide"]}, {"re": /seo for clinics|healthcare seo|clinic marketing/, "key": "seo-for-clinics", "hashtags": ["#HealthcareSEO", "#LocalSEO", "#SEO"], "related": ["clinic seo", "doctor website seo", "healthcare marketing", "local clinic ranking", "appointment booking seo", "medical content eeat", "clinic google profile", "health blog seo", "patient reviews", "service page seo", "clinic keyword research", "healthcare schema", "clinic seo checklist"], "steps": ["Service page সাজানো", "Local profile optimize", "EEAT content লেখা", "Review বাড়ানো", "Appointment CTA"], "thumbnailTexts": ["Clinic SEO শিখুন", "সহজে শিখুন!", "আজই শুরু করুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Service page সাজানো", "Local profile optimize", "EEAT content লেখা", "Review বাড়ানো", "Appointment CTA", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["seo for clinics tutorial", "seo for clinics tutorial bangla", "seo for clinics for beginners", "how to seo for clinics", "seo for clinics step by step", "seo for clinics checklist", "best seo for clinics tools", "seo for clinics 2026"], "banglaSeeds": ["seo for clinics banglay", "kivabe seo for clinics korbo", "seo for clinics shikhun bangla", "seo for clinics bangla guide"]}, {"re": /lead generation|b2b leads/, "key": "lead-generation", "hashtags": ["#LeadGeneration", "#DigitalMarketing", "#SmallBusiness"], "related": ["b2b lead generation", "lead magnet", "landing page", "sales funnel", "email outreach", "lead qualification", "crm pipeline", "cold email", "lead generation tools", "local business leads", "lead generation strategy", "appointment booking", "lead generation mistakes to avoid", "lead generation examples", "lead generation bangla guide"], "steps": ["Audience বাছা", "Lead magnet তৈরি", "Landing page", "Outreach message", "Follow-up করা"], "thumbnailTexts": ["Lead Generation শিখুন", "Lead ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Audience বাছা", "Lead magnet তৈরি", "Landing page", "Outreach message", "Follow-up করা", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["lead generation tutorial", "lead generation tutorial bangla", "lead generation for beginners", "how to lead generation", "lead generation step by step", "lead generation checklist", "best lead generation tools", "lead generation 2026"], "banglaSeeds": ["lead generation banglay", "kivabe lead generation korbo", "lead generation shikhun bangla", "lead generation bangla guide"]}, {"re": /ecommerce seo|shopify seo|woocommerce seo|product seo/, "key": "ecommerce-seo", "hashtags": ["#EcommerceSEO", "#ShopifySEO", "#SEO"], "related": ["product page seo", "category page seo", "shopify seo", "woocommerce seo", "product description", "image alt text", "schema product", "site structure", "faceted navigation", "conversion rate", "ecommerce keyword research", "online store seo", "ecommerce seo strategy", "ecommerce seo mistakes to avoid", "ecommerce seo examples", "ecommerce seo bangla guide"], "steps": ["Category structure", "Product title ও description", "Image optimize", "Product schema", "Conversion improve"], "thumbnailTexts": ["Ecommerce SEO শিখুন", "Ecommerce ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Category structure", "Product title ও description", "Image optimize", "Product schema", "Conversion improve", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["ecommerce seo tutorial", "ecommerce seo tutorial bangla", "ecommerce seo for beginners", "how to ecommerce seo", "ecommerce seo step by step", "ecommerce seo checklist", "best ecommerce seo tools", "ecommerce seo 2026"], "banglaSeeds": ["ecommerce seo banglay", "kivabe ecommerce seo korbo", "ecommerce seo shikhun bangla", "ecommerce seo bangla guide"]}, {"re": /schema markup|faq schema|structured data/, "key": "schema-seo", "hashtags": ["#SchemaMarkup", "#SEO", "#WordPress"], "related": ["faq schema", "article schema", "local business schema", "product schema", "review schema", "breadcrumb schema", "schema validator", "rich results", "json ld", "structured data testing", "wordpress schema", "schema generator", "schema markup strategy", "schema markup mistakes to avoid", "schema markup examples", "schema markup bangla guide"], "steps": ["Schema type বাছা", "JSON-LD তৈরি", "Validator test", "WordPress-এ বসানো", "Rich result check"], "thumbnailTexts": ["Schema Markup শিখুন", "Schema ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Schema type বাছা", "JSON-LD তৈরি", "Validator test", "WordPress-এ বসানো", "Rich result check", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["schema seo tutorial", "schema seo tutorial bangla", "schema seo for beginners", "how to schema seo", "schema seo step by step", "schema seo checklist", "best schema seo tools", "schema seo 2026"], "banglaSeeds": ["schema markup banglay", "kivabe schema markup korbo", "schema markup shikhun bangla", "schema markup bangla guide"]}, {"re": /page speed|core web vitals|website speed/, "key": "page-speed", "hashtags": ["#PageSpeed", "#CoreWebVitals", "#SEO"], "related": ["largest contentful paint", "inp optimization", "cls fix", "image compression", "cache plugin", "cdn setup", "lazy load", "pagespeed insights", "mobile speed", "server response", "font optimization", "speed checklist", "page speed strategy", "page speed mistakes to avoid", "page speed examples", "page speed bangla guide"], "steps": ["PageSpeed test", "Image compress", "Cache চালু", "Lazy load", "আবার test করা"], "thumbnailTexts": ["Speed বাড়ান এখনই", "Speed ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "PageSpeed test", "Image compress", "Cache চালু", "Lazy load", "আবার test করা", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["page speed tutorial", "page speed tutorial bangla", "page speed for beginners", "how to page speed", "page speed step by step", "page speed checklist", "best page speed tools", "page speed 2026"], "banglaSeeds": ["page speed banglay", "kivabe page speed korbo", "page speed shikhun bangla", "page speed bangla guide"]}, {"re": /copywriting|ad copy writing/, "key": "copywriting", "hashtags": ["#Copywriting", "#DigitalMarketing", "#ContentMarketing"], "related": ["headline formula", "sales copy", "ad copy", "email copy", "product description copy", "call to action copy", "benefit writing", "storytelling", "copywriting framework", "aida formula", "landing page copy", "social media caption", "copy checklist"], "steps": ["Audience pain point বোঝা", "Headline লেখা", "Benefit clear করা", "Proof যোগ করা", "CTA দিয়ে শেষ করা"], "thumbnailTexts": ["Copywriting শিখুন", "সহজে শিখুন!", "আজই শুরু করুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Audience pain point বোঝা", "Headline লেখা", "Benefit clear করা", "Proof যোগ করা", "CTA দিয়ে শেষ করা", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["copywriting tutorial", "copywriting tutorial bangla", "copywriting for beginners", "how to copywriting", "copywriting step by step", "copywriting checklist", "best copywriting tools", "copywriting 2026"], "banglaSeeds": ["copywriting banglay", "kivabe copywriting korbo", "copywriting shikhun bangla", "copywriting bangla guide"]}, {"re": /webinar funnel|sales funnel/, "key": "webinar-funnel", "hashtags": ["#SalesFunnel", "#Webinar", "#LeadGeneration"], "related": ["sales funnel stages", "webinar registration", "email sequence", "funnel copy", "lead magnet funnel", "tripwire offer", "upsell strategy", "funnel analytics", "landing page funnel", "retargeting funnel", "webinar script", "conversion funnel", "funnel checklist"], "steps": ["Offer সাজানো", "Registration page", "Email reminder sequence", "Webinar script", "Follow-up offer"], "thumbnailTexts": ["Funnel বানান ঠিকভাবে", "সহজে শিখুন!", "আজই শুরু করুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Offer সাজানো", "Registration page", "Email reminder sequence", "Webinar script", "Follow-up offer", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["webinar funnel tutorial", "webinar funnel tutorial bangla", "webinar funnel for beginners", "how to webinar funnel", "webinar funnel step by step", "webinar funnel checklist", "best webinar funnel tools", "webinar funnel 2026"], "banglaSeeds": ["webinar funnel banglay", "kivabe webinar funnel korbo", "webinar funnel shikhun bangla", "webinar funnel bangla guide"]}, {"re": /canva design|canva tutorial/, "key": "canva-design", "hashtags": ["#Canva", "#Design", "#SocialMedia"], "related": ["canva templates", "social media design", "thumbnail design canva", "brand kit canva", "canva poster", "logo design canva", "presentation design", "canva ai tools", "design hierarchy", "color palette", "font pairing", "canva export", "canva checklist"], "steps": ["Template বাছা", "Brand color বসানো", "Text hierarchy", "Export ঠিক size-এ", "Mobile check"], "thumbnailTexts": ["Canva Design শিখুন", "সহজে শিখুন!", "আজই শুরু করুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Template বাছা", "Brand color বসানো", "Text hierarchy", "Export ঠিক size-এ", "Mobile check", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["canva design tutorial", "canva design tutorial bangla", "canva design for beginners", "how to canva design", "canva design step by step", "canva design checklist", "best canva design tools", "canva design 2026"], "banglaSeeds": ["canva design banglay", "kivabe canva design korbo", "canva design shikhun bangla", "canva design bangla guide"]}, {"re": /off page seo|backlink|link building/, "key": "off-page-seo", "hashtags": ["#OffPageSEO", "#Backlinks", "#SEO"], "related": ["white hat backlinks", "guest post", "domain authority", "anchor text", "dofollow backlink", "nofollow link", "link building strategy", "directory submission", "social bookmarking", "brand mentions", "backlink checker", "toxic backlinks", "link outreach", "off page seo checklist", "off page seo strategy", "off page seo mistakes to avoid", "off page seo examples", "off page seo bangla guide"], "steps": ["Competitor backlink দেখা", "Guest post target বাছা", "Anchor text plan", "Quality site-এ outreach", "Backlink monitor করা"], "thumbnailTexts": ["Backlink বানান ঠিকভাবে", "Backlink ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Competitor backlink দেখা", "Guest post target বাছা", "Anchor text plan", "Quality site-এ outreach", "Backlink monitor করা", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["off page seo tutorial", "off page seo tutorial bangla", "off page seo for beginners", "how to off page seo", "off page seo step by step", "off page seo checklist", "best off page seo tools", "off page seo 2026"], "banglaSeeds": ["off page seo banglay", "kivabe off page seo korbo", "off page seo shikhun bangla", "off page seo bangla guide"]}, {"re": /seo audit|website audit/, "key": "seo-audit", "hashtags": ["#SEOAudit", "#SEO", "#WebsiteSEO"], "related": ["seo audit checklist", "technical audit", "content audit", "backlink audit", "site audit tools", "crawl errors", "indexing issues", "duplicate content", "broken links", "seo report", "website health", "audit findings", "priority fixes"], "steps": ["Crawl করে error বের করা", "Indexing check", "Content ও duplicate দেখা", "Backlink profile যাচাই", "Priority অনুযায়ী fix list"], "thumbnailTexts": ["SEO Audit শিখুন", "সহজে শিখুন!", "আজই শুরু করুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Crawl করে error বের করা", "Indexing check", "Content ও duplicate দেখা", "Backlink profile যাচাই", "Priority অনুযায়ী fix list", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["seo audit tutorial", "seo audit tutorial bangla", "seo audit for beginners", "how to seo audit", "seo audit step by step", "seo audit checklist", "best seo audit tools", "seo audit 2026"], "banglaSeeds": ["seo audit banglay", "kivabe seo audit korbo", "seo audit shikhun bangla", "seo audit bangla guide"]}, {"re": /heading tags|h1 h2 h3/, "key": "heading-tags", "hashtags": ["#HeadingTags", "#OnPageSEO", "#SEO"], "related": ["h1 tag", "h2 h3 structure", "heading hierarchy", "seo headings", "wordpress headings", "title tag", "content structure", "keyword in heading", "heading checklist", "on page seo", "rank math headings", "article outline", "heading tags strategy", "heading tags mistakes to avoid", "heading tags examples", "heading tags bangla guide"], "steps": ["একটা H1 রাখা", "H2 দিয়ে section", "H3 sub-topic", "Keyword natural রাখা", "Structure check"], "thumbnailTexts": ["H1 H2 ভুল!", "H1 ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "একটা H1 রাখা", "H2 দিয়ে section", "H3 sub-topic", "Keyword natural রাখা", "Structure check", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["heading tags tutorial", "heading tags tutorial bangla", "heading tags for beginners", "how to heading tags", "heading tags step by step", "heading tags checklist", "best heading tags tools", "heading tags 2026"], "banglaSeeds": ["heading tags banglay", "kivabe heading tags korbo", "heading tags shikhun bangla", "heading tags bangla guide"]}, {"re": /on page seo|on-page seo/, "key": "on-page-seo", "hashtags": ["#OnPageSEO", "#WordPressSEO", "#SEO"], "related": ["seo title", "meta description", "focus keyword", "internal links", "image alt text", "rank math", "wordpress seo", "heading structure", "url slug", "content optimization", "on page seo checklist", "title tag", "h1 h2 h3 tags", "keyword density", "content seo", "on page seo strategy", "on page seo mistakes to avoid", "on page seo examples", "on page seo bangla guide"], "steps": ["Focus keyword বসানো", "SEO title ও meta লেখা", "Heading structure সাজানো", "Internal link যোগ করা", "Alt text ও slug ঠিক করা"], "thumbnailTexts": ["On Page SEO শিখুন", "On ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Focus keyword বসানো", "SEO title ও meta লেখা", "Heading structure সাজানো", "Internal link যোগ করা", "Alt text ও slug ঠিক করা", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["on page seo tutorial", "on page seo tutorial bangla", "on page seo for beginners", "how to on page seo", "on page seo step by step", "on page seo checklist", "best on page seo tools", "on page seo 2026"], "banglaSeeds": ["on page seo banglay", "kivabe on page seo korbo", "on page seo shikhun bangla", "on page seo bangla guide"]}, {"re": /fiverr gig|freelancing|fiverr seo/, "key": "fiverr-seo", "hashtags": ["#Fiverr", "#Freelancing", "#SEO"], "related": ["fiverr gig seo", "gig title", "gig tags", "gig thumbnail", "fiverr ranking", "buyer message", "gig description", "portfolio", "freelancer profile", "seo gig", "client communication", "gig pricing", "fiverr gig strategy", "fiverr gig mistakes to avoid", "fiverr gig examples", "fiverr gig bangla guide"], "steps": ["Gig keyword বাছা", "Title ও tags সাজানো", "Cover তৈরি", "Description লেখা", "Impression measure"], "thumbnailTexts": ["Fiverr Gig Rank", "Fiverr ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Gig keyword বাছা", "Title ও tags সাজানো", "Cover তৈরি", "Description লেখা", "Impression measure", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["fiverr seo tutorial", "fiverr seo tutorial bangla", "fiverr seo for beginners", "how to fiverr seo", "fiverr seo step by step", "fiverr seo checklist", "best fiverr seo tools", "fiverr seo 2026"], "banglaSeeds": ["fiverr gig banglay", "kivabe fiverr gig korbo", "fiverr gig shikhun bangla", "fiverr gig bangla guide"]}, {"re": /google ads|sem|ppc/, "key": "google-ads", "hashtags": ["#GoogleAds", "#SEM", "#DigitalMarketing"], "related": ["google search ads", "keyword match type", "quality score", "ad copywriting", "conversion tracking", "landing page", "remarketing", "google ads budget", "ppc campaign", "ad extensions", "negative keywords", "google ads tutorial", "google ads strategy", "google ads mistakes to avoid", "google ads examples", "google ads bangla guide"], "steps": ["Campaign setup", "Keyword match type", "Ad copy লেখা", "Conversion tracking", "Budget optimize"], "thumbnailTexts": ["Google Ads শিখুন", "Google ঠিক করুন!", "সহজে শিখুন!"], "chapterLabels": ["Intro: সমস্যাটা কী", "Campaign setup", "Keyword match type", "Ad copy লেখা", "Conversion tracking", "Budget optimize", "Checklist ও শেষ কথা"], "autocompleteSeeds": ["google ads tutorial", "google ads tutorial bangla", "google ads for beginners", "how to google ads", "google ads step by step", "google ads checklist", "best google ads tools", "google ads 2026"], "banglaSeeds": ["google ads banglay", "kivabe google ads korbo", "google ads shikhun bangla", "google ads bangla guide"]}];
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
    /* v4: short relevant variants so long keywords can still fit 25-30 tags in 498 chars */
    var coreWords=core.split(' ').filter(function(w){return w.length>2;});
    for(var wi=0;wi<coreWords.length-1;wi++){var pair=coreWords[wi]+' '+coreWords[wi+1];
      add(pair,860-wi*8,'relevant-variant');add(pair+' tips',840-wi*8,'relevant-variant');
      add(pair+' guide',830-wi*8,'relevant-variant');add(pair+' bangla',820-wi*8,'relevant-variant');}
    coreWords.forEach(function(w,i){add(w+' tips',800-i*8,'relevant-variant');add(w+' guide',790-i*8,'relevant-variant');add(w+' bangla',780-i*8,'relevant-variant');});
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
          var ns=cur.score+cand.score-cand.tag.length*5+500 /* v4: per-tag bonus so long keywords still reach 25-30 tags */, nc=cost+w;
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

  /* ---------- v4: autocomplete / competitor integration helpers ----------
     Pure parsers/builders: caller fetches live suggest APIs, passes raw
     response here. Rank = returned order (source-labelled). No volume is
     ever created here; volume stays null unless caller supplies it. */
  function autocompleteUrls(seed,lang){
    var q=encodeURIComponent(norm(seed)), hl=lang||'en';
    return [
      {source:'google',url:'https://suggestqueries.google.com/complete/search?client=firefox&hl='+hl+'&q='+q},
      {source:'youtube',url:'https://suggestqueries.google.com/complete/search?client=youtube&ds=yt&hl='+hl+'&q='+q},
      {source:'bing',url:'https://api.bing.com/osjson.aspx?query='+q},
      {source:'duckduckgo',url:'https://duckduckgo.com/ac/?q='+q+'&type=list'}
    ];
  }
  function parseAutocomplete(source,seed,raw){
    var list=[];
    try{
      var data=typeof raw==='string'?JSON.parse(raw):raw;
      if(Array.isArray(data)&&Array.isArray(data[1]))list=data[1]; /* google/youtube/bing osjson */
      else if(Array.isArray(data))list=data.map(function(x){return typeof x==='string'?x:(x.phrase||x.query||x.tag||'');});
      else if(data&&Array.isArray(data.suggestions))list=data.suggestions;
    }catch(e){list=[];}
    var seen={},out=[];
    list.forEach(function(t){
      t=norm(typeof t==='string'?t:(t&&t.phrase)||'');
      if(!t||seen[t])return; seen[t]=1;
      out.push({tag:t,autocompleteRank:out.length+1,source:source||'autocomplete',
        seed:norm(seed),volume:null,volumeStatus:'unavailable - not invented'});
    });
    return out;
  }
  function competitorSignalsFromVideos(videos){
    /* videos: [{title,tags:[...]}] supplied by caller from real competitor
       pages/API. Frequency counted here; nothing fetched or invented. */
    var freq={},total=0;
    (videos||[]).forEach(function(v){
      var tags=Array.isArray(v)?v:((v&&v.tags)||[]); total++;
      var seen={};
      tags.forEach(function(t){t=norm(t);if(!t||seen[t])return;seen[t]=1;freq[t]=(freq[t]||0)+1;});
    });
    return Object.keys(freq).map(function(t){
      return {tag:t,competitorFreq:freq[t],competitorCount:total,
        competitorRatio:total?Math.round(freq[t]/total*100)/100:null,source:'competitor'};
    }).sort(function(a,b){return b.competitorFreq-a.competitorFreq;});
  }
  function mergeSignals(){
    var map={},out=[];
    for(var i=0;i<arguments.length;i++)(arguments[i]||[]).forEach(function(s){
      if(!s||!s.tag)return; var t=norm(s.tag); if(!t)return;
      if(!map[t]){map[t]={tag:t,autocompleteRank:null,competitorFreq:0,competitorCount:null,volume:null,sources:[]};out.push(map[t]);}
      var e=map[t];
      if(s.autocompleteRank!=null)e.autocompleteRank=e.autocompleteRank==null?s.autocompleteRank:Math.min(e.autocompleteRank,s.autocompleteRank);
      if(s.competitorFreq!=null)e.competitorFreq=Math.max(e.competitorFreq,s.competitorFreq);
      if(s.competitorCount!=null)e.competitorCount=s.competitorCount;
      if(s.volume!=null&&s.volume>0)e.volume=s.volume; /* supplied only */
      var src=s.source||'supplied'; if(e.sources.indexOf(src)<0)e.sources.push(src);
    });
    return out;
  }
  function topicSeeds(best){
    var prof=profileFor(norm(best));
    if(!prof)return {topic:null,autocompleteSeeds:[],banglaSeeds:[],urls:autocompleteUrls(best)};
    return {topic:prof.key,autocompleteSeeds:prof.autocompleteSeeds||[],
      banglaSeeds:prof.banglaSeeds||[],
      urls:(prof.autocompleteSeeds||[]).slice(0,2).map(function(s){return {seed:s,endpoints:autocompleteUrls(s)};})};
  }
  function profiles(){return PROFILES.map(function(p){return {key:p.key,related:p.related.length,
    autocompleteSeeds:(p.autocompleteSeeds||[]).length,banglaSeeds:(p.banglaSeeds||[]).length};});}

  return {buildTitle:buildTitle,buildPackage:buildPackage,validate:validate,tagCandidates:tagCandidates,
    titleVariants:titleVariants,aggregateSignals:aggregateSignals,scoreSignal:scoreSignal,
    validateChapters:validateChapters,chapterPlan:chapterPlan,guardHashtags:guardHashtags,
    thumbnailText:thumbnailText,validateThumbnailText:validateThumbnailText,dashboard:dashboard,
    autocompleteUrls:autocompleteUrls,parseAutocomplete:parseAutocomplete,
    competitorSignalsFromVideos:competitorSignalsFromVideos,mergeSignals:mergeSignals,
    topicSeeds:topicSeeds,profiles:profiles,version:'4.0.0',backendData:{topics:50,relatedTags:732,autocompleteSeeds:400,banglaSeeds:200,volumeStatus:'unavailable - not invented'}};
});
