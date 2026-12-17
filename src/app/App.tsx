import { LEGAL_COPY } from './translations/legal';
import { LanguageContext, usePageTranslation, translate } from './translations/language';
import {
  Fragment,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  ArrowRight,
  Bot,
  Check,
  ChevronDown,
  Globe,
  LayoutDashboard,
  MessageCircle,
  Menu,
  Play,
  Shield,
  Users,
  X,
  Zap,
} from 'lucide-react';
import shotDashboard from '../assets/crm-dashboard.png';
import shotClients from '../assets/crm-clients.png';
import shotChat from '../assets/crm-chat.png';
import shotAiContent from '../assets/crm-ai-content.png';
import heroAscii from '../assets/hero-ascii.txt?raw';
import { useAsciiIntro } from '../lib/useAsciiIntro';
import johnCrmLogo from '../assets/johncrm.svg';
import { prefersReducedMotion, useAsciiTextRipple } from '../lib/useAsciiTextRipple';
import DemoSlotPicker from './components/DemoSlotPicker';
import ProductStory from './components/ProductStory';
import ProductMenu, { PRODUCTS, type ProductSlug } from './components/ProductMenu';
import ProductPage from './components/ProductPage';
import { SERVICES, wording } from './services/catalog';
const ServicePage = lazy(() => import('./services/ServicePage'));
import IndustriesMenu from './components/IndustriesMenu';
import SupportMenu from './components/SupportMenu';
import { INDUSTRIES, type IndustrySlug } from './industries/catalog';
import LegalPageLayout, { type LegalPage } from './components/LegalPageLayout';
import '../styles/product-landing.css';
import WebchatWelcome from './components/WebchatWelcome';
import { MotionLines, MotionPage, Reveal } from './components/SectionMotion';
import {
  detectInitialCurrency,
  lookupVisitorCurrency,
  type CurrencyCode,
} from '../lib/currency';
import {
  BOOKING_TIME_ZONE,
  formatSlotDateTime,
  parseSlotsResponse,
  visitorTimeZone,
} from '../lib/demo-slots';

const heroAsciiWithoutBackgroundDots = heroAscii.replaceAll('.', ' ');
const IndustryPage = lazy(() => import('./components/IndustryPage'));
const DocsPage = lazy(() => import('./docs/DocsPage'));

/* --------------------------------- contact --------------------------------- */

// The `[Demo Request]` subject prefix lets the sales mailbox filter demo requests.
const APP_SIGNUP_URL = 'https://app.johncrm.com/g/login?register=true';
const SALES_CONTACT_EMAIL = 'biz.johncrm@gmail.com';
const SALES_SUBJECT = '[Demo Request] JOHN CRM';

// Google Apps Script web app that runs as biz.johncrm, so it can read that calendar's
// free/busy, add the event and send the email. See integrations/demo-booking/README.md.
// The URL is public by design. VITE_DEMO_BOOKING_URL still overrides it for local testing.
const DEMO_BOOKING_URL =
  import.meta.env.VITE_DEMO_BOOKING_URL ||
  'https://script.google.com/macros/s/AKfycbzZWug-MXuRYmyEhIfNYq0eaT7TaJFtl6ygXskgx5BWObyq3aeHf2wVh54dmla4nr3luQ/exec';

// Web3Forms carries requests when the booking backend can't be reached, which includes
// visitors in mainland China, where Google is blocked. It has no recipient field and
// delivers only to the address that registered the access key, so this key MUST be
// created under biz.johncrm@gmail.com or a sub-address of it, or submissions go
// somewhere nobody reads.
//
// Hardcoded on purpose: Vite inlines VITE_* into the bundle, so a CI secret would
// end up equally readable in the deployed JS. Web3Forms keys are public by design.
// VITE_WEB3FORMS_ACCESS_KEY still overrides it for local testing.
const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const WEB3FORMS_ACCESS_KEY =
  import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || 'a1e730f0-6039-4164-af79-2a33a4bee574';

const SALES_MAILTO = `mailto:${SALES_CONTACT_EMAIL}?subject=${encodeURIComponent(
  SALES_SUBJECT,
)}&body=${encodeURIComponent(
  [
    'Company:',
    'What you want to automate:',
    '',
    'Sent from johncrm.com',
  ].join('\n'),
)}`;

/* ------------------------------- primitives ------------------------------- */

const GRID_BG: React.CSSProperties = {
  backgroundImage:
    'repeating-linear-gradient(0deg, rgba(0,0,0,0.025) 0, rgba(0,0,0,0.025) 1px, transparent 1px, transparent 80px), repeating-linear-gradient(90deg, rgba(0,0,0,0.025) 0, rgba(0,0,0,0.025) 1px, transparent 1px, transparent 80px)',
};

function SectionLabel({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <div
      className={`motion-label font-mono text-[10px] tracking-[0.3em] uppercase ${
        light ? 'text-white/35' : 'text-black/35'
      }`}
    >
      {children}
    </div>
  );
}

function CornerBrackets() {
  const b = 'absolute w-[10px] h-[10px] border-black/40 pointer-events-none';
  return (
    <>
      <span className={`${b} -top-[3px] -left-[3px] border-t border-l`} />
      <span className={`${b} -top-[3px] -right-[3px] border-t border-r`} />
      <span className={`${b} -bottom-[3px] -left-[3px] border-b border-l`} />
      <span className={`${b} -bottom-[3px] -right-[3px] border-b border-r`} />
    </>
  );
}

/* ------------------------------ loading screen ----------------------------- */

const LOAD_STATUS = ['INITIALIZING', 'SYSTEM READY', 'LAUNCHING'];

function LoadingScreen({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState(0);
  const [filled, setFilled] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setFilled(true));
    const t1 = setTimeout(() => setPhase(1), 1200);
    const t2 = setTimeout(() => setPhase(2), 2500);
    const t3 = setTimeout(() => setFading(true), 3200);
    const t4 = setTimeout(onDone, 3700);
    return () => {
      cancelAnimationFrame(raf);
      [t1, t2, t3, t4].forEach(clearTimeout);
    };
  }, [onDone]);

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white transition-opacity duration-500 ${
        fading ? 'opacity-0' : 'opacity-100'
      }`}
      style={GRID_BG}
    >
      <img src={johnCrmLogo} alt="JOHN CRM" className="w-[min(23.125rem,78vw)]" />
      <div className="mt-10 h-px w-40 bg-black/8">
        <div
          className="h-px bg-black transition-all ease-linear"
          style={{ width: filled ? '100%' : '0%', transitionDuration: '1400ms' }}
        />
      </div>
      <div className="mt-4 font-mono text-[9px] tracking-[0.35em] uppercase text-black/25">
        {LOAD_STATUS[phase]}
      </div>
    </div>
  );
}

/* ----------------------------------- nav ----------------------------------- */

type LanguageCode = 'EN' | 'CN' | 'HK';
type HeaderSelectorOption<Code extends string = string> = { code: Code; label: string };

const NAV_LINKS = [
  { key: 'features', href: '#top' },
  // Reviews section is hidden until we have real testimonials.
  // { key: 'clients', href: '#clients' },
  { key: 'pricing', href: '#pricing' },
] as const;

const LANGUAGE_OPTIONS = [
  { code: 'EN', label: 'English' },
  { code: 'CN', label: '简体中文' },
  { code: 'HK', label: '繁體中文' },
] as const satisfies readonly HeaderSelectorOption<LanguageCode>[];

// Compact labels for the mobile drawer's inline language switcher.
const MOBILE_NAV_LANGUAGE_SHORT: Record<LanguageCode, string> = {
  EN: 'EN',
  CN: '简中',
  HK: '繁中',
};

// v1 also saved automatic defaults; v2 stores only deliberate dropdown choices.
const LANGUAGE_PREFERENCE_STORAGE_KEY = 'johncrm:language:v2';

function detectInitialLanguage(): LanguageCode {
  if (typeof window === 'undefined') return 'EN';

  try {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (timeZone) {
      return timeZone === 'Asia/Hong_Kong' || timeZone === 'Hongkong' ? 'HK' : 'EN';
    }
  } catch {
    // Use the browser's explicit region only when timezone detection is unavailable.
  }

  const locales = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const locale of locales) {
    try {
      const region = new Intl.Locale(locale).region;
      if (region) return region === 'HK' ? 'HK' : 'EN';
    } catch {
      // Ignore malformed or unsupported locale values.
    }
  }

  return 'EN';
}

type PricedPlanKey = 'starter' | 'plus' | 'pro' | 'enterprise';
type BillingInterval = 'month' | 'year';
type SelfServePlanPrice = { monthly: number; annual: number; annualMonthly: number };
type PlanPrice = SelfServePlanPrice | { custom: true };
type CurrencyPriceBook = Record<PricedPlanKey, PlanPrice>;

// USD is the exact Stripe billing currency; other currencies are rounded display estimates.
const CURRENCY_PRICING: Record<
  CurrencyCode,
  { symbol: string; prices: CurrencyPriceBook }
> = {
  USD: {
    symbol: '$',
    prices: {
      starter: { monthly: 59, annual: 590, annualMonthly: 49.17 },
      plus: { monthly: 79, annual: 790, annualMonthly: 65.83 },
      pro: { monthly: 479, annual: 4788, annualMonthly: 399 },
      enterprise: { custom: true },
    },
  },
  CNY: {
    symbol: '¥',
    prices: {
      starter: { monthly: 425, annual: 4250, annualMonthly: 354.17 },
      plus: { monthly: 570, annual: 5700, annualMonthly: 475.00 },
      pro: { monthly: 3450, annual: 34560, annualMonthly: 2880 },
      enterprise: { custom: true },
    },
  },
  HKD: {
    symbol: 'HK$',
    prices: {
      starter: { monthly: 460, annual: 4600, annualMonthly: 383.33 },
      plus: { monthly: 620, annual: 6200, annualMonthly: 516.67 },
      pro: { monthly: 3750, annual: 37440, annualMonthly: 3120 },
      enterprise: { custom: true },
    },
  },
  EUR: {
    symbol: '€',
    prices: {
      starter: { monthly: 54, annual: 540, annualMonthly: 45.00 },
      plus: { monthly: 73, annual: 730, annualMonthly: 60.83 },
      pro: { monthly: 440, annual: 4416, annualMonthly: 368 },
      enterprise: { custom: true },
    },
  },
  AUD: {
    symbol: 'A$',
    prices: {
      starter: { monthly: 90, annual: 900, annualMonthly: 75.00 },
      plus: { monthly: 120, annual: 1200, annualMonthly: 100.00 },
      pro: { monthly: 730, annual: 7296, annualMonthly: 608 },
      enterprise: { custom: true },
    },
  },
  CAD: {
    symbol: 'C$',
    prices: {
      starter: { monthly: 82, annual: 820, annualMonthly: 68.33 },
      plus: { monthly: 110, annual: 1100, annualMonthly: 91.67 },
      pro: { monthly: 660, annual: 6600, annualMonthly: 550 },
      enterprise: { custom: true },
    },
  },
};

function formatCurrencyPrice(currency: CurrencyCode, price: number) {
  const formatted =
    price % 1 === 0
      ? price.toLocaleString('en-US')
      : price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${CURRENCY_PRICING[currency].symbol}${formatted}`;
}

type ContactFormField = { id: 'name' | 'company' | 'email'; label: string; placeholder: string };

type SiteCopy = {
  selectors: { language: string };
  navigation: Record<(typeof NAV_LINKS)[number]['key'], string>;
  actions: { contactSales: string; login: string };
  hero: {
    title: readonly string[];
    description: string;
    primaryAction: string;
    secondaryAction: string;
    supportNote: string;
  };
  features: {
    label: string;
    heading: readonly string[];
    items: readonly { title: string; body: string }[];
  };
  poster: {
    kicker: string;
    heading: readonly string[];
    body: string;
    cta: string;
  };
  pricing: {
    label: string;
    heading: readonly string[];
    mostPopular: string;
    perMonth: string;
    billingPeriodLabel: string;
    monthlyToggle: string;
    annualToggle: string;
    billedMonthly: string;
    billedAnnually: string;
    customPrice: string;
    enterpriseNote: string;
    channelNote: string;
    plans: readonly {
      name: string;
      priceKey: PricedPlanKey;
      blurb: string;
      features: readonly string[];
      tokenNote: string;
      ctaLabel: string;
      ctaHref: string;
      inverted?: boolean;
    }[];
  };
  contact: {
    label: string;
    heading: readonly string[];
    intro: string;
    info: readonly { label: string; value: string }[];
    form: {
      fields: readonly ContactFormField[];
      message: string;
      messagePlaceholder: string;
      slotLabel: string;
      slotDate: string;
      slotTime: string;
      slotLoading: string;
      slotZoneNote: string;
      slotHkt: string;
      slotPlaceholder: string;
      slotDialogTitle: string;
      slotConfirm: string;
      slotClose: string;
      slotRequired: string;
      slotTaken: string;
      fallbackLabel: string;
      fallbackPlaceholder: string;
      fallbackNote: string;
      slotRetry: string;
      submit: string;
      sending: string;
      sentTitle: string;
      sentBody: string;
      sentBooked: string;
      errorBefore: string;
      errorAfter: string;
      privacyBefore: string;
      privacyLink: string;
    };
  };
  footer: {
    links: readonly { label: string; ariaLabel: string }[];
  };
};

const SITE_COPY: Record<LanguageCode, SiteCopy> = {
  EN: {
    selectors: { language: 'Language' },
    navigation: { features: 'Product', pricing: 'Pricing' },
    actions: { contactSales: 'Contact Sales', login: 'Login' },
    hero: {
      title: ['THE', 'Assistant', 'That Never', 'Sleeps'],
      description:
        '#1 AI Agent Platform for Automating messages. Manage your site, WhatsApp, Messenger and more in one place.',
      primaryAction: 'Get Started',
      secondaryAction: 'Watch Demo',
      supportNote: 'Set up for free. Subscribe when you’re ready.',
    },
    features: {
      label: '01 Capabilities',
      heading: ['Built for', 'Performance'],
      items: [
        {
          title: 'AI Powered Outreach',
          body: 'AI drafts replies grounded in your own knowledge base, and your team approves them in a review queue. Turn full auto reply on or off for each conversation.',
        },
        {
          title: 'Human Handoff',
          body: 'AI pauses when a customer makes a legal threat, and flags complaints and requests for a person so your staff can step in.',
        },
        {
          title: 'Team Alignment',
          body: 'Assign clients to teammates one by one, by round robin, or by even load, and notify staff when a conversation needs them.',
        },
        {
          title: 'Enterprise Security',
          body: 'Role based access, custom access groups, and an audit log of member and group changes. Messages with blacklisted phrases are blocked before they send from the inbox.',
        },
        {
          title: 'Multi Channel Reach',
          body: 'WhatsApp, WhatsApp Business, Messenger and web chat, with Instagram on request, every conversation in one workspace, answered in the client’s language, including English, Cantonese, and Mandarin.',
        },
        {
          title: 'Automations',
          body: 'Write automations in plain language, then simulate them before they go live.',
        },
      ],
    },
    poster: {
      kicker: 'Smarter Service. More Human.',
      heading: ['Close More.', 'Work Less.', 'Grow Fast.'],
      body: 'Automated customer service that still feels human. AI handles routine conversations while your team stays close to every customer.',
      cta: 'Contact Sales',
    },
    pricing: {
      label: 'Pricing',
      heading: ['Transparent', 'Pricing'],
      mostPopular: 'Recommended',
      perMonth: '/ month',
      billingPeriodLabel: 'Billing period',
      monthlyToggle: 'Monthly',
      annualToggle: 'Annual',
      billedMonthly: 'Billed monthly · No setup fee',
      billedAnnually: 'Billed {amount} / year · No setup fee',
      customPrice: 'Custom',
      enterpriseNote: 'Scoped by project requirements, milestone-based acceptance',
      channelNote:
        'Set up for free. Subscribe to activate AI, messaging and live tools. Self-serve plans are billed in USD via Stripe. Local prices are estimates. Enterprise contracts are managed by our team.',
      plans: [
        {
          name: 'STARTER',
          priceKey: 'starter',
          blurb: 'For a solo business answering customer questions.',
          features: [
            'WhatsApp Business',
            'Multilingual AI replies',
            'Knowledge Base for notes, documents and website links',
            '1 seat and 1 GB of storage',
          ],
          tokenNote: '2,500 AI credits each month',
          ctaLabel: 'Set up for free',
          ctaHref: APP_SIGNUP_URL,
        },
        {
          name: 'PLUS',
          priceKey: 'plus',
          blurb: 'For small teams, holiday rentals and restaurants.',
          features: [
            'Everything in Starter',
            'WebChat for your website',
            'Choose Standard or Airbnb',
            'Manage homes, guest guides and a stay calendar',
            'Up to 5 team seats & 2 GB workspace storage',
          ],
          tokenNote: '10,000 shared AI credits each month',
          ctaLabel: 'Set up for free',
          ctaHref: APP_SIGNUP_URL,
          inverted: true,
        },
        {
          name: 'PRO',
          priceKey: 'pro',
          blurb: 'For growing teams automating customer service across every messaging channel.',
          features: [
            'Everything in PLUS',
            'All messaging channels: WhatsApp Business API, Messenger, Instagram & WebChat',
            'John Support AI assistant for your team',
            'Basic automations & workspace calendar',
            'Human handoff: AI pauses on legal threats and flags complaints',
            'Understands voice notes and images',
            'Up to 25 team seats & 4 GB workspace storage',
          ],
          tokenNote: '50,000 shared AI credits each month',
          ctaLabel: 'Set up for free',
          ctaHref: APP_SIGNUP_URL,
        },
        {
          name: 'Enterprise',
          priceKey: 'enterprise',
          blurb: 'For organizations with custom integrations, modules, security, and scale requirements.',
          features: [
            'Everything in PRO',
            'Users directory & customer profiles',
            'Connect your existing custom API endpoints',
            'Coupon campaigns: set up and send coupons to your customers',
            'Custom modules & skills built around your business',
            'Kitchen orders and displays in Australia and Hong Kong',
            'Phone voice AI & internal Workspace Chat',
            'Role-based access, custom groups, identity verification & audit logs',
            'Custom storage quota, seats, private cloud deployment & NDA',
          ],
          tokenNote: 'Custom token limits, storage, and seats tailored to your project.',
          ctaLabel: 'Contact Sales',
          ctaHref: '#contact',
        },
      ],
    },
    contact: {
      label: 'Contact',
      heading: ['Let’s', 'Talk', 'Revenue'],
      intro:
        'Tell us about your team and we’ll show you exactly how JOHN CRM fits your pipeline. No slide decks, just a live walkthrough on your own data.',
      info: [
        { label: 'Response Time', value: '< 2 hours' },
        { label: 'Demo Duration', value: '30 minutes' },
        { label: 'Setup Time', value: 'Same day' },
      ],
      form: {
        fields: [
          { id: 'name', label: 'Full Name', placeholder: 'Jane Analyst' },
          { id: 'company', label: 'Company', placeholder: 'Acme Industries' },
          { id: 'email', label: 'Work Email', placeholder: 'jane@acme.com' },
        ],
        message: 'Message (Optional)',
        messagePlaceholder: 'What does your current pipeline look like?',
        slotLabel: 'Pick a Time',
        slotDate: 'Date',
        slotTime: 'Time',
        slotLoading: 'Loading available times…',
        slotZoneNote: 'Times shown in {timeZone}.',
        slotHkt: 'HKT',
        slotPlaceholder: 'Choose a date and time',
        slotDialogTitle: 'Pick a time',
        slotConfirm: 'Confirm',
        slotClose: 'Close',
        slotRequired: 'Please pick a time for your demo.',
        slotTaken: 'That time was just taken. Please pick another.',
        fallbackLabel: 'Preferred Time (Optional)',
        fallbackPlaceholder: 'Tuesday afternoon, Hong Kong time',
        fallbackNote: 'Online booking isn’t available right now. Tell us when suits you and we’ll confirm by email.',
        slotRetry: 'Try again',
        submit: 'Book a Demo',
        sending: 'Sending…',
        sentTitle: 'Received',
        sentBody: 'We’ll email you to confirm a time, within two hours during business days.',
        sentBooked:
          'Your demo is booked for {slot}. A calendar invite with the Google Meet link is on its way to your inbox.',
        errorBefore: 'We couldn’t send that. Try again, or email us directly at ',
        errorAfter: '.',
        privacyBefore: 'By submitting you agree to our ',
        privacyLink: 'privacy policy',
      },
    },
    footer: {
      links: [
        { label: 'Privacy', ariaLabel: 'Privacy Policy' },
        { label: 'Terms', ariaLabel: 'Terms of Service' },
        { label: 'Documentation', ariaLabel: 'Documentation' },
      ],
    },
  },
  CN: {
    selectors: { language: '语言' },
    navigation: { features: '产品', pricing: '定价' },
    actions: { contactSales: '联系销售', login: '登录' },
    hero: {
      title: ['永不休眠的', '智能助手'],
      description: '领先的 AI 智能助手平台，自动处理消息。在一个地方管理您的网站、WhatsApp、Messenger 等渠道。',
      primaryAction: '立即开始',
      secondaryAction: '观看演示',
      supportNote: '免费设置工作区，准备好后再订阅。',
    },
    features: {
      label: '01 核心能力',
      heading: ['为效能', '而生'],
      items: [
        {
          title: 'AI 智能外联',
          body: 'AI 基于您自己的知识库起草回复，由团队在审批队列中批准后发送。可按对话开启或关闭全自动回复。',
        },
        {
          title: '人工交接',
          body: 'AI 遇到客户的法律威胁即暂停，并标记投诉与转人工请求，方便员工及时接手。',
        },
        {
          title: '团队协同',
          body: '将客户逐一分配给团队成员，或按轮流、平均负载方式批量分配；当对话需要人工处理时，系统会通知员工。',
        },
        {
          title: '企业级安全',
          body: '基于角色的权限、自定义访问群组，以及成员与群组变更的审计日志。含违禁词句的消息在从收件箱发送前即被拦截。',
        },
        {
          title: '全渠道触达',
          body: 'WhatsApp、WhatsApp Business、Messenger 与网页聊天（Instagram 可按需开通），所有对话汇聚于同一个工作空间，并以客户的语言（包括英语、粤语和普通话）回复。',
        },
        {
          title: '自动化流程',
          body: '用日常语言编写自动化流程，上线前可模拟运行。',
        },
      ],
    },
    poster: {
      kicker: '更智能的服务，更人性化的体验',
      heading: ['成交更多。', '工作更少。', '增长更快。'],
      body: '自动化的客户服务依然保持人情味。AI 处理日常对话，让您的团队与每位客户保持紧密联系。',
      cta: '联系销售',
    },
    pricing: {
      label: '定价',
      heading: ['透明', '定价'],
      mostPopular: '推荐',
      perMonth: '/ 月',
      billingPeriodLabel: '计费周期',
      monthlyToggle: '按月付',
      annualToggle: '按年付',
      billedMonthly: '按月计费 · 免设置费',
      billedAnnually: '按年计费 {amount} / 年 · 免设置费',
      customPrice: '定制报价',
      enterpriseNote: '按项目需求报价，按里程碑验收',
      channelNote:
        '免费设置工作区，订阅后即可启用 AI、消息和实际业务功能。自助套餐通过 Stripe 以美元结算，本地货币价格仅供参考。企业合同由专人管理。',
      plans: [
        {
          name: 'STARTER',
          priceKey: 'starter',
          blurb: '适合独立经营、亲自回复客户的商家。',
          features: [
            'WhatsApp Business',
            '多语言 AI 回复',
            '使用笔记、文档和网站链接建立知识库',
            '1 个席位与 1 GB 存储空间',
          ],
          tokenNote: '每月 2,500 点 AI 额度',
          ctaLabel: '免费设置',
          ctaHref: APP_SIGNUP_URL,
        },
        {
          name: 'PLUS',
          priceKey: 'plus',
          blurb: '适合小型团队、民宿和餐厅。',
          features: [
            '包含 Starter 全部功能',
            '网站在线聊天（WebChat）',
            '可选标准或 Airbnb 民宿工作区',
            '管理房源、入住指南与住宿日历',
            '最多 5 个团队席位与 2 GB 工作区存储空间',
          ],
          tokenNote: '每月 10,000 点共享 AI 额度',
          ctaLabel: '免费设置',
          ctaHref: APP_SIGNUP_URL,
          inverted: true,
        },
        {
          name: 'PRO',
          priceKey: 'pro',
          blurb: '适合在全消息渠道自动化客户服务的成长型团队。',
          features: [
            '包含 PLUS 全部功能',
            '全消息渠道：WhatsApp Business API、Messenger、Instagram 与 WebChat',
            'John Support 内部员工 AI 助手',
            '基础自动化流程与工作日历',
            '人工交接：AI 遇法律威胁即暂停，并标记投诉',
            '听懂语音消息，看懂图片',
            '最多 25 个团队席位与 4 GB 工作区存储空间',
          ],
          tokenNote: '每月 50,000 点共享 AI 额度',
          ctaLabel: '免费设置',
          ctaHref: APP_SIGNUP_URL,
        },
        {
          name: '企业版',
          priceKey: 'enterprise',
          blurb: '为有自定义集成、模块定制、安全合规与规模化需求的组织而设。',
          features: [
            '包含 PRO 全部功能',
            '用户目录与客户档案管理',
            '连接您现有的自定义 API 端点',
            '优惠券活动：协助您设置并向客户发送优惠券',
            '为您的业务量身定制模块与技能',
            '澳大利亚和香港提供厨房订单和显示屏服务',
            '电话语音 AI 与内部团队聊天',
            '基于角色的权限、自定义群组、身份验证与审计日志',
            '自定义存储空间、席位、私有云部署与保密协议',
          ],
          tokenNote: '按项目需求自定义 Token 额度、存储与席位。',
          ctaLabel: '联系销售',
          ctaHref: '#contact',
        },
      ],
    },
    contact: {
      label: '联系',
      heading: ['让我们', '谈谈业绩'],
      intro:
        '告诉我们您的团队情况，我们将展示 JOHN CRM 如何契合您的销售流程。没有幻灯片，只用您自己的数据做实时演示。',
      info: [
        { label: '响应时间', value: '2 小时内' },
        { label: '演示时长', value: '30 分钟' },
        { label: '部署时间', value: '当天完成' },
      ],
      form: {
        fields: [
          { id: 'name', label: '姓名', placeholder: '张大明' },
          { id: 'company', label: '公司名称', placeholder: '示例科技有限公司' },
          { id: 'email', label: '工作邮箱', placeholder: 'zhang@company.com' },
        ],
        message: '留言（可选）',
        messagePlaceholder: '您目前的销售管道是什么样的？',
        slotLabel: '选择时间',
        slotDate: '日期',
        slotTime: '时间',
        slotLoading: '正在加载可预约时间…',
        slotZoneNote: '时间以 {timeZone} 显示。',
        slotHkt: '香港时间',
        slotPlaceholder: '选择日期和时间',
        slotDialogTitle: '选择时间',
        slotConfirm: '确认',
        slotClose: '关闭',
        slotRequired: '请选择演示时间。',
        slotTaken: '该时间刚被预约，请选择其他时间。',
        fallbackLabel: '期望时间（可选）',
        fallbackPlaceholder: '例如：周二下午（香港时间）',
        fallbackNote: '在线预约暂不可用。请告诉我们您方便的时间，我们会通过邮件确认。',
        slotRetry: '重试',
        submit: '预约演示',
        sending: '发送中…',
        sentTitle: '已收到',
        sentBody: '我们将在工作日 2 小时内通过邮件与您确认时间。',
        sentBooked: '您的演示已预约在 {slot}。包含 Google Meet 链接的日历邀请即将发送至您的邮箱。',
        errorBefore: '发送失败，请重试，或直接发邮件至 ',
        errorAfter: '。',
        privacyBefore: '提交即表示您同意我们的',
        privacyLink: '隐私政策',
      },
    },
    footer: {
      links: [
        { label: '隐私', ariaLabel: '隐私政策' },
        { label: '条款', ariaLabel: '服务条款' },
        { label: '文档', ariaLabel: '文档' },
      ],
    },
  },
  HK: {
    selectors: { language: '語言' },
    navigation: { features: '產品', pricing: '定價' },
    actions: { contactSales: '聯絡銷售', login: '登入' },
    hero: {
      title: ['永不休眠的', '智慧助手'],
      description: '領先的 AI 智慧助手平台，自動處理訊息。在一個地方管理您的網站、WhatsApp、Messenger 等渠道。',
      primaryAction: '立即開始',
      secondaryAction: '觀看示範',
      supportNote: '免費設定工作區，準備好後再訂閱。',
    },
    features: {
      label: '01 核心能力',
      heading: ['為效能', '而生'],
      items: [
        {
          title: 'AI 智能外聯',
          body: 'AI 基於您自己的知識庫起草回覆，由團隊在審批隊列中批准後發送。可按對話開啟或關閉全自動回覆。',
        },
        {
          title: '人手交接',
          body: 'AI 遇到客戶的法律威脅即暫停，並標記投訴與轉人手要求，方便員工及時接手。',
        },
        {
          title: '團隊協同',
          body: '將客戶逐一分配給團隊成員，或按輪流、平均負載方式批量分配；當對話需要人手處理時，系統會通知員工。',
        },
        {
          title: '企業級安全',
          body: '基於角色的權限、自訂存取群組，以及成員與群組變更的審計記錄。含違禁詞句的訊息在從收件箱發送前即被攔截。',
        },
        {
          title: '全渠道觸達',
          body: 'WhatsApp、WhatsApp Business、Messenger 與網頁聊天（Instagram 可按需開通），所有對話匯聚於同一個工作空間，並以客戶的語言（包括英語、粵語和普通話）回覆。',
        },
        {
          title: '自動化流程',
          body: '用日常語言編寫自動化流程，上線前可模擬運行。',
        },
      ],
    },
    poster: {
      kicker: '更智能的服務，更人性化的體驗',
      heading: ['成交更多。', '工作更少。', '增長更快。'],
      body: '自動化的客戶服務依然保持人情味。AI 處理日常對話，讓您的團隊與每位客戶保持緊密聯繫。',
      cta: '聯絡銷售',
    },
    pricing: {
      label: '定價',
      heading: ['透明', '定價'],
      mostPopular: '推薦',
      perMonth: '/ 月',
      billingPeriodLabel: '計費週期',
      monthlyToggle: '按月付',
      annualToggle: '按年付',
      billedMonthly: '按月計費 · 免設定費',
      billedAnnually: '按年計費 {amount} / 年 · 免設定費',
      customPrice: '自訂報價',
      enterpriseNote: '按項目需求報價，按里程碑驗收',
      channelNote:
        '免費設定工作區，訂閱後即可啟用 AI、訊息及實際業務功能。自助計劃透過 Stripe 以美元結算，本地貨幣價格僅供參考。企業合約由專人管理。',
      plans: [
        {
          name: 'STARTER',
          priceKey: 'starter',
          blurb: '適合獨立經營、親自回覆客戶的商戶。',
          features: [
            'WhatsApp Business',
            '多語言 AI 回覆',
            '使用筆記、文件及網站連結建立知識庫',
            '1 個席位及 1 GB 儲存空間',
          ],
          tokenNote: '每月 2,500 點 AI 額度',
          ctaLabel: '免費設定',
          ctaHref: APP_SIGNUP_URL,
        },
        {
          name: 'PLUS',
          priceKey: 'plus',
          blurb: '適合小型團隊、民宿及餐廳。',
          features: [
            '包含 Starter 全部功能',
            '網站即時聊天（WebChat）',
            '可選標準或 Airbnb 民宿工作區',
            '管理房源、入住指南及住宿日曆',
            '最多 5 個團隊席位與 2 GB 工作區儲存空間',
          ],
          tokenNote: '每月 10,000 點共用 AI 額度',
          ctaLabel: '免費設定',
          ctaHref: APP_SIGNUP_URL,
          inverted: true,
        },
        {
          name: 'PRO',
          priceKey: 'pro',
          blurb: '適合在全訊息渠道自動化客戶服務的成長型團隊。',
          features: [
            '包含 PLUS 全部功能',
            '全訊息渠道：WhatsApp Business API、Messenger、Instagram 與 WebChat',
            'John Support 內部員工 AI 助手',
            '基礎自動化流程與工作日曆',
            '人手交接：AI 遇法律威脅即暫停，並標記投訴',
            '聽懂語音訊息，看懂圖片',
            '最多 25 個團隊席位與 4 GB 工作區儲存空間',
          ],
          tokenNote: '每月 50,000 點共用 AI 額度',
          ctaLabel: '免費設定',
          ctaHref: APP_SIGNUP_URL,
        },
        {
          name: '企業版',
          priceKey: 'enterprise',
          blurb: '為有自訂整合、模組訂造、安全合規與規模化需求的組織而設。',
          features: [
            '包含 PRO 全部功能',
            '用戶目錄與客戶檔案管理',
            '連接您現有的自訂 API 端點',
            '優惠券活動：協助您設定並向客戶發送優惠券',
            '為您的業務度身訂造模組與技能',
            '澳洲及香港提供廚房訂單及顯示屏服務',
            '電話語音 AI 與內部團隊聊天',
            '基於角色的權限、自訂群組、身份驗證與審計記錄',
            '自訂儲存空間、席位、私有雲部署與保密協議',
          ],
          tokenNote: '按項目需求自訂 Token 額度、儲存空間與席位。',
          ctaLabel: '聯絡銷售',
          ctaHref: '#contact',
        },
      ],
    },
    contact: {
      label: '聯繫',
      heading: ['讓我們', '談談業績'],
      intro:
        '告訴我們您的團隊情況，我們將展示 JOHN CRM 如何契合您的銷售流程。沒有投影片，只用您自己的數據做實時示範。',
      info: [
        { label: '回應時間', value: '2 小時內' },
        { label: '示範時長', value: '30 分鐘' },
        { label: '部署時間', value: '當天完成' },
      ],
      form: {
        fields: [
          { id: 'name', label: '姓名', placeholder: '張大明' },
          { id: 'company', label: '公司名稱', placeholder: '示例科技有限公司' },
          { id: 'email', label: '工作電郵', placeholder: 'cheung@company.com' },
        ],
        message: '留言（可選）',
        messagePlaceholder: '您目前的銷售管道是怎樣的？',
        slotLabel: '選擇時間',
        slotDate: '日期',
        slotTime: '時間',
        slotLoading: '正在載入可預約時間…',
        slotZoneNote: '時間以 {timeZone} 顯示。',
        slotHkt: '香港時間',
        slotPlaceholder: '選擇日期和時間',
        slotDialogTitle: '選擇時間',
        slotConfirm: '確認',
        slotClose: '關閉',
        slotRequired: '請選擇示範時間。',
        slotTaken: '該時間剛被預約，請選擇其他時間。',
        fallbackLabel: '期望時間（可選）',
        fallbackPlaceholder: '例如：星期二下午（香港時間）',
        fallbackNote: '網上預約暫時未能使用。請告訴我們您方便的時間，我們會以電郵確認。',
        slotRetry: '重試',
        submit: '預約示範',
        sending: '發送中…',
        sentTitle: '已收到',
        sentBody: '我們將在工作日 2 小時內以電郵與您確認時間。',
        sentBooked: '您的示範已預約在 {slot}。包含 Google Meet 連結的日曆邀請即將發送至您的郵箱。',
        errorBefore: '發送失敗，請重試，或直接發電郵至 ',
        errorAfter: '。',
        privacyBefore: '提交即表示您同意我們的',
        privacyLink: '私隱政策',
      },
    },
    footer: {
      links: [
        { label: '私隱', ariaLabel: '私隱政策' },
        { label: '條款', ariaLabel: '服務條款' },
        { label: '文件', ariaLabel: '文件' },
      ],
    },
  },
};

function HeaderSelector<Code extends string>({
  id,
  label,
  icon,
  options,
  value,
  onChange,
  fullWidth = false,
  ariaLabel,
}: {
  id: string;
  label: string;
  icon?: ReactNode;
  options: readonly HeaderSelectorOption<Code>[];
  value: Code;
  onChange: (option: Code) => void;
  fullWidth?: boolean;
  ariaLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open]);

  const openMenu = (initialIndex?: number) => {
    const selectedIndex = options.findIndex((option) => option.code === value);
    setActiveIndex(initialIndex ?? (selectedIndex === -1 ? 0 : selectedIndex));
    setOpen(true);
  };

  const selectOption = (option: Code) => {
    onChange(option);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const selectedOption = options.find((option) => option.code === value) ?? options[0];

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Escape') {
      setOpen(false);
      return;
    }

    if (!open && ['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault();
      openMenu(event.key === 'ArrowUp' ? options.length - 1 : undefined);
      return;
    }

    if (!open) return;

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) =>
        event.key === 'ArrowDown'
          ? (index + 1) % options.length
          : (index - 1 + options.length) % options.length,
      );
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      setActiveIndex(event.key === 'Home' ? 0 : options.length - 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      selectOption(options[activeIndex].code);
    }
  };

  return (
    <div ref={wrapperRef} className={`header-selector relative ${fullWidth ? 'header-selector--full w-full' : 'shrink-0'}`}>
      <button
        ref={triggerRef}
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={`${id}-options`}
        aria-haspopup="menu"
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={handleKeyDown}
        className={`header-selector__trigger ${
          fullWidth ? 'w-full justify-between text-left' : 'gap-2'
        }`}
      >
        {icon}
        <span>{fullWidth ? `${label}: ${selectedOption.code}` : selectedOption.code}</span>
        <ChevronDown
          size={13}
          strokeWidth={1.5}
          className={`header-selector__chevron shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>
      {open && (
        <div
          id={`${id}-options`}
          role="menu"
          aria-label={label}
          className={`header-selector__menu absolute left-1/2 -translate-x-1/2 ${
            fullWidth ? 'w-full' : 'min-w-[10.5rem]'
          }`}
        >
          {options.map((option, index) => {
            const selected = option.code === value;
            const active = index === activeIndex;
            return (
              <button
                key={option.code}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => selectOption(option.code)}
                data-active={active}
                className="header-selector__option"
              >
                {option.label === option.code ? option.code : `${option.code} ${option.label}`}
                <Check size={14} strokeWidth={2} className="header-selector__check" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Nav({
  language,
  onLanguageChange,
  productPage = false,
}: {
  language: LanguageCode;
  onLanguageChange: (language: LanguageCode) => void;
  productPage?: boolean;
}) {
  const [scrolled, setScrolled] = useState(false);
  // `open` is the logical state; `rendered` keeps the drawer mounted while the
  // exit animation plays; `shown` drives the enter/exit transitions.
  const [open, setOpen] = useState(false);
  const [rendered, setRendered] = useState(false);
  const [shown, setShown] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const backdropRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const dragRef = useRef({
    pointerId: -1,
    active: false,
    locked: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastT: 0,
    velocity: 0,
    dx: 0,
  });
  const suppressClick = useRef(false);
  const copy = SITE_COPY[language];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = rendered ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [rendered]);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const openMenu = () => {
    clearTimeout(closeTimer.current);
    setOpen(true);
    setRendered(true);
    // Wait two frames so the drawer paints off-screen before the slide-in transition starts.
    requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
  };

  const closeMenu = useCallback(() => {
    setOpen(false);
    setShown(false);
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setRendered(false), 340);
    menuTriggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia('(min-width: 900px)');
    const onDesktop = () => {
      if (desktop.matches) { closeMenu(); setRendered(false); }
    };
    desktop.addEventListener('change', onDesktop);
    const frame = requestAnimationFrame(() => drawerRef.current?.querySelector<HTMLButtonElement>('button')?.focus());
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMenu();
      if (event.key === 'Tab') {
        const controls = [menuTriggerRef.current, ...Array.from(drawerRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? [])]
          .filter((element): element is HTMLElement => Boolean(element && element.getClientRects().length));
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => { cancelAnimationFrame(frame); desktop.removeEventListener('change', onDesktop); window.removeEventListener('keydown', onKeyDown); };
  }, [open, closeMenu]);

  const releaseDrawer = (commit: boolean) => {
    const drag = dragRef.current;
    const drawer = drawerRef.current;
    const backdrop = backdropRef.current;
    if (!drag.active) return;
    drag.active = false;
    if (!drawer || !drag.locked) {
      drag.locked = false;
      return;
    }
    const dx = drag.dx;
    const width = drawer.offsetWidth || 1;
    const flick = drag.velocity > 0.45 && dx > 24;
    drag.locked = false;
    drag.dx = 0;
    drawer.style.transition = '';
    drawer.style.transform = '';
    if (backdrop) {
      backdrop.style.transition = '';
      backdrop.style.opacity = '';
    }
    if (commit && (dx > width * 0.3 || dx > 72 || flick)) closeMenu();
  };

  const onDrawerPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse') return;
    const drag = dragRef.current;
    drag.active = true;
    drag.locked = false;
    drag.pointerId = event.pointerId;
    drag.startX = event.clientX;
    drag.startY = event.clientY;
    drag.lastX = event.clientX;
    drag.lastT = performance.now();
    drag.velocity = 0;
    drag.dx = 0;
  };

  const onDrawerPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.active || event.pointerId !== drag.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.locked) {
      const adx = Math.abs(dx);
      const ady = Math.abs(dy);
      if (adx < 10 && ady < 10) return;
      if (adx <= ady) {
        // Vertical intent: let the drawer's content scroll instead.
        drag.active = false;
        return;
      }
      drag.locked = true;
      try {
        drawerRef.current?.setPointerCapture(event.pointerId);
      } catch {
        // Some browsers reject capture for synthetic or unsupported pointers.
      }
    }
    const drawer = drawerRef.current;
    if (!drawer) return;
    const now = performance.now();
    const dt = now - drag.lastT;
    if (dt > 0) drag.velocity = (event.clientX - drag.lastX) / dt;
    drag.lastX = event.clientX;
    drag.lastT = now;
    const pulled = Math.max(0, dx);
    const width = drawer.offsetWidth || 1;
    // Rubber-band past the fully-open position so the drag feels physical.
    const visual = pulled > width ? width + (pulled - width) * 0.15 : pulled;
    drag.dx = pulled;
    drawer.style.transition = 'none';
    drawer.style.transform = `translateX(${visual}px)`;
    const backdrop = backdropRef.current;
    if (backdrop) {
      backdrop.style.transition = 'none';
      backdrop.style.opacity = String(Math.max(0, 1 - pulled / width));
    }
  };

  const onDrawerPointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerId !== dragRef.current.pointerId) return;
    if (dragRef.current.locked && dragRef.current.dx > 8) suppressClick.current = true;
    releaseDrawer(true);
  };

  const onDrawerPointerCancel = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerId !== dragRef.current.pointerId) return;
    releaseDrawer(false);
  };

  const onDrawerClickCapture = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!suppressClick.current) return;
    suppressClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <header
      className="site-header"
      data-floating={scrolled && !rendered}
      data-menu-open={rendered}
    >
      <div className="relative z-10 mx-auto flex h-full max-w-[85rem] items-center justify-between px-6 lg:px-10">
        <a href={productPage ? '/#top' : '#top'} className="flex items-center" aria-label="JOHN CRM home">
          <img src={johnCrmLogo} alt="JOHN CRM" className="h-5 w-auto shrink-0" />
        </a>

        <nav className="hidden items-center gap-10 md:flex">
          <ProductMenu language={language} />
          <IndustriesMenu language={language} />
          <SupportMenu language={language} home={!productPage} />
          {NAV_LINKS.filter((l) => l.key !== 'features').map((l) => (
            <a
              key={l.key}
              href={productPage ? `/${l.href}` : l.href}
              className="font-mono text-[11px] tracking-[0.25em] uppercase text-black/45 transition-colors hover:text-black"
            >
              {copy.navigation[l.key]}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-6 md:flex">
          <HeaderSelector
            id="language"
            label={copy.selectors.language}
            ariaLabel={copy.selectors.language}
            options={LANGUAGE_OPTIONS}
            value={language}
            onChange={onLanguageChange}
          />
          <a
            href="https://app.johncrm.com/"
            className="font-mono text-[11px] tracking-[0.25em] uppercase text-black/60 transition-colors hover:text-black"
          >
            {copy.actions.login}
          </a>
          <a
            href={productPage ? '/#contact' : '#contact'}
            className="site-action"
          >
            {copy.actions.contactSales}
          </a>
        </div>

        <button
          ref={menuTriggerRef}
          className="mobile-nav-toggle md:hidden"
          onClick={() => (open ? closeMenu() : openMenu())}
          aria-label={language === 'EN' ? open ? 'Close menu' : 'Open menu' : language === 'CN' ? open ? '关闭菜单' : '打开菜单' : open ? '關閉選單' : '開啟選單'}
          aria-expanded={open}
          aria-controls="mobile-navigation"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {rendered && (
        <>
          <div
            id="mobile-navigation-backdrop"
            ref={backdropRef}
            aria-hidden="true"
            data-open={shown}
            onClick={closeMenu}
            className="mobile-nav-backdrop fixed inset-x-0 bottom-0 top-16 z-0 bg-black/25 md:hidden"
          />
          <div
            id="mobile-navigation"
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label={language === 'EN' ? 'Menu' : language === 'CN' ? '菜单' : '選單'}
            data-open={shown}
            onPointerDown={onDrawerPointerDown}
            onPointerMove={onDrawerPointerMove}
            onPointerUp={onDrawerPointerEnd}
            onPointerCancel={onDrawerPointerCancel}
            onClickCapture={onDrawerClickCapture}
            className="mobile-nav-drawer absolute right-0 top-16 z-10 h-[calc(100dvh-4rem)] w-[min(21rem,88vw)] overflow-y-auto overscroll-contain border-l border-black/8 bg-white md:hidden"
          >
            <div className="flex flex-col px-6 py-6">
              <div
                className="mobile-nav-item mobile-nav-languages"
                style={{ '--i': 0 } as React.CSSProperties}
                role="group"
                aria-label={copy.selectors.language}
              >
                {LANGUAGE_OPTIONS.map((option, index) => (
                  <Fragment key={option.code}>
                    {index > 0 && <span className="mobile-nav-language__divider" aria-hidden="true" />}
                    <button
                      type="button"
                      onClick={() => onLanguageChange(option.code)}
                      aria-pressed={language === option.code}
                      data-active={language === option.code}
                      className="mobile-nav-language__button"
                    >
                      {MOBILE_NAV_LANGUAGE_SHORT[option.code]}
                    </button>
                  </Fragment>
                ))}
              </div>
              <div className="mobile-nav-item" style={{ '--i': 1 } as React.CSSProperties}>
                <ProductMenu language={language} mobile onNavigate={closeMenu} />
              </div>
              <div className="mobile-nav-item" style={{ '--i': 2 } as React.CSSProperties}>
                <IndustriesMenu language={language} mobile onNavigate={closeMenu} />
              </div>
              <div className="mobile-nav-item" style={{ '--i': 3 } as React.CSSProperties}>
                <SupportMenu language={language} home={!productPage} mobile onNavigate={closeMenu} />
              </div>
              {NAV_LINKS.filter((l) => l.key !== 'features').map((l, index) => (
                <a
                  key={l.key}
                  href={productPage ? `/${l.href}` : l.href}
                  onClick={closeMenu}
                  style={{ '--i': 4 + index } as React.CSSProperties}
                  className="mobile-nav-item border-b border-black/5 py-4 font-mono text-[11px] tracking-[0.25em] uppercase text-black/60"
                >
                  {copy.navigation[l.key]}
                </a>
              ))}
              <a
                href="https://app.johncrm.com/"
                onClick={closeMenu}
                style={{ '--i': 5 } as React.CSSProperties}
                className="mobile-nav-item border-b border-black/5 py-4 font-mono text-[11px] tracking-[0.25em] uppercase text-black/60"
              >
                {copy.actions.login}
              </a>
              <a
                href={productPage ? '/#contact' : '#contact'}
                onClick={closeMenu}
                style={{ '--i': 6 } as React.CSSProperties}
                className="mobile-nav-item mt-6 site-action"
              >
                {copy.actions.contactSales}
              </a>
            </div>
          </div>
        </>
      )}
    </header>
  );
}

/* ----------------------------- hero + dashboard ---------------------------- */

function HeroMockup() {
  const { containerRef, preRef, children } = useAsciiTextRipple(
    heroAsciiWithoutBackgroundDots,
  );
  const introRef = useAsciiIntro(heroAsciiWithoutBackgroundDots, containerRef);
  const asciiFont =
    'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace';

  return (
    <div className="relative mx-auto flex max-w-full justify-center overflow-hidden">
      <div
        ref={containerRef}
        data-radius="0.085"
        className="relative -translate-y-10 w-max max-w-none text-[clamp(5.5px,1.6vw,6.5px)] leading-none lg:-translate-y-14 lg:text-[clamp(7px,0.75vw,10px)]"
        style={{ fontFamily: asciiFont }}
      >
        <pre
          ref={preRef}
          role="img"
          aria-label="ASCII art salesman holding a briefcase"
          aria-description="Move your cursor over the artwork or focus it to animate the ASCII characters in a circular ripple."
          tabIndex={0}
          className="m-0 w-max max-w-none cursor-default whitespace-pre text-left text-[clamp(5.5px,1.6vw,6.5px)] leading-none tracking-normal text-[#2A88AA] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#2A88AA]/50 focus-visible:outline-offset-4 lg:text-[clamp(7px,0.75vw,10px)]"
          style={{
            fontFamily: asciiFont,
          }}
        >
          {children}
        </pre>
        <pre ref={introRef} aria-hidden="true" className="hero-ascii-intro" />
      </div>
    </div>
  );
}

function Hero({ language }: { language: LanguageCode }) {
  const copy = SITE_COPY[language];

  return (
    <section id="top" className="relative min-h-screen bg-[#F8F8F6] pt-16" style={GRID_BG}>
      <div className="mx-auto max-w-[85rem] px-6 pb-16 pt-14 lg:px-10 lg:pt-16">
        <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-10">
          {/* left */}
          <div>
            <div data-hero-exit="content">
            <Reveal delay={100} kind="heading">
              <h1
                className={`font-display font-extrabold uppercase tracking-tight ${
                  language === 'EN' ? 'leading-[0.88]' : 'leading-[1.15]'
                }`}
                style={{ fontSize: language === 'EN' ? 'clamp(3.75rem, 8.5vw, 7rem)' : 'clamp(3.5rem, 6vw, 6.25rem)' }}
              >
                <MotionLines lines={copy.hero.title} wipe />
              </h1>
            </Reveal>

            <Reveal delay={200}>
              <p className="mt-8 max-w-[22rem] text-[15px] leading-relaxed text-black/55">
                {copy.hero.description}
              </p>
            </Reveal>

            <Reveal kind="action">
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <a
                  href="#pricing"
                  className="site-action"
                >
                  {copy.hero.primaryAction} <ArrowRight size={12} />
                </a>
                {SHOWCASE_ENABLED && (
                  <a
                    href="#showcase"
                    className="site-action site-action--outline"
                  >
                    <Play size={11} /> {copy.hero.secondaryAction}
                  </a>
                )}
              </div>
            </Reveal>

            <Reveal delay={400}>
              <a
                href="#contact"
                className="mt-8 inline-block font-mono text-[9px] tracking-[0.15em] uppercase text-black/30 transition-colors hover:text-black/60"
              >
                {copy.hero.supportNote}
              </a>
            </Reveal>
            </div>
          </div>

          {/* right */}
          <Reveal delay={250} className="lg:pl-4" kind="artwork">
            <div data-hero-exit="portrait">
              <HeroMockup />
            </div>
          </Reveal>
        </div>

      </div>
    </section>
  );
}

/* --------------------------------- features -------------------------------- */

const FEATURE_ICONS = [Zap, MessageCircle, Users, Shield, Globe, Bot];

function Features({ language }: { language: LanguageCode }) {
  const copy = SITE_COPY[language].features;
  return (
    <section id="features" data-motion-section className="bg-white pt-24 pb-32">
      <div className="feature-layout">
        <div className="mx-auto max-w-[1100px]">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <div>
              <SectionLabel>{copy.label}</SectionLabel>
              <h2
                className={`mt-4 font-display text-6xl font-black uppercase lg:text-7xl ${
                  language === 'EN' ? 'leading-[0.9]' : 'leading-[1.15]'
                }`}
              >
                <MotionLines lines={copy.heading} wipe={false} />
              </h2>
            </div>
          </div>
        </div>

        <div className="mt-16">
          <div data-motion-dividers className="feature-grid grid gap-px bg-black/5 sm:grid-cols-2 lg:grid-cols-3">
            {copy.items.map((f, i) => {
              const Icon = FEATURE_ICONS[i];
              return (
              <div
                key={f.title}
                className="group bg-white p-10 transition-colors duration-300 hover:bg-[#F8F8F6]"
              >
                <Reveal curve={i < 3 ? 'left' : 'right'}>
                <div className="flex h-9 w-9 items-center justify-center border border-black/15 transition-colors duration-300 group-hover:border-black/40">
                  <Icon size={15} strokeWidth={1.5} />
                </div>
                <h3 className="mt-6 font-display text-xl font-bold uppercase tracking-wide">
                  {f.title}
                </h3>
                <p className="mt-3 text-[13px] leading-relaxed text-black/50">{f.body}</p>
                </Reveal>
              </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------- poster --------------------------------- */

const POSTER_GRID: React.CSSProperties = {
  backgroundImage:
    'repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 60px), repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 60px)',
};

function Poster({ language }: { language: LanguageCode }) {
  const copy = SITE_COPY[language].poster;
  return (
    <section
      data-motion-section="dark"
      className="relative flex min-h-screen flex-col items-center justify-center bg-black px-6 py-32 text-center"
      style={POSTER_GRID}
    >
      <Reveal>
        <div className="poster-kicker font-mono text-[10px] tracking-[0.4em] uppercase text-white/28">
          {copy.kicker}
        </div>
      </Reveal>
      <Reveal delay={150} kind="heading">
        <h2
          className={`mt-10 font-display font-black uppercase text-white ${
            language === 'EN' ? 'leading-[0.85]' : 'leading-[1.15]'
          }`}
          style={{ fontSize: 'clamp(3.5rem, 13vw, 11rem)' }}
        >
          <MotionLines lines={copy.heading} />
        </h2>
      </Reveal>
      <Reveal delay={300}>
        <p className="mx-auto mt-10 max-w-md text-[15px] leading-relaxed text-white/50">
          {copy.body}
        </p>
      </Reveal>
      <Reveal kind="action">
        <a
          href="#contact"
          className="mt-10 site-action site-action--light"
        >
          {copy.cta} <ArrowRight size={12} />
        </a>
      </Reveal>
      <ChevronDown
        size={20}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 motion-safe:animate-bounce text-white opacity-20"
      />
    </section>
  );
}

/* --------------------------------- showcase -------------------------------- */

type Screen = {
  key: string;
  name: string;
  sub: string;
  path: string;
  icon: typeof LayoutDashboard;
  shot: string;
  alt: string;
};

const SCREENS: Screen[] = [
  {
    key: 'dashboard',
    name: 'Dashboard',
    sub: 'Every metric that matters, on one screen the moment you log in.',
    path: 'app.johncrm.io/dashboard',
    icon: LayoutDashboard,
    shot: shotDashboard,
    alt: 'JOHN CRM dashboard with important messages, AI activity feed, and engagement chart',
  },
  {
    key: 'clients',
    name: 'Clients',
    sub: 'A living database of every relationship, enriched automatically.',
    path: 'app.johncrm.io/clients',
    icon: Users,
    shot: shotClients,
    alt: 'JOHN CRM client list with tags, pipeline stage, and last contact columns',
  },
  {
    key: 'inbox',
    name: 'AI Inbox',
    sub: 'WhatsApp, Messenger, and web chat in one workspace, AI replies on standby.',
    path: 'app.johncrm.io/chat',
    icon: MessageCircle,
    shot: shotChat,
    alt: 'JOHN CRM unified inbox showing a WhatsApp conversation with AI assist enabled',
  },
  {
    key: 'campaigns',
    name: 'AI Campaigns',
    sub: 'AI writes a personalized draft for every client you select.',
    path: 'app.johncrm.io/ai-content',
    icon: Bot,
    shot: shotAiContent,
    alt: 'JOHN CRM AI campaign composer with client segments and draft preview',
  },
];

function Showcase() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  const onScroll = useCallback(() => {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const total = el.offsetHeight - window.innerHeight;
    if (total <= 0) return;
    const p = Math.min(1, Math.max(0, -rect.top / total));
    setProgress(p);
  }, []);

  useEffect(() => {
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [onScroll]);

  const n = SCREENS.length;
  const active = Math.min(n - 1, Math.floor(progress * n));
  const screen = SCREENS[active];
  // Snap to whole screens: never rest on a half-exposed screen; the slide
  // animates via the transform transition when `active` crosses a threshold.
  const translate = -(active * 100) / n;

  return (
    <section id="showcase" ref={wrapRef} style={{ height: `${n * 100}vh` }} className="bg-[#F8F8F6]">
      <div className="sticky top-0 flex h-screen flex-col overflow-hidden px-6 pb-8 pt-24 lg:px-10">
        <div className="mx-auto flex w-full max-w-[85rem] flex-1 flex-col">
          {/* header */}
          <div className="mb-6 flex flex-wrap items-end justify-between gap-6">
            <div>
              <SectionLabel>02 Product Tour</SectionLabel>
              <h2 className="mt-2 font-display text-5xl font-black uppercase leading-none lg:text-6xl">
                {screen.name}
              </h2>
              <p className="mt-2 max-w-md text-[13px] text-black/50">{screen.sub}</p>
            </div>
            <div className="flex items-center gap-2 pb-2">
              {SCREENS.map((s, i) => (
                <button
                  key={s.key}
                  aria-label={`Show ${s.name} screen`}
                  aria-current={i === active}
                  onClick={() => {
                    const el = wrapRef.current;
                    if (!el) return;
                    const top = el.getBoundingClientRect().top + window.scrollY;
                    const total = el.offsetHeight - window.innerHeight;
                    window.scrollTo({
                      top: top + (total * i) / (SCREENS.length - 1),
                      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
                    });
                  }}
                  className="group flex h-4 items-center border-0 bg-transparent p-0"
                >
                  <span
                    className={`h-0.5 transition-all duration-300 ${
                      i === active ? 'w-10 bg-black' : 'w-4 bg-black/15 group-hover:bg-black/30'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-3 font-mono text-[9px] tracking-[0.2em] text-black/30">
                0{active + 1} / 0{n}
              </span>
            </div>
          </div>

          {/* browser frame */}
          <div className="relative flex min-h-0 flex-1 flex-col border border-black/8 bg-white shadow-[0_8px_60px_rgba(0,0,0,0.05)]">
            <CornerBrackets />
            <div className="flex items-center gap-3 border-b border-black/6 bg-[#F4F4F2] px-4 py-2.5">
              <div className="flex gap-1.5">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="h-2 w-2 rounded-full bg-black/12" />
                ))}
              </div>
              <div className="flex-1 border border-black/6 bg-white px-3 py-1 font-mono text-[9px] tracking-wider text-black/35">
                {screen.path}
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-hidden">
              <div
                className="flex h-full transition-transform duration-500 ease-out will-change-transform motion-reduce:transition-none"
                style={{ width: `${n * 100}%`, transform: `translateX(${translate}%)` }}
              >
                {SCREENS.map((s) => (
                  <div key={s.key} className="h-full overflow-hidden" style={{ width: `${100 / n}%` }}>
                    <img
                      src={s.shot}
                      alt={s.alt}
                      className="h-full w-full object-cover object-left-top"
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------- reviews --------------------------------- */

const REVIEWS = [
  {
    quote:
      'Every channel lands in one inbox and the AI has a draft waiting before we even open the thread. We replaced three tools and our reps still got faster.',
    name: 'Marcus Webb',
    title: 'Partner, Summit Capital',
  },
  {
    quote:
      'We connected WhatsApp, email, and our website chat in an afternoon. By the end of the week the pipeline was cleaner than it had been in two years.',
    name: 'Priya Nandan',
    title: 'Head of Growth, BrightLabs',
  },
  {
    quote:
      'The forecast rollups are the first numbers I have ever trusted enough to take straight to the board. No massaging or spreadsheet gymnastics. The pipeline is the report.',
    name: 'Daniel Osei',
    title: 'COO, Vertex Group',
  },
  {
    quote:
      'Our response time went from hours to minutes. Leads notice. We book nearly twice the meetings from the same traffic.',
    name: 'Sarah Lindström',
    title: 'Founder, ECME Ventures',
  },
  {
    quote:
      'JOHN CRM follows up when my team forgets. That alone paid for the subscription in the first month. We closed two deals that would have gone cold.',
    name: 'James Okafor',
    title: 'VP Sales, Nightline Corp',
  },
  {
    quote:
      'Our clients write in Cantonese, English, and Mandarin. JOHN CRM drafts the reply in all three. My team just reviews and hits approve.',
    name: 'Claire Beaumont',
    title: 'Managing Director, Propager',
  },
];

function TickMarks() {
  return (
    <div className="flex items-end gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} className="h-3 w-px bg-black/30" />
      ))}
    </div>
  );
}

function Reviews() {
  return (
    <section id="clients" className="bg-white py-32">
      <div className="mx-auto max-w-[85rem] px-6 lg:px-10">
        <Reveal>
          <SectionLabel>03 Clients</SectionLabel>
          <h2 className="mt-4 font-display text-6xl font-black uppercase leading-[0.9] lg:text-7xl">
            What They
            <br />
            Say
          </h2>
        </Reveal>

        <Reveal delay={150} className="mt-16">
          <div className="columns-1 gap-px md:columns-2 lg:columns-3">
            {REVIEWS.map((r) => (
              <figure
                key={r.name}
                className="mb-px break-inside-avoid border-l-2 border-black/5 bg-[#F8F8F6] p-8 transition-colors duration-300 hover:border-black/25"
              >
                <TickMarks />
                <blockquote className="mt-5 text-[13px] leading-relaxed text-black/65">
                  &ldquo;{r.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-6">
                  <div className="font-display text-base font-bold uppercase tracking-wide text-black/85">
                    {r.name}
                  </div>
                  <div className="mt-1 font-mono text-[9px] tracking-[0.2em] uppercase text-black/35">
                    {r.title}
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* --------------------------------- pricing --------------------------------- */

function Pricing({ currency, language }: { currency: CurrencyCode; language: LanguageCode }) {
  const [interval, setInterval] = useState<BillingInterval>('month');
  const pricing = CURRENCY_PRICING[currency];
  const copy = SITE_COPY[language].pricing;

  return (
    <section id="pricing" tabIndex={-1} data-motion-section className="bg-[#F8F8F6] py-32">
      <div className="mx-auto max-w-[85rem] px-6 lg:px-10">
        <div className="pricing-heading-layout">
          <Reveal kind="heading">
            <SectionLabel>{copy.label}</SectionLabel>
            <h2
              className={`mt-4 font-display text-6xl font-black uppercase lg:text-7xl ${
                language === 'EN' ? 'leading-[0.9]' : 'leading-[1.15]'
              }`}
            >
              <MotionLines lines={copy.heading} />
            </h2>
          </Reveal>
          <div
            className="billing-toggle"
            role="group"
            aria-label={copy.billingPeriodLabel}
          >
            <button
              type="button"
              aria-pressed={interval === 'month'}
              data-active={interval === 'month'}
              onClick={() => setInterval('month')}
            >
              {copy.monthlyToggle}
            </button>
            <button
              type="button"
              aria-pressed={interval === 'year'}
              data-active={interval === 'year'}
              onClick={() => setInterval('year')}
            >
              {copy.annualToggle}
            </button>
          </div>
        </div>

        <div className="mt-12">
          <div className="pricing-grid grid md:grid-cols-2 xl:grid-cols-4">
            {copy.plans.map((p, index) => {
              const planPrice = pricing.prices[p.priceKey];
              const isCustom = 'custom' in planPrice;
              const displayMonthly = isCustom
                ? null
                : interval === 'year'
                  ? planPrice.annualMonthly
                  : planPrice.monthly;
              const billingNote = isCustom
                ? copy.enterpriseNote
                : interval === 'year'
                  ? copy.billedAnnually.replace('{amount}', formatCurrencyPrice(currency, planPrice.annual))
                  : copy.billedMonthly;
              const inv = p.inverted;
              const smallPriceClass = `font-mono text-[9px] tracking-[0.15em] uppercase ${
                inv ? 'text-white/35' : 'text-black/30'
              }`;
              const noteClass = `pricing-cost-note ${inv ? 'text-white/45' : 'text-black/40'}`;
              const isExternal = p.ctaHref.startsWith('http');
              return (
                <Reveal
                  key={p.name}
                  delay={index * 90}
                  distance={48}
                  className={`pricing-card relative flex flex-col p-10 ${
                    inv ? 'bg-black text-white' : 'border border-black/6 bg-white'
                  }`}
                >
                  {inv && (
                    <span className="pricing-badge absolute -top-3.5 left-8 border border-white/20 bg-black px-3 py-1.5 font-mono text-[8px] tracking-[0.25em] uppercase text-white">
                      {copy.mostPopular}
                    </span>
                  )}
                  <div
                    className={`pricing-name font-mono text-[9px] tracking-[0.3em] uppercase ${
                      inv ? 'text-white/40' : 'text-black/30'
                    }`}
                  >
                    {p.name}
                  </div>
                  <div className="pricing-cost mt-6">
                    <div className="pricing-price flex items-baseline gap-2">
                      <span className="font-display text-6xl font-black leading-none">
                        {displayMonthly !== null
                          ? formatCurrencyPrice(currency, displayMonthly)
                          : copy.customPrice}
                      </span>
                      {displayMonthly !== null && (
                        <span className={smallPriceClass}>{copy.perMonth}</span>
                      )}
                    </div>
                    <p className={`mt-2 ${noteClass}`}>{billingNote}</p>
                  </div>
                  <p
                    className={`mt-6 text-[12px] leading-relaxed ${
                      inv ? 'text-white/45' : 'text-black/40'
                    }`}
                  >
                    {p.blurb}
                  </p>
                  <ul className="pricing-features mt-6 flex flex-col gap-3 pt-6">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-3">
                        <Check
                          size={12}
                          strokeWidth={2.5}
                          className={`mt-0.5 shrink-0 ${inv ? 'text-white/70' : 'text-black/60'}`}
                        />
                        <span
                          className={`text-[12px] ${inv ? 'text-white/60' : 'text-black/55'}`}
                        >
                          {f}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className={`pricing-token-note mt-6 pt-5 ${noteClass}`}>{p.tokenNote}</p>
                  <div className="mt-6 pt-2">
                    <a
                      href={isCustom ? p.ctaHref : p.ctaHref + '&plan=' + p.priceKey + '&interval=' + interval}
                      {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      className={`pricing-cta site-action${inv ? ' site-action--light' : ''}`}
                    >
                      <span>{p.ctaLabel}</span>
                      <ArrowRight size={13} aria-hidden="true" />
                    </a>
                  </div>
                </Reveal>
              );
            })}
          </div>
          <p className="mt-8 text-center text-black/40">{copy.channelNote}</p>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------- contact --------------------------------- */

type ContactStatus = 'idle' | 'sending' | 'sent' | 'error';
type SlotsStatus = 'loading' | 'ready' | 'unavailable';
type BookingOutcome = { ok: boolean; code?: string };

const BOOKING_LOCALES: Record<LanguageCode, string> = { EN: 'en-US', CN: 'zh-CN', HK: 'zh-HK' };
const SLOTS_TIMEOUT_MS = 15_000;
const SLOTS_RETRY_DELAY_MS = 1_000;
const BOOKING_TIMEOUT_MS = 30_000;

async function fetchDemoSlots() {
  const res = await fetch(`${DEMO_BOOKING_URL}?action=slots`, {
    signal: AbortSignal.timeout(SLOTS_TIMEOUT_MS),
  });
  return parseSlotsResponse(await res.json(), Date.now());
}

async function bookDemoSlot(booking: Record<string, FormDataEntryValue>): Promise<BookingOutcome> {
  try {
    // text/plain keeps this a simple request. Apps Script can't answer a CORS preflight.
    const res = await fetch(DEMO_BOOKING_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(booking),
      signal: AbortSignal.timeout(BOOKING_TIMEOUT_MS),
    });
    return (await res.json()) as BookingOutcome;
  } catch (err) {
    console.error('Demo booking request failed:', err);
    return { ok: false, code: 'unreachable' };
  }
}

async function sendViaWeb3Forms(fields: Record<string, FormDataEntryValue>) {
  // JSON is the client-side format Web3Forms documents. Their API rejects
  // non-browser user agents, so this has to run from the browser.
  const res = await fetch(WEB3FORMS_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(fields),
  });
  const data = (await res.json()) as { success?: boolean; message?: string };
  if (!res.ok || !data.success) throw new Error(data.message || `Request failed (${res.status})`);
}

/** Fits the box to what's typed. CSS caps the height, and it scrolls from there. */
function growTextarea(event: React.FormEvent<HTMLTextAreaElement>) {
  const box = event.currentTarget;
  box.style.height = 'auto';
  box.style.height = `${box.scrollHeight + box.offsetHeight - box.clientHeight}px`;
}

function Contact({ language }: { language: LanguageCode }) {
  const [status, setStatus] = useState<ContactStatus>('idle');
  const [devError, setDevError] = useState<string | null>(null);
  const [slots, setSlots] = useState<string[]>([]);
  const [slotsStatus, setSlotsStatus] = useState<SlotsStatus>(DEMO_BOOKING_URL ? 'loading' : 'unavailable');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [slotMessage, setSlotMessage] = useState<string | null>(null);
  const [bookedSlot, setBookedSlot] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const copy = SITE_COPY[language].contact;
  const t = wording(language);
  const service = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('service');
  const kitchen = service === 'kitchens';
  const locale = BOOKING_LOCALES[language];

  const loadSlots = useCallback(async () => {
    setSlotsStatus('loading');
    try {
      // Apps Script can start slowly, so one failed lookup shouldn't end online booking.
      const nextSlots = await fetchDemoSlots().catch(async () => {
        await new Promise((resolve) => setTimeout(resolve, SLOTS_RETRY_DELAY_MS));
        return fetchDemoSlots();
      });
      setSlots(nextSlots);
      setSlotsStatus(nextSlots.length ? 'ready' : 'unavailable');
    } catch (err) {
      console.error('Loading demo slots failed:', err);
      setSlotsStatus('unavailable');
    }
  }, []);

  // Slots go stale and each load calls the calendar, so wait until the form is nearly in view.
  useEffect(() => {
    const section = sectionRef.current;
    if (!DEMO_BOOKING_URL || !section) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        void loadSlots();
      },
      { rootMargin: '600px 0px' },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [loadSlots]);

  const handleSelectSlot = useCallback((slot: string) => {
    setSelectedSlot(slot);
    if (slot) setSlotMessage(null);
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    if (kitchen) fields.message = 'Kitchens · Enterprise · ' + fields.country + '\n' + fields.message;
    if (service === 'custom-website') fields.message = 'Custom Website · Existing customer\n' + fields.message;
    setDevError(null);

    if (slotsStatus === 'ready' && !selectedSlot) {
      setSlotMessage(copy.form.slotRequired);
      return;
    }

    setStatus('sending');
    setSlotMessage(null);

    try {
      if (slotsStatus === 'ready') {
        const outcome = await bookDemoSlot({ ...fields, slot: selectedSlot, language });
        if (outcome.ok) {
          setBookedSlot(selectedSlot);
          setStatus('sent');
          form.reset();
          return;
        }
        if (outcome.code === 'slot_taken') {
          setSelectedSlot('');
          setSlotMessage(copy.form.slotTaken);
          setStatus('idle');
          await loadSlots();
          return;
        }
        if (outcome.code === 'invalid' || outcome.code === 'rate_limited') {
          throw new Error(`Booking refused: ${outcome.code}`);
        }
        // The backend is down or full, so keep the lead through the other path.
        fields.preferred_time = `${formatSlotDateTime(selectedSlot, BOOKING_TIME_ZONE, 'en-US')} HKT`;
      }

      await sendViaWeb3Forms(fields);
      setStatus('sent');
      form.reset();
    } catch (err) {
      // Raw messages ("Failed to fetch") mean nothing to a visitor — the UI shows
      // generic copy plus the mailto fallback, and the detail goes to the console.
      console.error('Contact form submission failed:', err);
      setStatus('error');
      if (import.meta.env.DEV) setDevError(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <section id="contact" ref={sectionRef} tabIndex={-1} className="scroll-mt-16 bg-white py-32" data-motion-section>
      <div className="mx-auto max-w-[85rem] px-6 lg:px-10">
        <div className="grid gap-16 lg:grid-cols-[2fr_3fr] lg:gap-14">
          <div>
            <Reveal kind="heading">
              <SectionLabel>{copy.label}</SectionLabel>
              <h2
                className={`mt-4 font-display text-6xl font-black uppercase lg:text-7xl ${
                  language === 'EN' ? 'leading-[0.9]' : 'leading-[1.15]'
                }`}
              >
                <MotionLines lines={copy.heading} />
              </h2>
              </Reveal>
            <Reveal>
              <p className="mt-8 max-w-sm text-[14px] leading-relaxed text-black/55">
                {copy.intro}
              </p>
              <div className="mt-12 max-w-sm">
                {copy.info.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between border-b border-black/6 py-4"
                  >
                    <span className="font-mono text-[9px] tracking-[0.25em] uppercase text-black/30">
                      {row.label}
                    </span>
                    <span className="font-display text-base font-bold uppercase">{row.value}</span>
                  </div>
                ))}
              </div>
              </Reveal>
          </div>

          <Reveal delay={150}>
            <div className="contact-panel border border-black/8 bg-[#FAFAF8] p-10">
              {status === 'sent' ? (
                <div className="flex min-h-[28rem] flex-col items-center justify-center text-center">
                  <div className="contact-success-icon flex h-12 w-12 items-center justify-center border border-black/15">
                    <Check size={18} strokeWidth={2.5} />
                  </div>
                  <div className="mt-6 font-display text-4xl font-black uppercase">{copy.form.sentTitle}</div>
                  <p className="mt-3 max-w-xs text-[12px] leading-relaxed text-black/40">
                    {bookedSlot
                      ? copy.form.sentBooked.replace(
                          '{slot}',
                          formatSlotDateTime(bookedSlot, visitorTimeZone(), locale),
                        )
                      : copy.form.sentBody}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-7">
                  <input type="hidden" name="access_key" value={WEB3FORMS_ACCESS_KEY} />
                  <input type="hidden" name="subject" value={SALES_SUBJECT} />
                  <input type="hidden" name="from_name" value="JOHN CRM Website" />
                  {/* Honeypot — real people never see it, so a filled value means a bot. */}
                  <input
                    type="checkbox"
                    name="botcheck"
                    className="hidden"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                  />
                  {kitchen && <label className="grid gap-2">
                    <span>{t('Kitchens · Operating location', '餐厅厨房 · 营业地点', '餐廳廚房 · 營業地點')}</span>
                    <select name="country" required defaultValue="" className="border-b border-black/15 py-3">
                      <option disabled value="">{t('Select a location', '选择地点', '選擇地點')}</option>
                      <option value="AU">{t('Australia', '澳大利亚', '澳洲')}</option>
                      <option value="HK">{t('Hong Kong', '香港', '香港')}</option>
                    </select>
                  </label>}
                  {copy.form.fields.map((f) => (
                    <label key={f.id} className="block">
                      <span className="font-mono text-[9px] tracking-[0.25em] uppercase text-black/30">
                        {f.label}
                      </span>
                      <input
                        type={f.id === 'email' ? 'email' : 'text'}
                        name={f.id}
                        required
                        placeholder={f.placeholder}
                        className="mt-2 w-full border-b border-black/6 bg-transparent pb-4 text-[14px] outline-none transition-colors placeholder:text-black/15 focus:border-black/30"
                      />
                    </label>
                  ))}
                  {slotsStatus === 'unavailable' ? (
                    <div>
                      <label className="block">
                        <span className="font-mono text-[9px] tracking-[0.25em] uppercase text-black/30">
                          {copy.form.fallbackLabel}
                        </span>
                        <input
                          type="text"
                          name="preferred_time"
                          maxLength={200}
                          placeholder={copy.form.fallbackPlaceholder}
                          className="mt-2 w-full border-b border-black/6 bg-transparent pb-4 text-[14px] outline-none transition-colors placeholder:text-black/15 focus:border-black/30"
                        />
                        <span className="demo-slot-note">{copy.form.fallbackNote}</span>
                      </label>
                      <button type="button" onClick={() => void loadSlots()} className="demo-slot-retry">
                        {copy.form.slotRetry}
                      </button>
                    </div>
                  ) : (
                    <div className="block">
                      <span
                        id="demo-slot-label"
                        className="font-mono text-[9px] tracking-[0.25em] uppercase text-black/30"
                      >
                        {copy.form.slotLabel}
                      </span>
                      {slotsStatus === 'loading' ? (
                        <p role="status" className="demo-slot-note">
                          {copy.form.slotLoading}
                        </p>
                      ) : (
                        <DemoSlotPicker
                          slots={slots}
                          value={selectedSlot}
                          onChange={handleSelectSlot}
                          locale={locale}
                          placeholder={copy.form.slotPlaceholder}
                          dialogTitle={copy.form.slotDialogTitle}
                          confirmLabel={copy.form.slotConfirm}
                          closeLabel={copy.form.slotClose}
                          dateLabel={copy.form.slotDate}
                          timeLabel={copy.form.slotTime}
                          timeZoneNote={copy.form.slotZoneNote}
                          hktLabel={copy.form.slotHkt}
                        />
                      )}
                    </div>
                  )}
                  {slotMessage && (
                    <p
                      role="alert"
                      className="border border-black/15 bg-white px-4 py-3 text-[12px] leading-relaxed text-black/60"
                    >
                      {slotMessage}
                    </p>
                  )}
                  <label className="block">
                    <span className="font-mono text-[9px] tracking-[0.25em] uppercase text-black/30">
                      {copy.form.message}
                    </span>
                    <textarea
                      rows={3}
                      name="message"
                      onInput={growTextarea}
                      placeholder={copy.form.messagePlaceholder}
                      className="mt-2 w-full resize-none border-b border-black/6 bg-transparent pb-4 text-[14px] outline-none transition-colors placeholder:text-black/15 focus:border-black/30"
                    />
                  </label>
                  {status === 'error' && (
                    <p
                      role="alert"
                      className="border border-black/15 bg-white px-4 py-3 text-[12px] leading-relaxed text-black/60"
                    >
                      {copy.form.errorBefore}
                      <a
                        href={SALES_MAILTO}
                        className="underline decoration-black/20 underline-offset-2 hover:text-black"
                      >
                        {SALES_CONTACT_EMAIL}
                      </a>
                      {copy.form.errorAfter}
                      {devError && (
                        <span className="mt-2 block font-mono text-[11px] text-black/45">
                          dev only, API said: {devError}
                        </span>
                      )}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={status === 'sending' || slotsStatus === 'loading'}
                    className="mt-2 w-full site-action site-action--light"
                  >
                    {status === 'sending' ? copy.form.sending : copy.form.submit}
                  </button>
                  <p className="text-center font-mono text-[8px] tracking-[0.15em] uppercase text-black/25">
                    {copy.form.privacyBefore}{' '}
                    <a
                      href="/privacy-policy"
                      className="underline decoration-black/20 underline-offset-2 transition-colors hover:text-black"
                    >
                      {copy.form.privacyLink}
                    </a>
                  </p>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------- footer --------------------------------- */

const FOOTER_LINK_HREFS = ['/privacy-policy', '/terms-of-service', '/docs'] as const;

function Footer({ language = 'EN' }: { language?: LanguageCode }) {
  const links = SITE_COPY[language].footer.links;
  return (
    <footer className="bg-[#F8F8F6]">
      <div className="mx-auto flex max-w-[85rem] flex-col items-start justify-between gap-8 px-6 py-14 md:flex-row md:items-center lg:px-10">
        <img src={johnCrmLogo} alt="JOHN CRM" className="h-5 w-auto" />
        <nav className="flex flex-wrap gap-x-8 gap-y-3">
          {links.map((l, i) => (
            <a
              key={l.label}
              href={FOOTER_LINK_HREFS[i].startsWith('#') && currentPath() !== '/' ? `/${FOOTER_LINK_HREFS[i]}` : FOOTER_LINK_HREFS[i]}
              aria-label={l.ariaLabel}
              className="font-mono text-[9px] tracking-[0.25em] uppercase text-black/35 transition-colors hover:text-black"
            >
              {l.label}
            </a>
          ))}
          <a
            href="https://www.linkedin.com/company/johncrm/"
            className="font-mono text-[9px] tracking-[0.25em] uppercase text-black/35 transition-colors hover:text-black"
          >
            LinkedIn
          </a>
        </nav>
        <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-black/35">
          &copy; 2026 2x4 Technology Limited
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------- legal pages ------------------------------- */

const LEGAL_COMPANY = '2x4 Technology Limited';
const LEGAL_CONTACT_EMAIL = 'info@hkboss.com.hk';
const LEGAL_PHONE = '(852) 2485 2033';
const LEGAL_PHONE_HREF = 'tel:+85224852033';
const LEGAL_ADDRESS = 'Unit 2, 3/F, Block B, Hoi Luen Industrial Centre, 55 Hoi Yuen Road, Kwun Tong, Kowloon, Hong Kong';

function LegalContactBlock() {
  const { t } = usePageTranslation(LEGAL_COPY);
  return (
    <div className="border-l-2 border-black pl-6 text-black">
      <p className="font-display text-2xl font-bold uppercase leading-none">{LEGAL_COMPANY}</p>
      <dl className="legal-contact-details">
        <div><dt>{t("Address")}</dt><dd>{t(LEGAL_ADDRESS)}</dd></div>
        <div><dt>{t("Telephone")}</dt><dd><a href={LEGAL_PHONE_HREF}>{LEGAL_PHONE}</a></dd></div>
        <div><dt>{t("Email")}</dt><dd><a href={`mailto:${LEGAL_CONTACT_EMAIL}`}>{LEGAL_CONTACT_EMAIL}</a></dd></div>
      </dl>
    </div>
  );
}

function LegalSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  const { t } = usePageTranslation(LEGAL_COPY);
  return (
    <section id={id} className="legal-section" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>
        {t(title)}
      </h2>
      <div className="legal-section-body">{children}</div>
    </section>
  );
}

/* ----------------------------- privacy policy ------------------------------ */

const PRIVACY_NAV = [
  ['who-we-are', 'Who we are'],
  ['roles', 'Our roles'],
  ['data-we-collect', 'Data we collect'],
  ['how-we-use-data', 'How we use data'],
  ['ai-processing', 'AI processing'],
  ['support-access', 'Support access'],
  ['subprocessors', 'Data sharing'],
  ['international-transfers', 'International transfers'],
  ['retention', 'Retention'],
  ['security', 'Security'],
  ['your-rights', 'Your rights'],
  ['children', 'Children'],
  ['changes', 'Changes'],
  ['contact', 'Contact'],
] as const;

function PrivacyPolicyContent() {
  const { t } = usePageTranslation(LEGAL_COPY);
  return (
    <>
      <LegalSection id="who-we-are" title="1. Who we are">
        <p>{t("JOHN CRM (\"")}<strong>JOHN CRM</strong>{t('", "')}<strong>{t("we")}</strong>{t('", "')}<strong>{t("us")}</strong>{t("\") is a retail focused AI assistant chatbot that can help you close deals, operated by")}{' '}{LEGAL_COMPANY}{t(", a company registered in Hong Kong (\"")}<strong>{t("the Service")}</strong>{t('").')}
        </p>
        <p>{t("This policy explains what personal data we collect, why we collect it, how we use and share it, and the choices available to you.")}</p>
        <p>
          <strong className="text-black">{t("Contact:")}</strong>{' '}
          <a className="underline decoration-black/20 underline-offset-4 hover:text-black" href={`mailto:${LEGAL_CONTACT_EMAIL}`}>
            {LEGAL_CONTACT_EMAIL}
          </a>{' '}
          · <a href={LEGAL_PHONE_HREF}>{LEGAL_PHONE}</a> · {t(LEGAL_ADDRESS)}
        </p>
      </LegalSection>

      <LegalSection id="roles" title="2. Our two roles: controller and processor">
        <p>{t("JOHN CRM handles personal data in two distinct capacities:")}</p>
        <ul className="list-disc space-y-3 pl-5 marker:text-black/35">
          <li><strong className="text-black">{t("As a data controller")}</strong>{' '}{t("for")}{' '}<strong className="text-black">{t("Account Data")}</strong>{t(": information about you as a user of the Service (your login email, name, password hash, workspace settings, billing records, activity records). We decide how and why this data is processed.")}</li>
          <li><strong className="text-black">{t("As a data processor")}</strong>{' '}{t("for")}{' '}<strong className="text-black">{t("Customer Content")}</strong>{t(": the data that you and your organization enter into or route through the Service about")}{' '}<em>{t("your")}</em>{' '}{t("clients and contacts (names, phone numbers, messages, uploaded documents, policy details, and similar). For Customer Content,")}{' '}<strong className="text-black">{t("you or your organization are the data controller")}</strong>{t(", and we process it only to provide the Service under your instructions and our agreement with you. You are responsible for having a lawful basis (and, where required, consent) to collect and process your clients' data, and for responding to your clients' privacy requests.")}</li>
        </ul>
      </LegalSection>

      <LegalSection id="data-we-collect" title="3. Data we collect">
        <h3 className="pt-2 font-display text-2xl font-bold uppercase leading-none text-black">{t("3.1 Account Data (you as a user)")}</h3>
        <ul className="list-disc space-y-3 pl-5 marker:text-black/35">
          <li><strong className="text-black">{t("Registration details:")}</strong>{' '}{t("email address, display name, password (stored as a salted bcrypt hash; we never store plaintext passwords), and preferred timezone and language.")}</li>
          <li><strong className="text-black">{t("Google sign in:")}</strong>{' '}{t("if you sign in with Google, we receive your Google account email and basic profile identifiers.")}</li>
          <li><strong className="text-black">{t("Organization data:")}</strong>{' '}{t("organization name, legal/contact information, logo, membership and role records, and team assignments.")}</li>
          <li><strong className="text-black">{t("Billing data:")}</strong>{' '}{t("subscription and token purchase records, invoices, and adjustments. Payment card details are collected and processed by")}{' '}<strong className="text-black">Stripe</strong>{' '}{t("we never see or store full card numbers.")}</li>
          <li><strong className="text-black">{t("Connected account credentials:")}</strong>{' '}{t("if you connect WhatsApp, Facebook Messenger, Instagram, or an AI provider key, we store the tokens/keys needed to operate that connection. These credentials are encrypted at rest (AES 256 GCM).")}</li>
          <li><strong className="text-black">{t("Usage and activity records:")}</strong>{' '}{t("authenticated requests to the Service (endpoint, timestamp, status, IP address, active workspace) are logged for security and administration. Request bodies (message text, passwords, tokens) are")}{' '}<strong className="text-black">{t("never")}</strong>{' '}{t("stored in these logs. Activity records are retained for a short rolling window (currently 14 days) before deletion.")}</li>
          <li><strong className="text-black">{t("AI usage records:")}</strong>{' '}{t("model used, token counts, and billing attribution for AI features.")}</li>
          <li><strong className="text-black">{t("Support access records:")}</strong>{' '}{t("if JOHN CRM staff access your workspace in view as mode (see section 6), the session is recorded in an append only audit log, and an access log is visible to your organization's administrators.")}</li>
        </ul>
        <h3 className="pt-4 font-display text-2xl font-bold uppercase leading-none text-black">{t("3.2 Customer Content (data about your clients, controlled by you)")}</h3>
        <ul className="list-disc space-y-3 pl-5 marker:text-black/35">
          <li><strong className="text-black">{t("Client profiles:")}</strong>{' '}{t("names, phone numbers, email addresses, dates of birth, addresses, timezones, tags, status, life stage, and notes.")}</li>
          <li><strong className="text-black">{t("Messages and attachments:")}</strong>{' '}{t("conversations sent and received through connected channels (WhatsApp, Facebook Messenger, Instagram, website chat widget), including images and files.")}</li>
          <li><strong className="text-black">{t("Uploaded documents:")}</strong>{' '}{t("policy PDFs and knowledge base documents you upload, stored in private object storage and served only via short lived signed URLs after an ownership check.")}</li>
          <li><strong className="text-black">{t("Website chat visitor data:")}</strong>{' '}{t("if you embed our chat widget, visitors' pre chat form details (e.g. name, email) and messages are collected on your behalf.")}</li>
          <li><strong className="text-black">{t("Consent records:")}</strong>{' '}{t("opt in/opt out status for mass messaging, kept as a durable ledger so that contacts who decline are never messaged again.")}</li>
        </ul>
        <h3 className="pt-4 font-display text-2xl font-bold uppercase leading-none text-black">{t("3.3 Cookies")}</h3>
        <p>{t("We use strictly necessary session cookies to keep you logged in. We do not use advertising or cross site tracking cookies.")}</p>
        <h3 className="pt-4 font-display text-2xl font-bold uppercase leading-none text-black">{t("3.4 Website visitors")}</h3>
        <ul className="list-disc space-y-3 pl-5 marker:text-black/35">
          <li><strong className="text-black">{t("Demo bookings:")}</strong>{' '}{t("if you book a demo on our website, we receive your name, company, work email, team size, message and chosen time. These are stored in the Google Calendar and Gmail account we use to arrange the demo, and Google sends you the calendar invite.")}</li>
          <li><strong className="text-black">{t("Country lookup for pricing:")}</strong>{' '}{t("when our website loads, your browser asks Cloudflare which country you are in, so we can show prices in your currency. Cloudflare sees your IP address as part of that request. We receive only the country code and do not store it.")}</li>
        </ul>
      </LegalSection>

      <LegalSection id="how-we-use-data" title="4. How we use data">
        <p>{t("We use personal data to:")}</p>
        <ol className="list-decimal space-y-3 pl-5 marker:font-mono marker:text-[12px] marker:text-black/45">
          <li><strong className="text-black">{t("Provide the Service")}</strong>{' '}{t("authentication, workspace management, message delivery and receipt, calendar scheduling, document storage and retrieval, and reporting.")}</li>
          <li><strong className="text-black">{t("Provide AI features")}</strong>{' '}{t("classifying inbound messages, drafting and sending replies, extracting text from uploaded documents (OCR), generating embeddings for document search, and generating content you request. See section 5.")}</li>
          <li><strong className="text-black">{t("Bill for the Service")}</strong>{' '}{t("processing subscriptions, token purchases, and usage based accounting via Stripe.")}</li>
          <li><strong className="text-black">{t("Secure and operate the Service")}</strong>{' '}{t("activity logging, fraud and abuse prevention, rate limiting, debugging, and platform monitoring (aggregate statistics).")}</li>
          <li><strong className="text-black">{t("Support you")}</strong>{' '}{t("responding to support requests, including consent gated view as access (section 6).")}</li>
          <li><strong className="text-black">{t("Comply with legal obligations")}</strong>{' '}{t("record keeping, responding to lawful requests from authorities.")}</li>
        </ol>
        <p>{t("We do")}{' '}<strong className="text-black">{t("not")}</strong>{' '}{t("sell personal data, and we do not use Customer Content for advertising.")}</p>
      </LegalSection>

      <LegalSection id="ai-processing" title="5. AI processing">
        <p>{t("The Service includes AI features that process message content and documents:")}</p>
        <ul className="list-disc space-y-3 pl-5 marker:text-black/35">
          <li><strong className="text-black">{t("Message classification and auto replies:")}</strong>{' '}{t("inbound client messages may be sent to third party AI model providers to classify the message topic and, where enabled by you, to draft or send a reply. Replies can be reviewed, edited, held, or disabled per conversation by your agents.")}</li>
          <li><strong className="text-black">{t("Document processing (OCR and retrieval):")}</strong>{' '}{t("uploaded policy and knowledge base documents may be processed by Google Cloud Document AI (OCR) and Google Vertex AI (embeddings) so their content can be retrieved to answer questions. Documents transiting Google Cloud Storage for OCR are deleted after processing, with a 1 day automatic deletion backstop.")}</li>
          <li><strong className="text-black">{t("Automations (scheduled and triggered AI runs):")}</strong>{' '}{t("where a manager in your organization sets up an Automation, the Service reads client records and conversation content on a schedule or when a trigger fires, sends that content to the AI model providers listed below to carry out the task, and may call API endpoints your organization has connected. Run history, including the AI's working transcript and output, is retained for 90 days (see section 9).")}</li>
          <li><strong className="text-black">{t("Model providers:")}</strong>{' '}{t("depending on configuration, AI requests are routed to providers including OpenRouter, DeepSeek, Anthropic, and Google. If you supply your own API key (\"bring your own key\"), requests for that provider are made directly with your key.")}</li>
          <li><strong className="text-black">{t("No training:")}</strong>{' '}{t("we do not use your data to train AI models. Our arrangements with AI providers are limited to inference (generating a response).")}</li>
        </ul>
        <p>{t("You are responsible for informing your clients, as required by applicable law, that AI assisted responses may be used in your communications with them.")}</p>
      </LegalSection>

      <LegalSection id="support-access" title="6. Support access (view as) and transparency">
        <p>{t("JOHN CRM support staff may, with a stated reason, access your workspace in a")}{' '}<strong className="text-black">{t("read only \"view as\" mode")}</strong>{' '}{t("to troubleshoot issues. Safeguards:")}</p>
        <ul className="list-disc space-y-3 pl-5 marker:text-black/35">
          <li>{t("Your organization can")}{' '}<strong className="text-black">{t("disable support access")}</strong>{' '}{t("at any time in its settings; when disabled, new support sessions cannot start.")}</li>
          <li>{t("View as sessions are read only (no changes can be made), time limited (maximum 30 minutes), and every session is recorded in an append only audit log.")}</li>
          <li>{t("Your organization's administrators can see a log of JOHN CRM staff access to your organization.")}</li>
        </ul>
      </LegalSection>

      <LegalSection id="subprocessors" title="7. Who we share data with (subprocessors)">
        <p>{t("We run the Service, its databases and private file storage on our own servers in Hong Kong.")}</p>
        <p>{t("We share data only with service providers who help us operate the Service, under contracts restricting their use of the data:")}</p>
        <div className="overflow-x-auto border-y border-black/10">
          <table className="w-full min-w-[38rem] border-collapse text-left text-[13px] leading-6">
            <thead>
              <tr className="border-b border-black/10 font-mono text-[9px] tracking-[0.2em] uppercase text-black/40">
                <th className="py-4 pr-5 font-medium">{t("Provider")}</th>
                <th className="py-4 pr-5 font-medium">{t("Purpose")}</th>
                <th className="py-4 font-medium">{t("Location")}</th>
              </tr>
            </thead>
            <tbody className="text-black/65">
              {[
                ['Google Cloud (Document AI, Vertex AI, Cloud Storage)', 'Document OCR, embeddings for search (transient staging)', 'United States'],
                ['OpenRouter / DeepSeek / Anthropic / Google', 'AI inference (classification, drafting, verification)', 'United States'],
                ['Stripe', 'Payment processing', 'United States / global'],
                ['Resend', 'Email delivery for account, sign in and notification messages, including verification codes for website chat visitors', 'Japan / United States'],
                ['Google', 'OAuth sign in', 'Global'],
                ['Google (website bookings)', 'Calendar and email for demo bookings made on our website', 'Global'],
                ['Cloudflare', 'Network security, content delivery and country lookup for website pricing', 'Global'],
              ].map(([provider, purpose, location]) => (
                <tr key={provider} className="border-b border-black/6 last:border-0">
                  <td className="py-4 pr-5 align-top font-medium text-black">{provider}</td>
                  <td className="py-4 pr-5 align-top">{t(purpose)}</td>
                  <td className="py-4 align-top">{t(location)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>{t("Messages you send and receive through third party channels (WhatsApp, Facebook Messenger, Instagram) are also processed by those platforms under")}{' '}<strong className="text-black">{t("their own privacy policies")}</strong>{t("; we do not control them.")}</p>
        <p>{t("We may also disclose data where required by law, to protect the rights and safety of users, or in connection with a merger or acquisition (in which case this policy will continue to apply to previously collected data).")}</p>
      </LegalSection>

      <LegalSection id="international-transfers" title="8. International transfers">
        <p>{t("Our primary infrastructure is in Hong Kong, on servers we operate ourselves. AI and document processing involves transfers to providers in the United States as listed above. Where required by applicable law, we rely on appropriate safeguards (such as contractual data protection commitments with our subprocessors) for these transfers.")}</p>
      </LegalSection>

      <LegalSection id="retention" title="9. Retention">
        <ul className="list-disc space-y-3 pl-5 marker:text-black/35">
          <li><strong className="text-black">{t("Account Data:")}</strong>{' '}{t("retained while your account is active and for a reasonable period afterwards for record keeping, then deleted or anonymized.")}</li>
          <li><strong className="text-black">{t("Customer Content:")}</strong>{' '}{t("retained under your organization's control while your subscription is active. On verified account/organization deletion, Customer Content is deleted, subject to the exceptions below.")}</li>
          <li><strong className="text-black">{t("Activity logs:")}</strong>{' '}{t("rolling 14 day retention.")}</li>
          <li><strong className="text-black">{t("Automation run history:")}</strong>{' '}{t("rolling 90 day retention.")}</li>
          <li><strong className="text-black">{t("Billing and audit records:")}</strong>{' '}{t("retained as required for accounting, tax, and dispute resolution obligations.")}</li>
          <li><strong className="text-black">{t("Executed contracts")}</strong>{' '}{t("(where the contract feature is used): retained for at least 7 years after termination, in line with record keeping obligations.")}</li>
          <li><strong className="text-black">{t("OCR staging data:")}</strong>{' '}{t("deleted after processing (1 day automatic backstop).")}</li>
          <li><strong className="text-black">{t("Backups:")}</strong>{' '}{t("deleted data may persist in encrypted backups for a limited period before rotating out.")}</li>
        </ul>
      </LegalSection>

      <LegalSection id="security" title="10. Security">
        <p>{t("Measures we apply include: encryption in transit (TLS); encryption at rest for stored credentials and API keys (AES 256 GCM with per purpose keys); salted password hashing (bcrypt); private object storage reachable only through short lived signed URLs after ownership checks; workspace scoped data isolation enforced at the query layer; role based access control; append only, tamper evident staff audit logging; and login rate limiting. No system is perfectly secure; we will notify affected customers of a personal data breach as required by applicable law.")}</p>
      </LegalSection>

      <LegalSection id="your-rights" title="11. Your rights">
        <p>{t("Depending on your jurisdiction (including under the Hong Kong PDPO), you may have rights to access, correct, or delete personal data we hold about you, to object to or restrict certain processing, and to data portability.")}</p>
        <ul className="list-disc space-y-3 pl-5 marker:text-black/35">
          <li><strong className="text-black">{t("Users:")}</strong>{' '}{t("contact us at")}{' '}<a className="underline decoration-black/20 underline-offset-4 hover:text-black" href={`mailto:${LEGAL_CONTACT_EMAIL}`}>{LEGAL_CONTACT_EMAIL}</a>{' '}{t("to exercise rights over your Account Data.")}</li>
          <li><strong className="text-black">{t("Clients of our customers:")}</strong>{' '}{t("because your data is controlled by the business you interact with, please direct requests to that business. We will assist our customers in fulfilling such requests.")}</li>
        </ul>
        <p>{t("We will respond within the timeframe required by applicable law. You may also have the right to lodge a complaint with your data protection authority (in Hong Kong, the Office of the Privacy Commissioner for Personal Data).")}</p>
      </LegalSection>

      <LegalSection id="children" title="12. Children">
        <p>{t("The Service is a business tool and is not directed at children. We do not knowingly collect personal data from anyone under 18 as users of the Service.")}</p>
      </LegalSection>

      <LegalSection id="changes" title="13. Changes to this policy">
        <p>{t("We may update this policy from time to time. Material changes will be notified to organization administrators by email or in app notice before they take effect. The \"Last updated\" date at the top reflects the current version.")}</p>
      </LegalSection>

      <LegalSection id="contact" title="14. Contact">
        <LegalContactBlock />
      </LegalSection>
    </>
  );
}

/* ---------------------------- terms of service ----------------------------- */

const TERMS_NAV = [
  ['the-service', 'The Service'],
  ['accounts', 'Accounts and access'],
  ['customer-content', 'Customer Content'],
  ['acceptable-use', 'Acceptable use'],
  ['third-party-services', 'Third party services'],
  ['ai-features', 'AI features'],
  ['fees', 'Fees and payment'],
  ['intellectual-property', 'Intellectual property'],
  ['confidentiality', 'Confidentiality'],
  ['termination', 'Term and termination'],
  ['warranties', 'Warranties'],
  ['liability', 'Liability'],
  ['indemnity', 'Indemnity'],
  ['changes', 'Changes'],
  ['general', 'General'],
  ['contact', 'Contact'],
] as const;

function TermsOfServiceContent() {
  const { t } = usePageTranslation(LEGAL_COPY);
  return (
    <>
      <LegalSection id="the-service" title="1. The Service">
        <p>{t("These Terms of Service (\"")}<strong>{t("Terms")}</strong>{t("\") govern access to and use of the JOHN CRM platform and related services (the \"")}<strong>{t("Service")}</strong>{t("\"), operated by")}{' '}{LEGAL_COMPANY}{t(' ("')}<strong>JOHN CRM</strong>{t('", "')}<strong>{t("we")}</strong>{t('", "')}<strong>{t("us")}</strong>{t("\"). By creating an account, accepting an invitation, or using the Service, you agree to these Terms. If you use the Service on behalf of an organization, you represent that you have authority to bind that organization, and \"")}<strong>{t("Customer")}</strong>{t("\" or \"")}<strong>{t("you")}</strong>{t("\" refers to that organization.")}</p>
        <p>{t("JOHN CRM is a retail focused AI assistant chatbot that can help you close deals. It includes client management, multi channel messaging (WhatsApp, Facebook Messenger, Instagram, and an embeddable website chat widget), AI assisted message classification and reply drafting, document storage and AI powered document retrieval, meeting scheduling, and reporting.")}</p>
        <p>{t("We may improve, add, or remove features of the Service over time. We will not materially reduce the core functionality of the Service during a paid subscription term without notice.")}</p>
      </LegalSection>

      <LegalSection id="accounts" title="2. Accounts and access">
        <ul className="list-disc space-y-3 pl-5 marker:text-black/35">
          <li><strong className="text-black">{t("Invitation based provisioning.")}</strong>{' '}{t("Accounts are currently created by invitation from an organization administrator or by JOHN CRM. You must provide accurate information and keep your credentials secure. You are responsible for all activity under your account.")}</li>
          <li><strong className="text-black">{t("Roles.")}</strong>{' '}{t("Organization owners and administrators control membership, roles, and permissions within their organization, and are responsible for the actions of their members.")}</li>
          <li><strong className="text-black">{t("Eligibility.")}</strong>{' '}{t("The Service is for business use by users aged 18 or over. You may not use the Service if you are barred from doing so under applicable law.")}</li>
          <li><strong className="text-black">{t("Security.")}</strong>{' '}{t("Notify us promptly at")}{' '}<a className="underline decoration-black/20 underline-offset-4 hover:text-black" href={`mailto:${LEGAL_CONTACT_EMAIL}`}>{LEGAL_CONTACT_EMAIL}</a>{' '}{t("if you suspect unauthorized access to your account.")}</li>
        </ul>
      </LegalSection>

      <LegalSection id="customer-content" title="3. Customer Content and data protection">
        <ul className="list-disc space-y-3 pl-5 marker:text-black/35">
          <li><strong className="text-black">{t("Your content, your responsibility.")}</strong>{' '}{t("\"Customer Content\" means data you or your users submit to or route through the Service, including client records, messages, and uploaded documents. You retain all rights to Customer Content. You grant us a limited license to host, process, transmit, and display Customer Content solely to provide and support the Service.")}</li>
          <li><strong className="text-black">{t("Lawful basis and consent.")}</strong>{' '}{t("You are solely responsible for ensuring you have the legal right, including any required notices and consents from your clients, to collect, store, and message the contacts you manage in the Service, and to process their data through the AI and messaging features you enable.")}</li>
          <li><strong className="text-black">{t("Privacy.")}</strong>{' '}{t("Our processing of personal data is described in the")}{' '}<a className="underline decoration-black/20 underline-offset-4 hover:text-black" href="/privacy-policy">{t("JOHN CRM Privacy Policy")}</a>{t(", which forms part of these Terms.")}</li>
          <li><strong className="text-black">{t("Regulated professionals.")}</strong>{' '}{t("If you are subject to professional or regulatory obligations, you are responsible for ensuring your use of the Service, including AI generated communications, complies with those obligations.")}</li>
        </ul>
      </LegalSection>

      <LegalSection id="acceptable-use" title="4. Acceptable use">
        <p>{t("You agree not to:")}</p>
        <ol className="list-decimal space-y-3 pl-5 marker:font-mono marker:text-[12px] marker:text-black/45">
          <li>{t("Send spam or unsolicited bulk messages, or message any contact who has opted out. The Service maintains a consent ledger; circumventing it is a material breach of these Terms.")}</li>
          <li>{t("Violate the terms of service of any connected third party platform (WhatsApp, Facebook Messenger, Instagram, Google, etc.).")}</li>
          <li>{t("Upload or transmit unlawful content, malware, or content that infringes the rights of others.")}</li>
          <li>{t("Use the Service to provide, or hold out AI output as, regulated advice without the required license and human review.")}</li>
          <li>{t("Probe, scan, or test the vulnerability of the Service, attempt to access other customers' data, or interfere with the operation of the Service.")}</li>
          <li>{t("Resell, sublicense, or white label the Service without a written agreement with us.")}</li>
          <li>{t("Use the Service to build a competing product, or scrape the Service by automated means outside documented interfaces.")}</li>
        </ol>
        <p>{t("We may suspend or restrict access immediately where we reasonably believe use of the Service threatens its security or integrity, breaches this section, or exposes us or other customers to liability. Where practical we will notify you and work with you to restore access.")}</p>
      </LegalSection>

      <LegalSection id="third-party-services" title="5. Third party channels and services">
        <ul className="list-disc space-y-3 pl-5 marker:text-black/35">
          <li><strong className="text-black">{t("Independent platforms.")}</strong>{' '}{t("Messaging channels and connected accounts (WhatsApp, Facebook Messenger, Instagram, etc.) are third party services with their own terms. We do not control them, and your use of them through the Service is at your own risk.")}</li>
          <li><strong className="text-black">{t("Unofficial integrations.")}</strong>{' '}{t("Certain channel integrations (including WhatsApp personal accounts) operate through connection methods that are not officially sanctioned by the platform operator.")}{' '}<strong className="text-black">{t("The platform operator may restrict, suspend, or ban accounts connected this way at any time.")}</strong>{' '}{t("The Service is designed to reduce this risk (for example by respecting opt outs and avoiding automated bulk behavior), but we cannot eliminate it and are not liable for actions taken by third party platforms against your accounts.")}</li>
          <li><strong className="text-black">{t("Bring your own keys.")}</strong>{' '}{t("If you connect your own AI provider API keys, your use of those providers is governed by your agreement with them, and their charges are your responsibility.")}</li>
          <li><strong className="text-black">{t("Connector endpoints.")}</strong>{' '}{t("If you configure connectors to your own or third party HTTP APIs, you are responsible for having the right to call those APIs and for the data they return.")}</li>
        </ul>
      </LegalSection>

      <LegalSection id="ai-features" title="6. AI features">
        <ul className="list-disc space-y-3 pl-5 marker:text-black/35">
          <li><strong className="text-black">{t("Assistive, not authoritative.")}</strong>{' '}{t("AI features classify messages, draft and (where you enable it) automatically send replies, and answer questions from documents you upload. AI output can be inaccurate, incomplete, or inappropriate for a given situation despite the safeguards built into the Service.")}</li>
          <li><strong className="text-black">{t("Your supervision.")}</strong>{' '}{t("You are responsible for supervising AI assisted communications sent on your behalf, configuring the automation level appropriately (including per conversation controls and review queues), and correcting or disabling automation where needed.")}</li>
          <li><strong className="text-black">{t("No professional advice.")}</strong>{' '}{t("AI output is not financial, legal, medical, or tax advice. Where the Service declines to state figures or defers to a human, that behavior is a safety feature and not a defect.")}</li>
          <li><strong className="text-black">{t("Usage based billing.")}</strong>{' '}{t("AI features consume tokens under your plan or purchased balances (see")}{' '}<a className="underline decoration-black/20 underline-offset-4 hover:text-black" href="#fees">{t("section 7")}</a>{t(').')}</li>
        </ul>
      </LegalSection>

      <LegalSection id="fees" title="7. Fees and payment">
        <ul className="list-disc space-y-3 pl-5 marker:text-black/35">
          <li><strong className="text-black">{t("Plans and contracts.")}</strong>{' '}{t("Access is provided under the subscription or contract agreed with us (including enterprise agreements managed by our team). Fees, billing periods, and included allowances are as stated in your plan, order form, or contract.")}</li>
          <li><strong className="text-black">{t("Token balances.")}</strong>{' '}{t("AI usage draws on your plan's token allowance, which is capped unless your contract sets a custom limit, and on any purchased token balance. Purchased balances are consumed on use and, except where required by law, are non refundable and expire per your plan terms.")}</li>
          <li><strong className="text-black">{t("Self serve purchases.")}</strong>{' '}{t("Where self serve billing is enabled, payments are processed by Stripe. You authorize us to charge the payment method you provide.")}</li>
          <li><strong className="text-black">{t("Late payment.")}</strong>{' '}{t("We may suspend the Service for accounts with overdue amounts after reasonable notice.")}</li>
          <li><strong className="text-black">{t("Taxes.")}</strong>{' '}{t("Fees are exclusive of taxes; you are responsible for applicable taxes other than taxes on our income.")}</li>
        </ul>
      </LegalSection>

      <LegalSection id="intellectual-property" title="8. Intellectual property">
        <ul className="list-disc space-y-3 pl-5 marker:text-black/35">
          <li>{t("The Service, including its software, design, and documentation, is owned by us or our licensors. We grant you a non exclusive, non transferable right to use the Service during your subscription for your internal business purposes.")}</li>
          <li>{t("You may not copy, modify, reverse engineer, or create derivative works of the Service except as permitted by law.")}</li>
          <li><strong className="text-black">{t("Feedback")}</strong>{' '}{t("you provide may be used by us without restriction or obligation.")}</li>
          <li><strong className="text-black">{t("Aggregate data.")}</strong>{' '}{t("We may use de identified, aggregated usage data to operate and improve the Service, provided it does not identify you or your clients.")}</li>
        </ul>
      </LegalSection>

      <LegalSection id="confidentiality" title="9. Confidentiality">
        <p>{t("Each party will protect the other's confidential information with at least reasonable care, use it only to perform under these Terms, and not disclose it except to personnel and contractors bound by confidentiality obligations, or where required by law (with prompt notice to the other party where lawful).")}</p>
      </LegalSection>

      <LegalSection id="termination" title="10. Term, suspension, and termination">
        <ul className="list-disc space-y-3 pl-5 marker:text-black/35">
          <li><strong className="text-black">{t("Term.")}</strong>{' '}{t("These Terms apply from your first use of the Service and continue until your subscription ends or your account is terminated.")}</li>
          <li><strong className="text-black">{t("Termination by you.")}</strong>{' '}{t("You may stop using the Service at any time; contractual commitments (minimum terms, outstanding fees) survive per your agreement with us.")}</li>
          <li><strong className="text-black">{t("Termination by us.")}</strong>{' '}{t("We may terminate or suspend access for material breach that remains uncured after reasonable notice, for non payment, or where required by law. We may terminate accounts with immediate effect for serious abuse (")}<a className="underline decoration-black/20 underline-offset-4 hover:text-black" href="#acceptable-use">{t("section 4")}</a>{t(').')}</li>
          <li><strong className="text-black">{t("Effect of termination.")}</strong>{' '}{t("On termination, your right to use the Service ends. Upon written request made within 30 days of termination, we will make Customer Content available for export in a reasonable format; after that period we may delete Customer Content, except for records we retain under our Privacy Policy (e.g. billing and audit records, executed contracts).")}</li>
        </ul>
      </LegalSection>

      <LegalSection id="warranties" title="11. Warranties and disclaimers">
        <ul className="list-disc space-y-3 pl-5 marker:text-black/35">
          <li>{t("We warrant that we will provide the Service with reasonable skill and care.")}</li>
          <li><strong className="text-black">{t("Otherwise, the Service is provided \"as is\" and \"as available.\"")}</strong>{' '}{t("To the maximum extent permitted by law, we disclaim all other warranties, express or implied, including merchantability, fitness for a particular purpose, and non infringement. We do not warrant that the Service will be uninterrupted, error free, or that AI output will be accurate; that messages will be delivered by third party platforms; or that third party platforms will not restrict your connected accounts.")}</li>
        </ul>
      </LegalSection>

      <LegalSection id="liability" title="12. Limitation of liability">
        <p>{t("To the maximum extent permitted by law:")}</p>
        <ul className="list-disc space-y-3 pl-5 marker:text-black/35">
          <li>{t("Neither party is liable for indirect, incidental, special, consequential, or punitive damages, or for loss of profits, revenue, goodwill, or data, however arising.")}</li>
          <li>{t("Our total aggregate liability arising out of or related to the Service is limited to the fees you paid to us for the Service in the")}{' '}<strong className="text-black">{t("12 months")}</strong>{' '}{t("preceding the event giving rise to the claim.")}</li>
          <li>{t("Nothing in these Terms excludes liability that cannot be excluded by law (including for fraud, or death or personal injury caused by negligence).")}</li>
        </ul>
      </LegalSection>

      <LegalSection id="indemnity" title="13. Indemnity">
        <p>{t("You will indemnify and hold us harmless from third party claims arising out of (a) Customer Content, (b) your breach of")}{' '}<a className="underline decoration-black/20 underline-offset-4 hover:text-black" href="#customer-content">{t("section 3")}</a>{' '}{t("(data protection) or")}{' '}<a className="underline decoration-black/20 underline-offset-4 hover:text-black" href="#acceptable-use">{t("section 4")}</a>{' '}{t("(acceptable use), or (c) your violation of applicable law or the rights of your clients or contacts, except to the extent caused by our breach of these Terms.")}</p>
      </LegalSection>

      <LegalSection id="changes" title="14. Changes to the Service and these Terms">
        <p>{t("We may update these Terms from time to time. Material changes will be notified to organization administrators by email or in app notice at least 30 days before taking effect (except changes required by law, which may take effect sooner). Continued use of the Service after the effective date constitutes acceptance. If you do not accept a material change, you may terminate and receive a pro rata refund of prepaid, unused fees for the remaining term.")}</p>
      </LegalSection>

      <LegalSection id="general" title="15. General">
        <ul className="list-disc space-y-3 pl-5 marker:text-black/35">
          <li><strong className="text-black">{t("Governing law and venue.")}</strong>{' '}{t("These Terms are governed by the laws of Hong Kong SAR, and the courts of Hong Kong have exclusive jurisdiction, without regard to conflict of law rules.")}</li>
          <li><strong className="text-black">{t("Entire agreement.")}</strong>{' '}{t("These Terms, the")}{' '}<a className="underline decoration-black/20 underline-offset-4 hover:text-black" href="/privacy-policy">{t("Privacy Policy")}</a>{t(", and any signed order form or contract between us form the entire agreement and supersede prior discussions. A signed contract prevails over these Terms on conflict.")}</li>
          <li><strong className="text-black">{t("Assignment.")}</strong>{' '}{t("You may not assign these Terms without our consent; we may assign them in connection with a merger, acquisition, or sale of assets.")}</li>
          <li><strong className="text-black">{t("Severability; waiver.")}</strong>{' '}{t("If a provision is unenforceable, the rest remains in effect. Failure to enforce a provision is not a waiver.")}</li>
          <li><strong className="text-black">{t("Force majeure.")}</strong>{' '}{t("Neither party is liable for delay or failure caused by events beyond its reasonable control.")}</li>
          <li><strong className="text-black">{t("Notices.")}</strong>{' '}{t("We may notify you via the email address on your account or in app. Legal notices to us go to")}{' '}<a className="underline decoration-black/20 underline-offset-4 hover:text-black" href={`mailto:${LEGAL_CONTACT_EMAIL}`}>{LEGAL_CONTACT_EMAIL}</a>{' '}{t("and")}{' '}{t(LEGAL_ADDRESS)}.</li>
        </ul>
      </LegalSection>

      <LegalSection id="contact" title="16. Contact">
        <LegalContactBlock />
      </LegalSection>
    </>
  );
}

function LegalDocumentsPage({ initialPage }: { initialPage: LegalPage }) {
  const { language, handleLanguageChange } = useSiteLanguage();
  const t = (text: string) => translate(LEGAL_COPY, language, text);
  const [page, setPage] = useState(initialPage);
  const isPrivacy = page === 'privacy';
  const title = t(isPrivacy ? 'Privacy Policy' : 'Terms of Service');

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${title} · JOHN CRM`;
    return () => { document.title = previousTitle; };
  }, [title]);

  useEffect(() => {
    const onPopState = () => {
      const path = currentPath();
      if (path === '/privacy-policy') setPage('privacy');
      if (path === '/terms-of-service') setPage('terms');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (nextPage: LegalPage) => {
    const path = nextPage === 'privacy' ? '/privacy-policy' : '/terms-of-service';
    if (currentPath() !== path || window.location.hash) {
      window.history.pushState(null, '', path);
    }
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <LanguageContext.Provider value={language}>
    <LegalPageLayout
      languageControl={<HeaderSelector id="legal-language" label={SITE_COPY[language].selectors.language} ariaLabel={SITE_COPY[language].selectors.language} options={LANGUAGE_OPTIONS} value={language} onChange={handleLanguageChange} />}
      page={page}
      title={title}
      updated={t('Last updated: 16 November 2026')}
      sections={isPrivacy ? PRIVACY_NAV : TERMS_NAV}
      footer={<Footer language={language} />}
      onNavigate={navigate}
    >
      {isPrivacy ? <PrivacyPolicyContent /> : <TermsOfServiceContent />}
    </LegalPageLayout>
    </LanguageContext.Provider>
  );
}

export function PrivacyPolicyPage() {
  return <LegalDocumentsPage initialPage="privacy" />;
}

export function TermsOfServicePage() {
  return <LegalDocumentsPage initialPage="terms" />;
}

/* ----------------------------------- app ----------------------------------- */

const SHOWCASE_ENABLED = false;

function useSiteLanguage() {
  const [language, setLanguage] = useState<LanguageCode>(() => {
    try {
      const preference = localStorage.getItem(LANGUAGE_PREFERENCE_STORAGE_KEY);
      if (preference === 'EN' || preference === 'CN' || preference === 'HK') return preference;
      // Earlier Chinese selections were manual; the old English value could be automatic.
      const saved = localStorage.getItem('johncrm:language:v1');
      if (saved === 'CN' || saved === 'HK') return saved;
    } catch { /* Use the detected location if browser storage is unavailable. */ }
    return detectInitialLanguage();
  });

  const handleLanguageChange = (nextLanguage: LanguageCode) => {
    setLanguage(nextLanguage);
    try { localStorage.setItem(LANGUAGE_PREFERENCE_STORAGE_KEY, nextLanguage); } catch { /* Optional preference. */ }
  };

  useEffect(() => {
    document.documentElement.lang = language === 'CN' ? 'zh-CN' : language === 'HK' ? 'zh-HK' : 'en';
  }, [language]);

  return { language, handleLanguageChange };
}

export function WebchatPage() {
  const { language, handleLanguageChange } = useSiteLanguage();
  const label = SITE_COPY[language].selectors.language;
  return (
    <LanguageContext.Provider value={language}>
      <WebchatWelcome signupUrl={APP_SIGNUP_URL}>
        <HeaderSelector
          id="language" label={label} ariaLabel={label} options={LANGUAGE_OPTIONS} icon={<Globe aria-hidden="true" />}
          value={language} onChange={handleLanguageChange}
        />
      </WebchatWelcome>
    </LanguageContext.Provider>
  );
}

function LandingPage({ product, industry }: { product?: ProductSlug; industry?: IndustrySlug }) {
  const { language, handleLanguageChange } = useSiteLanguage();
  const [currency, setCurrency] = useState<CurrencyCode>(detectInitialCurrency);

  useEffect(() => {
    let cancelled = false;
    void lookupVisitorCurrency().then((visitorCurrency) => {
      if (!cancelled && visitorCurrency) setCurrency(visitorCurrency);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <LanguageContext.Provider value={language}>
    <div className={`landing-site${product ? ' product-site' : ''}${industry ? ' industry-site' : ''}`}>
      <Nav
        language={language}
        onLanguageChange={handleLanguageChange}
        productPage={Boolean(product || industry)}
      />
      {industry ? <Suspense fallback={<main className="min-h-screen pt-40 text-center" role="status">{language === 'EN' ? 'Loading industry story…' : language === 'CN' ? '正在加载行业案例…' : '正在載入行業案例…'}</main>}><IndustryPage industry={industry} /></Suspense> : product ? <ProductPage product={product} /> : <main className="landing-main">
        <ProductStory language={language} />
        <div className="landing-details">
          <Pricing currency={currency} language={language} />
          <Contact language={language} />
        </div>
      </main>}
      <Footer language={language} />
    </div>
    </LanguageContext.Provider>
  );
}

function currentPath() {
  if (typeof window === 'undefined') return '/';
  return window.location.pathname.replace(/\/+$/, '') || '/';
}

/** Shared, synchronously renderable shell for browser and static documentation. */
export function DocumentationShell({ children }: { children: ReactNode }) {
  const { language, handleLanguageChange } = useSiteLanguage();
  return (
    <LanguageContext.Provider value={language}>
      <div className="landing-site documentation-site">
        <Nav language={language} onLanguageChange={handleLanguageChange} productPage />
        {children}
        <Footer language={language} />
      </div>
    </LanguageContext.Provider>
  );
}

function DocumentationPage({ path }: { path: string }) {
  return (
    <DocumentationShell>
      <Suspense fallback={<main className="min-h-screen pt-40 text-center" aria-busy="true" />}>
        <DocsPage path={path} />
      </Suspense>
    </DocumentationShell>
  );
}

export default function App() {
  const path = currentPath();
  if (path === '/webchat' || path === '/webchat/index.html') return <WebchatPage />;
  if (path === '/docs' || path.startsWith('/docs/')) return <DocumentationPage path={path} />;
  if (path === '/privacy-policy') return <PrivacyPolicyPage />;
  if (path === '/terms-of-service') return <TermsOfServicePage />;
  const service = SERVICES.find(({ slug }) => path === `/services/${slug}` || path === `/services/${slug}/index.html`);
  if (service) return <DocumentationShell><Suspense fallback={<main aria-busy="true" className="min-h-screen" />}>
    <ServicePage service={service.slug} />
  </Suspense></DocumentationShell>;
  const product = PRODUCTS.find(({ slug }) => path === `/product/${slug}`);
  if (product) return <LandingPage product={product.slug} />;
  const industry = INDUSTRIES.find(({ slug }) => path === `/industries/${slug}`);
  if (industry) return <LandingPage industry={industry.slug} />;
  return <LandingPage />;
}
