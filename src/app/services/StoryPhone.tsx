import type { CSSProperties, ReactNode } from 'react';
import {
  AirVent, CalendarCheck, CalendarDays, Car, CheckCheck, ChevronLeft, EllipsisVertical,
  Images, Phone, Reply, ShoppingBag, Ticket, Wifi, type LucideIcon,
} from 'lucide-react';
import type { ServiceStory, StoryLanguage } from './storyData';
import '../../styles/story-phone.css';

type Conversation = [name: string, avatar: string, title: string, detail: string, icon: LucideIcon];

const delay = (ms: number) => ({ '--case-delay': `${ms}ms` } as CSSProperties);

export function StoryPhone({ story, lang }: { story: ServiceStory; lang: StoryLanguage }) {
  const t = (en: string, hk: string, cn = hk) => ({ en, hk, cn })[lang];
  const conversations: Record<ServiceStory['id'], Conversation> = {
    arrival: ['Seaside House', 'villa', t('Private guest guide', '私人住客指南'), t('Wi-Fi from 3 pm', '下午 3 時開放 Wi-Fi', '下午 3 点开放 Wi-Fi'), Wifi],
    cleaner: ['Seaside House', 'villa', t('Spill in the bedroom', '睡房有污漬', '卧室有污渍'), t('Photo received', '已收到相片', '已收到照片'), Images],
    repair: ['Seaside House', 'villa', t('Bedroom AC', '睡房冷氣', '卧室空调'), t('Service request', '維修要求', '维修请求'), AirVent],
    reservation: ['Seaside House', 'villa', t('Reservation', '預訂紀錄', '预订记录'), t('Sophie  ·  3 nights', 'Sophie  ·  3 晚'), CalendarDays],
    dinner: ['Juniper', 'dining', t('Table confirmed', '訂座成功', '订座成功'), t('4 guests  ·  #JR384', '4 位  ·  #JR384'), CalendarCheck],
    stock: ['West End', 'retail', t('Pickup at Central', '中環店取貨', '中环店取货'), t('Today at 5  ·  #CL52', '今日 5 時  ·  #CL52', '今天 5 点  ·  #CL52'), ShoppingBag],
    points: ['Maison', 'parfum', t('View coupon', '查看優惠券', '查看优惠券'), 'MAY22  ↗', Ticket],
    cars: ['Bay Motors', 'automotive', t('Two matches', '兩款合適車輛', '两款匹配车型'), t('View photos', '查看相片', '查看照片'), Car],
  };
  const { id } = story;
  const [name, avatar, title, detail, Icon] = conversations[id];
  const hostReply = id === 'reservation';
  const rewards = id === 'points';
  const guest = ['arrival', 'cleaner', 'repair', 'reservation'].includes(id);
  const customer = guest ? t('Guest', '住客', '房客') : t('Customer', '顧客', '顾客');
  const business = hostReply ? t('Host', '房東', '房东') : 'John';

  const messages = story.chat[lang].map((message, i) => {
    const fromBusiness = (i % 2 === 0) === story.startsJohn;
    const outgoing = !fromBusiness;
    return (
      <li className="sv-phone-bubble sv-case-reveal" data-outgoing={outgoing} key={i} style={rewards ? undefined : delay(80 + i * 275)}>
        <span className="sr-only">{fromBusiness ? business : customer}{t(': ', '：')}</span>
        {message}
        <span className="sv-phone-time" aria-hidden="true">
          9:{37 + i}
          {outgoing && <CheckCheck />}
        </span>
        {rewards && i === 0 && (
          <span className="sv-phone-replies" aria-hidden="true">
            <span><Reply />{story.chat[lang][1]}</span>
            <span><Reply />{t('No', '不兌換', '不兑换')}</span>
          </span>
        )}
      </li>
    );
  });

  // A prior request belongs before the conversation. The car shortlist appears
  // before the buyer's choice. Confirmations follow the last message.
  const position = ['cleaner', 'repair', 'reservation'].includes(id) ? 0 : id === 'cars' ? 2 : messages.length;
  messages.splice(position, 0,
    <li className="sv-phone-ticket sv-case-reveal" key="ticket" style={rewards ? undefined : delay(position ? 880 : 0)}>
      <span className="sv-phone-icon" aria-hidden="true"><Icon strokeWidth={1.7} /></span>
      <span>{title}<span className="sv-phone-detail">{detail}</span></span>
    </li>,
  );

  return (
    <ChatPhone lang={lang} name={name} avatar={avatar} hostReply={hostReply}>
      {messages}
    </ChatPhone>
  );
}

export function ChatPhone({ lang, name, avatar, hostReply, clock = '9:41', children }: {
  lang: StoryLanguage;
  name: string;
  avatar: string;
  hostReply?: boolean;
  clock?: string;
  children: ReactNode;
}) {
  const t = (en: string, hk: string, cn = hk) => ({ en, hk, cn })[lang];
  return (
    <div className="sv-story-phone" lang={t('en', 'zh-HK', 'zh-CN')}>
      <div className="sv-phone-shell" aria-hidden="true">
        <span className="sv-phone-clock">{clock}</span>
        <div className="sv-phone-contact">
          <ChevronLeft strokeWidth={2.3} />
          <img src={`/services/images/avatar-${avatar}.webp`} alt="" width={30} height={30} loading="lazy" decoding="async" />
          <span>
            {name}
            <span className="sv-phone-channel">
              {hostReply ? t('Airbnb host', 'Airbnb 房東', 'Airbnb 房东') : t('Business account', '商業帳戶', '企业账户')}
            </span>
          </span>
          <Phone strokeWidth={1.7} />
          <EllipsisVertical strokeWidth={1.7} />
        </div>
        <span className="sv-phone-day">{t('Today', '今天')}</span>
      </div>
      <ol className="sv-phone-messages" role="list" aria-label={t(`Chat with ${name}`, `與 ${name} 的對話`, `与 ${name} 的对话`)}>
        {children}
      </ol>
    </div>
  );
}
