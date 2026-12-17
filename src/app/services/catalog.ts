import { ChefHat, House, PanelsTopLeft, MessagesSquare } from 'lucide-react';
import type { LanguageCode } from '../translations/language';

export const SERVICES = [
  {
    slug: 'john-crm',
    icon: MessagesSquare,
    names: ['JOHN CRM', 'JOHN CRM', 'JOHN CRM'],
    taglines: ['AI for the systems you use', '为现有系统加入 AI', '為現有系統加入 AI'],
    description: 'Connect your knowledge base, customer messages and existing databases to JOHN CRM.',
  },
  {
    slug: 'custom-website',
    icon: PanelsTopLeft,
    names: ['Custom Website', '定制网站', '訂製網站'],
    taglines: ['A page designed around you', '为您量身设计的网页', '為您度身設計的網頁'],
    description:
      'Explore original website designs and share your brief for a responsive static website with JOHN CRM chat.',
  },
  {
    slug: 'airbnb',
    icon: House,
    names: ['Airbnb', 'Airbnb', 'Airbnb'],
    taglines: ['AI answers guests while you’re away', '您不在时，AI 自动回复住客', '您不在時，AI 自動回覆住客'],
    description:
      'Manage your rental calendar, private guest guides and requests with the JOHN CRM hospitality workspace.',
  },
  {
    slug: 'kitchens',
    icon: ChefHat,
    names: ['Kitchens', '餐厅厨房', '餐廳廚房'],
    taglines: ['AI menu help and self-service ordering', 'AI 解答菜单问题，顾客自助点餐', 'AI 解答餐牌問題，客人自助落單'],
    description: 'Connect table orders and kitchen displays with JOHN CRM Enterprise in Australia and Hong Kong.',
  },
] as const;
export type ServiceSlug = (typeof SERVICES)[number]['slug'];
export const serviceTitle = (name: string) => (name === 'JOHN CRM' ? name : name + ' · JOHN CRM');
export const languages = { EN: 0, CN: 1, HK: 2 } as const;
export const wording = (language: LanguageCode) => (en: string, cn: string, hk: string) =>
  [en, cn, hk][languages[language]];
