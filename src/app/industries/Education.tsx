import { useState } from 'react';
import { Bell, BookOpen, CalendarDays, Check, Clock3, ReceiptText, RotateCcw } from 'lucide-react';
import { useWords } from '../services/presentation';
import { Choices, DemoAction, Row, ScreenTitle, Status, Workspace, type PreviewProps } from './Workspace';

export default function Education(props: PreviewProps) {
  const t = useWords();
  const [day, setDay] = useState(0);
  const [lead, setLead] = useState(1);
  const [paid, setPaid] = useState(false);
  const english = t('English', '英语', '英語');
  const room = (n: number) => t(`Room ${n}`, `${n} 号教室`, `${n} 號課室`);
  const reminder = t('Class reminder', '上课提醒', '上課提醒');
  const due = t('1 October', '10 月 1 日', '10 月 1 日');
  const classes = day ? [
    ['10:00', t('Reading', '阅读', '閱讀'), room(1)], ['13:30', english, room(3)],
  ] : [
    ['14:30', t('Writing', '写作', '寫作'), room(1)], ['16:00', english, room(3)], ['17:30', english, room(2)],
  ];

  return (
    <Workspace {...props}>
      {props.selected === 0 && <>
        <ScreenTitle detail="Alex Lee">{t('Timetable', '课表', '課表')}</ScreenTitle>
        <Choices label={t('Day', '日期', '日期')} index={day} onChange={setDay}
          options={[t('Today', '今天', '今天'), t('Tomorrow', '明天', '明天')]} />
        <div className="iw-timetable">
          {classes.map(([time, name, place]) => (
            <div key={time}><time>{time}</time><strong>{name}</strong><small>{place}</small></div>
          ))}
        </div>
      </>}
      {props.selected === 1 && <>
        <ScreenTitle detail="WhatsApp">{reminder}</ScreenTitle>
        <Row icon={BookOpen} title={english} subtitle={room(3)}><strong>16:00</strong></Row>
        <Choices label={reminder} index={lead} onChange={setLead}
          options={[t('30 min before', '提前 30 分钟', '提早 30 分鐘'), t('1 hour before', '提前 1 小时', '提早 1 小時')]} />
        <Row icon={Bell} title={t('Student reminder', '学生提醒', '學生提醒')} subtitle="Jamie">
          <small><Clock3 />{lead ? '15:00' : '15:30'}</small>
        </Row>
      </>}
      {props.selected === 2 && <>
        <ScreenTitle detail={<CalendarDays />}>{t('Course fees', '课程费用', '課程費用')}</ScreenTitle>
        <Row icon={ReceiptText} title={english + ' · ' + due} subtitle="Jamie">
          {paid ? <Status>{t('Paid', '已付款', '已付款')}</Status> : <small>{t('Due soon', '即将到期', '即將到期')}</small>}
        </Row>
        <Row icon={Bell} title="WhatsApp" subtitle={paid ? t('Reminder stopped', '已停止提醒', '已停止提醒')
          : t('Reminder on 28 September', '9 月 28 日提醒', '9 月 28 日提醒')} />
        <DemoAction onClick={() => setPaid(!paid)}>
          {paid ? <><RotateCcw />{t('Reset demo', '重置示例', '重設示例')}</> : <><Check />{t('Simulate payment', '模拟付款', '模擬付款')}</>}
        </DemoAction>
      </>}
    </Workspace>
  );
}
