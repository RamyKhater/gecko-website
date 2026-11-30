import type { Vertical } from '@/components/ui';

export type VerticalContent = {
  key: Vertical; slug: string; name: string; full: string; title: string; lede: string; intro: string;
  cardTitle: string; points: string[]; services: { title: string; body: string }[]; tags: string[];
  steps: { title: string; body: string }[]; others: Vertical[];
};

export const VERTICALS: Record<Vertical, VerticalContent> = {
  "creative": {
    "key": "creative",
    "slug": "ai-creative-production",
    "name": "AI Creative & Production",
    "full": "Gecko AI Creative & Production",
    "title": "Ideas, made faster.",
    "lede": "Campaign ideas, content and video production, using AI to move faster without lowering the bar on craft.",
    "intro": "AI changes the speed of production, not the standard. Our team pairs creative direction with AI tools, so you get more ideas, more versions and more content, still made with taste.",
    "cardTitle": "Ideas, made faster",
    "points": [
      "Campaign concepts",
      "AI-assisted video production",
      "Content at scale"
    ],
    "services": [
      {
        "title": "Campaign concepts",
        "body": "Big ideas and campaign platforms, explored in many directions before you commit."
      },
      {
        "title": "AI-assisted video",
        "body": "Product films, explainers and social cuts produced with AI and finished by editors."
      },
      {
        "title": "Content at scale",
        "body": "Always-on content systems that keep every channel supplied without losing the brand."
      },
      {
        "title": "Brand films",
        "body": "Story-led films for launches, recruitment and investor moments."
      },
      {
        "title": "Social creative",
        "body": "Platform-native formats for Instagram, TikTok, LinkedIn and YouTube."
      },
      {
        "title": "Bilingual adaptation",
        "body": "English and Arabic versions crafted for the market, not just translated."
      }
    ],
    "tags": [
      "Concepts",
      "Video",
      "Motion",
      "Social",
      "AI imagery",
      "Arabic & English"
    ],
    "steps": [
      {
        "title": "Brief",
        "body": "We agree the goal, the audience and the one thing the work must say."
      },
      {
        "title": "Explore",
        "body": "Many routes, generated and shaped fast, so you choose from real options."
      },
      {
        "title": "Produce",
        "body": "AI-assisted production, finished by our editors and designers."
      },
      {
        "title": "Roll out",
        "body": "Every cut, size and language version, ready for each channel."
      }
    ],
    "others": [
      "tech",
      "marketing"
    ]
  },
  "tech": {
    "key": "tech",
    "slug": "tech-solutions",
    "name": "Tech Solutions",
    "full": "Gecko Tech Solutions",
    "title": "Software that ships.",
    "lede": "Custom software and white-label platforms for real estate developers, facility operators and growing businesses.",
    "intro": "We build products people use every day: resident apps, operations platforms and the admin tools behind them. Small senior teams, AI-assisted delivery, and code you own.",
    "cardTitle": "Software that ships",
    "points": [
      "Community and owner apps",
      "Operations and FM platforms",
      "Custom builds"
    ],
    "services": [
      {
        "title": "Community & owner apps",
        "body": "White-label apps for service requests, gate access, announcements and payments."
      },
      {
        "title": "Operations & FM platforms",
        "body": "CAFM and community management systems for facility operators and developers."
      },
      {
        "title": "Custom web & mobile",
        "body": "Products built from scratch, from first prototype to production."
      },
      {
        "title": "Admin panels & dashboards",
        "body": "The control rooms behind your product: roles, approvals, reporting."
      },
      {
        "title": "Integrations & payments",
        "body": "Payment gateways, CRMs, ERPs and the APIs between them."
      },
      {
        "title": "Support & maintenance",
        "body": "Monitoring, updates and improvements after launch."
      }
    ],
    "tags": [
      "White-label",
      "Web apps",
      "Mobile",
      "Dashboards",
      "Integrations",
      "AI-assisted delivery"
    ],
    "steps": [
      {
        "title": "Scope",
        "body": "We map users, workflows and the smallest version worth launching."
      },
      {
        "title": "Prototype",
        "body": "Clickable flows tested with real users before code is written."
      },
      {
        "title": "Build",
        "body": "Short cycles with working software you can see every week."
      },
      {
        "title": "Run",
        "body": "Launch, monitor and improve, with support after go-live."
      }
    ],
    "others": [
      "creative",
      "marketing"
    ]
  },
  "marketing": {
    "key": "marketing",
    "slug": "marketing-solutions",
    "name": "Marketing Solutions",
    "full": "Gecko Marketing Solutions",
    "title": "Growth you can measure.",
    "lede": "Strategy, brand, performance and growth marketing, run by people who have led marketing for major regional brands.",
    "intro": "We have run marketing from the inside, for brands in property, healthcare, insurance and banking. We plan like owners and report in numbers you can take to a board.",
    "cardTitle": "Growth you can measure",
    "points": [
      "Brand strategy",
      "Performance marketing",
      "Go-to-market"
    ],
    "services": [
      {
        "title": "Brand strategy",
        "body": "Positioning, messaging and the story that sets you apart."
      },
      {
        "title": "Performance marketing",
        "body": "Paid social and search, planned and optimised against real business outcomes."
      },
      {
        "title": "Go-to-market",
        "body": "Launch plans for new products, markets and startups."
      },
      {
        "title": "Content & social",
        "body": "Channel strategy and calendars that build an audience over time."
      },
      {
        "title": "CRM & lead generation",
        "body": "Funnels, forms and follow-up that turn attention into pipeline."
      },
      {
        "title": "Analytics & reporting",
        "body": "Dashboards and reviews that show what is working and what to cut."
      }
    ],
    "tags": [
      "Strategy",
      "Paid social",
      "Search",
      "CRM",
      "Analytics",
      "Go-to-market"
    ],
    "steps": [
      {
        "title": "Audit",
        "body": "Where you are: brand, channels, data and spend."
      },
      {
        "title": "Plan",
        "body": "Goals, audiences, budget and the measures that matter."
      },
      {
        "title": "Launch",
        "body": "Campaigns live across the right channels, fast."
      },
      {
        "title": "Optimise",
        "body": "Weekly tuning and monthly reviews against the plan."
      }
    ],
    "others": [
      "creative",
      "tech"
    ]
  }
};

export const VERTICAL_ORDER: Vertical[] = ['creative', 'tech', 'marketing'];
export const capHref = (v: Vertical) => `/capabilities/${VERTICALS[v].slug}/`;

export const HOME_STEPS = [
  { title: 'Discover', body: 'We start with the business goal and the people it serves, then agree what success looks like.' },
  { title: 'Design', body: 'Ideas, flows and identities, tested early with real users and real content.' },
  { title: 'Build', body: 'Production-grade creative and software, shipped in short, visible cycles.' },
  { title: 'Grow', body: 'Launch, measure and improve, with marketing and product working from the same numbers.' },
];

// Placeholder case studies: replace with real, client-approved work (see CONTENT-TODO.md).
export const WORK = [
  { slug: 'project-1', vertical: 'tech', team: 'Tech Solutions', kind: 'Community app' },
  { slug: 'project-2', vertical: 'creative', team: 'AI Creative & Production', kind: 'Brand film' },
  { slug: 'project-3', vertical: 'marketing', team: 'Marketing Solutions', kind: 'Launch campaign' },
  { slug: 'project-4', vertical: 'tech', team: 'Tech Solutions', kind: 'Operations platform' },
  { slug: 'project-5', vertical: 'marketing', team: 'Marketing Solutions', kind: 'Performance' },
  { slug: 'project-6', vertical: 'creative', team: 'AI Creative & Production', kind: 'Social content' },
] as const;

// Suggested article topics, not finished articles (see CONTENT-TODO.md).
export const FEATURED_ARTICLE = { slug: 'one-brief-three-teams', title: 'One brief, three teams: why we put creative, tech and marketing in one room' };
export const ARTICLES = [
  { slug: 'ai-video-production', vertical: 'creative', topic: 'AI & Creative', title: 'What AI changes in video production, and what it does not', read: '[5]' },
  { slug: 'white-label-or-custom', vertical: 'tech', topic: 'Technology', title: 'White-label or custom build? How developers should decide', read: '[7]' },
  { slug: 'gcc-performance-budgets', vertical: 'marketing', topic: 'Marketing', title: 'Setting performance budgets that hold up in GCC markets', read: '[6]' },
  { slug: 'community-app-features', vertical: 'tech', topic: 'Technology', title: 'What residents actually use in a community app', read: '[5]' },
  { slug: 'uae-gtm-checklist', vertical: 'marketing', topic: 'Marketing', title: 'A go-to-market checklist for startups launching in the UAE', read: '[8]' },
  { slug: 'arabic-english-writing', vertical: 'creative', topic: 'AI & Creative', title: 'Writing for Arabic and English audiences at the same time', read: '[4]' },
] as const;
