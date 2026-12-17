import assert from 'node:assert/strict';
import test from 'node:test';
import { readWebchatAppearance } from '../src/lib/webchat-appearance.ts';
import { nextExchange, stories } from '../src/app/components/webchat-stories.ts';

test('every starting story plays its follow-ups before rotating through all three demos', () => {
  assert.deepEqual(stories.map(s => s.id), ['fashion', 'airbnb', 'dealer']);
  for (const start of [0, 1, 2]) {
    let position = { story: start, turn: 0 };
    for (let i = 0; i < 9; i++) {
      assert.deepEqual(position, { story: (start + Math.floor(i / 3)) % 3, turn: i % 3 });
      for (const language of ['EN', 'HK', 'CN']) {
        const { label, exchanges } = stories[position.story][language];
        assert.ok(label && exchanges[position.turn].every(text => text.trim().length > 0));
      }
      position = nextExchange(position);
    }
    assert.deepEqual(position, { story: start, turn: 0 });
  }
});

test('WebChat appearance accepts only a display name and hex colour, with legible icon contrast', () => {
  const fragment = new URLSearchParams({ title: 'Studio & 歡迎 #1', color: '#FFFEEE', redirect: 'https://example.org' });
  assert.deepEqual(readWebchatAppearance('#' + fragment), {
    title: 'Studio & 歡迎 #1', color: '#FFFEEE', icon: '#102128',
  });
  assert.equal(readWebchatAppearance('#color=%23112233').icon, '#fff');
});

test('direct visits, default and unsafe appearance hints render the JOHN AI example', () => {
  const fallback = { title: 'JOHN AI', color: '#102a32', icon: '#fff' };
  assert.deepEqual(readWebchatAppearance(''), fallback);
  for (const title of [' ', 'x'.repeat(81), '<img>', 'https://example.org', 'help@example.org', 'hello\u202e', 'A\nB']) {
    const fragment = new URLSearchParams({ title, color: '#fff;background:url(bad)' });
    assert.deepEqual(readWebchatAppearance('#' + fragment), fallback);
  }
  assert.deepEqual(readWebchatAppearance('#title=%e0%ff&color=red'), fallback);
});
