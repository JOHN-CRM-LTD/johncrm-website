import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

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

test('pricing section provides a monthly/annual billing toggle and clear plan CTAs', () => {
  const pricing = source.slice(source.indexOf('function Pricing('), source.indexOf('type ContactStatus'));
  assert.match(pricing, /className="billing-toggle"/);
  assert.match(pricing, /className=\{`pricing-cta/);
  assert.match(styles, /\.billing-toggle/);
  assert.match(styles, /\.pricing-cta/);
});

test('plans do not claim features the product does not have', () => {
  const copy = source.slice(source.indexOf('const SITE_COPY'), source.indexOf('function Pricing('));
  const plans = [...copy.matchAll(/    pricing: \{[\s\S]*?\n    contact: \{/g)].map((match) => match[0]).join('\n');
  assert.equal(plans.length > 0, true);
  assert.doesNotMatch(plans, /SAML|Salesforce|Google Sheets|Outlook|Google Calendar|quotation|unlimited|pipeline board/i);
});
