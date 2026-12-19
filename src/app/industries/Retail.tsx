import { useState } from 'react';
import { Check, Clock3, Gift, MapPin, MessageCircle, RotateCcw, Store } from 'lucide-react';
import blazerImage from '../../assets/industries/blazer.webp';
import { useWords } from '../services/presentation';
import { Choices, DemoAction, Row, ScreenTitle, Status, Workspace, type PreviewProps } from './Workspace';

export default function Retail(props: PreviewProps) {
  const t = useWords();
  const [status, setStatus] = useState(0);
  const [size, setSize] = useState(1);
  const [sent, setSent] = useState(false);
  const stores = [t('Central', '中环', '中環'), t('Harbour', '海港', '海港'), t('Causeway Bay', '铜锣湾', '銅鑼灣')];
  const blazer = t('Linen blazer', '亚麻西装', '亞麻西裝');
  const sizes = ['S', 'M', 'L'];
  const stock = [[8, 4, 13], [2, 18, 9], [14, 7, 4]][size];
  const stages = [t('Confirm hold', '确认预留', '確認預留'), t('Mark collected', '确认取货', '確認取貨'), t('Reset demo', '重置示例', '重設示例')];

  return (
    <Workspace {...props}>
      {props.selected === 0 && <>
        <ScreenTitle detail={<Store />}>{t('Reservations', '商品预留', '貨品預留')}</ScreenTitle>
        <Row photo={blazerImage} title={blazer} subtitle={t('Sand · Size M', '沙色 · M 码', '沙色 · M 碼')}>
          <strong>× 1</strong>
        </Row>
        <Row icon={MapPin} title={stores[0]} subtitle="Sam Lee">
          <small><Clock3 />{t('Today, 4 pm', '今天下午 4 时', '今天下午 4 時')}</small>
        </Row>
        <div className="iw-foot">
          {status ? <Status>{status === 1 ? t('Reserved', '已预留', '已預留') : t('Collected', '已取货', '已取貨')}</Status>
            : <small>{t('Awaiting manager', '等待店长确认', '等候店長確認')}</small>}
          <DemoAction onClick={() => setStatus((status + 1) % 3)}>
            {status === 2 ? <RotateCcw /> : <Check />}{stages[status]}
          </DemoAction>
        </div>
      </>}
      {props.selected === 1 && <>
        <ScreenTitle detail={blazer}>{t('Shop inventory', '门店库存', '分店存貨')}</ScreenTitle>
        <Choices label={t('Size', '尺码', '尺碼')} index={size} options={sizes} onChange={setSize} />
        <div className="iw-stock">
          {stock.map((amount, i) => (
            <div key={i}>
              <strong>{stores[i]}</strong>
              <meter min={0} max={20} low={5} optimum={20} value={amount} aria-label={stores[i]} />
              <span>{amount}</span>
            </div>
          ))}
        </div>
      </>}
      {props.selected === 2 && <>
        <ScreenTitle detail="Sam Lee">{t('Membership', '会员', '會員')}</ScreenTitle>
        <div className="iw-offer">
          <Gift aria-hidden="true" />
          <strong>{t('15% off', '八五折', '八五折')}</strong>
          <small>MEMBER15 · {t('Ends 30 Sep', '9 月 30 日到期', '9 月 30 日到期')}</small>
        </div>
        <div className="iw-foot">
          <strong>{t('480 points', '480 积分', '480 積分')}</strong>
          {sent ? <Status>{t('Offer sent', '已发送优惠', '已傳送優惠')}</Status>
            : <DemoAction onClick={() => setSent(true)}><MessageCircle />{t('Send offer', '发送优惠', '傳送優惠')}</DemoAction>}
        </div>
      </>}
    </Workspace>
  );
}
