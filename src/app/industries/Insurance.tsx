import { useState } from 'react';
import { ArrowRight, Check, FileText } from 'lucide-react';
import { useWords } from '../services/presentation';
import { Conversation, Handover } from './Appointments';
import { Choices, DemoAction, ScreenTitle, Workspace, type PreviewProps } from './Workspace';

export default function Insurance(props: PreviewProps) {
  const t = useWords();
  const [topic, setTopic] = useState(0);
  const [plan, setPlan] = useState(0);
  const [assigned, setAssigned] = useState(false);
  const plans = [t('Single trip', '单次旅行', '單次旅遊'), t('Annual', '全年', '全年')];
  return (
    <Workspace {...props}>
      {props.selected === 0 && <>
        <ScreenTitle detail="WhatsApp">{t('Policy questions', '保单咨询', '保單查詢')}</ScreenTitle>
        <Choices label={t('Topic', '主题', '主題')} index={topic} onChange={setTopic}
          options={[t('Cover', '保障范围', '保障範圍'), t('Exclusions', '除外责任', '不保事項')]} />
        {topic === 0 ? <Conversation question={t('Can I compare travel plans?', '我可以比较旅行保险吗？', '我可以比較旅遊保險嗎？')}
          answer={t('Yes. Are you taking one trip or travelling several times this year?', '可以。您今年计划出行一次还是多次？', '可以。你今年打算出遊一次還是多次？')} />
          : <Conversation question={t('Where can I see exclusions?', '在哪里查看除外责任？', '在哪裏查看不保事項？')}
            answer={t('Open the exclusions section of your plan document. I can also connect you to an agent.', '请打开计划文件的除外责任部分。我也可以为您转接专员。', '請打開計劃文件的不保事項部分。我也可以為你轉接專員。')} />}
      </>}
      {props.selected === 1 && <>
        <ScreenTitle detail={<FileText />}>{t('Travel plans', '旅行计划', '旅遊計劃')}</ScreenTitle>
        <div className="iw-plans">
          {plans.map((name, i) => <button key={i} type="button" aria-pressed={plan === i}
            onClick={() => { if (plan !== i) { setPlan(i); setAssigned(false); } }}>
            <strong>{name}</strong>
            <small>{i ? t('Multiple journeys', '多次出行', '多次旅程') : t('One journey', '一次出行', '一次旅程')}</small>
            <small>{i ? t('12 months', '12 个月', '12 個月') : t('Selected dates', '指定日期', '指定日期')}</small>
            <span>{i === plan && <Check />}</span>
          </button>)}
        </div>
        <DemoAction onClick={() => props.onSelect(2)}>{t('View quote request', '查看报价申请', '查看報價申請')}<ArrowRight /></DemoAction>
      </>}
      {props.selected === 2 && <Handover title={t('Quote request', '报价申请', '報價申請')}
        assigned={assigned} onToggle={() => setAssigned(value => !value)}
        detail={plans[plan] + ' · ' + t('Travel', '旅行', '旅遊')} agent="Taylor Wong" />}
    </Workspace>
  );
}
