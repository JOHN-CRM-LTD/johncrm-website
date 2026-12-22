import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const appSource = await readFile(new URL('../src/app/App.tsx', import.meta.url), 'utf8');

test('homepage pricing lists the one-time website offer separately and links to the designs', () => {
  const pricing = appSource.split('<section id="pricing"')[1].split('</section>')[0];
  assert.match(pricing, /<aside className="pricing-website">.*?Custom Website.*?<WebsitePrice \/>.*?href="\/services\/custom-website\/".*?<\/aside>/s);
});

test('enterprise pricing card shows custom pricing scoped by project', () => {
  assert.match(appSource, /name: 'Enterprise',\s*priceKey: 'enterprise',/);
  assert.match(appSource, /customPrice: 'Custom',/);
  assert.match(appSource, /enterpriseNote: 'Scoped by project requirements, milestone-based acceptance',/);
  assert.match(appSource, /displayMonthly !== null[\s\S]*?: copy\.customPrice/);
});

test('priced plans support monthly and annual billing without setup fees', () => {
  assert.match(appSource, /formatCurrencyPrice\(currency, displayMonthly\)/);
  assert.match(appSource, /billedMonthly: 'Billed monthly · No setup fee'/);
  assert.match(appSource, /billedAnnually: 'Billed \{amount\} \/ year · No setup fee'/);
  assert.doesNotMatch(appSource, /setupLabel:|pricing-setup/);
});

test('every plan states its token limits in every language', () => {
  for (const monthly of ['2,500', '10,000', '50,000']) {
    assert.equal(appSource.split(monthly).length - 1, 3);
  }
  for (const note of [
    'Custom token limits, storage, and seats tailored to your project.',
    '按项目需求自定义 Token 额度、存储与席位。',
    '按項目需求自訂 Token 額度、儲存空間與席位。',
  ]) {
    assert.ok(appSource.includes(`tokenNote: '${note}'`), note);
  }
});

test('plan features match the four-tier entitlement matrix in every language', () => {
  const current = [
    'WebChat for your website', '网站在线聊天（WebChat）', '網站即時聊天（WebChat）',
    'Choose Standard or Airbnb', '可选标准或 Airbnb 民宿工作区', '可選標準或 Airbnb 民宿工作區',
    'Up to 5 team seats & 2 GB workspace storage', '最多 5 个团队席位与 2 GB 工作区存储空间', '最多 5 個團隊席位與 2 GB 工作區儲存空間',
    'All messaging channels: WhatsApp Business API, Messenger, Instagram & WebChat', '全消息渠道：WhatsApp Business API、Messenger、Instagram 与 WebChat', '全訊息渠道：WhatsApp Business API、Messenger、Instagram 與 WebChat',
    'John Support AI assistant for your team', 'John Support 内部员工 AI 助手', 'John Support 內部員工 AI 助手',
    'Up to 25 team seats & 4 GB workspace storage', '最多 25 个团队席位与 4 GB 工作区存储空间', '最多 25 個團隊席位與 4 GB 工作區儲存空間',
    'Users directory & customer profiles', '用户目录与客户档案管理', '用戶目錄與客戶檔案管理',
    'Connect your existing custom API endpoints', '连接您现有的自定义 API 端点', '連接您現有的自訂 API 端點',
    'Coupon campaigns: set up and send coupons to your customers', '优惠券活动：协助您设置并向客户发送优惠券', '優惠券活動：協助您設定並向客戶發送優惠券',
    'Custom modules & skills built around your business', '为您的业务量身定制模块与技能', '為您的業務度身訂造模組與技能',
  ];
  for (const feature of current) {
    assert.ok(appSource.includes(`'${feature}'`), feature);
  }
  const removed = [
    'Adds Telegram', '增加 Telegram',
    'Bulk campaigns and templates', '批量营销与模板', '批量行銷與模板',
    'Price sheets and contract templates', '价格表与合同模板', '價格表與合約範本',
    'WhatsApp Business API included', '包含 WhatsApp Business API',
  ];
  for (const feature of removed) {
    assert.ok(!appSource.includes(feature), feature);
  }
});

test('Starter only offers WhatsApp Business and Plus adds WebChat in each language', () => {
  const cards = (key) => [...appSource.matchAll(new RegExp(`priceKey: '${key}',([\\s\\S]*?)tokenNote:`, 'g'))].map(match => match[1]);
  const starter = cards('starter');
  const plus = cards('plus');
  assert.equal(starter.length, 3);
  assert.equal(plus.length, 3);
  for (const card of starter) {
    assert.match(card, /'WhatsApp Business'/);
    assert.doesNotMatch(card, /web ?chat|网站聊天|網站聊天|Messenger|Instagram/i);
  }
  for (const card of plus) assert.match(card, /WebChat/);
});

test('WeChat stays out of the marketing copy', () => {
  const marketing = appSource.slice(0, appSource.indexOf('function PrivacyPolicyContent'));
  assert.ok(marketing.length > 0);
  assert.doesNotMatch(marketing, /wechat|微信/i);
});

// The product's login and profile pages link to these pages, so they list exactly the channels it can connect.
test('the legal pages disclose every channel the product can connect', async () => {
  const legalSource = await readFile(new URL('../src/app/translations/legal.ts', import.meta.url), 'utf8');
  const legalPages = appSource.slice(appSource.indexOf('function PrivacyPolicyContent'));
  for (const source of [legalPages, legalSource]) {
    assert.ok(source.includes('if you connect WhatsApp, Facebook Messenger, Instagram, or an AI provider key'));
    assert.ok(source.includes('(including WhatsApp personal accounts)'));
  }
});

// John CRM retired Telegram, Discord and WeChat on 16 November 2026.
test('no page offers or discloses the retired channels, in any language', async () => {
  const legalSource = await readFile(new URL('../src/app/translations/legal.ts', import.meta.url), 'utf8');
  for (const source of [appSource, legalSource]) {
    assert.doesNotMatch(source, /telegram|discord|wechat|微信/i);
  }
});

test('self-serve registration leads to free setup with paid activation in each locale', () => {
  assert.match(appSource, /https:\/\/app\.johncrm\.com\/g\/login\?register=true/);
  assert.equal(appSource.match(/ctaHref: APP_SIGNUP_URL/g)?.length, 9);
  assert.ok(appSource.includes("isCustom ? p.ctaHref : p.ctaHref + '&plan=' + p.priceKey + '&interval=' + interval"));
  assert.match(appSource, /Subscribe to activate AI/);
  assert.match(appSource, /订阅后即可启用 AI/);
  assert.match(appSource, /訂閱後即可啟用 AI/);
  assert.doesNotMatch(appSource, /free trial|免费试用|免費試用/i);
  assert.equal(appSource.match(/inverted: true/g)?.length, 3);
  assert.equal(appSource.match(/priceKey: 'plus',(?:(?!priceKey:)[\s\S])*inverted: true/g)?.length, 3);
});

test('Plus, Pro, and Enterprise keep exclusive features in their exact tier', () => {
  const enPricing = appSource.slice(appSource.indexOf("    pricing: {\r\n      label: 'Pricing'"), appSource.indexOf("    contact: {\r\n      label: 'Contact'"));
  const enPricingUnix = enPricing || appSource.slice(appSource.indexOf("    pricing: {\n      label: 'Pricing'"), appSource.indexOf("    contact: {\n      label: 'Contact'"));
  const featuresOf = (block) => block.slice(block.indexOf('features: ['), block.indexOf('tokenNote:'));
  const plusFeatures = featuresOf(enPricingUnix.slice(enPricingUnix.indexOf("name: 'PLUS'"), enPricingUnix.indexOf("name: 'PRO'")));
  const proFeatures = featuresOf(enPricingUnix.slice(enPricingUnix.indexOf("name: 'PRO'"), enPricingUnix.indexOf("name: 'Enterprise'")));
  const entFeatures = featuresOf(enPricingUnix.slice(enPricingUnix.indexOf("name: 'Enterprise'")));
  assert.doesNotMatch(plusFeatures, /WhatsApp|John Support|Users directory|API endpoint|Coupon|Custom module/i);
  assert.doesNotMatch(proFeatures, /Users directory|custom API endpoint|Coupon campaign|Custom module/i);
  assert.match(entFeatures, /Users directory/);
  assert.match(entFeatures, /custom API endpoints/);
  assert.match(entFeatures, /Coupon campaigns/);
  assert.match(entFeatures, /Custom modules/);
});
