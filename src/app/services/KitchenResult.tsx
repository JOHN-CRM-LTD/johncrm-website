import type { ReactNode } from 'react';
import {
  ChefHat, CheckCheck, CircleCheck, Clock3, Flame, Leaf, QrCode, ReceiptText,
  ShoppingBag, TabletSmartphone, type LucideIcon,
} from 'lucide-react';
import type { KitchenId } from './kitchenData';
import type { StoryLanguage } from './storyData';
import '../../styles/kitchen-result.css';

const dimensions = {
  menu: [366, 158],
  table: [386, 231],
  pass: [372, 180],
  pickup: [362, 157],
} as const;

const deep = '#06333a', teal = '#107467', muted = '#52696c', lime = '#d8eeab', amber = '#fdd493';

export function KitchenResult({ id, lang }: { id: KitchenId; lang: StoryLanguage }) {
  const t = (en: string, hk: string, cn = hk) => ({ en, hk, cn })[lang];
  const table = t('Table 8', '8 號枱', '8 号桌');
  const pasta = t('Mushroom tagliatelle', '蘑菇寬麵', '蘑菇宽面');
  const starter = t('Tomato bruschetta', '番茄多士', '番茄吐司');

  // Each card uses its own Figma width as the basis for coordinates and type.
  const [width, height] = dimensions[id];
  const unit = (n: number) => (n * 100 / width) + 'cqw';
  const box = (x: number, y: number, w: number, h: number) => ({
    left: unit(x), top: unit(y), width: unit(w), height: unit(h),
  });

  function icon(Icon: LucideIcon, x: number, y: number, size: number, color = teal, label?: string) {
    return (
      <Icon
        style={box(x, y, size, size)}
        color={color}
        strokeWidth={Icon === CheckCheck ? 2 : 1.7}
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
      />
    );
  }

  function text(
    value: string, x: number, y: number, w: number, size: number, leading: number,
    weight = 500, color = 'inherit', textAlign: 'left' | 'center' | 'right' = 'left', tracking = -size * .021,
  ) {
    return (
      <span style={{
        left: unit(x), top: unit(y), width: unit(w), color, textAlign, fontWeight: weight,
        fontSize: unit(size), lineHeight: unit(leading), letterSpacing: unit(tracking),
      }}>{value}</span>
    );
  }

  function rule(x: number, y: number, w: number, background = '#d3ddda') {
    return <span aria-hidden="true" style={{ ...box(x, y, w, 1), background }} />;
  }

  function perforation(x: number, y: number, w: number, color: string) {
    return (
      <svg aria-hidden="true" style={box(x, y, w, 2)} viewBox={`0 0 ${w} 2`}>
        <path d={`M0 1H${w}`} stroke={color} strokeWidth="1.4" strokeDasharray="4 4" />
      </svg>
    );
  }

  function card(label: string, children: ReactNode) {
    return (
      <div className="sv-kr-result" role="group" aria-label={label} style={{ aspectRatio: width + ' / ' + height }}>
        <div className="sv-kr-panel" data-card={id} style={{
          borderRadius: unit(18), boxShadow: `0 ${unit(12)} ${unit(34)} rgb(11 41 43 / 16%)`,
        }}>
          {children}
        </div>
      </div>
    );
  }

  switch (id) {
    case 'menu':
      return card(t('Lunch menu', '午餐餐牌', '午餐菜单'), <>
        <img src="/services/stories/kitchens/dish.webp" alt="" loading="lazy" decoding="async"
          style={{ ...box(12, 12, 135, 134), borderRadius: unit(11) }} />
        {icon(Leaf, 164, 18, 16)}
        {text(t('Vegetarian', '素食'), 186, 16, 145, 14, 20, 500, teal)}
        {text(pasta.replace(' ', '\n'), 163, lang === 'en' ? 45 : 57, 189, 23, 24, 600, 'inherit', 'left', -.83)}
        {rule(163, 105, 183)}
        {text('HK$128', 163, 114, 178, 21, 27, 600, deep)}
      </>);

    case 'table':
      return card(t('Itemised bill', '帳單明細', '账单明细'), <>
        {icon(ReceiptText, 20, 18, 22)}
        {text(table, 53, 15, 155, 22, 28, 600, deep)}
        {text(t('2 orders', '2 張單', '2 笔订单'), 240, 20, 124, 15, 21, 400, muted, 'right')}
        {rule(20, 55, 345)}
        {icon(QrCode, 21, 70, 19, teal, t('QR order', '掃碼落單', '扫码点餐'))}
        {text('2 × ' + starter, 54, 68, 245, 16, 22)}
        {text('$96', 290, 68, 75, 16, 22, 500, 'inherit', 'right')}
        {text('2 × ' + pasta, 54, 97, 236, 16, 22)}
        {text('$256', 290, 97, 75, 16, 22, 500, 'inherit', 'right')}
        {icon(TabletSmartphone, 20, 134, 20, teal, t('Waiter order', '侍應加單', '服务员加单'))}
        {text(t('1 × Sparkling water', '1 × 有氣水', '1 × 气泡水'), 54, 133, 226, 16, 22)}
        {text('$38', 290, 133, 75, 16, 22, 500, 'inherit', 'right')}
        {perforation(20, 170, 345, '#9db9b1')}
        {text(t('Table total', '本枱合計', '本桌合计'), 21, 188, 160, 17, 24, 500, deep)}
        {text('HK$390', 189, 183, 176, 25, 31, 600, teal, 'right', -.94)}
      </>);

    case 'pass':
      return card(t('Kitchen ticket', '廚房出餐單', '厨房出餐单'), <>
        {icon(ChefHat, 20, 19, 24, lime)}
        {text(table, 54, 16, 150, 22, 29, 600)}
        {text(t('#38  ·  8 min', '#38  ·  8 分鐘', '#38  ·  8 分钟'), 211, 21, 140, 15, 21, 500, '#c1d8d3', 'right')}
        {rule(20, 59, 332, '#45686a')}
        {text('2 × ' + starter, 20, 80, 227, 16.5, 22)}
        {icon(CircleCheck, 270, 82, 18, lime)}
        {text(t('Ready', '待上枱', '待上桌'), 293, 81, 59, 15, 21, 500, lime, 'right')}
        {text('2 × ' + pasta, 20, 128, 228, 16.5, 22)}
        {icon(Flame, 259, 129, 18, amber)}
        {text(t('Cooking', '烹調中', '烹饪中'), 281, 128, 71, 15, 21, 500, amber, 'right')}
      </>);

    case 'pickup':
      return card(t('Pickup ticket', '取餐單', '取餐单'), <>
        <span aria-hidden="true" style={{ ...box(0, 0, 115, 157), background: deep }} />
        {text(t('PICKUP', '外賣自取', '外卖自取'), 4, 36, 107, 12, 17, 600, lime, 'center', 1.6)}
        {text('#57', 2, 58, 111, 42, 49, 600, '#fff', 'center', -1.8)}
        {icon(ShoppingBag, 133, 21, 18)}
        {text(t('Ready to collect', '可以取餐'), 158, 18, 192, 20, 25, 600, deep, 'left', -.6)}
        {perforation(134, 58, 209, '#a5bdb4')}
        {text('1 × ' + pasta, 134, 73, 218, 16, 23)}
        {icon(Clock3, 134, 111, 15, muted)}
        {text('12:40', 156, 108, 121, 14, 20, 400, muted)}
        {icon(CheckCheck, 310, 105, 24)}
      </>);
  }
}
