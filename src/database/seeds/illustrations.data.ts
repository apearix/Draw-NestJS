import { IllustrationStyle } from '../../entities';

export interface SeedCategoryDef {
  name: string;
  slug: string;
  icon_name: string;
  sort_order: number;
}

export interface SeedIllustrationDef {
  title: string;
  slug: string;
  description: string;
  categorySlug: string;
  style: IllustrationStyle;
  tags: string[];
  copiesCount: number;
  downloadsCount: number;
  svg: string;
}

export const SEED_CATEGORIES: SeedCategoryDef[] = [
  { name: 'SaaS', slug: 'saas', icon_name: 'layers', sort_order: 1 },
  { name: 'Tech', slug: 'tech', icon_name: 'cpu', sort_order: 2 },
  { name: 'Empty States', slug: 'empty-states', icon_name: 'inbox', sort_order: 3 },
  { name: 'AI & Data', slug: 'ai-data', icon_name: 'sparkles', sort_order: 4 },
  { name: 'Finance', slug: 'finance', icon_name: 'wallet', sort_order: 5 },
  { name: 'People', slug: 'people', icon_name: 'users', sort_order: 6 },
  { name: 'Security', slug: 'security', icon_name: 'shield-check', sort_order: 7 },
  { name: 'E-Commerce', slug: 'e-commerce', icon_name: 'shopping-bag', sort_order: 8 },
];

/**
 * Wraps scene artwork inside a consistent 400x300 responsive canvas with soft ambient shapes.
 */
function frame(content: string, bgDot = '#F4F0FF'): string {
  return `<svg viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="200" cy="150" r="112" fill="${bgDot}"/>
    <circle cx="96" cy="78" r="14" fill="#DDD6FE" opacity="0.7"/>
    <circle cx="312" cy="222" r="10" fill="#DDD6FE" opacity="0.8"/>
    ${content}
  </svg>`;
}

export const SEED_ILLUSTRATIONS: SeedIllustrationDef[] = [
  // ======================== 1. SaaS (5) ========================
  {
    title: 'Analytics Dashboard Workspace',
    slug: 'analytics-dashboard-workspace',
    description: 'Modern SaaS analytics window with live metric bars and KPI cards.',
    categorySlug: 'saas',
    style: IllustrationStyle.DUOTONE,
    tags: ['saas', 'dashboard', 'analytics', 'charts'],
    copiesCount: 142,
    downloadsCount: 64,
    svg: frame(`
      <rect x="64" y="58" width="272" height="184" rx="16" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <path d="M64 88H336" stroke="#E5E7EB" stroke-width="2"/>
      <circle cx="86" cy="73" r="5" fill="#6D28F5"/>
      <circle cx="102" cy="73" r="5" fill="#DDD6FE"/>
      <circle cx="118" cy="73" r="5" fill="#E5E7EB"/>
      <rect x="82" y="106" width="92" height="52" rx="10" fill="#F4F0FF" stroke="#DDD6FE" stroke-width="2"/>
      <rect x="94" y="120" width="38" height="8" rx="4" fill="#6D28F5"/>
      <rect x="94" y="136" width="60" height="8" rx="4" fill="#111827"/>
      <rect x="188" y="106" width="130" height="118" rx="10" fill="#FAFAFC" stroke="#E5E7EB" stroke-width="2"/>
      <rect x="204" y="172" width="18" height="36" rx="4" fill="#DDD6FE"/>
      <rect x="230" y="150" width="18" height="58" rx="4" fill="#6D28F5"/>
      <rect x="256" y="160" width="18" height="48" rx="4" fill="#DDD6FE"/>
      <rect x="282" y="132" width="18" height="76" rx="4" fill="#6D28F5"/>
      <rect x="82" y="172" width="92" height="52" rx="10" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="2"/>
      <path d="M96 206L114 192L130 198L158 182" stroke="#6D28F5" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    `),
  },
  {
    title: 'Startup Rocket Launch',
    slug: 'startup-rocket-launch',
    description: 'Product launch rocket blasting off above cloud puffs.',
    categorySlug: 'saas',
    style: IllustrationStyle.FLAT,
    tags: ['startup', 'launch', 'rocket', 'growth'],
    copiesCount: 198,
    downloadsCount: 89,
    svg: frame(`
      <path d="M138 228C138 214 152 204 168 204C175 190 192 184 206 190C220 184 238 192 244 206C258 206 270 216 270 228H138Z" fill="#DDD6FE"/>
      <path d="M200 54C224 78 234 114 234 154L200 176L166 154C166 114 176 78 200 54Z" fill="#FFFFFF" stroke="#111827" stroke-width="3" stroke-linejoin="round"/>
      <path d="M200 54C214 70 222 86 226 102H174C178 86 186 70 200 54Z" fill="#6D28F5"/>
      <circle cx="200" cy="126" r="14" fill="#F4F0FF" stroke="#111827" stroke-width="3"/>
      <path d="M166 138L142 162L166 168V138Z" fill="#6D28F5" stroke="#111827" stroke-width="3" stroke-linejoin="round"/>
      <path d="M234 138L258 162L234 168V138Z" fill="#6D28F5" stroke="#111827" stroke-width="3" stroke-linejoin="round"/>
      <path d="M188 176L200 206L212 176H188Z" fill="#6D28F5"/>
    `),
  },
  {
    title: 'Team Kanban Workflow',
    slug: 'team-kanban-workflow',
    description: 'Clean agile task board with movable progress cards.',
    categorySlug: 'saas',
    style: IllustrationStyle.OUTLINE,
    tags: ['kanban', 'agile', 'tasks', 'workflow'],
    copiesCount: 94,
    downloadsCount: 41,
    svg: frame(`
      <rect x="64" y="66" width="80" height="168" rx="12" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <rect x="160" y="66" width="80" height="168" rx="12" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <rect x="256" y="66" width="80" height="168" rx="12" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <rect x="76" y="82" width="38" height="8" rx="4" fill="#111827"/>
      <rect x="172" y="82" width="44" height="8" rx="4" fill="#6D28F5"/>
      <rect x="268" y="82" width="34" height="8" rx="4" fill="#111827"/>
      <rect x="76" y="104" width="56" height="36" rx="8" fill="#F4F0FF" stroke="#6D28F5" stroke-width="2"/>
      <rect x="76" y="150" width="56" height="36" rx="8" fill="#FAFAFC" stroke="#D1D5DB" stroke-width="2"/>
      <rect x="172" y="104" width="56" height="44" rx="8" fill="#6D28F5"/>
      <rect x="182" y="116" width="36" height="6" rx="3" fill="#FFFFFF"/>
      <rect x="182" y="128" width="24" height="6" rx="3" fill="#DDD6FE"/>
      <rect x="268" y="104" width="56" height="36" rx="8" fill="#F4F0FF" stroke="#6D28F5" stroke-width="2"/>
    `),
  },
  {
    title: 'Subscription Pricing Tiers',
    slug: 'subscription-pricing-tiers',
    description: 'Highlighted Pro SaaS pricing card flanked by starter and enterprise plans.',
    categorySlug: 'saas',
    style: IllustrationStyle.DUOTONE,
    tags: ['pricing', 'billing', 'saas', 'upgrade'],
    copiesCount: 112,
    downloadsCount: 52,
    svg: frame(`
      <rect x="64" y="88" width="82" height="146" rx="12" fill="#FFFFFF" stroke="#D1D5DB" stroke-width="2.5"/>
      <rect x="254" y="88" width="82" height="146" rx="12" fill="#FFFFFF" stroke="#D1D5DB" stroke-width="2.5"/>
      <rect x="150" y="62" width="100" height="180" rx="16" fill="#FFFFFF" stroke="#6D28F5" stroke-width="3.5"/>
      <rect x="172" y="50" width="56" height="22" rx="11" fill="#6D28F5"/>
      <rect x="174" y="92" width="52" height="14" rx="7" fill="#111827"/>
      <rect x="168" y="122" width="64" height="8" rx="4" fill="#DDD6FE"/>
      <rect x="168" y="140" width="54" height="8" rx="4" fill="#DDD6FE"/>
      <rect x="168" y="158" width="60" height="8" rx="4" fill="#DDD6FE"/>
      <rect x="168" y="196" width="64" height="26" rx="8" fill="#6D28F5"/>
      <rect x="80" y="114" width="50" height="10" rx="5" fill="#9CA3AF"/>
      <rect x="270" y="114" width="50" height="10" rx="5" fill="#9CA3AF"/>
    `),
  },
  {
    title: 'Isometric Cloud Architecture',
    slug: 'isometric-cloud-architecture',
    description: 'Layered isometric SaaS infrastructure stack connected via data pipelines.',
    categorySlug: 'saas',
    style: IllustrationStyle.ISOMETRIC,
    tags: ['cloud', 'architecture', 'isometric', 'saas'],
    copiesCount: 87,
    downloadsCount: 38,
    svg: frame(`
      <path d="M200 170L280 206L200 242L120 206L200 170Z" fill="#DDD6FE" stroke="#111827" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M200 124L280 160L200 196L120 160L200 124Z" fill="#FFFFFF" stroke="#111827" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M200 78L280 114L200 150L120 114L200 78Z" fill="#6D28F5" stroke="#111827" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="200" cy="114" r="12" fill="#FFFFFF"/>
      <path d="M120 114V160M280 114V160M200 150V196" stroke="#6D28F5" stroke-width="2.5" stroke-dasharray="4 4"/>
    `),
  },

  // ======================== 2. Tech (5) ========================
  {
    title: 'Developer Code Terminal',
    slug: 'developer-code-terminal',
    description: 'Clean coding terminal window with syntax lines and deployment badge.',
    categorySlug: 'tech',
    style: IllustrationStyle.DUOTONE,
    tags: ['coding', 'developer', 'terminal', 'cli'],
    copiesCount: 215,
    downloadsCount: 102,
    svg: frame(`
      <rect x="66" y="64" width="268" height="172" rx="16" fill="#111827"/>
      <rect x="66" y="64" width="268" height="32" rx="16" fill="#1F2937"/>
      <circle cx="90" cy="80" r="5" fill="#6D28F5"/>
      <circle cx="106" cy="80" r="5" fill="#9CA3AF"/>
      <circle cx="122" cy="80" r="5" fill="#4B5563"/>
      <path d="M94 126L110 138L94 150" stroke="#6D28F5" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="124" y="132" width="110" height="10" rx="5" fill="#FFFFFF"/>
      <rect x="94" y="168" width="76" height="8" rx="4" fill="#6D28F5"/>
      <rect x="180" y="168" width="96" height="8" rx="4" fill="#9CA3AF"/>
      <rect x="94" y="192" width="142" height="8" rx="4" fill="#4B5563"/>
      <circle cx="304" cy="204" r="24" fill="#6D28F5" stroke="#FFFFFF" stroke-width="3"/>
      <path d="M294 204L301 211L315 197" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    `),
  },
  {
    title: 'API Webhook Integration',
    slug: 'api-webhook-integration',
    description: 'Connected API nodes exchanging JSON webhook payloads.',
    categorySlug: 'tech',
    style: IllustrationStyle.OUTLINE,
    tags: ['api', 'webhook', 'backend', 'integration'],
    copiesCount: 134,
    downloadsCount: 55,
    svg: frame(`
      <path d="M128 150H272" stroke="#6D28F5" stroke-width="3.5" stroke-dasharray="6 6"/>
      <rect x="64" y="110" width="76" height="80" rx="14" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <rect x="260" y="110" width="76" height="80" rx="14" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <circle cx="200" cy="150" r="32" fill="#6D28F5" stroke="#111827" stroke-width="3"/>
      <path d="M188 150L198 140M188 150L198 160M212 150L202 140M212 150L202 160" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
      <rect x="82" y="136" width="40" height="8" rx="4" fill="#6D28F5"/>
      <rect x="82" y="152" width="28" height="8" rx="4" fill="#9CA3AF"/>
      <rect x="278" y="136" width="40" height="8" rx="4" fill="#6D28F5"/>
      <rect x="278" y="152" width="28" height="8" rx="4" fill="#9CA3AF"/>
    `),
  },
  {
    title: 'Mobile App Responsive UI',
    slug: 'mobile-app-responsive-ui',
    description: 'Smartphone frame displaying responsive cards and interactive buttons.',
    categorySlug: 'tech',
    style: IllustrationStyle.FLAT,
    tags: ['mobile', 'app', 'ui', 'responsive'],
    copiesCount: 108,
    downloadsCount: 47,
    svg: frame(`
      <rect x="144" y="42" width="112" height="216" rx="22" fill="#FFFFFF" stroke="#111827" stroke-width="3.5"/>
      <rect x="180" y="54" width="40" height="6" rx="3" fill="#E5E7EB"/>
      <rect x="160" y="76" width="80" height="58" rx="12" fill="#6D28F5"/>
      <circle cx="182" cy="100" r="10" fill="#FFFFFF" opacity="0.9"/>
      <rect x="200" y="96" width="28" height="6" rx="3" fill="#FFFFFF"/>
      <rect x="160" y="148" width="80" height="22" rx="6" fill="#F4F0FF"/>
      <rect x="160" y="180" width="80" height="22" rx="6" fill="#F4F0FF"/>
      <rect x="168" y="218" width="64" height="24" rx="12" fill="#111827"/>
    `),
  },
  {
    title: 'Git Branch Merge Flow',
    slug: 'git-branch-merge-flow',
    description: 'Version control commit graph showing branch creation and clean merge.',
    categorySlug: 'tech',
    style: IllustrationStyle.OUTLINE,
    tags: ['git', 'github', 'opensource', 'devops'],
    copiesCount: 165,
    downloadsCount: 73,
    svg: frame(`
      <path d="M126 78V222" stroke="#111827" stroke-width="4" stroke-linecap="round"/>
      <path d="M126 122C126 122 174 122 198 148C214 166 244 176 266 176" stroke="#6D28F5" stroke-width="4" stroke-linecap="round"/>
      <path d="M266 176C266 198 182 214 126 214" stroke="#6D28F5" stroke-width="4" stroke-linecap="round"/>
      <circle cx="126" cy="84" r="14" fill="#FFFFFF" stroke="#111827" stroke-width="3.5"/>
      <circle cx="126" cy="148" r="14" fill="#FFFFFF" stroke="#111827" stroke-width="3.5"/>
      <circle cx="126" cy="214" r="16" fill="#6D28F5" stroke="#111827" stroke-width="3.5"/>
      <circle cx="266" cy="176" r="16" fill="#F4F0FF" stroke="#6D28F5" stroke-width="3.5"/>
      <rect x="156" y="76" width="86" height="14" rx="7" fill="#E5E7EB"/>
      <rect x="156" y="207" width="110" height="14" rx="7" fill="#DDD6FE"/>
    `),
  },
  {
    title: 'Isometric Server Cluster',
    slug: 'isometric-server-cluster',
    description: 'Twin isometric server racks with glowing status indicators.',
    categorySlug: 'tech',
    style: IllustrationStyle.ISOMETRIC,
    tags: ['server', 'devops', 'hosting', 'isometric'],
    copiesCount: 91,
    downloadsCount: 44,
    svg: frame(`
      <path d="M120 100L192 66L264 100V196L192 230L120 196V100Z" fill="#FFFFFF" stroke="#111827" stroke-width="3" stroke-linejoin="round"/>
      <path d="M120 100L192 134L264 100" stroke="#111827" stroke-width="2.5"/>
      <path d="M192 134V230" stroke="#111827" stroke-width="2.5"/>
      <path d="M134 128L178 148M134 156L178 176M134 184L178 204" stroke="#6D28F5" stroke-width="4" stroke-linecap="round"/>
      <circle cx="238" cy="136" r="6" fill="#6D28F5"/>
      <circle cx="238" cy="164" r="6" fill="#6D28F5"/>
      <circle cx="238" cy="192" r="6" fill="#DDD6FE"/>
    `),
  },

  // ======================== 3. Empty States (5) ========================
  {
    title: '404 Page Not Found Compass',
    slug: '404-page-not-found-compass',
    description: 'Playful 404 browser error state with lost compass needle.',
    categorySlug: 'empty-states',
    style: IllustrationStyle.DUOTONE,
    tags: ['404', 'error', 'empty-state', 'not-found'],
    copiesCount: 248,
    downloadsCount: 120,
    svg: frame(`
      <rect x="74" y="66" width="252" height="168" rx="16" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <path d="M74 98H326" stroke="#E5E7EB" stroke-width="2"/>
      <circle cx="200" cy="164" r="44" fill="#F4F0FF" stroke="#6D28F5" stroke-width="3"/>
      <path d="M218 146L206 170L182 182L194 158L218 146Z" fill="#6D28F5" stroke="#111827" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="200" cy="164" r="4" fill="#FFFFFF"/>
      <rect x="110" y="78" width="56" height="8" rx="4" fill="#6D28F5"/>
      <path d="M104 154L118 168M118 154L104 168" stroke="#9CA3AF" stroke-width="3" stroke-linecap="round"/>
      <path d="M282 154L296 168M296 154L282 168" stroke="#9CA3AF" stroke-width="3" stroke-linecap="round"/>
    `),
  },
  {
    title: 'Empty Inbox Zero',
    slug: 'empty-inbox-zero',
    description: 'Clean empty inbox tray with floating sparkle notification.',
    categorySlug: 'empty-states',
    style: IllustrationStyle.FLAT,
    tags: ['inbox', 'empty-state', 'messages', 'zero'],
    copiesCount: 176,
    downloadsCount: 82,
    svg: frame(`
      <path d="M98 154L126 96H274L302 154V222C302 229 296 234 289 234H111C104 234 98 229 98 222V154Z" fill="#FFFFFF" stroke="#111827" stroke-width="3" stroke-linejoin="round"/>
      <path d="M98 154H162C168 172 182 182 200 182C218 182 232 172 238 154H302" stroke="#111827" stroke-width="3" stroke-linejoin="round"/>
      <rect x="148" y="114" width="104" height="12" rx="6" fill="#F4F0FF"/>
      <circle cx="288" cy="84" r="20" fill="#6D28F5"/>
      <path d="M288 74V94M278 84H298" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
    `),
  },
  {
    title: 'No Search Results Magnifier',
    slug: 'no-search-results-magnifier',
    description: 'Empty search results state with magnifying glass over blank document.',
    categorySlug: 'empty-states',
    style: IllustrationStyle.OUTLINE,
    tags: ['search', 'empty-state', 'filter', 'results'],
    copiesCount: 159,
    downloadsCount: 74,
    svg: frame(`
      <rect x="116" y="62" width="144" height="176" rx="14" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <rect x="138" y="90" width="76" height="10" rx="5" fill="#E5E7EB"/>
      <rect x="138" y="114" width="100" height="8" rx="4" fill="#E5E7EB"/>
      <rect x="138" y="134" width="60" height="8" rx="4" fill="#E5E7EB"/>
      <circle cx="236" cy="176" r="38" fill="#F4F0FF" stroke="#6D28F5" stroke-width="4"/>
      <path d="M264 204L294 234" stroke="#111827" stroke-width="6" stroke-linecap="round"/>
      <path d="M224 166L248 186M248 166L224 186" stroke="#6D28F5" stroke-width="3.5" stroke-linecap="round"/>
    `),
  },
  {
    title: 'Offline Connection Lost',
    slug: 'offline-connection-lost',
    description: 'Disconnected cloud icon indicating temporary network outage.',
    categorySlug: 'empty-states',
    style: IllustrationStyle.DUOTONE,
    tags: ['offline', 'network', 'wifi', 'empty-state'],
    copiesCount: 83,
    downloadsCount: 39,
    svg: frame(`
      <path d="M116 190C96 190 80 174 80 154C80 136 93 121 110 119C118 92 143 74 172 74C205 74 233 98 238 130C244 128 250 127 256 127C284 127 306 149 306 177C306 184 301 190 294 190H116Z" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <circle cx="200" cy="154" r="28" fill="#F4F0FF" stroke="#6D28F5" stroke-width="3"/>
      <path d="M188 142L212 166M212 142L188 166" stroke="#6D28F5" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M168 216H232" stroke="#9CA3AF" stroke-width="3" stroke-linecap="round" stroke-dasharray="6 6"/>
    `),
  },
  {
    title: 'Empty Folder Archive',
    slug: 'empty-folder-archive',
    description: 'Minimalist open folder ready for first file upload.',
    categorySlug: 'empty-states',
    style: IllustrationStyle.FLAT,
    tags: ['folder', 'files', 'upload', 'empty-state'],
    copiesCount: 118,
    downloadsCount: 51,
    svg: frame(`
      <path d="M84 96C84 87 91 80 100 80H162L182 102H300C309 102 316 109 316 118V212C316 221 309 228 300 228H100C91 228 84 221 84 212V96Z" fill="#DDD6FE" stroke="#111827" stroke-width="3"/>
      <path d="M98 130H328L308 228H84L98 130Z" fill="#FFFFFF" stroke="#111827" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="206" cy="178" r="22" fill="#6D28F5"/>
      <path d="M206 168V188M196 178H216" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
    `),
  },

  // ======================== 4. AI & Data (5) ========================
  {
    title: 'Neural AI Brain Core',
    slug: 'neural-ai-brain-core',
    description: 'Connected neural network nodes radiating around an AI processor.',
    categorySlug: 'ai-data',
    style: IllustrationStyle.DUOTONE,
    tags: ['ai', 'neural', 'machine-learning', 'llm'],
    copiesCount: 230,
    downloadsCount: 110,
    svg: frame(`
      <path d="M200 150L122 98M200 150L278 98M200 150L116 196M200 150L284 196M200 150V70M200 150V232" stroke="#6D28F5" stroke-width="3" stroke-dasharray="5 5"/>
      <circle cx="122" cy="98" r="14" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <circle cx="278" cy="98" r="14" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <circle cx="116" cy="196" r="14" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <circle cx="284" cy="196" r="14" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <circle cx="200" cy="70" r="12" fill="#DDD6FE" stroke="#111827" stroke-width="2.5"/>
      <circle cx="200" cy="232" r="12" fill="#DDD6FE" stroke="#111827" stroke-width="2.5"/>
      <rect x="164" y="114" width="72" height="72" rx="18" fill="#6D28F5" stroke="#111827" stroke-width="3"/>
      <path d="M200 132L206 144L218 150L206 156L200 168L194 156L182 150L194 144L200 132Z" fill="#FFFFFF"/>
    `),
  },
  {
    title: 'AI Chat Copilot Assistant',
    slug: 'ai-chat-copilot-assistant',
    description: 'Intelligent conversational assistant generating structured replies.',
    categorySlug: 'ai-data',
    style: IllustrationStyle.FLAT,
    tags: ['chatbot', 'copilot', 'ai', 'assistant'],
    copiesCount: 184,
    downloadsCount: 88,
    svg: frame(`
      <rect x="86" y="64" width="228" height="172" rx="18" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <rect x="106" y="88" width="128" height="36" rx="12" fill="#F4F0FF"/>
      <rect x="122" y="102" width="84" height="8" rx="4" fill="#6D28F5"/>
      <rect x="148" y="138" width="146" height="44" rx="12" fill="#6D28F5"/>
      <rect x="164" y="152" width="104" height="6" rx="3" fill="#FFFFFF"/>
      <rect x="164" y="164" width="72" height="6" rx="3" fill="#DDD6FE"/>
      <rect x="106" y="196" width="188" height="24" rx="12" fill="#FAFAFC" stroke="#D1D5DB" stroke-width="2"/>
      <circle cx="280" cy="208" r="8" fill="#6D28F5"/>
    `),
  },
  {
    title: 'Vector Database Cylinders',
    slug: 'vector-database-cylinders',
    description: 'Stacked PostgreSQL and vector storage nodes with query beam.',
    categorySlug: 'ai-data',
    style: IllustrationStyle.ISOMETRIC,
    tags: ['database', 'postgres', 'vector', 'data'],
    copiesCount: 147,
    downloadsCount: 68,
    svg: frame(`
      <ellipse cx="200" cy="196" rx="68" ry="22" fill="#DDD6FE" stroke="#111827" stroke-width="3"/>
      <path d="M132 146V196C132 208 162 218 200 218C238 218 268 208 268 196V146" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <ellipse cx="200" cy="146" rx="68" ry="22" fill="#F4F0FF" stroke="#111827" stroke-width="3"/>
      <path d="M132 96V146C132 158 162 168 200 168C238 168 268 158 268 146V96" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <ellipse cx="200" cy="96" rx="68" ry="22" fill="#6D28F5" stroke="#111827" stroke-width="3"/>
      <circle cx="236" cy="176" r="5" fill="#6D28F5"/>
      <circle cx="236" cy="128" r="5" fill="#6D28F5"/>
    `),
  },
  {
    title: 'Automated Data Pipeline',
    slug: 'automated-data-pipeline',
    description: 'ETL pipeline transforming raw inputs into clean analytics.',
    categorySlug: 'ai-data',
    style: IllustrationStyle.OUTLINE,
    tags: ['etl', 'pipeline', 'automation', 'data'],
    copiesCount: 79,
    downloadsCount: 34,
    svg: frame(`
      <rect x="64" y="114" width="64" height="72" rx="12" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <rect x="168" y="98" width="64" height="104" rx="14" fill="#6D28F5" stroke="#111827" stroke-width="3"/>
      <rect x="272" y="114" width="64" height="72" rx="12" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <path d="M128 150H168M232 150H272" stroke="#111827" stroke-width="3" stroke-linecap="round"/>
      <circle cx="200" cy="150" r="14" fill="#FFFFFF"/>
      <rect x="78" y="138" width="36" height="6" rx="3" fill="#6D28F5"/>
      <rect x="78" y="154" width="24" height="6" rx="3" fill="#9CA3AF"/>
      <rect x="286" y="138" width="36" height="6" rx="3" fill="#6D28F5"/>
      <rect x="286" y="154" width="24" height="6" rx="3" fill="#9CA3AF"/>
    `),
  },
  {
    title: 'Predictive Growth Sparkline',
    slug: 'predictive-growth-sparkline',
    description: 'Forecast curve rising sharply with highlighted milestone point.',
    categorySlug: 'ai-data',
    style: IllustrationStyle.DUOTONE,
    tags: ['forecast', 'metrics', 'ai', 'growth'],
    copiesCount: 102,
    downloadsCount: 45,
    svg: frame(`
      <rect x="72" y="68" width="256" height="164" rx="16" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <path d="M102 198H298" stroke="#E5E7EB" stroke-width="2"/>
      <path d="M102 160H298" stroke="#E5E7EB" stroke-width="2" stroke-dasharray="4 4"/>
      <path d="M102 122H298" stroke="#E5E7EB" stroke-width="2" stroke-dasharray="4 4"/>
      <path d="M106 186L154 156L198 168L268 102" stroke="#6D28F5" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="268" cy="102" r="10" fill="#6D28F5" stroke="#FFFFFF" stroke-width="3"/>
      <circle cx="154" cy="156" r="6" fill="#111827"/>
    `),
  },

  // ======================== 5. Finance (5) ========================
  {
    title: 'Digital Fintech Wallet',
    slug: 'digital-fintech-wallet',
    description: 'Modern mobile wallet with contactless card and instant balance.',
    categorySlug: 'finance',
    style: IllustrationStyle.DUOTONE,
    tags: ['fintech', 'wallet', 'payments', 'card'],
    copiesCount: 162,
    downloadsCount: 77,
    svg: frame(`
      <rect x="86" y="92" width="228" height="134" rx="18" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <rect x="114" y="64" width="168" height="80" rx="14" fill="#6D28F5" stroke="#111827" stroke-width="3"/>
      <rect x="132" y="84" width="32" height="22" rx="4" fill="#DDD6FE"/>
      <rect x="86" y="114" width="228" height="112" rx="18" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <rect x="242" y="150" width="84" height="42" rx="12" fill="#F4F0FF" stroke="#111827" stroke-width="3"/>
      <circle cx="266" cy="171" r="8" fill="#6D28F5"/>
      <rect x="112" y="152" width="84" height="10" rx="5" fill="#111827"/>
      <rect x="112" y="172" width="54" height="8" rx="4" fill="#9CA3AF"/>
    `),
  },
  {
    title: 'Invoice Receipt Paid',
    slug: 'invoice-receipt-paid',
    description: 'Clean billing invoice document stamped with verified checkmark.',
    categorySlug: 'finance',
    style: IllustrationStyle.FLAT,
    tags: ['invoice', 'billing', 'receipt', 'finance'],
    copiesCount: 121,
    downloadsCount: 59,
    svg: frame(`
      <path d="M116 54H256V238L238 226L220 238L202 226L184 238L166 226L148 238L130 226L116 238V54Z" fill="#FFFFFF" stroke="#111827" stroke-width="3" stroke-linejoin="round"/>
      <rect x="140" y="82" width="68" height="10" rx="5" fill="#111827"/>
      <rect x="140" y="112" width="92" height="8" rx="4" fill="#E5E7EB"/>
      <rect x="140" y="132" width="76" height="8" rx="4" fill="#E5E7EB"/>
      <rect x="140" y="152" width="88" height="8" rx="4" fill="#E5E7EB"/>
      <rect x="140" y="182" width="92" height="16" rx="6" fill="#F4F0FF"/>
      <circle cx="268" cy="192" r="30" fill="#6D28F5" stroke="#111827" stroke-width="3"/>
      <path d="M255 192L264 201L282 183" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    `),
  },
  {
    title: 'Revenue Growth Coins',
    slug: 'revenue-growth-coins',
    description: 'Ascending revenue bars topped with stacked coin tokens.',
    categorySlug: 'finance',
    style: IllustrationStyle.OUTLINE,
    tags: ['revenue', 'profit', 'finance', 'coins'],
    copiesCount: 95,
    downloadsCount: 42,
    svg: frame(`
      <rect x="86" y="176" width="44" height="58" rx="8" fill="#F4F0FF" stroke="#111827" stroke-width="3"/>
      <rect x="148" y="142" width="44" height="92" rx="8" fill="#DDD6FE" stroke="#111827" stroke-width="3"/>
      <rect x="210" y="106" width="44" height="128" rx="8" fill="#6D28F5" stroke="#111827" stroke-width="3"/>
      <circle cx="294" cy="110" r="28" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <circle cx="294" cy="110" r="18" fill="#F4F0FF" stroke="#6D28F5" stroke-width="2.5"/>
      <path d="M88 144L170 98L232 68" stroke="#6D28F5" stroke-width="4" stroke-linecap="round"/>
    `),
  },
  {
    title: 'Global Currency Transfer',
    slug: 'global-currency-transfer',
    description: 'Cross-border instant money transfer arrows between accounts.',
    categorySlug: 'finance',
    style: IllustrationStyle.DUOTONE,
    tags: ['transfer', 'remittance', 'global', 'banking'],
    copiesCount: 74,
    downloadsCount: 31,
    svg: frame(`
      <circle cx="122" cy="150" r="42" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <circle cx="278" cy="150" r="42" fill="#6D28F5" stroke="#111827" stroke-width="3"/>
      <path d="M168 134H232M220 122L232 134L220 146" stroke="#6D28F5" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M232 166H168M180 154L168 166L180 178" stroke="#111827" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="104" y="144" width="36" height="12" rx="6" fill="#6D28F5"/>
      <rect x="260" y="144" width="36" height="12" rx="6" fill="#FFFFFF"/>
    `),
  },
  {
    title: 'Crypto Portfolio Vault',
    slug: 'crypto-portfolio-vault',
    description: 'Isometric digital asset vault with balanced allocation ring.',
    categorySlug: 'finance',
    style: IllustrationStyle.ISOMETRIC,
    tags: ['vault', 'portfolio', 'assets', 'finance'],
    copiesCount: 88,
    downloadsCount: 40,
    svg: frame(`
      <path d="M200 66L284 108V194L200 236L116 194V108L200 66Z" fill="#FFFFFF" stroke="#111827" stroke-width="3" stroke-linejoin="round"/>
      <path d="M116 108L200 150L284 108" stroke="#111827" stroke-width="2.5"/>
      <path d="M200 150V236" stroke="#111827" stroke-width="2.5"/>
      <circle cx="200" cy="108" r="22" fill="#6D28F5"/>
      <circle cx="200" cy="108" r="9" fill="#FFFFFF"/>
    `),
  },

  // ======================== 6. People (5) ========================
  {
    title: 'Remote Designer Collaboration',
    slug: 'remote-designer-collaboration',
    description: 'Two creators collaborating over a shared design canvas.',
    categorySlug: 'people',
    style: IllustrationStyle.FLAT,
    tags: ['team', 'collaboration', 'designers', 'remote'],
    copiesCount: 154,
    downloadsCount: 71,
    svg: frame(`
      <circle cx="136" cy="112" r="26" fill="#6D28F5" stroke="#111827" stroke-width="3"/>
      <path d="M88 212C88 176 110 156 136 156C162 156 184 176 184 212H88Z" fill="#DDD6FE" stroke="#111827" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="264" cy="112" r="26" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <path d="M216 212C216 176 238 156 264 156C290 156 312 176 312 212H216Z" fill="#6D28F5" stroke="#111827" stroke-width="3" stroke-linejoin="round"/>
      <rect x="166" y="138" width="68" height="44" rx="10" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <path d="M184 160L196 170L216 150" stroke="#6D28F5" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    `),
  },
  {
    title: 'Developer Focus Coding',
    slug: 'developer-focus-coding',
    description: 'Engineer working at laptop with floating code brackets.',
    categorySlug: 'people',
    style: IllustrationStyle.DUOTONE,
    tags: ['developer', 'people', 'laptop', 'engineer'],
    copiesCount: 171,
    downloadsCount: 79,
    svg: frame(`
      <circle cx="200" cy="94" r="26" fill="#F4F0FF" stroke="#111827" stroke-width="3"/>
      <path d="M148 184C148 148 170 132 200 132C230 132 252 148 252 184H148Z" fill="#6D28F5" stroke="#111827" stroke-width="3"/>
      <rect x="128" y="168" width="144" height="72" rx="12" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <circle cx="200" cy="204" r="10" fill="#6D28F5"/>
      <path d="M98 118L84 130L98 142M302 118L316 130L302 142" stroke="#6D28F5" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    `),
  },
  {
    title: 'User Onboarding Welcome',
    slug: 'user-onboarding-welcome',
    description: 'Friendly profile card with verified badge for onboarding flows.',
    categorySlug: 'people',
    style: IllustrationStyle.OUTLINE,
    tags: ['onboarding', 'profile', 'welcome', 'user'],
    copiesCount: 129,
    downloadsCount: 62,
    svg: frame(`
      <rect x="110" y="64" width="180" height="172" rx="18" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <circle cx="200" cy="118" r="28" fill="#F4F0FF" stroke="#6D28F5" stroke-width="3"/>
      <circle cx="200" cy="112" r="10" fill="#6D28F5"/>
      <path d="M180 138C184 128 192 124 200 124C208 124 216 128 220 138" stroke="#6D28F5" stroke-width="3" stroke-linecap="round"/>
      <rect x="144" y="164" width="112" height="10" rx="5" fill="#111827"/>
      <rect x="160" y="184" width="80" height="8" rx="4" fill="#D1D5DB"/>
      <rect x="150" y="204" width="100" height="18" rx="9" fill="#6D28F5"/>
    `),
  },
  {
    title: 'Customer Support Headset',
    slug: 'customer-support-headset',
    description: 'Support specialist icon with live chat bubble.',
    categorySlug: 'people',
    style: IllustrationStyle.FLAT,
    tags: ['support', 'help', 'chat', 'people'],
    copiesCount: 92,
    downloadsCount: 41,
    svg: frame(`
      <circle cx="192" cy="138" r="46" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <path d="M142 138C142 106 164 84 192 84C220 84 242 106 242 138" stroke="#6D28F5" stroke-width="6" stroke-linecap="round"/>
      <rect x="132" y="128" width="18" height="32" rx="8" fill="#6D28F5"/>
      <rect x="234" y="128" width="18" height="32" rx="8" fill="#6D28F5"/>
      <path d="M138 228C138 196 162 182 192 182C222 182 246 196 246 228H138Z" fill="#DDD6FE" stroke="#111827" stroke-width="3"/>
      <rect x="242" y="66" width="86" height="44" rx="12" fill="#6D28F5"/>
      <circle cx="268" cy="88" r="4" fill="#FFFFFF"/>
      <circle cx="285" cy="88" r="4" fill="#FFFFFF"/>
      <circle cx="302" cy="88" r="4" fill="#FFFFFF"/>
    `),
  },
  {
    title: 'Community Contributors Network',
    slug: 'community-contributors-network',
    description: 'Open-source community members linked around a central hub.',
    categorySlug: 'people',
    style: IllustrationStyle.DUOTONE,
    tags: ['community', 'opensource', 'contributors', 'network'],
    copiesCount: 114,
    downloadsCount: 50,
    svg: frame(`
      <circle cx="200" cy="150" r="66" stroke="#DDD6FE" stroke-width="3" stroke-dasharray="6 6"/>
      <circle cx="200" cy="150" r="28" fill="#6D28F5" stroke="#111827" stroke-width="3"/>
      <circle cx="200" cy="84" r="18" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <circle cx="264" cy="166" r="18" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <circle cx="136" cy="166" r="18" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <circle cx="200" cy="216" r="18" fill="#F4F0FF" stroke="#6D28F5" stroke-width="3"/>
      <path d="M190 150L198 158L212 142" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    `),
  },

  // ======================== 7. Security (5) ========================
  {
    title: 'Shield Zero-Trust Protection',
    slug: 'shield-zero-trust-protection',
    description: 'Verified security shield protecting cloud applications.',
    categorySlug: 'security',
    style: IllustrationStyle.DUOTONE,
    tags: ['security', 'shield', 'protection', 'auth'],
    copiesCount: 168,
    downloadsCount: 81,
    svg: frame(`
      <path d="M200 54L284 88V148C284 198 248 232 200 248C152 232 116 198 116 148V88L200 54Z" fill="#FFFFFF" stroke="#111827" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M200 72L266 99V148C266 188 238 216 200 230V72Z" fill="#F4F0FF"/>
      <circle cx="200" cy="150" r="32" fill="#6D28F5"/>
      <path d="M186 150L196 160L216 140" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    `),
  },
  {
    title: 'Two-Factor Passkey Lock',
    slug: 'two-factor-passkey-lock',
    description: 'Modern padlock with biometric/2FA verification indicator.',
    categorySlug: 'security',
    style: IllustrationStyle.FLAT,
    tags: ['2fa', 'password', 'lock', 'login'],
    copiesCount: 139,
    downloadsCount: 63,
    svg: frame(`
      <path d="M156 126V98C156 74 176 56 200 56C224 56 244 74 244 98V126" stroke="#111827" stroke-width="8" stroke-linecap="round"/>
      <rect x="128" y="124" width="144" height="114" rx="20" fill="#6D28F5" stroke="#111827" stroke-width="3.5"/>
      <circle cx="200" cy="174" r="18" fill="#FFFFFF"/>
      <rect x="195" y="182" width="10" height="24" rx="5" fill="#FFFFFF"/>
    `),
  },
  {
    title: 'XSS Sanitizer Firewall',
    slug: 'xss-sanitizer-firewall',
    description: 'Code inspection filter blocking malicious script tags.',
    categorySlug: 'security',
    style: IllustrationStyle.OUTLINE,
    tags: ['firewall', 'xss', 'sanitizer', 'security'],
    copiesCount: 96,
    downloadsCount: 44,
    svg: frame(`
      <rect x="78" y="76" width="244" height="148" rx="16" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <rect x="188" y="60" width="24" height="180" rx="12" fill="#6D28F5" stroke="#111827" stroke-width="3"/>
      <rect x="98" y="114" width="68" height="10" rx="5" fill="#111827"/>
      <rect x="98" y="138" width="54" height="10" rx="5" fill="#9CA3AF"/>
      <rect x="234" y="114" width="68" height="10" rx="5" fill="#DDD6FE"/>
      <path d="M254 148L264 158L284 138" stroke="#6D28F5" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    `),
  },
  {
    title: 'JWT Session Keycard',
    slug: 'jwt-session-keycard',
    description: 'Encrypted token keycard for OAuth2 API authentication.',
    categorySlug: 'security',
    style: IllustrationStyle.DUOTONE,
    tags: ['jwt', 'oauth', 'token', 'key'],
    copiesCount: 110,
    downloadsCount: 49,
    svg: frame(`
      <rect x="76" y="88" width="248" height="128" rx="16" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <rect x="96" y="110" width="56" height="56" rx="12" fill="#F4F0FF" stroke="#6D28F5" stroke-width="2.5"/>
      <circle cx="124" cy="138" r="12" fill="#6D28F5"/>
      <rect x="172" y="116" width="126" height="12" rx="6" fill="#111827"/>
      <rect x="172" y="142" width="96" height="8" rx="4" fill="#9CA3AF"/>
      <rect x="172" y="162" width="112" height="8" rx="4" fill="#DDD6FE"/>
    `),
  },
  {
    title: 'Isometric Encrypted Cube',
    slug: 'isometric-encrypted-cube',
    description: 'Tamper-proof isometric encryption block.',
    categorySlug: 'security',
    style: IllustrationStyle.ISOMETRIC,
    tags: ['encryption', 'blockchain', 'security', 'isometric'],
    copiesCount: 82,
    downloadsCount: 36,
    svg: frame(`
      <path d="M200 66L282 112V196L200 242L118 196V112L200 66Z" fill="#F4F0FF" stroke="#111827" stroke-width="3" stroke-linejoin="round"/>
      <path d="M200 66L282 112L200 158L118 112L200 66Z" fill="#6D28F5" stroke="#111827" stroke-width="3" stroke-linejoin="round"/>
      <path d="M200 158V242" stroke="#111827" stroke-width="3"/>
      <circle cx="200" cy="112" r="14" fill="#FFFFFF"/>
    `),
  },

  // ======================== 8. E-Commerce (5) ========================
  {
    title: 'Empty Shopping Cart',
    slug: 'empty-shopping-cart',
    description: 'Clean storefront shopping cart ready for checkout items.',
    categorySlug: 'e-commerce',
    style: IllustrationStyle.DUOTONE,
    tags: ['cart', 'ecommerce', 'shop', 'empty-state'],
    copiesCount: 193,
    downloadsCount: 95,
    svg: frame(`
      <path d="M84 86H118L142 186H278L302 112H130" stroke="#111827" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M132 114H298L276 184H144L132 114Z" fill="#F4F0FF"/>
      <circle cx="158" cy="216" r="14" fill="#6D28F5" stroke="#111827" stroke-width="3"/>
      <circle cx="262" cy="216" r="14" fill="#6D28F5" stroke="#111827" stroke-width="3"/>
      <circle cx="294" cy="84" r="18" fill="#6D28F5"/>
      <path d="M288 84H300M294 78V90" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
    `),
  },
  {
    title: 'Order Confirmed Package',
    slug: 'order-confirmed-package',
    description: 'Parcel box sealed with express shipping checkmark.',
    categorySlug: 'e-commerce',
    style: IllustrationStyle.FLAT,
    tags: ['package', 'delivery', 'shipping', 'ecommerce'],
    copiesCount: 145,
    downloadsCount: 69,
    svg: frame(`
      <rect x="112" y="88" width="176" height="148" rx="16" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <path d="M112 128H288" stroke="#111827" stroke-width="3"/>
      <rect x="182" y="88" width="36" height="62" fill="#DDD6FE" stroke="#111827" stroke-width="2.5"/>
      <circle cx="276" cy="212" r="28" fill="#6D28F5" stroke="#111827" stroke-width="3"/>
      <path d="M264 212L272 220L288 204" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="134" y="186" width="66" height="12" rx="6" fill="#E5E7EB"/>
    `),
  },
  {
    title: 'Flash Discount Coupon',
    slug: 'flash-discount-coupon',
    description: 'Perforated promo code voucher ticket with brand accent.',
    categorySlug: 'e-commerce',
    style: IllustrationStyle.OUTLINE,
    tags: ['discount', 'promo', 'coupon', 'sale'],
    copiesCount: 117,
    downloadsCount: 54,
    svg: frame(`
      <path d="M74 102H326V134C314 134 306 141 306 150C306 159 314 166 326 166V198H74V166C86 166 94 159 94 150C94 141 86 134 74 134V102Z" fill="#FFFFFF" stroke="#111827" stroke-width="3" stroke-linejoin="round"/>
      <path d="M236 108V192" stroke="#6D28F5" stroke-width="3" stroke-dasharray="6 6"/>
      <circle cx="144" cy="136" r="10" fill="#6D28F5"/>
      <circle cx="182" cy="166" r="10" fill="#6D28F5"/>
      <path d="M142 168L184 134" stroke="#111827" stroke-width="4" stroke-linecap="round"/>
      <rect x="256" y="138" width="36" height="24" rx="6" fill="#F4F0FF" stroke="#6D28F5" stroke-width="2"/>
    `),
  },
  {
    title: 'Storefront Product Showcase',
    slug: 'storefront-product-showcase',
    description: 'Online boutique awning above featured product grid.',
    categorySlug: 'e-commerce',
    style: IllustrationStyle.DUOTONE,
    tags: ['store', 'shop', 'marketplace', 'retail'],
    copiesCount: 99,
    downloadsCount: 46,
    svg: frame(`
      <rect x="82" y="114" width="236" height="126" rx="14" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      <path d="M70 114L92 70H308L330 114H70Z" fill="#6D28F5" stroke="#111827" stroke-width="3" stroke-linejoin="round"/>
      <rect x="112" y="140" width="76" height="68" rx="10" fill="#F4F0FF" stroke="#DDD6FE" stroke-width="2"/>
      <rect x="212" y="140" width="76" height="68" rx="10" fill="#FAFAFC" stroke="#E5E7EB" stroke-width="2"/>
      <circle cx="150" cy="174" r="16" fill="#6D28F5"/>
      <rect x="228" y="160" width="44" height="8" rx="4" fill="#111827"/>
      <rect x="228" y="178" width="32" height="8" rx="4" fill="#9CA3AF"/>
    `),
  },
  {
    title: 'Isometric Express Delivery',
    slug: 'isometric-express-delivery',
    description: 'Isometric shipping parcel with speed trail lines.',
    categorySlug: 'e-commerce',
    style: IllustrationStyle.ISOMETRIC,
    tags: ['delivery', 'isometric', 'shipping', 'logistics'],
    copiesCount: 86,
    downloadsCount: 39,
    svg: frame(`
      <path d="M210 74L292 114V194L210 234L128 194V114L210 74Z" fill="#FFFFFF" stroke="#111827" stroke-width="3" stroke-linejoin="round"/>
      <path d="M210 74L292 114L210 154L128 114L210 74Z" fill="#F4F0FF" stroke="#111827" stroke-width="3" stroke-linejoin="round"/>
      <path d="M210 154V234" stroke="#111827" stroke-width="3"/>
      <path d="M168 94L250 134" stroke="#6D28F5" stroke-width="8" stroke-linecap="round"/>
      <path d="M68 126H104M58 152H100M76 178H106" stroke="#6D28F5" stroke-width="3.5" stroke-linecap="round"/>
    `),
  },
];
