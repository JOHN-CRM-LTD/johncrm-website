import { Check, CheckCheck, QrCode, ShoppingBag, Utensils } from 'lucide-react';
import type { KitchenId } from './kitchenData';
import { ChatPhone } from './StoryPhone';
import { PickupScreen, WaiterTablet } from './KitchenOrders';
import type { StoryLanguage } from './storyData';
import '../../styles/kitchen-stories.css';

const localize = (lang: StoryLanguage) => (en: string, hk: string, cn = hk) => ({ en, hk, cn })[lang];

function MenuChat({ lang }: { lang: StoryLanguage }) {
  const t = localize(lang);
  const diner = t('Diner', '客人');
  const messages = [
    t('Anything vegetarian\nfor lunch today?', '今日午餐有冇素食？', '今天午餐有素食吗？'),
    t('Our mushroom\ntagliatelle is vegetarian.\nIt’s HK$128.', '我哋嘅蘑菇寬麵係素食，HK$128 一份。', '我们的蘑菇宽面是素食，每份 HK$128。'),
    t('Can I see a photo?', '有冇相睇下？', '能看看照片吗？'),
  ];
  return (
    <ChatPhone lang={lang} name="Juniper" avatar="dining" clock="12:12">
      {messages.map((message, index) => {
        const outgoing = index !== 1;
        return (
          <li className="sv-phone-bubble sv-case-reveal" data-outgoing={outgoing} key={index}>
            <span className="sr-only">{outgoing ? diner : 'John'}{t(': ', '：')}</span>
            {message}
            <span className="sv-phone-time" aria-hidden="true">
              12:{10 + index}
              {outgoing && <CheckCheck />}
            </span>
          </li>
        );
      })}
      <li className="sv-menu-dish sv-case-reveal">
        <img
          src="/services/stories/kitchens/dish.webp" loading="lazy" decoding="async"
          alt={t('John sent a photo of the mushroom tagliatelle.', 'John 傳送了蘑菇寬麵的相片。', 'John 发来了蘑菇宽面的照片。')}
        />
        <span aria-hidden="true">12:12</span>
      </li>
    </ChatPhone>
  );
}

function TableOrder({ lang }: { lang: StoryLanguage }) {
  const t = localize(lang);
  return (
    <>
      <div className="sv-table-sent sv-case-reveal">
        <Check aria-hidden="true" strokeWidth={2.4} />
        <strong>{t('Order sent', '已落單', '已下单')}</strong>
        {t('In the kitchen, being prepared', '廚房準備中', '厨房正在准备')}
      </div>
      <div className="sv-table-order sv-case-reveal">
        <span>#38  ·  12:16</span>
        <div><span>{t('2 × Tomato bruschetta', '2 × 番茄多士', '2 × 番茄吐司')}</span><span>$96</span></div>
        <div><span>{t('2 × Mushroom\ntagliatelle', '2 × 蘑菇寬麵', '2 × 蘑菇宽面')}</span><span>$256</span></div>
        <div><span>{t('Total', '合計', '合计')}</span><span>HK$352</span></div>
      </div>
      <div className="sv-table-options sv-case-reveal">
        <span>{t('View table’s orders', '查看本枱訂單', '查看本桌订单')}</span>
        {t('Keep ordering', '繼續落單', '继续点餐')}
      </div>
    </>
  );
}

export function KitchenDevice({ id, lang }: { id: KitchenId; lang: StoryLanguage }) {
  const t = localize(lang);
  if (id === 'menu') return <MenuChat lang={lang} />;
  if (id === 'pass') return <WaiterTablet lang={lang} />;

  const pickup = id === 'pickup';
  const Icon = pickup ? ShoppingBag : QrCode;
  return (
    <div className="sv-story-phone" lang={t('en', 'zh-HK', 'zh-CN')}>
      <div className="sv-phone-shell" aria-hidden="true">
        <span className="sv-phone-clock">{pickup ? '12:20' : '12:16'}</span>
      </div>
      <div className="sv-order-screen">
        <div className="sv-order-header">
          <Utensils aria-hidden="true" strokeWidth={1.7} />
          <span>Juniper</span>
          <Icon aria-hidden="true" strokeWidth={1.7} />
          {pickup ? t('Pickup', '自取') : t('Table 8', '8 號枱', '8 号桌')}
        </div>
        {pickup ? <PickupScreen lang={lang} /> : <TableOrder lang={lang} />}
      </div>
    </div>
  );
}
