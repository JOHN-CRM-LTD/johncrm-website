import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const execAsync = promisify(exec);

function checkStoryPhone(story, id) {
  const messages = story.match(/<li\b[^>]*class="sv-phone-bubble [^"]*"[^>]*>.*?<\/li>/gs) ?? [];
  const senders = id === 'reservation' ? ['Guest', 'Host', 'Guest'] : ['John', 'Customer', 'John'];
  assert.equal(messages.length, senders.length, id + ' conversation');
  for (const [i, message] of messages.entries()) {
    const outgoing = ['Guest', 'Customer'].includes(senders[i]);
    assert.ok(message.includes('class="sr-only">' + senders[i] + ':'), id + ' speaker ' + (i + 1));
    assert.ok(message.includes('data-outgoing="' + outgoing + '"'), id + ' bubble side ' + (i + 1));
    assert.equal(message.includes('lucide-check-check'), outgoing, 'only outgoing messages have delivery ticks');
  }

  if (id === 'reservation') {
    const contact = story.match(/class="sv-phone-contact"[^>]*>(.*?)<\/div>/s)?.[1] ?? '';
    assert.match(contact, /Seaside House.*Airbnb host/s);
    assert.match(messages[0], /\bcot\b/i);
    assert.match(story, /approved Hospitable connection/i);
    return;
  }

  const [offer, answer, receipt] = messages;
  assert.match(offer, /500.*sv-phone-replies.*\bYes\b.*\bNo\b/s);
  assert.match(answer, />\s*Yes\s*</);
  assert.match(receipt, /coupon/i);
  assert.doesNotMatch(story, /\bCONFIRM\b|L-…/);
  assert.doesNotMatch(story, /<(?:a|button|input|select|textarea|form)\b|\s(?:tabindex=|role="(?:button|link|radio)")/i,
    'coupon replies illustrate a completed exchange without asking the visitor to act');
  const outcome = story.slice(story.indexOf(receipt) + receipt.length);
  assert.match(outcome, /sv-phone-ticket.*sv-story-result.*Coupon link sent/s, 'show the coupon after acceptance');
  const points = [...outcome.matchAll(/class="sv-result-points"[^>]*>([^<]+)</g)];
  assert.deepEqual(points.map(([, amount]) => amount), ['720', '−500', '220']);
}

function checkKitchenStories(examples) {
  const [menu, table, pass, pickup] = examples.split('<section class="sv-case"').slice(1);
  assert.equal((examples.match(/class="sv-kr-result"/g) ?? []).length, 4);
  assert.match(menu, /data-outgoing="true"[^>]*>.*?Anything vegetarian.*?data-outgoing="false".*?HK\$128.*?Can I see a photo\?.*?dish\.webp/s);
  assert.match(table, /Table 8.*?Order sent.*?HK\$352.*?Sparkling water.*?\$38.*?HK\$390/s);
  assert.match(pass, /Ready for delivery.*?Table 8.*?#38.*?2 × Tomato bruschetta.*?More to come.*?Delivered/s);
  assert.match(pass, /Kitchen ticket.*?Table 8.*?#38.*?Ready.*?2 × Mushroom tagliatelle.*?Cooking/s);
  assert.match(pickup, /Pickup #57.*?Ready about 12:40.*?Pay at the counter.*?#57.*?Ready to collect/s);
  assert.doesNotMatch(examples, /<(?:button|input|form|a)\b/, 'example orders are illustrations');
}

test('production build emits a GitHub Pages fallback for deep links', async () => {
  await execAsync('npm run build', {
    cwd: fileURLToPath(new URL('..', import.meta.url)),
    windowsHide: true,
  });

  const indexHtml = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
  const fallbackHtml = await readFile(new URL('../dist/404.html', import.meta.url), 'utf8');

  assert.equal(fallbackHtml.match(/<script type="module"[^>]*>/)?.[0], indexHtml.match(/<script type="module"[^>]*>/)?.[0],
    '404.html should bootstrap the same SPA while keeping error pages out of search');
  assert.match(fallbackHtml, /<meta name="robots" content="noindex, follow"/);
  assert.doesNotMatch(fallbackHtml, /rel="canonical"/);
  const sitemap = await readFile(new URL('../dist/sitemap.xml', import.meta.url), 'utf8');
  const robots = await readFile(new URL('../dist/robots.txt', import.meta.url), 'utf8');
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
  assert.equal(new Set(urls).size, urls.length, 'canonical pages should appear once');
  assert.ok(urls.length >= 16, 'include the public product, industry, docs and legal pages');
  for (const url of urls) {
    const parsed = new URL(url);
    assert.equal(parsed.origin, 'https://www.johncrm.com');
    assert.ok(parsed.pathname.endsWith('/'));
    const html = await readFile(new URL(`../dist${parsed.pathname}index.html`, import.meta.url), 'utf8');
    assert.ok(html.includes(`<link rel="canonical" href="${url}"`));
    assert.ok(html.includes(`<meta property="og:url" content="${url}"`));
    assert.match(html, /<meta property="og:image" content="https:\/\/www\.johncrm\.com\/brand\/johncrm-social\.png"/);
    assert.match(html, /<meta name="twitter:card" content="summary_large_image"/);
    assert.match(html, /<link rel="icon"/);
    assert.equal((html.match(/rel="canonical"/g) ?? []).length, 1);
    assert.doesNotMatch(html, /name="robots" content="noindex/);
  }
  assert.doesNotMatch(sitemap, /404|app\.johncrm|dev\.johncrm|ford\.johncrm/);
  assert.match(robots, /Sitemap: https:\/\/www\.johncrm\.com\/sitemap.xml/);
  const schema = JSON.parse(indexHtml.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)?.[1] ?? 'null');
  assert.equal(schema['@type'], 'Organization');
  assert.equal(schema.name, '2x4 Technology Limited');
  assert.equal(schema.brand.name, 'JOHN CRM');
  assert.equal(schema.email, 'info@hkboss.com.hk');
  assert.equal(schema.telephone, '+85224852033');

  const manifest = JSON.parse(await readFile(new URL('../dist/.vite/manifest.json', import.meta.url), 'utf8'));
  function checkBlurPage(html, entry) {
    const page = manifest[entry];
    assert.ok(html.includes(`rel="modulepreload" href="/${page.file}"`), 'preload the matching page bundle');
    for (const style of page.css) assert.ok(html.includes(`href="/${style}"`), 'include page CSS before the first paint');
    assert.match(html, /<main\b[^>]*>[\s\S]*?<h1\b[^>]*>[\s\S]+?<\/h1>/, 'render real content while the page bundle loads');
    assert.doesNotMatch(html, /(?:src|href)="\/src\/|Loading industry story|正在加载行业案例|正在載入行業案例/);
  }
  const services = [
    ['john-crm', 'JOHN CRM'],
    ['custom-website', 'Custom Website'],
    ['airbnb', 'Airbnb'],
    ['kitchens', 'Kitchens'],
  ];
  for (const [index, [slug, heading]] of services.entries()) {
    const url = 'https://www.johncrm.com/services/' + slug + '/';
    assert.ok(urls.includes(url), url);
    const html = await readFile(new URL('../dist/services/' + slug + '/index.html', import.meta.url), 'utf8');
    checkBlurPage(html, 'src/app/services/ServicePage.tsx');
    const title = slug === 'john-crm' ? heading : heading + ' · JOHN CRM';
    assert.ok(html.includes('<title>' + title + '</title>'));
    assert.doesNotMatch(html, /John CRM/);
    assert.ok(html.includes('EXPLORE JOHN CRM'));
    assert.ok(html.includes('AI answers guests while you’re away'));
    assert.ok(html.includes('AI menu help and self-service ordering'));

    // Stories must be readable in the pre-render, before the scroll effects start.
    const cases = [...html.matchAll(/<section class="sv-case" data-story="([^"]+)"/g)];
    const expected = {
      airbnb: ['arrival', 'cleaner', 'repair', 'reservation'],
      'john-crm': ['dinner', 'stock', 'points', 'cars'],
      kitchens: ['menu', 'table', 'pass', 'pickup'],
    };
    assert.deepEqual(cases.map(match => match[1]), expected[slug] ?? [], slug);
    if (cases.length) {
      const start = html.indexOf('<div class="sv-cases"');
      const after = { airbnb: 'sv-rates', 'john-crm': 'sv-end', kitchens: 'sv-next' };
      const end = html.indexOf('class="' + after[slug] + '"');
      assert.ok(html.indexOf('id="explore"') > 0 && html.indexOf('id="explore"') < start);
      assert.ok(start < cases[0].index && cases.at(-1).index < end);
      const examples = html.slice(start, html.lastIndexOf('</section>', end));
      if (slug === 'kitchens') {
        assert.equal((html.slice(0, start).match(/href="\/\?service=kitchens#contact"/g) ?? []).length, 2);
        checkKitchenStories(examples);
      } else {
        assert.equal((examples.match(/class="sv-phone-bubble /g) ?? []).length, 12);
        assert.equal((examples.match(/class="sv-story-result"/g) ?? []).length, 4);
      }
      assert.doesNotMatch(examples, /data-reveal="waiting"/);
      for (const match of cases) {
        const id = match[1];
        if (id === 'reservation' || id === 'points') {
          checkStoryPhone(html.slice(match.index, html.indexOf('</section>', match.index)), id);
        }
      }
      const mobilePhotos = [...examples.matchAll(/<source [^>]*srcset="([^"]+)"/gi)].map(match => match[1]);
      const base = slug === 'kitchens' ? '/services/stories/kitchens/' : '/services/stories/';
      assert.deepEqual(mobilePhotos, expected[slug].map(id => base + id + '.mobile.webp'));
      for (const src of mobilePhotos) await readFile(new URL('../dist' + src, import.meta.url));
      for (const id of expected[slug]) assert.ok(examples.includes('src="' + base + id + '.webp"'), id);
      assert.equal(examples.includes('src="/services/stories/jacket.webp"'), slug === 'john-crm');
      for (const [, src] of examples.matchAll(/<img [^>]*src="([^"]+)"/g)) {
        assert.match(src, /^\/(assets|services\/(images|stories))\//);
        await readFile(new URL('../dist' + src, import.meta.url));
      }
    }

    const [nextSlug, nextName] = services[(index + 1) % services.length];
    const next = html.match(/<a [^>]*class="sv-next"[^>]*>.*?<\/a>/s)?.[0] ?? '';
    assert.ok(next.includes(`href="/services/${nextSlug}/"`));
    assert.ok(next.includes('NEXT SERVICE'));
    assert.ok(next.includes(`<span class="sr-only">${nextName.toUpperCase()}</span>`));
    assert.match(next, /<svg [^>]*class="sv-next-name"[^>]*aria-hidden="true"/);
    const titleHeight = next.match(/class="sv-next-name"[^>]*viewBox="0 \d+ \d+ (\d+)"/)?.[1];
    assert.ok(titleHeight, 'the viewBox must fit the visible lettering');
    const arrow = next.match(/<svg [^>]*class="sv-next-arrow".*?<\/svg>/s)?.[0] ?? '';
    assert.ok(arrow.includes(`viewBox="0 0 ${titleHeight} ${titleHeight}"`), 'arrow must match the letter height');
    const [hitArea, mark] = [...arrow.matchAll(/<path d="([^"]+)"/g)];
    assert.ok(hitArea && mark);
    assert.equal(hitArea[1], mark[1], 'the stationary target follows the shape of the resting arrow');
    const letters = [...next.matchAll(/<g fill="none">(.*?)<\/g>/gs)];
    assert.equal(letters.length, nextName.replaceAll(' ', '').length);
    const strokes = letters.flatMap(([, letter]) => [...letter.matchAll(/<path d="([^"]+)" pathLength="1"/g)]);
    for (const [i, char] of [...nextName.toUpperCase().replaceAll(' ', '')].entries()) {
      const count = (letters[i][1].match(/pathLength="1"/g) ?? []).length;
      assert.ok(count >= (/[ABDOPQR]/.test(char) ? 2 : 1), `trace the outline and counters of ${char}`);
    }
    assert.ok(strokes.every(([, d]) => /^M[^M]+Z$/.test(d)), 'one closed contour per stroke');
    assert.ok(next.includes(`d="${strokes.map(([, d]) => d).join('')}"`), 'hover fill must match every outline');
    assert.match(html, /<h1[^>]*>/);
    assert.ok(html.includes('href="/services/' + slug + '/"'));
    for (const link of ['/product/john-ai','/product/automations','/product/integrations','/webchat/']) {
      assert.ok(html.includes('href="' + link + '"'), link);
    }
    if (slug === 'custom-website') {
      assert.match(html, /Starts at USD 799\*.*?\* One payment after approval\..*?href="#brief"/s);
    }
    if (slug === 'kitchens') assert.match(html, /Enterprise only in Australia and Hong Kong/);
    if (slug === 'airbnb') assert.match(html, /profile=hospitality&amp;plan=plus&amp;interval=month/);
  }
  const welcome = await readFile(new URL('../dist/webchat/index.html', import.meta.url), 'utf8');
  assert.match(welcome, /<title>WebChat · JOHN CRM<\/title>/);
  assert.ok(urls.includes('https://www.johncrm.com/webchat/'));
  assert.match(welcome, /<h1[^>]*>Your website, <span>ready to reply\.<\/span>/);
  assert.match(welcome, /href="https:\/\/app\.johncrm\.com\/g\/login\?register=true"/);
  assert.match(welcome, /href="https:\/\/app\.johncrm\.com\/api\/auth\/google"/);
  assert.match(welcome, /href="https:\/\/app\.johncrm\.com\/g\/login"/);
  assert.match(welcome, /Continue with email<svg[^>]*lucide-chevron-right/);
  assert.match(welcome, /class="wc-divider">OR<\/span>/);
  assert.match(welcome, /<\/svg>Continue with Google<\/a>/);
  for (const label of ['Fashion', 'Airbnb', 'Car dealers']) assert.ok(welcome.includes(label));
  assert.doesNotMatch(welcome, /Microsoft|widget\/chat\.js|data-site-key|(?:src|href)="\/src\//i);
  assert.match(indexHtml, /widget\/chat\.js/);
  for (const key of ['src/assets/johncrm.svg', 'src/assets/product-demo/red-sweatshirt.jpg']) {
    assert.ok(welcome.includes(`src="/${manifest[key].file}"`));
  }
  for (const image of ['seaside-stay', 'showroom-suv']) {
    assert.ok(manifest[`src/assets/product-demo/${image}.webp`]?.file);
  }
  const docsEntry = Object.values(manifest).find(entry => entry.src === 'src/app/docs/DocsPage.tsx');
  assert.ok(docsEntry?.css?.length, 'the lazy documentation entry must include its production styles');
  for (const [path, title] of [
    ['docs', 'Getting started'],
    ['docs/john-support', 'John Support'],
    ['docs/conversations', 'Conversations & webchat'],
    ['docs/knowledge-base', 'Knowledge Base'],
    ['docs/automations', 'Automations'],
    ['docs/users-and-access', 'Users & access'],
  ]) {
    const html = await readFile(new URL(`../dist/${path}/index.html`, import.meta.url), 'utf8');
    const escapedTitle = title.replaceAll('&', '&amp;');
    assert.ok(html.includes(`<title>${escapedTitle} · JOHN CRM Documentation</title>`), `${path} must have an article title`);
    assert.match(html, /<h1\b[^>]*>[\s\S]+?<\/h1>/, 'article headings must exist without JavaScript');
    assert.ok((html.match(/<section\b/g) ?? []).length >= 3, `${path} must contain the complete article`);
    assert.match(html, /<meta name="description" content="[^"\n]{30,}"/);
    assert.match(html, /<script\b[^>]*type="module"[^>]*src="\/assets\//);
    for (const stylesheet of docsEntry.css) assert.ok(html.includes(`href="/${stylesheet}"`), 'docs CSS must be present before JavaScript');
    assert.match(html, /src="\/docs\/johncrm\.svg"/);
    assert.doesNotMatch(html, /(?:src|href)="\/src\//, 'SSR must not leak development asset URLs');
    assert.match(html, /href="\/#contact"/);
    assert.match(html, /href="\/#pricing"/);
  }

  const industries = [
    ['retail', 'Retail', 'clothing reservations'],
    ['restaurants', 'Restaurants', 'kitchen displays'],
    ['hospitality', 'Hospitality', 'Airbnb'],
    ['healthcare', 'Healthcare', 'existing database'],
    ['insurance', 'Insurance', 'WhatsApp'],
    ['education', 'Education', 'payment updates'],
    ['automotive', 'Automotive', 'test drives'],
  ];
  for (const [index, [slug, title, topic]] of industries.entries()) {
    assert.ok(urls.includes(`https://www.johncrm.com/industries/${slug}/`));
    const html = await readFile(new URL(`../dist/industries/${slug}/index.html`, import.meta.url), 'utf8');
    checkBlurPage(html, 'src/app/components/IndustryPage.tsx');
    assert.ok(html.includes(`class="industry-cinema" src="/${manifest[`src/assets/industries/${slug}.webp`].file}"`));
    assert.ok(html.includes(`href="/industries/${slug}/"`), 'links must open the static directory index');
    assert.ok(html.includes(`<title>${title} · JOHN CRM</title>`), `${slug} must have a dedicated page title`);
    assert.ok(html.match(/<meta name="description" content="([^"]+)"/)?.[1].includes(topic),
      `${slug} must have its own search description`);
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
    assert.equal((main.match(/role="tab"/g) ?? []).length, 3);
    assert.equal((main.match(/aria-selected="true"/g) ?? []).length, 1);
    assert.match(main, /role="tabpanel"[^>]*>[\s\S]*class="iw-window"[\s\S]*<h3[^>]*>[^<]+<\/h3>/);
    assert.ok(main.includes(`src="/${manifest['src/assets/johncrm.svg'].file}"`));
    const [next] = industries[(index + 1) % industries.length];
    const banner = main.match(/<a class="industry-next"[^>]*>.*?<\/a>/s)?.[0] ?? '';
    assert.ok(banner.includes(`href="/industries/${next}/"`));
    assert.ok(banner.includes(`src="/${manifest[`src/assets/industries/${next}.webp`].file}"`));
    if (slug === 'restaurants') {
      assert.ok(main.includes('href="/services/kitchens/"'));
      assert.ok(main.includes('Enterprise only in Australia and Hong Kong'));
    }
    if (slug === 'hospitality') {
      assert.ok(main.includes('href="/services/airbnb/"'));
      assert.ok(main.includes('approved Hospitable connection'));
    }
    assert.match(html, /<script\b[^>]*type="module"[^>]*src="\/assets\//,
      'industry deep links must load the production app from the site root');
  }

  for (const [path, title, sections] of [
    ['privacy-policy', 'Privacy Policy', 14],
    ['terms-of-service', 'Terms of Service', 16],
  ]) {
    const html = await readFile(new URL(`../dist/${path}/index.html`, import.meta.url), 'utf8');
    assert.ok(html.includes(`<title>${title} · JOHN CRM</title>`));
    assert.equal((html.match(/class="legal-section"/g) ?? []).length, sections,
      'the complete document must be readable without JavaScript');
    assert.match(html, /<script\b[^>]*type="module"[^>]*src="[^\"]+"/,
      'static documents must retain the script that enables smooth navigation');
    assert.match(html, /2x4 Technology Limited/);
    assert.match(html, /Unit 2, 3\/F, Block B, Hoi Luen Industrial Centre, 55 Hoi Yuen Road, Kwun Tong, Kowloon, Hong Kong/);
    assert.match(html, /href="tel:\+85224852033"/);
    assert.match(html, /\(852\) 2485 2033/);
    assert.match(html, /href="mailto:info@hkboss\.com\.hk"/);
    assert.doesNotMatch(html, /KITT DESIGNS LTD|Ka Ming Court|biz\.johncrm@gmail\.com/);
  }
});
