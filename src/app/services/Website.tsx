import { useCallback, useContext, useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Check, FileUp, Images, X } from 'lucide-react';
import { LanguageContext } from '../translations/language';
import { Action, crmOrigin, Photo, useWords, useGallerySwipe } from './presentation';
import { WebsitePrice, websitePrice } from './WebsitePrice';

function Gallery() {
  const t = useWords();
  const [{ slide, previous }, setSlide] = useState<{ slide: number; previous: number | null }>({
    slide: 0,
    previous: null,
  });
  const samples = [
    {
      image: 'parfum',
      detail: 'crystal',
      side: 'atrium',
      label: t('Fragrance', '香氛', '香氛'),
      first: t('Custom', '定制', '訂製'),
      second: t('Website', '网站', '網站'),
    },
    {
      image: 'atrium',
      detail: 'linen',
      side: 'villa',
      label: t('Architecture', '建筑', '建築'),
      first: 'Forma',
      second: 'Studio',
    },
    {
      image: 'dining',
      detail: 'course',
      side: 'pass',
      label: t('Restaurant', '餐厅', '餐廳'),
      first: 'Table',
      second: 'Eight',
    },
  ] as const;
  const sample = samples[slide];
  const change = (delta: number) =>
    setSlide(({ slide }) => ({ slide: (slide + delta + samples.length) % samples.length, previous: slide }));
  const gestures = useGallerySwipe(change);
  return (
    <section
      className="sv-hero sv-gallery"
      data-scene
      data-slide={slide}
      aria-label={t('Sample designs', '设计示例', '設計示例')}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          change(e.key === 'ArrowLeft' ? -1 : 1);
        }
      }}
      {...gestures}
    >
      <h1 className="sr-only">{t('Custom Website', '定制网站', '訂製網站')}</h1>
      {previous !== null && (
        <div className="sv-campaign sv-previous" key={'out' + previous} aria-hidden="true">
          <div className="sv-primary">
            <Photo name={samples[previous].image} sizes="(max-width: 767px) 90vw, 60vw" eager />
          </div>
          <div className="sv-side">
            <Photo name={samples[previous].side} sizes="36vw" eager />
          </div>
          <div className="sv-detail">
            <Photo name={samples[previous].detail} sizes="34vw" eager />
          </div>
        </div>
      )}
      <div className="sv-campaign" key={slide} aria-hidden="true">
        <div className="sv-primary">
          <Photo name={sample.image} sizes="(max-width: 767px) 90vw, 60vw" eager />
        </div>
        <div className="sv-side">
          <Photo name={sample.side} sizes="36vw" eager />
        </div>
        <div className="sv-detail">
          <Photo name={sample.detail} sizes="34vw" eager />
        </div>
        <div className="sv-lettering">
          <span>{sample.first}</span>
          <span>{sample.second}</span>
        </div>
      </div>
      <div className="sv-intro">
        <p>{t('One page. Designed around you.', '一页网站，为您量身打造。', '一頁網站，為您度身打造。')}</p>
        <WebsitePrice />
        <Action href="#brief" light={slide === 2}>{t('Start your brief', '填写需求', '填寫需求')}</Action>
      </div>
      <div className="sv-controls">
        <button
          type="button"
          onClick={() => change(-1)}
          aria-label={t('Previous design', '上个设计', '上一個設計')}
        >
          <ArrowLeft />
        </button>
        <span aria-live="polite" aria-atomic="true">
          <span className="sv-gallery-label">{t('Sample design', '设计示例', '設計示例')} </span>0{slide + 1} / 03
          <small>{sample.label}</small>
        </span>
        <button type="button" onClick={() => change(1)} aria-label={t('Next design', '下个设计', '下一個設計')}>
          <ArrowRight />
        </button>
      </div>
    </section>
  );
}

// WebKit can omit the MIME type for local files, especially WebP on
// Windows. The order service verifies the actual PDF or decodes the image.
function typedAttachment(file: File): File {
  if (['application/pdf', 'image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return file;
  const extension = file.name.split('.').pop()?.toLowerCase();
  const type =
    extension === 'pdf'
      ? 'application/pdf'
      : extension === 'jpg' || extension === 'jpeg'
        ? 'image/jpeg'
        : extension === 'png' || extension === 'webp'
          ? 'image/' + extension
          : null;
  return type ? new File([file], file.name, { type, lastModified: file.lastModified }) : file;
}

const MB = 1024 * 1024;
const sales = '/?service=custom-website#contact';

export function Website() {
  const language = useContext(LanguageContext);
  const t = useWords();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [requirements, setRequirements] = useState('');
  const [links, setLinks] = useState(['']);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const brief = useRef<HTMLElement>(null);
  useEffect(() => {
    const target = brief.current;
    if (!target || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      target.toggleAttribute('data-in-view', entry.isIntersecting);
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);
  const scenes = ['crystal', 'atrium', 'parfum', 'refract'] as const;
  const labels = [
    t('Hello.', '您好。', '您好。'),
    t('Your idea.', '您的想法', '您的想法'),
    t('Inspiration', '设计灵感', '設計靈感'),
    websitePrice,
  ];
  // Focus the new heading as it mounts. A delayed focus can interrupt a
  // visitor who has already started typing in the next field.
  const changingStep = useRef(false);
  const enterStep = useCallback((heading: HTMLHeadingElement | null) => {
    if (!heading || !changingStep.current) return;
    changingStep.current = false;
    heading.focus({ preventScroll: true });
    brief.current?.scrollIntoView({ block: 'start' });
  }, []);
  function go(index: number) {
    changingStep.current = true;
    setError('');
    setStep(index);
  }
  function addFiles(selected: FileList | null, pdf: boolean) {
    if (!selected?.length) return;
    const incoming = Array.from(selected, typedAttachment);
    const next = [...files.filter((file) => !pdf || file.type !== 'application/pdf'), ...incoming];
    const valid = incoming.every(
      (file) =>
        file.size > 0 &&
        file.size <= 5 * MB &&
        (pdf ? file.type === 'application/pdf' : ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)),
    );
    if (
      !valid ||
      next.filter((f) => f.type !== 'application/pdf').length > 6 ||
      next.reduce((n, f) => n + f.size, 0) > 20 * MB
    ) {
      setError(
        t(
          'Use one PDF and up to six JPG, PNG or WebP images. Each file can be up to 5 MB, with 20 MB in total.',
          '请上传一份 PDF 和最多六张 JPG、PNG 或 WebP 图片。每个文件最大 5 MB，总计 20 MB。',
          '請上載一份 PDF 及最多六張 JPG、PNG 或 WebP 圖片。每個檔案最大 5 MB，合共 20 MB。',
        ),
      );
      return;
    }
    setFiles(next);
    setError('');
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    if ((step === 0 && !name.trim()) || (step === 1 && !requirements.trim())) {
      return setError(t('Please complete the required fields.', '请填写必填项。', '請填寫必填項。'));
    }
    if (step < 3) return go(step + 1);
    const data = new FormData();
    data.set('name', name.trim());
    data.set('email', email.trim());
    data.set('requirements', requirements.trim());
    data.set('language', language);
    data.set('links', JSON.stringify(links.map((s) => s.trim()).filter(Boolean)));
    for (const file of files) data.append('files', file);
    setBusy(true);
    setError('');
    try {
      // No account cookies, payment details or personal data in the URL.
      const response = await fetch(crmOrigin + '/api/website-orders/draft', {
        method: 'POST',
        body: data,
        credentials: 'omit',
        signal: AbortSignal.timeout(90000),
      });
      if (response.status === 409) {
        setError(
          t(
            'Already registered? Please contact Sales for your website.',
            '已有账户？请联系销售团队订购网站。',
            '已有帳戶？請聯絡銷售團隊訂購網站。',
          ),
        );
      } else if (response.status === 400 || response.status === 413) {
        setError(
          t(
            'Check your contact details, links and files. Please use an unlocked PDF and supported images.',
            '请检查联系方式、链接和文件。请使用未加密的 PDF 和支持的图片。',
            '請檢查聯絡資料、連結及檔案。請使用未加密的 PDF 及支援的圖片。',
          ),
        );
      } else {
        if (!response.ok) throw Error();
        const { token } = await response.json();
        if (!/^[a-f0-9]{64}$/.test(token)) throw Error();
        window.location.assign(crmOrigin + '/g/website-orders#draft=' + token);
        return;
      }
    } catch {
      setError(
        t(
          'We could not save your brief. Your details are still here. Please try again.',
          '暂时无法保存，内容仍在本页。请重试。',
          '暫時無法儲存，內容仍在本頁。請重試。',
        ),
      );
    }
    setBusy(false);
  }

  const pdf = step === 1;
  return (
    <>
      <Gallery />
      <section className="sv-brief" ref={brief} id="brief" data-scene>
        <div className="sv-poster" data-step={step} key={step}>
          <Photo name={scenes[step]} sizes="50vw" />
          {step < 3 && (
            <div>
              <Photo name={scenes[(step + 1) % 3]} sizes="30vw" />
            </div>
          )}
          <strong>{labels[step]}</strong>
          {step === 3 && (
            <>
              <b>{t('One payment after approval.', '审核通过后一次付款。', '審批通過後一次付款。')}</b>
              <p>
                {t(
                  'Your 14-day WebChat trial starts at delivery. Choose Plus or higher to keep WebChat. No automatic charge.',
                  '交付后可免费试用 WebChat 14 天，不会自动扣费。如需继续使用，请选择 Plus 或更高方案。',
                  '交付後可免費試用 WebChat 14 天，不會自動扣費。如需繼續使用，請選擇 Plus 或以上計劃。',
                )}
              </p>
              <small>
                {t(
                  '2,500 AI credits in total · One seat · 1 GB',
                  '共 2,500 AI 点数 · 一个席位 · 1 GB',
                  '共 2,500 AI 點數 · 一個席位 · 1 GB',
                )}
              </small>
            </>
          )}
        </div>
        <form onSubmit={submit} className="sv-form">
          {step < 3 && (
            <div className="sv-progress">
              {step + 1} / 3{' '}
              {[0, 1, 2].map((i) => (
                <i key={i} data-active={i <= step} />
              ))}
            </div>
          )}
          <div key={step} className="sv-step">
            <h2 ref={enterStep} tabIndex={-1}>
              {
                [
                  t('Who are we designing for?', '我们为谁设计？', '我們為誰設計？'),
                  t('What should your page do?', '网站需要实现什么？', '網站需要做到甚麼？'),
                  t('What catches your eye?', '您喜欢什么风格？', '您喜歡哪種風格？'),
                  t('Your custom website', '您的定制网站', '您的訂製網站'),
                ][step]
              }
            </h2>
            {step === 0 && (
              <>
                <p>
                  {t(
                    'Tell us how to reach you. Use an email that is new to JOHN CRM.',
                    '请留下联系方式，使用未注册 JOHN CRM 的邮箱。',
                    '請留下聯絡資料，使用未註冊 JOHN CRM 的電郵地址。',
                  )}
                </p>
                <label>
                  {t('Your name', '姓名', '姓名')}
                  <input
                    autoComplete="name"
                    name="name"
                    maxLength={100}
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>
                <label>
                  {t('Email', '邮箱', '電郵')}
                  <input
                    type="email"
                    autoComplete="email"
                    name="email"
                    maxLength={254}
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </label>
              </>
            )}
            {step === 1 && (
              <>
                <p>
                  {t(
                    'Describe your business, sections, social profiles and any links visitors should follow. This is a static page. Leave out passwords and private customer data.',
                    '请描述业务、页面板块、社交平台和跳转链接。这是静态页面。请勿提供密码或客户隐私信息。',
                    '請描述業務、網頁部分、社交平台及跳轉連結。這是靜態網頁，請勿提供密碼或客戶私人資料。',
                  )}
                </p>
                <label>
                  {t('Requirements', '网站需求', '網站需求')}
                  <textarea
                    name="requirements"
                    required
                    rows={4}
                    maxLength={10000}
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                  />
                </label>
              </>
            )}
            {step === 2 && (
              <p>
                {t(
                  'Share images and websites you like. Both are optional.',
                  '分享您喜欢的图片和网站。两项均为选填。',
                  '分享您喜歡的圖片及網站。兩項均可選填。',
                )}
              </p>
            )}
            {(pdf || step === 2) && (
              <>
                <label className="sv-upload site-action site-action--outline">
                  {pdf ? <FileUp /> : <Images />}
                  {pdf
                    ? t('Optional PDF · 5 MB', '可选 PDF · 5 MB', '可選 PDF · 5 MB')
                    : t('Add images', '上传图片', '上載圖片')}
                  <input
                    type="file"
                    accept={pdf ? 'application/pdf,.pdf' : 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp'}
                    multiple={!pdf}
                    onChange={(e) => {
                      addFiles(e.target.files, pdf);
                      e.target.value = '';
                    }}
                  />
                </label>
                {!pdf && (
                  <small>
                    {t(
                      'Up to six JPG, PNG or WebP files · 5 MB each · 20 MB total including PDF',
                      '最多六张 JPG、PNG 或 WebP 图片 · 每张 5 MB · 含 PDF 共 20 MB',
                      '最多六張 JPG、PNG 或 WebP 圖片 · 每張 5 MB · 連 PDF 合共 20 MB',
                    )}
                  </small>
                )}
                {files.map(
                  (file, i) =>
                    (file.type === 'application/pdf') === pdf && (
                      <button
                        className="sv-file"
                        key={i}
                        type="button"
                        onClick={() => setFiles(files.filter((_, j) => j !== i))}
                      >
                        {file.name}
                        <X aria-label={t('Remove', '移除', '移除')} />
                      </button>
                    ),
                )}
              </>
            )}
            {step === 2 && (
              <>
                {links.map((url, i) => (
                  <label key={i}>
                    {t('Website link', '网站链接', '網站連結')} {i + 1}
                    <input
                      type="url"
                      placeholder="https://"
                      pattern="https?://.+"
                      maxLength={2048}
                      value={url}
                      onChange={(e) => setLinks(links.map((a, j) => (i === j ? e.target.value : a)))}
                    />
                  </label>
                ))}
                {links.length < 8 && (
                  <button type="button" className="sv-line site-action site-action--text" onClick={() => setLinks([...links, ''])}>
                    {t('Add another link', '添加链接', '新增連結')}
                  </button>
                )}
              </>
            )}
            {step === 3 && (
              <>
                <ul>
                  {[
                    t(
                      'One responsive static page with multiple sections',
                      '一个含多个板块的响应式静态页面',
                      '一個含多個部分的響應式靜態網頁',
                    ),
                    t(
                      'Custom motion, external links and social profiles',
                      '定制动画、外部链接和社交平台',
                      '訂製動畫、外部連結及社交平台',
                    ),
                    t(
                      'One revision and publishing to your hosting',
                      '一次修改并发布到您的主机',
                      '一次修改並發佈至您的主機',
                    ),
                  ].map((s) => (
                    <li key={s}>
                      <Check />
                      {s}
                    </li>
                  ))}
                </ul>
                <small>
                  {t('Domain and hosting cost extra.', '域名和主机费用另计。', '網域及寄存費用另計。')}
                </small>
                <details>
                  <summary>{t('Review your brief', '查看需求', '查看需求')}</summary>
                  <p>
                    {name}
                    <br />
                    {email}
                  </p>
                  <p>{requirements}</p>
                  {[...links, ...files.map((f) => f.name)].map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                </details>
                <p>
                  {t(
                    'Create a new account, verify your email and submit your brief. Our team reviews it in 2 to 3 days. You can pay through Stripe once approved.',
                    '创建新账户并验证邮箱后再提交需求。审核需 2 至 3 天，通过后即可用 Stripe 付款。',
                    '建立新帳戶並驗證電郵後再提交需求。審批需 2 至 3 天，通過後即可用 Stripe 付款。',
                  )}
                </p>
                <small>
                  {t(
                    'Continue to save your files privately for registration. Unclaimed drafts expire after 24 hours.',
                    '继续操作将私密保存文件用于注册。未领取的草稿将在 24 小时后过期。',
                    '繼續操作將私人儲存檔案以供註冊。未領取的草稿將於 24 小時後到期。',
                  )}{' '}
                  <a href="/privacy-policy/" target="_blank" rel="noreferrer">
                    {t('Privacy', '隐私政策', '私隱政策')}
                  </a>
                </small>
              </>
            )}
          </div>
          {error && <p role="alert">{error}</p>}
          <div className="sv-buttons">
            {step > 0 && (
              <button type="button" className="site-action site-action--text" disabled={busy} onClick={() => go(step - 1)}>
                <ArrowLeft />
                {t('Back', '返回', '返回')}
              </button>
            )}
            <button className="sv-action site-action" disabled={busy} type="submit">
              {busy
                ? t('Saving…', '保存中…', '儲存中…')
                : step === 3
                  ? t('Create account for review', '创建账户以提交审核', '建立帳戶以提交審批')
                  : step === 2
                    ? t('Review your brief', '查看方案', '查看方案')
                    : t('Continue', '继续', '繼續')}
              <ArrowRight />
            </button>
          </div>
          {(step === 0 || step === 3) && (
            <div className="sv-existing">
              <a href={sales}>
                {t('Already a customer? Contact Sales', '已有账户？联系销售团队', '已有帳戶？聯絡銷售團隊')}
              </a>
              <a href={crmOrigin + '/g/website-orders'}>{t('Track your brief', '查看进度', '查看進度')}</a>
            </div>
          )}
        </form>
      </section>
    </>
  );
}
