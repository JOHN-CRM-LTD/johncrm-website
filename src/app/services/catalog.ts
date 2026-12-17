import { ChefHat, House, PanelsTopLeft, MessagesSquare } from 'lucide-react';
import type { LanguageCode } from '../translations/language';

export const SERVICES = [
  {
    slug: 'john-crm',
    icon: MessagesSquare,
    names: ['John CRM', 'John CRM', 'John CRM'],
    taglines: ['AI for the systems you use', '为现有系统加入 AI', '為現有系統加入 AI'],
    description: 'Connect your knowledge base, customer messages and existing databases to John CRM.',
  },
  {
    slug: 'custom-website',
    icon: PanelsTopLeft,
    names: ['Custom Website', '定制网站', '訂製網站'],
    taglines: ['A page designed around you', '为您量身设计的网页', '為您度身設計的網頁'],
    description:
      'Explore original website designs and share your brief for a responsive static website with John CRM chat.',
  },
  {
    slug: 'airbnb',
    icon: House,
    names: ['Airbnb', 'Airbnb', 'Airbnb'],
    taglines: ['Guest guides and stays', '住宿管理与入住指南', '住宿管理及入住指南'],
    description:
      'Manage your rental calendar, private guest guides and requests with the John CRM hospitality workspace.',
  },
  {
    slug: 'kitchens',
    icon: ChefHat,
    names: ['Kitchens', '餐厅厨房', '餐廳廚房'],
    taglines: ['From table to kitchen', '从餐桌到厨房', '由餐桌到廚房'],
    description: 'Connect table orders and kitchen displays with John CRM Enterprise in Australia and Hong Kong.',
  },
] as const;
export type ServiceSlug = (typeof SERVICES)[number]['slug'];
export const languages = { EN: 0, CN: 1, HK: 2 } as const;
export const wording = (language: LanguageCode) => (en: string, cn: string, hk: string) =>
  [en, cn, hk][languages[language]];
