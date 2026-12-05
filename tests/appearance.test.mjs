import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const home = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
const bootstrap = home.match(/<script\b[^>]*\bid="site-theme-bootstrap"[^>]*>([\s\S]*?)<\/script>/)?.[1];

for (const [theme, navigator, saved, dark] of [
  ['fluent', { userAgentData: { platform: 'Windows' } }, null, true],
  ['gnome', { userAgent: 'Mozilla/5.0 (X11; Linux x86_64)' }, null, false],
  ['material', { userAgent: 'Mozilla/5.0 (Linux; Android 15)' }, null, true],
  ['ios', { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X)', maxTouchPoints: 5 }, null, false],
  ['macos', { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X)', maxTouchPoints: 0 }, null, false],
  ['macos', { userAgentData: { platform: 'Windows' }, userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X)' }, null, false],
  ['classic', { userAgent: 'Mozilla/5.0 (X11; CrOS x86_64)' }, 'unknown', true],
  ['classic', { userAgentData: { platform: 'Linux' }, userAgent: 'Mozilla/5.0 (X11; CrOS x86_64)' }, null, false],
  ['fluent', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0)' }, 'fluent', true],
  ['material', { userAgentData: { platform: 'Linux' }, userAgent: 'Mozilla/5.0 (Linux; Android 15)' }, null, false],
  ['classic', {}, new Error('storage disabled'), false],
]) {
  test(`首屏选择 ${theme} / ${dark ? '深色' : '浅色'} (${JSON.stringify(navigator)})`, () => {
    assert.ok(bootstrap, '首页缺少首屏主题脚本');
    const dataset = {};
    runInNewContext(bootstrap, {
      document: { documentElement: { dataset } },
      navigator,
      localStorage: { getItem() { if (saved instanceof Error) throw saved; return saved; } },
      matchMedia: () => ({ matches: dark }),
    });
    assert.equal(dataset.platformTheme, theme);
    assert.equal(dataset.colorMode, dark ? 'dark' : 'light');
  });
}

test('静态首页和旧文章链接包含可直接使用的导航及正文', () => {
  const article = readFileSync(new URL('../dist/blog/2026/6.html', import.meta.url), 'utf8');
  assert.match(home, /<html[^>]*data-platform-theme="classic"/);
  assert.match(home, /<nav\b[^>]*aria-label="主导航"/);
  assert.match(article, /<a\b[^>]*href="\/blog\/index\.html"[^>]*aria-current="location"/);
  assert.match(article, /Kemonini TeaCraft/);
});
