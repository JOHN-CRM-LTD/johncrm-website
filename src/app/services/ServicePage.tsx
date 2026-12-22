import { useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDownRight, ArrowUpRight, Check, ChevronRight, Minus, Plus } from 'lucide-react';
import { LANGUAGE_TAGS, LanguageContext } from '../translations/language';
import BillingToggle, { type BillingInterval } from '../components/BillingToggle';
import { SERVICES, languages, serviceTitle, type ServiceSlug } from './catalog';
import outlines from './service-outlines.json';
import { Action, Photo, crmOrigin, useScenes, useWords, useGallerySwipe } from './presentation';
import { Website } from './Website';
import { ServiceStories } from './ServiceStories';
import '../../styles/services.css';

type Chapter = [string, string, Parameters<typeof Photo>[0]['name'], string?];
function Story({ title, chapters, children }: { title: string; chapters: Chapter[]; children?: ReactNode }) {
  const [{ current, expanded }, setChapter] = useState({ current: 0, expanded: true });
  const [loaded, setLoaded] = useState<Record<number, boolean>>({});
  const choose = (index: number) => {
    setChapter((state) => ({ current: index, expanded: index !== state.current || !state.expanded }));
  };
  const gestures = useGallerySwipe((delta) => choose((current + delta + chapters.length) % chapters.length));
  const t = useWords();
  return (
    <section className="sv-story" data-scene id="explore">
      <figure className="sv-stack" {...gestures}>
        {/* Clipped images may never lazy-load. Load the rest when the first photo arrives. */}
        {chapters.map(([, , photo], index) => (
          <div
            key={photo}
            className="sv-stack-layer"
            data-revealed={index === 0 || (index <= current && !!loaded[index])}
            onLoad={() => setLoaded((ready) => ({ ...ready, [index]: true }))}
          >
            <Photo
              name={photo}
              eager={index > 0 && (loaded[0] || index === current)}
              sizes="(max-width: 767px) 100vw, 50vw"
            />
          </div>
        ))}
        <span aria-hidden="true">
          0{current + 1} / 0{chapters.length}
        </span>
      </figure>
      <div className="sv-chapters">
        <h2>{title}</h2>
        {chapters.map(([name, body, , href], index) => {
          const active = expanded && current === index;
          return (
            <div key={index} className="sv-chapter">
              <button
                type="button"
                onClick={() => choose(index)}
                aria-expanded={active}
                aria-controls={'chapter' + index}
              >
                <span>0{index + 1}</span>
                {name}
                {active ? <Minus /> : <Plus />}
              </button>
              <div id={'chapter' + index} hidden={!active}>
                <p>{body}</p>
                {href && (
                  <a className="sv-line site-action site-action--text" href={href}>
                    {t('Explore', '了解更多', '了解更多')} {name}
                    <ArrowUpRight size={18} />
                  </a>
                )}
              </div>
            </div>
          );
        })}
        {children}
      </div>
    </section>
  );
}

function CRM() {
  const t = useWords();
  return (
    <>
      <section className="sv-hero sv-crm" data-scene>
        <Photo name="refract" className="sv-back" eager />
        <h1>JOHN CRM</h1>
        <div className="sv-glass" aria-hidden="true">
          <span>JOHN CRM</span>
        </div>
        <div className="sv-intro">
          <p>{t('Bring AI to the systems you already use.', '让现有系统用上 AI。', '為現有系統加入 AI。')}</p>
          <Action href="/#pricing" light>
            {t('Explore plans', '查看方案', '查看方案')}
          </Action>
        </div>
        <a className="sv-bubbles" href="#explore">
          <span>{t('When can I collect my flowers?', '什么时候可以取花？', '我幾時可以攞花？')}</span>
          <span>
            {t(
              'Your bouquet will be ready at 3 pm.',
              '您的花束下午三点就准备好了。',
              '你嘅花束下晝三點就準備好。',
            )}
          </span>
        </a>
      </section>
      <Story
        title={t(
          'One question. Your whole business behind the answer.',
          '一个问题，调动整个企业的知识。',
          '一個問題，匯聚整間公司的知識。',
        )}
        chapters={[
          [
            t('Knowledge base', '知识库', '知識庫'),
            t(
              'Share your opening hours, product guides and policies with John AI. It answers in the customer’s language using the information you approve, and your team can take over the conversation.',
              '把营业时间、产品指南和政策分享给 John AI。它根据您批准的内容用客户的语言回答，团队随时可以接手。',
              '把營業時間、產品指南及政策分享給 John AI。它會根據您批准的內容以客戶的語言回答，團隊可隨時接手。',
            ),
            'studio',
            '/product/john-ai/',
          ],
          [
            t('Automations', '自动化', '自動化'),
            t(
              'Schedule an approved WhatsApp message for a pickup, a booking or an annual reminder. Send it once or use a schedule that checks your records for the right moment.',
              '为取货、预订或年度提醒安排已获批准的 WhatsApp 消息。可以发送一次，或按计划查询记录，在合适的时间发送。',
              '為取貨、預約或年度提醒安排已獲批准的 WhatsApp 訊息。可傳送一次，或按排程查閱紀錄，在適當時間傳送。',
            ),
            'terrace',
            '/product/automations/',
          ],
          [
            t('Custom API endpoints', '自定义 API 端点', '自訂 API 端點'),
            t(
              'Keep your database and existing software. With Enterprise, connect a custom API endpoint so John can check a verified customer’s live order status using only records you allow.',
              '保留您的数据库和软件。企业版可连接自定义 API 端点，让 John 仅通过获准记录查询已验证客户的实时订单状态。',
              '保留您的資料庫及軟件。企業版可連接自訂 API 端點，讓 John 僅透過獲准紀錄查詢已驗證客戶的即時訂單狀態。',
            ),
            'refract',
            '/product/integrations/',
          ],
          [
            t('Enterprise modules', '企业定制模块', '企業訂製模組'),
            t(
              'Show us the work your team does by hand. We can build a module around your approval process, staff roles and existing infrastructure.',
              '告诉我们团队的手动流程。我们可以根据审批、人员角色和现有基础设施定制模块。',
              '告訴我們團隊的手動流程。我們可按審批程序、員工角色及現有基礎設施訂製模組。',
            ),
            'atrium',
            '/#contact',
          ],
        ]}
      />
      <ServiceStories service="john-crm" />
      <section className="sv-end" data-scene>
        <Photo name="crystal" />
        <div>
          <h2>
            {t('Meet customers where they write.', '在客户常用的渠道与他们交流。', '在客戶常用的渠道與他們交流。')}
          </h2>
          <p>
            {t(
              'Starter includes WhatsApp Business. Plus adds WebChat, and Pro adds Instagram and Messenger. Keep email addresses and SMS numbers on each customer record. Ask Sales about voice for Enterprise.',
              'Starter 支持 WhatsApp Business，Plus 增加 WebChat，Pro 还支持 Instagram 和 Messenger。客户档案可保存邮箱及短信号码。企业版语音服务请联系销售团队。',
              'Starter 支援 WhatsApp Business，Plus 加入 WebChat，Pro 亦支援 Instagram 及 Messenger。客戶檔案可保存電郵地址及短訊號碼。企業版語音服務請聯絡銷售團隊。',
            )}
          </p>
          <Action href="/webchat/" light>
            {t('Try WebChat', '体验 WebChat', '體驗 WebChat')}
          </Action>
        </div>
      </section>
    </>
  );
}

function Stays() {
  const t = useWords();
  const [interval, setInterval] = useState<BillingInterval>('month');
  const annual = interval === 'year';
  return (
    <>
      <section className="sv-hero sv-stays" data-scene>
        <Photo name="villa" eager className="sv-back" />
        <div className="sv-window">
          <Photo name="linen" eager sizes="45vw" />
        </div>
        <h1>
          <span>{t('Hosting on', '轻松管理', '輕鬆管理')}</span> Airbnb.
        </h1>
        <div className="sv-intro">
          <p>
            {t(
              'One calendar for your homes. A guide for every stay.',
              '一个日历管理所有房源，每次入住都有专属指南。',
              '一個日曆管理所有房源，每次入住都有專屬指南。',
            )}
          </p>
          <Action href="#plans" light>
            {t('See pricing', '查看价格', '查看價格')}
          </Action>
        </div>
        <a className="sv-guide" href="#explore">
          <strong>{t('Harbour House', '海湾小屋', '海灣小屋')}</strong>
          <span>
            {t('Arrival', '入住', '入住')}
            <br />3 pm
          </span>
          <span>
            {t('Checkout', '退房', '退房')}
            <br />
            11 am
          </span>
          <strong>
            {t('Guest guide', '住客指南', '住客指南')}
            <ChevronRight />
          </strong>
        </a>
      </section>
      <Story
        title={t(
          'A little local knowledge goes a long way.',
          '像当地人一样，轻松入住。',
          '像當地人一樣，輕鬆入住。',
        )}
        chapters={[
          [
            t('Before arrival', '入住前', '入住前'),
            t(
              'See arrivals, departures and cleaning reminders in Today. Calendar feeds from Airbnb, Vrbo and Booking.com show busy dates only. They do not include guest names or messages.',
              '在今日概览查看入住、退房和清洁提醒。Airbnb、Vrbo 和 Booking.com 日历仅导入已占用日期，不含姓名和消息。',
              '在今日概覽查看入住、退房及清潔提醒。Airbnb、Vrbo 及 Booking.com 日曆僅匯入已佔用日期，不含姓名及訊息。',
            ),
            'terrace',
          ],
          [
            t('The guest guide', '住客指南', '住客指南'),
            t(
              'Share a private link or QR code. Choose what guests see before arrival and during their stay, from directions to the WiFi details. Private access ends at checkout.',
              '分享专属链接或二维码。选择入住前和住宿期间可见的路线、无线网络等信息。退房后权限自动失效。',
              '分享專屬連結或二維碼。選擇入住前及住宿期間可見的路線、無線網絡等資料。退房後權限自動失效。',
            ),
            'linen',
          ],
          [
            t('Guest requests', '住客请求', '住客要求'),
            t(
              'Answer questions through WebChat, assign a request to a cohost and catch up with a daily summary. With an approved Hospitable connection, hosts can review and reply to reservation messages.',
              '通过 WebChat 回答问题，将请求分配给合作房东并查看每日摘要。连接已获批准的 Hospitable 账户后，房东可查看和回复预订消息。',
              '透過 WebChat 回答問題，將要求分配給合作房東並查看每日摘要。連接已獲批准的 Hospitable 帳戶後，房東可查看及回覆預訂訊息。',
            ),
            'villa',
          ],
        ]}
      />
      <ServiceStories service="airbnb" />
      <section className="sv-rates" id="plans" data-scene>
        <div>
          <h2>{t('Hosting plans', '房东方案', '房東方案')}</h2>
          <BillingToggle interval={interval} onChange={setInterval} />
        </div>
        {(['Plus', 'Pro'] as const).map((plan, i) => (
          <article key={plan}>
            <h3>{plan}</h3>
            <p>
              {i
                ? t(
                    '25 seats · 50,000 monthly AI credits · 4 GB',
                    '25 个席位 · 每月 50,000 AI 点数 · 4 GB',
                    '25 個席位 · 每月 50,000 AI 點數 · 4 GB',
                  )
                : t(
                    '5 seats · 10,000 monthly AI credits · 2 GB',
                    '5 个席位 · 每月 10,000 AI 点数 · 2 GB',
                    '5 個席位 · 每月 10,000 AI 點數 · 2 GB',
                  )}
            </p>
            <strong aria-live="polite">
              USD {(annual ? ['790', '4,788'] : ['79', '479'])[i]}{' '}
              <small>/ {annual ? t('year', '年', '年') : t('month', '月', '月')}</small>
            </strong>
            <Action
              href={
                crmOrigin +
                '/g/login?register=true&profile=hospitality&plan=' +
                plan.toLowerCase() +
                '&interval=' +
                interval
              }
            >
              {t('Choose', '选择', '選擇')} {plan}
            </Action>
          </article>
        ))}
        <small>
          {t(
            'Hospitality is included in both JOHN CRM plans. Complete setup, then pay securely with Stripe.',
            '两种 JOHN CRM 方案均包含民宿管理。完成设置后，通过 Stripe 安全付款。',
            '兩種 JOHN CRM 方案均包含民宿管理。完成設定後，透過 Stripe 安全付款。',
          )}
        </small>
      </section>
    </>
  );
}

function Kitchens() {
  const t = useWords();
  const sales = '/?service=kitchens#contact';
  return (
    <>
      <section className="sv-hero sv-kitchen" data-scene>
        <Photo name="pass" className="sv-back" eager />
        <h1>{t('Kitchens', '餐厅厨房', '餐廳廚房')}</h1>
        <a className="sv-ticket" href="#explore">
          <strong>{t('Table 8', '8 号桌', '8 號枱')}</strong>
          <span>
            {t('Ready to serve', '可以上菜', '可以出餐')} <Check />
          </span>
        </a>
        <div className="sv-dish">
          <Photo name="course" sizes="30vw" eager />
        </div>
        <div className="sv-intro">
          <p>
            {t(
              'From the first order to the last plate.',
              '从第一笔订单到最后一道菜。',
              '由第一張單到最後一道菜。',
            )}
          </p>
          <span>
            {t(
              'Enterprise only in Australia and Hong Kong.',
              '仅面向澳大利亚和香港的企业版客户。',
              '只限澳洲及香港的企業版客戶。',
            )}
          </span>
          <Action href={sales}>{t('Contact Sales', '联系销售团队', '聯絡銷售團隊')}</Action>
        </div>
      </section>
      <Story
        title={t('Follow an order through service.', '看一份订单如何送达。', '看一張訂單如何送達。')}
        chapters={[
          [
            t('At the table', '餐桌点单', '餐桌落單'),
            t(
              'Guests scan the table QR code to order. Waiters can add items too. The kitchen receives the order with the right table number.',
              '顾客扫描桌上的二维码点餐，服务员也能加菜。厨房会收到带桌号的订单。',
              '客人掃描枱上的二維碼落單，侍應也可加單。廚房會收到附有枱號的訂單。',
            ),
            'dining',
          ],
          [
            t('On the kitchen screen', '厨房显示屏', '廚房顯示屏'),
            t(
              'See incoming tickets as they arrive. Mark individual portions ready and update availability when the last dish sells out.',
              '实时查看新订单，逐份标记出餐，并在菜品售罄时更新供应状态。',
              '即時查看新訂單，逐份標記出餐，並在菜式售罄時更新供應狀態。',
            ),
            'pass',
          ],
          [
            t('Ready to serve', '上菜', '上菜'),
            t(
              'The floor team sees which portions are ready and marks them sent as they leave the pass. Sales will plan the setup around your venue in Australia or Hong Kong.',
              '外场团队可查看已备好的菜品并标记送出。销售团队将根据您在澳大利亚或香港的餐厅安排部署。',
              '樓面團隊可查看已備好的菜式並標記送出。銷售團隊會按您在澳洲或香港的餐廳安排部署。',
            ),
            'course',
          ],
        ]}
      >
        <Action href={sales}>{t('Contact Sales', '联系销售团队', '聯絡銷售團隊')}</Action>
      </Story>
      <ServiceStories service="kitchens" />
    </>
  );
}

function NextServiceTitle({ name }: { name: keyof typeof outlines }) {
  const ref = useRef<SVGSVGElement>(null);
  const { width, top, height, arrow, letters } = outlines[name];
  // Stagger by distance across the word, including spaces. Cap the wait for long names.
  const msPerUnit = Math.min(0.23, 1120 / width);
  useEffect(() => {
    const svg = ref.current!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches || !('IntersectionObserver' in window)) return;

    // Leave the complete outline visible in static HTML and after the first entrance.
    svg.dataset.trace = 'waiting';
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.5) return;
        observer.disconnect();
        svg.dataset.trace = 'drawing';
      },
      { threshold: 0.5 },
    );
    observer.observe(svg);
    const finish = () => {
      observer.disconnect();
      delete svg.dataset.trace;
    };
    motion.addEventListener('change', finish, { once: true });
    return () => {
      motion.removeEventListener('change', finish);
      finish();
    };
  }, [name]);

  return (
    <>
      <span className="sr-only">{name.toUpperCase()}</span>
      <svg
        ref={ref}
        className="sv-next-name"
        aria-hidden="true"
        viewBox={`0 ${top} ${width} ${height}`}
        width={`${width / 1000}em`}
        onAnimationEnd={({ target, currentTarget }) => {
          if (target === currentTarget.lastElementChild?.firstElementChild) delete currentTarget.dataset.trace;
        }}
      >
        {/* The solid uses the same coordinates as the individual strokes, including holes. */}
        <path d={letters.flatMap(({ contours }) => contours).join('')} fillRule="evenodd" stroke="none" />
        {letters.map(({ x, contours }) => (
          <g key={x} fill="none">
            {contours.map((d, i) => {
              // Let the main contour lead. Smaller details finish just before it closes.
              const lag = i === 0 ? 0 : Math.round(180 + (240 * i) / contours.length);
              return (
                <path
                  key={i}
                  d={d}
                  pathLength={1}
                  style={{
                    animationDelay: `${Math.round(x * msPerUnit) + lag}ms`,
                    animationDuration: `${i === 0 ? 1000 : 900 - lag}ms`,
                  }}
                />
              );
            })}
          </g>
        ))}
      </svg>
      <svg
        className="sv-next-arrow"
        aria-hidden="true"
        viewBox={`0 0 ${height} ${height}`}
        width={`${height / 1000}em`}
      >
        {/* Keep the resting arrow clickable while the visible arrow moves. */}
        <path d={arrow} fill="transparent" stroke="none" pointerEvents="fill" />
        <path d={arrow} className="sv-next-arrow-mark" pointerEvents="visiblePainted" />
      </svg>
    </>
  );
}

export default function ServicePage({ service }: { service: ServiceSlug }) {
  const language = useContext(LanguageContext);
  const ref = useScenes();
  const t = useWords();
  const index = SERVICES.findIndex((item) => item.slug === service);
  const next = SERVICES[(index + 1) % SERVICES.length];
  const name = SERVICES[index].names[languages[language]];
  useEffect(() => {
    document.title = serviceTitle(name);
  }, [name]);
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [service]);
  return (
    <main className="sv" lang={LANGUAGE_TAGS[language]} ref={ref}>
      {service === 'custom-website' ? (
        <Website />
      ) : service === 'john-crm' ? (
        <CRM />
      ) : service === 'airbnb' ? (
        <Stays />
      ) : (
        <Kitchens />
      )}
      <a
        href={'/services/' + next.slug + '/'}
        className="sv-next"
        onPointerDown={({ currentTarget, pointerType, clientX, clientY }) => {
          // Mobile browsers can redirect taps in the gap to the nearest link.
          const missed = pointerType === 'touch' && !currentTarget.contains(document.elementFromPoint(clientX, clientY));
          currentTarget.toggleAttribute('data-missed', missed);
        }}
        onClick={(event) => {
          if (event.detail && event.currentTarget.hasAttribute('data-missed')) event.preventDefault();
        }}
      >
        <span>
          {t('NEXT SERVICE', '下一个服务', '下一項服務')} <ArrowDownRight aria-hidden="true" />
        </span>
        <strong>
          <NextServiceTitle name={next.names[languages[language]]} />
        </strong>
      </a>
    </main>
  );
}
