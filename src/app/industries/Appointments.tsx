import { useState } from 'react';
import { ArrowRight, CalendarCheck, CalendarDays, CarFront, ClipboardList, MapPin, MessageCircle, RotateCcw, Stethoscope } from 'lucide-react';
import { useWords } from '../services/presentation';
import { Choices, DemoAction, Row, ScreenTitle, Status, Workspace, type PreviewProps } from './Workspace';
import summit from '../../assets/industries/automotive.webp';
import coast from '../../assets/industries/coast.webp';

export function Conversation({ question, answer }: { question: string; answer: string }) {
  return (
    <div className="iw-messages" aria-live="polite">
      <div>{question}</div>
      <div><strong>JOHN</strong>{answer}</div>
    </div>
  );
}

export function Handover({ title, detail, agent, assigned, onToggle }: {
  title: string; detail: string; agent: string; assigned: boolean; onToggle: () => void;
}) {
  const t = useWords();
  return <>
    <ScreenTitle>{title}</ScreenTitle>
    <Row icon={ClipboardList} title={detail} subtitle={t('Customer enquiry', '客户咨询', '客戶查詢')} />
    <Row icon={MessageCircle} title={agent} subtitle={t('Sales team', '销售团队', '銷售團隊')} />
    <div className="iw-foot">
      {assigned && <Status>{t('Advisor notified', '已通知顾问', '已通知顧問')}</Status>}
      <DemoAction onClick={onToggle}>
        {assigned ? <><RotateCcw />{t('Reset demo', '重置示例', '重設示例')}</> : <>{t('Hand over', '转接顾问', '轉接顧問')}<ArrowRight /></>}
      </DemoAction>
    </div>
  </>;
}

function useAppointment() {
  const [subject, setSubject] = useState(0);
  const [time, setTime] = useState(1);
  const [requested, setRequested] = useState(false);
  function selectSubject(index: number) {
    if (subject === index) return;
    setSubject(index);
    setTime(1);
    setRequested(false);
  }
  return { subject, selectSubject, time, setTime, requested, setRequested };
}

function Appointment({ title, name, service, location, day, times, icon, booking }: {
  title: string; name: string; service: string; location: string; day: string; times: string[]; icon: typeof CarFront;
  booking: ReturnType<typeof useAppointment>;
}) {
  const t = useWords();
  const { time, setTime, requested, setRequested } = booking;
  return <>
    <ScreenTitle detail={<><CalendarDays />{day}</>}>{title}</ScreenTitle>
    <Row icon={icon} title={name} subtitle={service} />
    <Row icon={MapPin} title={location} />
    {requested ? (
      <div className="iw-foot">
        <Status>{t('Requested', '已申请', '已申請')} · {times[time]}</Status>
        <DemoAction onClick={() => setRequested(false)}><RotateCcw />{t('Reset demo', '重置示例', '重設示例')}</DemoAction>
      </div>
    ) : <>
      <Choices label={t('Time', '时间', '時間')} index={time} options={times} onChange={setTime} />
      <DemoAction onClick={() => setRequested(true)}><CalendarCheck />{t('Request time', '申请预约', '申請預約')}</DemoAction>
    </>}
  </>;
}

export function Healthcare(props: PreviewProps) {
  const t = useWords();
  const booking = useAppointment();
  const service = booking.subject;
  const [topic, setTopic] = useState(0);
  const services = [t('Dermatology', '皮肤科', '皮膚科'), t('Family medicine', '全科', '家庭醫學')];
  const doctors = [t('Dr Chan', '陈医生', '陳醫生'), t('Dr Lau', '刘医生', '劉醫生')];
  const locations = [t('Central Clinic', '中环诊所', '中環診所'), t('Harbour Clinic', '海港诊所', '海港診所')];
  const day = t('Thursday', '周四', '星期四');
  return (
    <Workspace {...props}>
      {props.selected === 0 && <>
        <ScreenTitle>{t('Doctor directory', '医生名录', '醫生名錄')}</ScreenTitle>
        <Choices label={t('Speciality', '科室', '專科')} options={services} index={service} onChange={booking.selectSubject} />
        <Row icon={Stethoscope} title={doctors[service]} subtitle={services[service]} />
        <Row icon={MapPin} title={locations[service]}>
          <DemoAction onClick={() => props.onSelect(1)}>{t('View times', '查看时段', '查看時段')}<ArrowRight /></DemoAction>
        </Row>
      </>}
      {props.selected === 1 && <Appointment booking={booking} icon={Stethoscope} title={t('Appointments', '预约', '預約')}
        name={doctors[service]} service={services[service]} location={locations[service]} day={day}
        times={service ? ['11:00', '11:30', '13:00'] : ['10:00', '10:30', '11:00']} />}
      {props.selected === 2 && <>
        <ScreenTitle detail="WhatsApp">{t('Visit guide', '就诊指南', '應診指南')}</ScreenTitle>
        <Choices label={t('Topic', '主题', '主題')} index={topic} onChange={setTopic}
          options={[t('Arrival', '抵达', '抵達'), t('Reception', '接待处', '接待處')]} />
        {topic === 0 ? <Conversation question={t('When should I arrive?', '我几点到比较好？', '我應該幾點到？')}
          answer={t('Please arrive 10 minutes early to check in.', '请提前 10 分钟到达办理登记。', '請提早 10 分鐘到達辦理登記。')} />
          : <Conversation question={t('Where do I check in?', '在哪里登记？', '在哪裏登記？')}
            answer={t('Reception is beside the lifts on level 3.', '接待处在三楼电梯旁。', '接待處在三樓升降機旁。')} />}
      </>}
    </Workspace>
  );
}

export function Automotive(props: PreviewProps) {
  const t = useWords();
  const booking = useAppointment();
  const model = booking.subject;
  const [assigned, setAssigned] = useState(false);
  const models = ['Summit', 'Coast'];
  const features = model ? t('Hybrid · 7 seats · Front-wheel drive', '混动 · 七座 · 前驱', '混能 · 七座 · 前輪驅動')
    : t('Hybrid · 7 seats · All-wheel drive', '混动 · 七座 · 四驱', '混能 · 七座 · 四輪驅動');
  return (
    <Workspace {...props}>
      {props.selected === 0 && <>
        <ScreenTitle detail={<CarFront />}>{t('Vehicle finder', '查找车型', '尋找車款')}</ScreenTitle>
        <Choices label={t('Model', '车型', '車款')} options={models} index={model} onChange={booking.selectSubject} />
        <div className="iw-home iw-car">
          <img src={model ? coast : summit} alt="" loading="lazy" />
          <strong>{models[model]}</strong>
        </div>
        <div className="iw-foot">
          <strong>{features}</strong>
          <DemoAction onClick={() => props.onSelect(1)}>{t('Test drive', '试驾', '試駕')}<ArrowRight /></DemoAction>
        </div>
      </>}
      {props.selected === 1 && <Appointment booking={booking} icon={CarFront} title={t('Test drives', '试驾', '試駕')}
        name={models[model]} service={features} location={t('Central showroom', '中环展厅', '中環陳列室')}
        day={t('Sunday', '周日', '星期日')} times={['11:00', '14:00', '15:30']} />}
      {props.selected === 2 && <Handover title={t('Trade-in request', '置换申请', '換車估價')}
        assigned={assigned} onToggle={() => setAssigned(value => !value)}
        detail={t('2021 hatchback · 38,000 km', '2021 年掀背车 · 38,000 公里', '2021 年揭背車 · 38,000 公里')} agent="Alex Lee" />}
    </Workspace>
  );
}
