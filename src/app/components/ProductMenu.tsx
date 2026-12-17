import { useEffect, useId, useRef, useState } from 'react';
import { Bot, Cable, ChevronDown, MessageCircle, Zap } from 'lucide-react';
import { SERVICES, languages, wording } from '../services/catalog';
import '../../styles/product-menu.css';

export const PRODUCTS = [
  { slug: 'john-ai', name: 'JOHN AI', icon: Bot },
  { slug: 'automations', name: 'Automations', icon: Zap },
  { slug: 'integrations', name: 'Integrations', icon: Cable },
] as const;
export type ProductSlug = (typeof PRODUCTS)[number]['slug'];

export default function ProductMenu({
  language,
  mobile = false,
  onNavigate,
}: {
  language: 'EN' | 'CN' | 'HK';
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const id = useId();
  const hoverOpened = useRef(false);
  const t = wording(language);
  const label = t('Services', '服务', '服務');
  const direct = ['John AI', t('Automations', '自动化', '自動化'), t('Integrations', '集成', '整合')];
  const cancelClose = () => clearTimeout(timer.current);
  const close = () => {
    cancelClose();
    hoverOpened.current = false;
    setOpen(false);
  };

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  return (
    <div
      ref={ref}
      className={`product-menu${mobile ? ' product-menu--mobile' : ''}`}
      data-open={open}
      onPointerEnter={(event) => {
        if (!mobile && event.pointerType === 'mouse') {
          cancelClose();
          if (!open) {
            hoverOpened.current = true;
            setOpen(true);
          }
        }
      }}
      onPointerLeave={(event) => {
        if (!mobile && event.pointerType === 'mouse') timer.current = setTimeout(close, 160);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          close();
          trigger.current?.focus();
        }
      }}
    >
      <button
        ref={trigger}
        className="product-menu__trigger"
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={(event) => {
          cancelClose();
          // A pointer click usually arrives just after hover opened the panel.
          const alreadyShown = hoverOpened.current && event.detail > 0;
          hoverOpened.current = false;
          setOpen((value) => alreadyShown || !value);
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            setOpen(true);
            requestAnimationFrame(() =>
              ref.current?.querySelector<HTMLAnchorElement>('.product-menu__panel a')?.focus(),
            );
          }
        }}
      >
        {label}
        <ChevronDown size={13} aria-hidden="true" />
      </button>
      <div className="product-menu__bridge">
        <div
          id={id}
          className="product-menu__panel"
          hidden={!open}
          onClick={(event) => {
            if ((event.target as Element).closest('a')) {
              close();
              onNavigate?.();
            }
          }}
        >
          <div className="product-menu__products">
            <p className="product-menu__heading">{label}</p>
            {SERVICES.map(({ slug, names, icon: Icon, taglines }) => (
              <a key={slug} href={`/services/${slug}/`}>
                <Icon size={20} strokeWidth={1.6} aria-hidden="true" />
                <span>
                  <strong>{names[languages[language]]}</strong>
                  <small>{taglines[languages[language]]}</small>
                </span>
              </a>
            ))}
          </div>
          <div className="product-menu__channels">
            <p className="product-menu__heading">{t('Explore John CRM', '探索 John CRM', '探索 John CRM')}</p>
            {PRODUCTS.map(({ slug, icon: Icon }, index) => (
              <a key={slug} href={`/product/${slug}`}>
                <Icon size={18} strokeWidth={1.6} aria-hidden="true" />
                <span>{direct[index]}</span>
              </a>
            ))}
            <a href="/webchat/">
              <MessageCircle size={18} strokeWidth={1.6} aria-hidden="true" />
              WebChat
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
