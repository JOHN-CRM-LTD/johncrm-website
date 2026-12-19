import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

test('industry menus, pages and interactive module previews share localized names', async () => {
  const server = await createServer({
    root: fileURLToPath(new URL('..', import.meta.url)),
    cacheDir: 'node_modules/.vite-industries-test',
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  });
  try {
    const { INDUSTRIES } = await server.ssrLoadModule('/src/app/industries/catalog.ts');
    const { INDUSTRY_CONTENT } = await server.ssrLoadModule('/src/app/industries/content.ts');
    const { LanguageContext, LANGUAGE_TAGS } = await server.ssrLoadModule('/src/app/translations/language.ts');
    const { default: IndustriesMenu } = await server.ssrLoadModule('/src/app/components/IndustriesMenu.tsx');
    const { default: IndustryPage, industryPreviews } = await server.ssrLoadModule('/src/app/components/IndustryPage.tsx');

    for (const [index, language] of ['EN', 'CN', 'HK'].entries()) {
      const render = element => renderToStaticMarkup(createElement(LanguageContext.Provider, { value: language }, element));
      const menus = [false, true].map(mobile => render(createElement(IndustriesMenu, { language, mobile })));
      for (const menu of menus) {
        assert.equal((menu.match(/href="\/industries\//g) ?? []).length, INDUSTRIES.length);
        assert.match(menu, /aria-expanded="false"/);
      }
      for (const { slug, name, cn, hk, description } of INDUSTRIES) {
        const title = [name, cn, hk][index];
        const { scenes, intro, initial = 0 } = INDUSTRY_CONTENT[slug];
        for (const menu of menus) {
          assert.ok(menu.includes(`href="/industries/${slug}/"`));
          assert.ok(menu.includes(`<strong>${title}</strong><small>${description[index]}</small>`));
        }
        const page = render(createElement(IndustryPage, { industry: slug }));
        assert.ok(page.includes(`lang="${LANGUAGE_TAGS[language]}"`));
        assert.ok(page.includes(`<h1>${title}</h1>`));
        assert.ok(page.includes(intro[index]));
        assert.ok(page.includes(`aria-labelledby="industry-scene-${initial}"`));
        assert.ok(page.includes(scenes[initial].description[index]));
        const headings = new Set();
        for (const [selected, scene] of scenes.entries()) {
          const preview = render(createElement(industryPreviews[slug], { scenes, selected, onSelect() {} }));
          const label = scene.label[index];
          assert.ok(page.includes(`id="industry-scene-${selected}" aria-selected="${initial === selected}"`));
          assert.ok(page.includes(`<span>${label}<`));
          assert.ok(preview.includes(`aria-pressed="true" aria-label="${label}"`));
          const heading = preview.match(/<h3[^>]*>([^<]+)<\/h3>/)?.[1];
          assert.ok(heading, `${language} ${slug} ${label} should have a screen title`);
          if (language !== 'EN') assert.match(heading, /\p{Script=Han}/u);
          headings.add(heading);
          assert.match(preview, /class="iw-desk"[\s\S]*<button/);
          assert.doesNotMatch(preview, /<form|<iframe|href=/);
          if (initial === selected) assert.ok(page.includes(heading));
        }
        assert.equal(headings.size, 3, `${slug} should show three different modules`);
      }
    }
  } finally {
    await server.close();
  }
});
