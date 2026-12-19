import { useState } from 'react';
import { Check, ChefHat, Clock3, ConciergeBell, Minus, Plus, RotateCcw } from 'lucide-react';
import pasta from '../../assets/industries/pasta.webp';
import { useWords } from '../services/presentation';
import { Choices, DemoAction, Row, ScreenTitle, Status, Workspace, type PreviewProps } from './Workspace';

type Ticket = {
  table: number;
  minutes: number;
  items: { dish: number; count: number; ready?: boolean; noChilli?: boolean }[];
  served?: boolean;
};

const initialTickets: Ticket[] = [
  { table: 8, minutes: 4, items: [{ dish: 0, count: 1 }, { dish: 1, count: 1, noChilli: true }] },
  { table: 5, minutes: 2, items: [{ dish: 2, count: 2 }, { dish: 3, count: 1 }] },
  { table: 2, minutes: 6, items: [{ dish: 3, count: 2, ready: true }] },
];

const ready = (ticket: Ticket) => ticket.items.every(item => item.ready);

export default function Restaurant(props: PreviewProps) {
  const t = useWords();
  const [tickets, setTickets] = useState(initialTickets);
  const [amounts, setAmounts] = useState([1, 1]);
  const [view, setView] = useState(0);
  const dishes = [
    t('Sea bass', '海鲈鱼', '海鱸魚'), t('Linguine', '扁意面', '扁意粉'),
    t('Risotto', '意式烩饭', '意大利飯'), t('Burrata', '布拉塔奶酪', '布拉塔芝士'),
  ];
  const table = (n: number) => t(`Table ${n}`, `${n} 号桌`, `${n} 號枱`);
  const kitchen = t('Kitchen', '厨房', '廚房');
  const done = t('All done', '全部完成', '全部完成');
  const undo = t('Undo', '撤销', '復原');
  const menuOrder = tickets.find(ticket => ticket.table === 4);
  const visible = tickets.filter(ticket => ready(ticket) === (view === 2));
  const totals = dishes.map((_, i) => tickets.flatMap(order => order.items)
    .reduce((sum, item) => sum + (item.dish === i && !item.ready ? item.count : 0), 0));

  function update(ticket: Ticket, change: Partial<Ticket>) {
    setTickets(tickets.map(order => order === ticket ? { ...order, ...change } : order));
  }

  function sendOrder() {
    const items = amounts.map((count, dish) => ({ dish, count })).filter(item => item.count);
    setTickets([{ table: 4, minutes: 0, items }, ...tickets]);
    setView(0);
    props.onSelect(1);
  }

  return (
    <Workspace {...props}>
      {props.selected === 0 && <>
        <ScreenTitle detail={table(4)}>{t('Table ordering', '餐桌点单', '餐桌落單')}</ScreenTitle>
        {[0, 1].map(i => (
          <Row key={i} photo={i === 0 ? '/services/images/course.small.webp' : pasta} title={dishes[i]}>
            <div className="iw-stepper">
              <button type="button" disabled={!!menuOrder || !amounts[i]} aria-label={t('Remove', '减少', '減少') + ' ' + dishes[i]}
                onClick={() => setAmounts(amounts.map((count, j) => i === j ? count - 1 : count))}><Minus /></button>
              <output>{amounts[i]}</output>
              <button type="button" disabled={!!menuOrder || amounts[i] >= 9} aria-label={t('Add', '增加', '增加') + ' ' + dishes[i]}
                onClick={() => setAmounts(amounts.map((count, j) => i === j ? count + 1 : count))}><Plus /></button>
            </div>
          </Row>
        ))}
        {menuOrder ? (
          <div className="iw-foot">
            <Status>{menuOrder.served ? t('Served', '已上菜', '已上菜') : ready(menuOrder) ? t('Ready', '已备好', '已備妥') : t('Order sent', '已下单', '已落單')}</Status>
            <DemoAction onClick={() => { setTickets(initialTickets); setAmounts([1, 1]); setView(0); }}>
              <RotateCcw />{t('Reset demo', '重置示例', '重設示例')}
            </DemoAction>
          </div>
        ) : <DemoAction disabled={!amounts.some(Boolean)} onClick={sendOrder}>
          <ChefHat />{t('Send to kitchen', '发送至厨房', '傳送至廚房')}
        </DemoAction>}
      </>}

      {props.selected === 1 && <>
        <ScreenTitle detail={<><Clock3 />{t('7:15 pm', '下午 7:15', '下午 7:15')}</>}>{kitchen}</ScreenTitle>
        <Choices label={kitchen} index={view} onChange={setView}
          options={[t('To make', '待制作', '待製作'), t('By dish', '按菜品', '按菜式'), t('Sent out', '已出餐', '已出餐')]} />
        {visible.length === 0 ? (
          <Status>{view === 2 ? t('No dishes sent out', '还没有出餐记录', '暫時沒有出餐紀錄') : t('All orders ready', '所有订单已备好', '所有訂單已備妥')}</Status>
        ) : view === 1 ? (
          <div className="iw-dishes">
            {totals.map((count, i) => count > 0 && <Row key={i} title={dishes[i]}><strong>× {count}</strong></Row>)}
          </div>
        ) : (
          <div className="iw-tickets">
            {visible.map(ticket => (
              <article className="iw-ticket" key={ticket.table}>
                <div><strong>{table(ticket.table)}</strong>
                  <small><Clock3 />{ticket.minutes ? t(ticket.minutes + ' min', ticket.minutes + ' 分钟', ticket.minutes + ' 分鐘') : t('New', '新单', '新單')}</small>
                </div>
                {ticket.items.map(item => (
                  <button key={item.dish} type="button" className="iw-dish" aria-pressed={!!item.ready} disabled={!!ticket.served}
                    onClick={() => update(ticket, { items: ticket.items.map(row => row === item ? { ...row, ready: !row.ready } : row) })}>
                    {item.count} × {dishes[item.dish]}{item.ready && <Check />}
                    {item.noChilli && <small>{t('No chilli', '不加辣', '走辣')}</small>}
                  </button>
                ))}
                {ticket.served ? <Status>{t('Served', '已上菜', '已上菜')}</Status>
                  : <DemoAction label={`${table(ticket.table)} · ${view === 2 ? undo : done}`}
                    onClick={() => update(ticket, { items: ticket.items.map(item => ({ ...item, ready: view !== 2 })) })}>
                    {view === 2 ? <><RotateCcw />{undo}</> : <>{done}<Check /></>}
                  </DemoAction>}
              </article>
            ))}
          </div>
        )}
      </>}

      {props.selected === 2 && <>
        <ScreenTitle detail={<ConciergeBell />}>{t('Table service', '上菜', '上菜')}</ScreenTitle>
        {!tickets.some(ready) && <Status>{t('Waiting for the kitchen', '等待厨房出餐', '等候廚房出餐')}</Status>}
        {tickets.filter(ready).map(ticket =>
          <Row key={ticket.table} icon={ConciergeBell} title={table(ticket.table)}
            subtitle={ticket.items.map(item => `${item.count} × ${dishes[item.dish]}`).join(' · ')}>
            <DemoAction onClick={() => update(ticket, { served: !ticket.served })}>
              {ticket.served ? <><Check />{t('Served', '已上菜', '已上菜')}</> : t('Mark served', '确认上菜', '確認上菜')}
            </DemoAction>
          </Row>
        )}
      </>}
    </Workspace>
  );
}
