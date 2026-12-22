import { ChevronLeft, Clock3, Store } from 'lucide-react';
import type { StoryLanguage } from './storyData';
import '../../styles/kitchen-orders.css';

const localize = (lang: StoryLanguage) => (en: string, hk: string, cn = hk) => ({ en, hk, cn })[lang];

// Use the tablet's 339-unit frame and the shared phone's 250-unit display.
const unit = (n: number) => `calc(${n} * var(--ku))`;
const box = (x: number, y: number, w: number, h: number) => ({
  left: unit(x), top: unit(y), width: unit(w), height: unit(h),
});
const text = (x: number, y: number, w: number, size: number, line: number, weight = 500) => ({
  left: unit(x), top: unit(y), width: unit(w),
  fontSize: unit(size), lineHeight: unit(line), fontWeight: weight,
});

export function WaiterTablet({ lang }: { lang: StoryLanguage }) {
  const t = localize(lang);
  return (
    <div
      className="sv-ko-tablet" lang={t('en', 'zh-HK', 'zh-CN')}
      role="group" aria-label={t('Waiter tablet', '侍應平板電腦', '服务员平板电脑')}
    >
      <div className="sv-ko-rim" aria-hidden="true" />
      <div className="sv-ko-screen sv-ko-plane" style={box(12, 14, 315, 378)}>
        <div className="sv-ko-nav sv-ko-plane" style={box(0, 0, 315, 50)}>
          <ChevronLeft aria-hidden="true" style={box(12, 14, 21, 21)} strokeWidth={1.7} />
          <span style={text(40, 13, 184, 17, 23, 600)}>Juniper</span>
          <time className="sv-ko-time" style={text(217, 15, 78, 14, 20)}>12:24</time>
        </div>
        <span className="sv-ko-heading sv-case-reveal" style={text(19, 68, 267, 23, 30, 600)}>
          {t('Ready for delivery', '可以上菜')}
        </span>
        <div className="sv-ko-batch sv-ko-plane sv-case-reveal" style={box(16, 116, 283, 221)}>
          <span style={text(17, 15, 135, 21, 28, 600)}>{t('Table 8', '8 號枱', '8 号桌')}</span>
          <span className="sv-ko-time" style={text(133, 20, 132, 14, 21)}>
            {t('#38  ·  8 min', '#38  ·  8 分鐘', '#38  ·  8 分钟')}
          </span>
          <span className="sv-ko-rule" style={box(17, 55, 249, 1)} />
          <span style={text(17, 73, 253, 18, 24)}>{t('2 × Tomato bruschetta', '2 × 番茄多士', '2 × 番茄吐司')}</span>
          <Clock3 aria-hidden="true" style={box(18, 112, 16, 16)} strokeWidth={1.7} />
          <span className="sv-ko-more" style={text(41, 110, 203, 14, 20)}>
            {t('More to come', '還有菜式未上', '还有菜未上')}
          </span>
          <span className="sv-ko-delivered sv-case-reveal" style={box(16, 154, 251, 49)}>
            {t('Delivered', '已上菜')}
          </span>
        </div>
      </div>
    </div>
  );
}

export function PickupScreen({ lang }: { lang: StoryLanguage }) {
  const t = localize(lang);
  return (
    <div className="sv-ko-pickup sv-ko-plane">
      <span className="sv-ko-heading sv-case-reveal" style={text(16, 96, 219, 22, 28, 600)}>
        {t('Your orders', '我的訂單', '我的订单')}
      </span>
      <div className="sv-ko-receipt sv-ko-plane sv-case-reveal" style={box(12, 144, 226, 255)}>
        <span className="sv-ko-number" style={text(13, 15, 140, 20, 26, 600)}>
          {t('Pickup #57', '自取 #57')}
        </span>
        <time className="sv-ko-time" style={text(156, 19, 57, 13, 19)}>12:20</time>
        <span className="sv-ko-status" style={text(29, 50, 182, 15, 21, 600)}>
          {t('Being prepared', '準備中', '准备中')}
        </span>
        <span className="sv-ko-estimate" style={text(29, 74, 184, 14, 20, 400)}>
          {t('Ready about 12:40', '預計 12:40 可取餐', '预计 12:40 可取餐')}
        </span>
        <span className="sv-ko-rule" style={box(13, 110, 200, 1)} />
        <img
          src="/services/stories/kitchens/dish.webp" alt="" loading="lazy" decoding="async"
          className="sv-ko-dish" style={box(13, 127, 52, 55)}
        />
        <span style={text(77, 135, 141, 15, 19)}>
          {t('1 × Mushroom\ntagliatelle', '1 × 蘑菇寬麵', '1 × 蘑菇宽面')}
        </span>
        <span className="sv-ko-rule" style={box(13, 199, 200, 1)} />
        <span style={text(14, 214, 73, 15, 21, 600)}>{t('Total', '合計', '合计')}</span>
        <span className="sv-ko-price" style={text(106, 212, 106, 17, 23, 600)}>HK$128</span>
      </div>
      <div className="sv-ko-payment sv-case-reveal" style={text(53, 423, 179, 15, 21)}>
        <Store aria-hidden="true" style={box(-32, 2, 20, 20)} strokeWidth={1.7} />
        {t('Pay at the counter\nwhen you collect.', '取餐時請到櫃枱付款。', '取餐时请到柜台付款。')}
      </div>
    </div>
  );
}
