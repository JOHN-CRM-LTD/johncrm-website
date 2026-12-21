import type { ReactNode } from 'react';
import {
  ArrowRight, ArrowUpRight, BellRing, CalendarCheck, Check, CircleCheck, KeyRound, MapPin,
  Reply, Ship, Store, Ticket, Utensils, Wifi, Wrench, type LucideIcon,
} from 'lucide-react';
import type { ServiceStory, StoryLanguage } from './storyData';
import '../../styles/story-result.css';

const deep = '#06333a', teal = '#107467', muted = '#52696c', lime = '#d8eeab', pale = '#e1f0e8';

// Keep the illustration in the design's 360-unit coordinate system. Each panel
// scales with its own container, including its selectable HTML text.
const unit = (n: number) => (n / 3.6) + 'cqw';
const at = (x: number, y: number) => ({ left: unit(x), top: unit(y) });
const box = (x: number, y: number, w: number, h: number) => ({ ...at(x, y), width: unit(w), height: unit(h) });

function Panel({ height, dark, children }: { height: number; dark?: boolean; children: ReactNode }) {
  return (
    <div className="sv-story-result">
      <div className="sv-result-panel" data-dark={dark} style={{ aspectRatio: '360 / ' + height }}>
        {children}
      </div>
    </div>
  );
}

function icon(Icon: LucideIcon, x: number, y: number, size: number, color = teal, strokeWidth = 1.7) {
  return <Icon aria-hidden="true" style={box(x, y, size, size)} color={color} strokeWidth={strokeWidth} />;
}

function shape(x: number, y: number, width: number, height: number, background: string, radius = 0) {
  return <span aria-hidden="true" style={{ ...box(x, y, width, height), background, borderRadius: unit(radius) }} />;
}

function divider(x: number, y: number, width: number, color = '#d3ddda') {
  return shape(x, y, width, 1, color);
}

function label(value: string, x: number, y: number, color = muted) {
  return <span className="sv-result-label" style={{ ...at(x, y), color }}>{value}</span>;
}

function title(value: string, x: number, y: number, size: number) {
  return <span className="sv-result-title" style={{ ...at(x, y), fontSize: unit(size) }}>{value}</span>;
}

function RouteMap() {
  return (
    <svg aria-hidden="true" style={box(0, 0, 360, 137)} viewBox="0 0 360 137">
      <rect width="360" height="137" fill="#e9e9e0" />
      <path fill="#d6e3ea" d="M0 0h90L74 42 62 50 57 85 30 137H0Z" />
      <path fill="#d0e1c9" d="M206 0h78l-17 40-58-12zM74 79l67 16-13 42H54Z" />
      <path d="M65 -10 205 35 370 35M127 148 180 -10M-10 72 360 128M85 -15 65 53 60 88 24 144M250 150l48-158M80 30 360 96M232 -15l-38 170" stroke="#fff" strokeWidth="6" fill="none" />
      <g fill="none" strokeLinejoin="round">
        <path d="M38 89h26l82 13 15-47 67 16 9-35h62" stroke="#fff" strokeWidth="10" />
        <path d="M38 89h26l82 13 15-47 67 16 9-35h62" stroke="#206e87" strokeWidth="5" strokeLinecap="round" />
      </g>
      <circle fill="#206e87" cx="37" cy="89" r="8" stroke="white" strokeWidth="3" />
      <circle fill="#fff" cx="161" cy="55" r="5" stroke="#206e87" strokeWidth="3" />
    </svg>
  );
}

function Jacket() {
  return (
    <svg aria-hidden="true" style={box(24, 28, 92, 110)} viewBox="0 0 92 110">
      <path d="M33 6h26l6 8 17 8 8 68-15 4-9-45 5 52-23 3-3-9-4 9-21-3 5-52-9 45-15-4 8-68 17-8Z" fill="#21304a" />
      <path d="M34 6 46 54 58 6Z" fill="#0e1c34" />
      <path d="m33 6-9 14 9 1-6 9 19 25Zm26 0 9 14-9 1 6 9-19 25Z" fill="#3c4a61" />
      <path d="M46 55v40M24 74l14-4M54 70l14 4M55 44h11" fill="none" stroke="#617089" strokeWidth="1.4" />
      <g fill="#c5b58b"><circle cx="43" cy="62" r="1.6" /><circle cx="43" cy="77" r="1.6" /></g>
    </svg>
  );
}

export function StoryResult({ story, lang }: { story: ServiceStory; lang: StoryLanguage }) {
  const t = (en: string, hk: string, cn = hk) => ({ en, hk, cn })[lang];
  const outcome = story.outcome[lang];
  const now = t('Now', '剛剛', '刚刚');
  switch (story.id) {
    case 'arrival':
      return (
        <Panel height={209}>
          <RouteMap />
          {icon(Ship, 23, 48, 25, deep)}
          {label(t('Ferry', '碼頭', '码头'), 18, 102, 'inherit')}
          {label(t('Café', '咖啡店'), 145, 24, 'inherit')}
          {icon(MapPin, 283, 6, 33, deep, 2.5)}
          <span className="sv-result-gate" style={box(253, 51, 90, 20)}>{t('Blue gate', '藍色大閘', '蓝色大门')}</span>
          {shape(17, 153, 40, 40, pale, 20)}
          {icon(KeyRound, 26, 162, 22)}
          {title(outcome, 69, 158, 23)}
          {icon(Wifi, 311, 161, 24)}
        </Panel>
      );
    case 'cleaner':
      return (
        <Panel height={150}>
          {icon(BellRing, 21, 18, 19)}
          {label(t('Host notification', '房東通知', '房东通知'), 49, 19)}
          {label(now, 303, 19)}
          {divider(20, 53, 320)}
          {shape(20, 71, 57, 59, pale, 12)}
          {icon(CalendarCheck, 33, 85, 31)}
          {title(outcome, 92, 71, 21)}
          <span style={{ ...at(93, 105), color: muted, letterSpacing: unit(-.2) }}>
            {t('Maya  ·  Guest will be home', 'Maya  ·  住客會在場', 'Maya  ·  房客会在场')}
          </span>
        </Panel>
      );
    case 'repair':
      return (
        <Panel height={181} dark>
          {label(t('AC call-out fee', '冷氣維修上門費', '空调维修上门费'), 22, 19, '#c5d9d6')}
          {title('HK$300', 21, 44, 30)}
          {icon(CircleCheck, 212, 46, 21, lime)}
          <span className="sv-result-approved" style={at(241, 46)}>{t('Approved', '已批准')}</span>
          {divider(22, 95, 316, '#45646a')}
          {icon(Wrench, 23, 123, 27, 'white')}
          {title(outcome, 65, 112, 22)}
          {label(t('Guest and technician confirmed', '住客及師傅已確認', '房客和师傅已确认'), 66, 145, '#c5d9d6')}
        </Panel>
      );
    case 'reservation':
      return (
        <Panel height={161}>
          <img src="/services/images/villa.small.webp" alt="" loading="lazy" decoding="async" style={box(15, 15, 94, 131)} />
          {label(t('Airbnb reservation', 'Airbnb 預訂', 'Airbnb 预订'), 126, 21)}
          {title('Seaside House', 125, 45, 22)}
          <span style={{ ...at(126, 79), color: muted }}>{t('Sophie  ·  3 nights', 'Sophie  ·  3 晚')}</span>
          {icon(Reply, 126, 115, 21, teal, 2.2)}
          <span className="sv-result-status" style={at(155, 115)}>{outcome}</span>
        </Panel>
      );
    case 'dinner':
      return (
        <Panel height={157}>
          {shape(53, 24, 38, 15, '#79a699', 7)}
          {shape(53, 115, 38, 15, '#79a699', 7)}
          {shape(19, 58, 15, 38, '#79a699', 7)}
          {shape(110, 58, 15, 38, '#79a699', 7)}
          {shape(35, 40, 74, 74, deep, 27)}
          {icon(Utensils, 57, 62, 30, 'white')}
          {label(t('Emily  /  Tonight', 'Emily  /  今晚'), 143, 23)}
          {title(outcome, 142, 47, lang === 'en' ? 19 : 17)}
          {divider(143, 91, 192)}
          {shape(143, 109, 22, 22, teal, 11)}
          {icon(Check, 146.74, 112.74, 14.52, 'white', 2.6)}
          <span className="sv-result-reference" style={at(175, 110)}>#JR384</span>
        </Panel>
      );
    case 'stock':
      return (
        <Panel height={171}>
          {shape(16, 16, 108, 139, '#eeede7', 12)}
          <Jacket />
          {label(t('Navy jacket  /  M', '深藍色外套  /  M', '深蓝色外套  /  M'), 140, 20)}
          {title(outcome, 139, 43, 19)}
          {divider(140, 88, 197)}
          {icon(Store, 140, 104, 19)}
          <span style={{ ...at(167, 104), fontWeight: 600, lineHeight: unit(19) }}>{t('Central', '中環店', '中环店')}</span>
          {label(t('Collect in store  ·  #CL52', '到店取貨  ·  #CL52', '到店取货  ·  #CL52'), 141, 133)}
        </Panel>
      );
    case 'points':
      return (
        <Panel height={184} dark>
          {icon(Ticket, 21, 21, 26, lime)}
          {title(outcome, 60, 19, 21)}
          <span className="sv-result-points" style={at(22, 64)}>720</span>
          {label(t('Balance', '原有積分', '原有积分'), 22, 97, '#c6ddda')}
          {icon(ArrowRight, 95, 71, 18, 'white')}
          <span className="sv-result-points" style={at(135, 64)}>−500</span>
          {label(t('Redeemed', '已兌換', '已兑换'), 135, 97, '#c6ddda')}
          {icon(ArrowRight, 212, 71, 18, 'white')}
          <span className="sv-result-points" style={{ ...at(248, 64), color: lime }}>220</span>
          {label(t('Left', '餘額', '余额'), 248, 97, '#c6ddda')}
          <span className="sv-result-voucher" style={at(22, 145)}>MAY22</span>
          <svg style={box(21, 128, 318, 41)} aria-hidden="true" viewBox="0 0 318 41" fill="#d6e7e1">
            <path d="M0 2H318" stroke="#89afa3" strokeWidth="2" strokeDasharray="4 4" />
            {Array.from({ length: 57 }, (_, i) => (
              <rect key={i} x={129 + i * 3.25} y={17} width={[1, 2.5, 1.5, 2, 1][(i * i + i) % 5]} height={24} />
            ))}
          </svg>
        </Panel>
      );
    case 'cars':
      return (
        <Panel height={180}>
          {icon(BellRing, 19, 18, 22)}
          {label(outcome, 50, 20, teal)}
          {label(now, 305, 20)}
          {title(t('Blue hybrid SUV', '藍色混能 SUV', '蓝色混动 SUV'), 20, 55, 24)}
          <span className="sv-result-budget" style={at(21, 91)}>
            {t('Ready to buy  ·  Under HK$200,000', '有意購買  ·  預算低於 20 萬港元', '有意购买  ·  预算低于 20 万港元')}
          </span>
          {divider(21, 130, 316)}
          <span className="sv-result-status" style={at(21, 144)}>{t('Open conversation', '開啟對話', '打开对话')}</span>
          {icon(ArrowUpRight, 316, 144, 20)}
        </Panel>
      );
  }
}
