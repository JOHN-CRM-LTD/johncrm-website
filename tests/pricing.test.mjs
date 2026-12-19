import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const source = await readFile(new URL('../src/app/App.tsx', import.meta.url), 'utf8');
const styles = await readFile(new URL('../src/styles/product-landing.css', import.meta.url), 'utf8');

test('price book uses monthly and annual subscription pricing with no setup fees', () => {
  assert.match(
    source,
    /USD: \{[\s\S]*?starter: \{ monthly: 59, annual: 590, annualMonthly: 49\.17 \}[\s\S]*?plus: \{ monthly: 79, annual: 790, annualMonthly: 65\.83 \}[\s\S]*?pro: \{ monthly: 479, annual: 4788, annualMonthly: 399 \}[\s\S]*?enterprise: \{ custom: true \}/,
  );
  assert.doesNotMatch(source, /setup:\s*\d+/);
});

test('every supported currency prices Starter, Plus, Pro, and Custom Enterprise', () => {
  for (const currency of ['USD', 'CNY', 'HKD', 'EUR', 'AUD', 'CAD']) {
    assert.match(
      source,
      new RegExp(
        `  ${currency}: \\{\\s*symbol: '[^']+',\\s*prices: \\{\\s*starter: \\{ monthly: \\d+, annual: \\d+, annualMonthly: [\\d.]+ \\},\\s*plus: \\{ monthly: \\d+, annual: \\d+, annualMonthly: [\\d.]+ \\},\\s*pro: \\{ monthly: \\d+, annual: \\d+, annualMonthly: [\\d.]+ \\},\\s*enterprise: \\{ custom: true \\},`,
      ),
      `${currency} should price all four plans`,
    );
  }
});

test('pricing and hosting plans share the billing toggle and keep their plan CTAs', async () => {
  const pricing = source.slice(source.indexOf('function Pricing('), source.indexOf('type ContactStatus'));
  const service = await readFile(new URL('../src/app/services/ServicePage.tsx', import.meta.url), 'utf8');
  for (const section of [pricing, service]) {
    assert.match(section, /<BillingToggle interval=\{interval\} onChange=\{setInterval\}/);
    assert.match(section, /'&interval='\s*\+\s*interval/);
  }
  assert.match(pricing, /className=\{`pricing-cta/);
  assert.match(styles, /\.billing-toggle/);
  assert.match(styles, /\.pricing-cta/);
});

test('the sliding highlight follows the selected billing period in every language', async () => {
  const server = await createServer({
    cacheDir: 'node_modules/.vite-pricing-test',
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  });
  try {
    const { default: BillingToggle } = await server.ssrLoadModule('/src/app/components/BillingToggle.tsx');
    const { LanguageContext } = await server.ssrLoadModule('/src/app/translations/language.ts');
    for (const [language, label, monthly, annual] of [
      ['EN', 'Billing period', 'Monthly', 'Annual'],
      ['CN', '计费周期', '按月付', '按年付'],
      ['HK', '計費週期', '按月付', '按年付'],
    ]) {
      for (const [index, interval] of ['month', 'year'].entries()) {
        const html = renderToStaticMarkup(createElement(LanguageContext.Provider, { value: language },
          createElement(BillingToggle, { interval, onChange() {} })));
        assert.ok(html.includes('class="site-toggle billing-toggle"'));
        assert.ok(html.includes(`aria-label="${label}"`));
        assert.ok(html.includes(`--toggle-index:${index}`));
        const buttons = [...html.matchAll(/aria-pressed="(true|false)"[^>]*>([^<]+)<\/button>/g)];
        assert.deepEqual(buttons.map(match => match.slice(1)), [
          [String(interval === 'month'), monthly],
          [String(interval === 'year'), annual],
        ]);
      }
    }
  } finally {
    await server.close();
  }
});

test('plans do not claim features the product does not have', () => {
  const copy = source.slice(source.indexOf('const SITE_COPY'), source.indexOf('function Pricing('));
  const plans = [...copy.matchAll(/    pricing: \{[\s\S]*?\n    contact: \{/g)].map((match) => match[0]).join('\n');
  assert.equal(plans.length > 0, true);
  assert.doesNotMatch(plans, /SAML|Salesforce|Google Sheets|Outlook|Google Calendar|quotation|unlimited|pipeline board/i);
});
