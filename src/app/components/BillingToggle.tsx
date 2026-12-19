import { usePageTranslation } from '../translations/language';
import SlidingToggle from './SlidingToggle';

const copy = {
  'Billing period': ['计费周期', '計費週期'],
  Monthly: ['按月付', '按月付'],
  Annual: ['按年付', '按年付'],
} as const;

export type BillingInterval = 'month' | 'year';

type BillingToggleProps = {
  interval: BillingInterval;
  onChange: (interval: BillingInterval) => void;
};

export default function BillingToggle({ interval, onChange }: BillingToggleProps) {
  const { t } = usePageTranslation(copy);
  return (
    <SlidingToggle className="billing-toggle" role="group" aria-label={t('Billing period')} index={interval === 'year' ? 1 : 0}>
      <button type="button" aria-pressed={interval === 'month'} onClick={() => onChange('month')}>
        {t('Monthly')}
      </button>
      <button type="button" aria-pressed={interval === 'year'} onClick={() => onChange('year')}>
        {t('Annual')}
      </button>
    </SlidingToggle>
  );
}
