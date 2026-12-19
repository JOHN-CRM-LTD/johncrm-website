import { useContext, useEffect, useState, type KeyboardEvent } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, CircleCheck } from 'lucide-react';
import { LanguageContext, LANGUAGE_TAGS } from '../translations/language';
import { useScenes, useWords } from '../services/presentation';
import { INDUSTRIES, type IndustrySlug } from '../industries/catalog';
import { INDUSTRY_CONTENT } from '../industries/content';
import { Automotive, Healthcare } from '../industries/Appointments';
import Education from '../industries/Education';
import Hospitality from '../industries/Hospitality';
import Insurance from '../industries/Insurance';
import Restaurant from '../industries/Restaurant';
import Retail from '../industries/Retail';
import SlidingToggle from './SlidingToggle';
import '../../styles/industry-pages.css';

export const industryPreviews = {
  retail: Retail, restaurants: Restaurant, hospitality: Hospitality,
  healthcare: Healthcare, insurance: Insurance, education: Education, automotive: Automotive,
};

function IndustryStory({ industry }: { industry: IndustrySlug }) {
  const t = useWords();
  const { image, backdrop, storyTitle, scenes, initial = 0, note, action } = INDUSTRY_CONTENT[industry];
  const Preview = industryPreviews[industry];
  const [selected, select] = useState<number>(initial);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const media = matchMedia('(max-width: 899px)');
    const sync = () => setCompact(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  function navigate(event: KeyboardEvent<HTMLButtonElement>) {
    const { key } = event;
    const previous = compact ? 'ArrowLeft' : 'ArrowUp';
    const next = compact ? 'ArrowRight' : 'ArrowDown';
    if (![previous, next, 'Home', 'End'].includes(key)) return;
    event.preventDefault();
    const index = key === 'Home' ? 0 : key === 'End' ? scenes.length - 1 :
      (selected + (key === next ? 1 : -1) + scenes.length) % scenes.length;
    select(index);
    document.getElementById(`industry-scene-${index}`)?.focus({ preventScroll: true });
  }

  return (
    <section id="industry-story" className="industry-story" data-scene aria-labelledby="industry-story-heading">
      <div className="industry-story__intro">
        <h2 id="industry-story-heading">{t(...storyTitle)}</h2>
        <SlidingToggle index={selected} role="tablist" aria-label={t('Custom modules', '自定义模块', '自訂模組')}
          aria-orientation={compact ? 'horizontal' : 'vertical'} className="industry-scene-tabs">
          {scenes.map(({ label, icon: Icon, description }, index) => (
            <button key={label[0]} type="button" role="tab" id={`industry-scene-${index}`}
              aria-selected={selected === index} aria-controls="industry-scene-panel"
              aria-describedby={selected === index ? 'industry-caption' : undefined}
              tabIndex={selected === index ? 0 : -1} onClick={() => select(index)} onKeyDown={navigate}>
              <Icon aria-hidden="true" />
              <span>{t(...label)}{selected === index && <small aria-hidden="true">{t(...description)}</small>}</span>
              <ArrowRight aria-hidden="true" />
            </button>
          ))}
        </SlidingToggle>
        <p className="industry-caption" id="industry-caption">{t(...scenes[selected].description)}</p>
      </div>
      <div className="industry-stage" id="industry-scene-panel" role="tabpanel" aria-labelledby={`industry-scene-${selected}`}>
        <img className="industry-stage__photo" data-soft={!backdrop} src={backdrop || image} alt="" loading="lazy" />
        <Preview scenes={scenes} selected={selected} onSelect={select} />
      </div>
      <div className="industry-more">
        <a className="site-action" href={action.href}>{t(...action.label)}<ArrowUpRight aria-hidden="true" /></a>
        {note && <p>{t(...note)}</p>}
      </div>
    </section>
  );
}

function ExploreIndustries({ industry }: { industry: IndustrySlug }) {
  const t = useWords();
  const index = INDUSTRIES.findIndex(item => item.slug === industry);
  const next = INDUSTRIES[(index + 1) % INDUSTRIES.length];
  return (
    <>
      <section className="industry-closing">
        <h2>{t('Make JOHN your own.', '定制您的 JOHN。', '訂製你的 JOHN。')}</h2>
        <a className="site-action site-action--text" href="/product/integrations/">
          {t('Explore integrations', '探索集成', '探索整合')}<ArrowUpRight aria-hidden="true" />
        </a>
        <a className="site-action" href={industry === 'restaurants' ? '/?service=kitchens#contact' : '/#contact'}>
          {t('Talk to our team', '联系我们的团队', '聯絡我們的團隊')}<ArrowRight aria-hidden="true" />
        </a>
      </section>
      <nav className="industry-explore" aria-label={t('Explore other industries', '探索其他行业', '探索其他行業')}>
        <a className="industry-next" data-scene href={`/industries/${next.slug}/`} data-industry={next.slug}>
          <img src={INDUSTRY_CONTENT[next.slug].image} loading="lazy" alt="" />
          <span>{t('Next industry', '下一个行业', '下一個行業')}</span>
          <strong>{t(next.name, next.cn, next.hk)}</strong>
          <ArrowUpRight strokeWidth={1.25} aria-hidden="true" />
        </a>
        <div className="industry-links">
          {INDUSTRIES.filter(item => item.slug !== industry).map(({ slug, name, cn, hk, icon: Icon }) => (
            <a key={slug} href={`/industries/${slug}/`}><Icon aria-hidden="true" />{t(name, cn, hk)}</a>
          ))}
        </div>
      </nav>
    </>
  );
}

export default function IndustryPage({ industry }: { industry: IndustrySlug }) {
  const language = useContext(LanguageContext);
  const t = useWords();
  const ref = useScenes();
  const { name, cn, hk } = INDUSTRIES.find(item => item.slug === industry)!;
  const title = t(name, cn, hk);
  const content = INDUSTRY_CONTENT[industry];
  const { notification, image, alt, intro } = content;
  const description = t(...content.description);
  const Icon = content.scenes[content.initial ?? 0].icon;

  useEffect(() => {
    const previousTitle = document.title;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const previousDescription = meta?.content;
    document.title = `${title} · JOHN CRM`;
    if (meta) meta.content = description;
    return () => {
      document.title = previousTitle;
      if (meta && previousDescription !== undefined) meta.content = previousDescription;
    };
  }, [title, description]);

  useEffect(() => {
    if (location.hash === '#industry-story') document.getElementById('industry-story')?.scrollIntoView();
  }, [industry]);

  return (
    <main ref={ref} className={`industry-page industry-page--${industry}`} lang={LANGUAGE_TAGS[language]}>
      <section className="industry-hero" data-scene>
        <img className="industry-cinema" src={image} alt={t(...alt)} loading="eager" />
        <h1>{title}</h1>
        <div className="industry-hero__copy">
          <p>{t(...intro)}</p>
          <a className="site-action site-action--light" href="#industry-story">
            {t('Explore modules', '探索模块', '探索模組')}<ArrowDown aria-hidden="true" />
          </a>
        </div>
        <div className="industry-notification">
          {notification.photo ? <img src={notification.photo} alt="" /> : <span><Icon aria-hidden="true" /></span>}
          <div><strong>{t(...notification.title)}</strong><small>{t(...notification.detail)}</small></div>
          <CircleCheck aria-hidden="true" />
        </div>
      </section>
      <IndustryStory key={industry} industry={industry} />
      <ExploreIndustries industry={industry} />
    </main>
  );
}
