import { useState } from 'react';
import { BedDouble, CalendarDays, Check, Clock3, KeyRound, MapPin, RotateCcw, Wifi, Wrench } from 'lucide-react';
import { useWords } from '../services/presentation';
import { Choices, DemoAction, Row, ScreenTitle, Status, Workspace, type PreviewProps } from './Workspace';

export default function Hospitality(props: PreviewProps) {
  const t = useWords();
  const [week, setWeek] = useState(0);
  const [guide, setGuide] = useState(0);
  const [resolved, setResolved] = useState([false, false]);
  const home = t('Harbour House', '海湾小屋', '海灣小屋');
  const studio = t('Garden Studio', '花园公寓', '花園公寓');
  const calendar = t('Calendar', '日历', '日曆');
  const monday = week ? 14 : 7;
  const days = t('MTWTFSS', '一二三四五六日', '一二三四五六日');
  const stays = [
    { name: home, start: week ? 3 : 0, nights: week ? 3 : 4 },
    { name: studio, start: week ? 1 : 3, nights: week ? 4 : 3 },
  ];
  const requests = [
    { name: home, title: t('Extra towels', '加送毛巾', '加送毛巾'), icon: BedDouble },
    { name: studio, title: t('Repair the garden gate', '维修花园门', '維修花園門'), icon: Wrench },
  ];

  return (
    <Workspace {...props}>
      {props.selected === 0 && <>
        <ScreenTitle detail={<><CalendarDays />{t('June', '六月', '六月')}</>}>{calendar}</ScreenTitle>
        <Choices label={calendar} options={[t('7 – 13 June', '6 月 7–13 日', '6 月 7–13 日'), t('14 – 20 June', '6 月 14–20 日', '6 月 14–20 日')]}
          index={week} onChange={setWeek} />
        <div className="iw-calendar">
          <div className="iw-week">
            {[...days].map((day, i) => <span key={i}><small>{day}</small>{monday + i}</span>)}
          </div>
          {stays.map(({ name, start, nights }) => (
            <div key={name} className="iw-stay">
              <strong>{name}</strong>
              <div className="iw-week">
                <span role="img" style={{ gridColumn: `${start + 1} / span ${nights}` }}
                  aria-label={t(
                    `Busy from ${monday + start} to ${monday + start + nights - 1} June`,
                    `6 月 ${monday + start} 日至 ${monday + start + nights - 1} 日已占用`,
                    `6 月 ${monday + start} 日至 ${monday + start + nights - 1} 日已佔用`,
                  )}>
                  {t('Busy', '已占用', '已佔用')}
                </span>
              </div>
            </div>
          ))}
        </div>
      </>}

      {props.selected === 1 && <>
        <ScreenTitle detail={<KeyRound />}>{t('House guide', '入住指南', '入住指南')}</ScreenTitle>
        <div className="iw-home">
          <img src="/services/images/villa.small.webp" alt="" loading="lazy" />
          <strong>{home}</strong>
        </div>
        <Choices label={t('Guest access', '住客访问权限', '住客存取權限')} index={guide} onChange={setGuide}
          options={[t('Before arrival', '抵达前', '抵達前'), t('During stay', '入住期间', '入住期間')]} />
        {guide === 0 ? <Row icon={MapPin} title={t('Arrival', '抵达', '抵達')} subtitle={t('Use the garden entrance', '请从花园入口进入', '請從花園入口進入')} />
          : <Row icon={Wifi} title="Wi-Fi" subtitle="Harbour House · Guest" />}
        <Row icon={Clock3} title={guide ? t('Checkout', '退房', '退房') : t('Check-in', '入住', '入住')}>
          <strong>{guide ? t('11 am', '上午 11 时', '上午 11 時') : t('3 pm', '下午 3 时', '下午 3 時')}</strong>
        </Row>
      </>}

      {props.selected === 2 && <>
        <ScreenTitle>{t('Guest requests', '住客请求', '住客要求')}</ScreenTitle>
        {requests.map(({ title, name, icon }, i) =>
          <Row key={i} icon={icon} title={title} subtitle={name}>
            {resolved[i] ? <Status>{t('Resolved', '已解决', '已解決')}</Status>
              : <DemoAction onClick={() => setResolved(resolved.map((value, j) => i === j || value))}>
                <Check />{t('Resolve', '解决', '解決')}
              </DemoAction>}
          </Row>
        )}
        {resolved.some(Boolean) && <DemoAction onClick={() => setResolved([false, false])}>
          <RotateCcw />{t('Reset demo', '重置示例', '重設示例')}
        </DemoAction>}
      </>}
    </Workspace>
  );
}
