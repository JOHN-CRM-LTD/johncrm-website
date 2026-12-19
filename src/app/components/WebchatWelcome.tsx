import { useEffect, useState, type ReactNode } from 'react';
import { ArrowUpRight, ChevronRight, MessageSquare, Pause, Play, RotateCcw } from 'lucide-react';
import wordmark from '../../assets/johncrm.svg';
import sweatshirt from '../../assets/product-demo/red-sweatshirt.jpg';
import apartment from '../../assets/product-demo/seaside-stay.webp';
import car from '../../assets/product-demo/showroom-suv.webp';
import { nextExchange, stories } from './webchat-stories';
import SlidingToggle from './SlidingToggle';
import { prefersReducedMotion } from '../../lib/useAsciiTextRipple';
import { readWebchatAppearance } from '../../lib/webchat-appearance';
import { usePageTranslation, type TranslationCatalog } from '../translations/language';
import '../../styles/webchat-welcome.css';

const copy: TranslationCatalog = {
  'Explore': ['了解', '了解'],
  'Your website,': ['你的网站，', '你嘅網站，'],
  'ready to reply.': ['随时应答。', '隨時回覆。'],
  'JOHN AI answers customer questions using the pages and documents you share.': [
    'JOHN AI 根据你提供的网页和文档，回答客户的问题。',
    'JOHN AI 會根據你提供嘅網頁同文件，解答客人嘅問題。',
  ],
  'Continue with email': ['使用邮箱继续', '使用電郵繼續'],
  'OR': ['或', '或'],
  'Continue with Google': ['使用 Google 继续', '使用 Google 繼續'],
  'Already have an account?': ['已有账号？', '已有帳戶？'],
  'Log in': ['登录', '登入'],
  'WebChat demo': ['网站聊天演示', '網站聊天示範'],
  'Pause demo': ['暂停演示', '暫停示範'],
  'Play demo': ['播放演示', '播放示範'],
  'Next question': ['下一个问题', '下一個問題'],
  'Replay demo': ['重播演示', '重播示範'],
};

function GoogleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

const photos = { fashion: sweatshirt, airbnb: apartment, dealer: car };

function ConversationDemo() {
  const { t, language } = usePageTranslation(copy);
  // The HTML fallback always uses the fashion example. Vary the first story
  // on arrival, then play all three in order without persisting visitor data.
  const [position, setPosition] = useState(() => ({
    story: typeof window === 'undefined' ? 0 : Math.floor(Math.random() * stories.length),
    turn: 0,
  }));
  const { story, turn } = position;
  const [replay, setReplay] = useState(0);
  const [paused, setPaused] = useState(prefersReducedMotion);
  const [appearance] = useState(() => readWebchatAppearance(typeof window === 'undefined' ? '' : window.location.hash));
  const current = stories[story][language];
  const [question, answer] = current.exchanges[turn];

  function restart() {
    setReplay(n => n + 1);
    setPosition({ story, turn: 0 });
    setPaused(prefersReducedMotion());
  }

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setPaused(motion.matches);
    motion.addEventListener('change', change);
    return () => motion.removeEventListener('change', change);
  }, []);

  useEffect(() => {
    if (paused) return;
    let timer: number;
    const schedule = () => {
      window.clearTimeout(timer);
      if (!document.hidden) timer = window.setTimeout(() => setPosition(nextExchange), 7500);
    };
    schedule();
    document.addEventListener('visibilitychange', schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', schedule);
    };
  }, [position, paused, language]);

  return (
    <figure className="wc-demo" aria-label={t('WebChat demo')} data-paused={paused}>
      <div className="wc-scene" key={replay} aria-live={paused ? 'polite' : 'off'} aria-atomic="true">
        <img key={story} className="wc-photo" src={photos[stories[story].id]} width="1122" height="1402" alt="" />
        <div className="wc-exchange" key={story + '-' + turn}>
          <p className="wc-question">{question}</p>
          <div className="wc-answer">
            <div className="wc-sender">
              <span className="wc-launcher" style={{ backgroundColor: appearance.color, color: appearance.icon }}>
                <MessageSquare aria-hidden="true" />
              </span>
              <bdi>{appearance.title}</bdi>
            </div>
            <span className="wc-typing" aria-hidden="true"><i /><i /><i /></span>
            <p>{answer}</p>
          </div>
        </div>
      </div>
      <figcaption className="wc-controls">
        <SlidingToggle className="wc-stories" index={story} role="group" aria-label={t('WebChat demo')}>
          {stories.map((item, index) => (
            <button type="button" key={item.id} aria-pressed={story === index}
              onClick={() => setPosition({ story: index, turn: 0 })}>
              {item[language].label}
            </button>
          ))}
          <span className="wc-steps" aria-hidden="true">
            {current.exchanges.map((_, step) => <i key={step} data-active={step <= turn} />)}
          </span>
        </SlidingToggle>
        <div className="wc-playback">
          <button type="button" aria-label={t('Replay demo')} title={t('Replay demo')} onClick={restart}>
            <RotateCcw aria-hidden="true" />
          </button>
          <button type="button" className="wc-pause" onClick={() => setPaused(value => !value)}
            aria-label={t(paused ? 'Play demo' : 'Pause demo')} title={t(paused ? 'Play demo' : 'Pause demo')}>
            {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
          </button>
          <button type="button" onClick={() => setPosition(nextExchange)} aria-label={t('Next question')} title={t('Next question')}>
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </figcaption>
    </figure>
  );
}

export default function WebchatWelcome({ signupUrl, children }: { signupUrl: string; children: ReactNode }) {
  const { t, lang } = usePageTranslation(copy);
  return (
    <div className="landing-site wc-welcome" lang={lang}>
      <header className="site-header">
        <a href="/"><img src={wordmark} alt="JOHN CRM" /></a>
        <div className="wc-language">{children}</div>
        <a href="/" className="wc-explore" aria-label={t('Explore') + ' JOHN CRM'}>
          {t('Explore')}<span> JOHN CRM</span><ArrowUpRight aria-hidden="true" />
        </a>
      </header>
      <main>
        <section aria-labelledby="wc-title">
          <h1 id="wc-title">{t('Your website,')} <span>{t('ready to reply.')}</span></h1>
          <p className="wc-intro">{t('JOHN AI answers customer questions using the pages and documents you share.')}</p>
          <div className="wc-actions">
            <a className="site-action" href={signupUrl}>{t('Continue with email')}<ChevronRight aria-hidden="true" /></a>
            <span className="wc-divider">{t('OR')}</span>
            <a className="site-action site-action--outline" href="https://app.johncrm.com/api/auth/google"><GoogleIcon />{t('Continue with Google')}</a>
            <p>{t('Already have an account?')} <a href="https://app.johncrm.com/g/login">{t('Log in')}</a></p>
          </div>
        </section>
        <ConversationDemo />
      </main>
    </div>
  );
}
