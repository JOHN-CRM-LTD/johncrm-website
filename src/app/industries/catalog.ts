import { CarFront, GraduationCap, HeartPulse, House, ShieldCheck, ShoppingBag, Utensils } from 'lucide-react';

export const INDUSTRIES = [
  {
    slug: 'retail', name: 'Retail', cn: '零售', hk: '零售', icon: ShoppingBag,
    description: ['Stock, reservations and loyalty', '库存、预留与会员积分', '庫存、預留及會員積分'],
  },
  {
    slug: 'restaurants', name: 'Restaurants', cn: '餐厅', hk: '餐廳', icon: Utensils,
    description: ['Table orders and kitchen displays', '餐桌点单与厨房显示屏', '餐桌落單及廚房顯示屏'],
  },
  {
    slug: 'hospitality', name: 'Hospitality', cn: '住宿', hk: '住宿', icon: House,
    description: ['Airbnb stays and guest guides', 'Airbnb 住宿与住客指南', 'Airbnb 住宿及住客指南'],
  },
  {
    slug: 'healthcare', name: 'Healthcare', cn: '医疗', hk: '醫療', icon: HeartPulse,
    description: ['Clinic visits and appointments', '门诊咨询与预约', '診所查詢及預約'],
  },
  {
    slug: 'insurance', name: 'Insurance', cn: '保险', hk: '保險', icon: ShieldCheck,
    description: ['Policies, quotes and agent handover', '保单、报价与转接专员', '保單、報價及轉接專員'],
  },
  {
    slug: 'education', name: 'Education', cn: '教育', hk: '教育', icon: GraduationCap,
    description: ['Timetables and reminders', '课表与上课提醒', '課表及上課提醒'],
  },
  {
    slug: 'automotive', name: 'Automotive', cn: '汽车', hk: '汽車', icon: CarFront,
    description: ['Car enquiries and test drives', '车型咨询与试驾', '車款查詢及試駕'],
  },
] as const;

export type IndustrySlug = (typeof INDUSTRIES)[number]['slug'];
