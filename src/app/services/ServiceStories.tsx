import { useContext, useEffect, useRef, type CSSProperties } from 'react';
import { LanguageContext } from '../translations/language';
import { stories, type ServiceStory, type StoryLanguage } from './storyData';
import { StoryPhone } from './StoryPhone';
import { StoryResult } from './StoryResult';
import { kitchenStories, type KitchenId } from './kitchenData';
import { KitchenDevice } from './KitchenDevice';
import { KitchenResult } from './KitchenResult';
import '../../styles/service-stories.css';

// Coordinates on the 760 × 600 desktop illustration. The narrow version
// rearranges the three layers so chat text can stay large enough to read.
type Layout = {
  photo: [number, number, number, number];
  phone: [number, number];
  result: [number, number];
  deviceWidth?: number;
  resultWidth?: number;
  connector?: [number, number, string];
};
type Story = ServiceStory | (typeof kitchenStories)[number];
const layouts: Record<ServiceStory['id'] | KitchenId, Layout> = {
  arrival:     { photo: [174, 24, 572, 496], phone: [22, 52],  result: [341, 374] },
  cleaner:     { photo: [12, 19, 539, 530],  phone: [453, 49], result: [38, 420] },
  repair:      { photo: [130, 74, 622, 463], phone: [6, 15],   result: [363, 371] },
  reservation: { photo: [6, 12, 540, 514],   phone: [466, 55], result: [57, 405] },
  dinner:      { photo: [154, 15, 596, 520], phone: [20, 49],  result: [352, 419] },
  stock:       { photo: [12, 31, 558, 547],  phone: [463, 8],  result: [52, 392] },
  points:      { photo: [166, 22, 535, 556], phone: [10, 38],  result: [385, 395] },
  cars:        { photo: [5, 64, 611, 445],   phone: [467, 18], result: [45, 402] },
  menu: {
    photo: [153, 13, 574, 532], phone: [12, 44], result: [378, 433], resultWidth: 366,
    connector: [295, 441, 'M295 441 C316 441 314 401 351 401 H420 Q444 401 444 425 V445'],
  },
  table: {
    photo: [7, 6, 535, 518], phone: [472, 53], result: [38, 359], resultWidth: 386,
    connector: [459, 309, 'M459 309 H381 Q352 309 352 338 V370'],
  },
  pass: {
    photo: [247, 9, 504, 494], phone: [1, 117], deviceWidth: 339, result: [374, 418], resultWidth: 372,
    connector: [353, 265, 'M353 265 H376 Q402 265 402 291 V430'],
  },
  pickup: {
    photo: [14, 45, 560, 521], phone: [463, 9], result: [69, 433], resultWidth: 362,
    connector: [450, 235, 'M450 235 H413 Q387 235 387 262 V443'],
  },
};

function position([x, y, width, height]: number[]) {
  return {
    '--art-x': (x / 760) * 100 + '%',
    '--art-y': (y / 600) * 100 + '%',
    '--art-width': (width / 760) * 100 + '%',
    '--art-height': height && (height / 600) * 100 + '%',
  } as CSSProperties;
}

function chatConnector({ phone, result }: Layout): [number, number, string] {
  const right = phone[0] > result[0];
  const dx = right ? -1 : 1;
  const x = phone[0] + (right ? -11 : 281);
  const y = phone[1] + 345;
  const end = result[0] + (right ? 294 : 62);
  const bend = Math.min(y, result[1] - 40);
  const path = [
    `M${x} ${y} C${x + dx * 26} ${y} ${x + dx * 14} ${bend} ${x + dx * 55} ${bend}`,
    `H${end - dx * 24} Q${end} ${bend} ${end} ${bend + 24} V${result[1] + 8}`,
  ].join(' ');
  return [x, y, path];
}

function Connector(layout: Layout) {
  const [x, y, path] = layout.connector ?? chatConnector(layout);
  return (
    <svg className="sv-case-connector sv-case-reveal" viewBox="0 0 760 600" fill="none" aria-hidden="true">
      <path d={path} stroke="#123239" strokeOpacity=".2" strokeWidth="4" />
      <path d={path} stroke="white" strokeWidth="2" strokeDasharray="5 6" strokeLinecap="round" />
      <circle cx={x} cy={y} r="5" fill="#d8eeab" stroke="white" strokeWidth="2" />
    </svg>
  );
}

function Illustration({ story, lang }: { story: Story; lang: StoryLanguage }) {
  const layout = layouts[story.id];
  const kitchen = story.service === 'kitchens';
  const photo = '/services/stories/' + (kitchen ? 'kitchens/' : '') + story.id;
  return (
    <div className="sv-case-art">
      <picture>
        <source media="(max-width: 1099px)" srcSet={photo + '.mobile.webp'} />
        <img
          className="sv-case-photo"
          style={position(layout.photo)}
          src={photo + '.webp'}
          loading="lazy"
          decoding="async"
          alt=""
        />
      </picture>
      <Connector {...layout} />
      <div className="sv-case-device" style={position([...layout.phone, layout.deviceWidth ?? 270])}>
        {kitchen ? <KitchenDevice id={story.id} lang={lang} /> : <StoryPhone story={story} lang={lang} />}
      </div>
      <div className="sv-case-result sv-case-reveal" style={position([...layout.result, layout.resultWidth ?? 360])}>
        {kitchen ? <KitchenResult id={story.id} lang={lang} /> : <StoryResult story={story} lang={lang} />}
      </div>
    </div>
  );
}

export function ServiceStories({ service }: { service: Story['service'] }) {
  const lang = useContext(LanguageContext).toLowerCase() as StoryLanguage;
  const selected = service === 'kitchens' ? kitchenStories : stories.filter(story => story.service === service);
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches || !('IntersectionObserver' in window)) return;

    // The server-rendered and reduced-motion versions show the finished story.
    // Observe the artwork itself so the copy above it doesn't start the chat early on phones.
    const illustrations = container.current!.querySelectorAll<HTMLElement>('.sv-case-art');
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        entry.target.setAttribute('data-reveal', 'playing');
      }
    }, { threshold: 0.12 });
    for (const art of illustrations) {
      art.dataset.reveal = 'waiting';
      observer.observe(art);
    }
    const finish = () => {
      observer.disconnect();
      for (const art of illustrations) delete art.dataset.reveal;
    };
    motion.addEventListener('change', finish, { once: true });
    return () => {
      finish();
      motion.removeEventListener('change', finish);
    };
  }, [service]);

  return (
    <div className="sv-cases" data-service={service} ref={container}>
      {selected.map((story, index) => (
        <section className="sv-case" data-story={story.id} id={story.id} key={story.id} aria-labelledby={story.id + '-title'}>
          <div className="sv-case-inner">
            <div className="sv-case-copy">
              <div className="sv-case-label"><span aria-hidden="true">0{index + 1}</span>{story.label[lang]}</div>
              <h2 id={story.id + '-title'}>{story.title[lang]}</h2>
              <p>{story.body[lang]}</p>
              <p>{story.note[lang]}</p>
            </div>
            <Illustration story={story} lang={lang} />
          </div>
        </section>
      ))}
    </div>
  );
}
