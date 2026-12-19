import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, Maximize2, X, type LucideIcon } from 'lucide-react';
import logo from '../../assets/johncrm.svg';
import SlidingToggle from '../components/SlidingToggle';
import { useGallerySwipe, useWords } from '../services/presentation';
import type { IndustryScene } from './content';
import '../../styles/industry-workspace.css';

export type PreviewProps = {
  scenes: IndustryScene[];
  selected: number;
  onSelect: (index: number) => void;
};

// Each industry owns its sample data so the same records follow the visitor
// between modules and into the enlarged view. No demo action calls the CRM.
export function Workspace({ selected, onSelect, scenes, children }: PreviewProps & { children: ReactNode }) {
  const t = useWords();
  const dialog = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
  const gestures = useGallerySwipe(delta => onSelect((selected + delta + scenes.length) % scenes.length));
  const closeLabel = t('Close preview', '关闭预览', '關閉預覽');
  const openLabel = t('Expand preview', '放大预览', '放大預覽');

  useEffect(() => {
    if (expanded) dialog.current?.showModal();
  }, [expanded]);

  function windowContent(large: boolean) {
    return (
      <div className="iw-window" {...gestures}>
        <div className="iw-top">
          <img src={logo} alt="JOHN CRM" width="370" height="50" />
          <button type="button" aria-label={large ? closeLabel : openLabel}
            onClick={() => large ? dialog.current?.close() : setExpanded(true)}>
            {t('Preview', '预览', '預覽')}
            {large ? <X /> : <Maximize2 />}
          </button>
        </div>
        <div className="iw-body">
          <SlidingToggle index={selected} className="iw-rail" role="group"
            aria-label={t('Custom modules', '自定义模块', '自訂模組')}>
            {scenes.map(({ icon: Icon, label }, i) => (
              <button type="button" key={label[0]} aria-pressed={selected === i}
                aria-label={t(...label)} title={t(...label)} onClick={() => onSelect(i)}>
                <Icon aria-hidden="true" />
              </button>
            ))}
          </SlidingToggle>
          <span className="iw-avatar" aria-hidden="true">JD</span>
          <div key={selected} className="iw-desk">{children}</div>
        </div>
      </div>
    );
  }

  return (
    <>
      {windowContent(false)}
      <dialog ref={dialog} className="iw-dialog" aria-label={t('JOHN CRM preview', 'JOHN CRM 预览', 'JOHN CRM 預覽')}
        onClose={() => setExpanded(false)} onClick={event => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}>
        {expanded && windowContent(true)}
      </dialog>
    </>
  );
}

export function ScreenTitle({ children, detail }: { children: ReactNode; detail?: ReactNode }) {
  return <div className="iw-title"><h3 aria-live="polite">{children}</h3>{detail && <span>{detail}</span>}</div>;
}

export function Choices({ label, options, index, onChange }: {
  label: string; options: readonly string[]; index: number; onChange: (index: number) => void;
}) {
  return (
    <SlidingToggle className="iw-choices" role="group" aria-label={label} index={index}>
      {options.map((name, i) =>
        <button key={i} type="button" aria-pressed={i === index} onClick={() => onChange(i)}>{name}</button>
      )}
    </SlidingToggle>
  );
}

export function Row({ icon: Icon, photo, title, subtitle, children }: {
  icon?: LucideIcon; photo?: string; title: string; subtitle?: string; children?: ReactNode;
}) {
  return (
    <div className="iw-row">
      {photo ? <img src={photo} alt="" loading="lazy" /> : Icon && <span className="iw-symbol"><Icon aria-hidden="true" /></span>}
      <div><strong>{title}</strong>{subtitle && <small>{subtitle}</small>}</div>
      {children}
    </div>
  );
}

export function Status({ children }: { children: ReactNode }) {
  return <span role="status" className="iw-status"><Check aria-hidden="true" />{children}</span>;
}

export function DemoAction({ children, onClick, disabled, label }: {
  children: ReactNode; onClick: () => void; disabled?: boolean; label?: string;
}) {
  return <button className="iw-action" type="button" aria-label={label} disabled={disabled} onClick={onClick}>{children}</button>;
}
