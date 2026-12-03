// Kontrola sestaveného webu (_site) — spouští se po `eleventy` přes `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const site = (p) => new URL(`../_site/${p}`, import.meta.url);
const read = (p) => readFileSync(site(p), 'utf8');
const data = (name) => JSON.parse(readFileSync(new URL(`../src/_data/${name}.json`, import.meta.url), 'utf8'));

test('úvodní stránka bere texty z dat', () => {
  const html = read('index.html');
  const home = data('home');
  assert.ok(html.includes(`<em>${home.hero.accent}</em>`), 'nadpis hera');
  assert.ok(html.includes(home.about.paragraphs[0]), 'odstavec Kdo jsme');
});

test('sekce Co je InfraShape má snímek za každou položku', () => {
  const html = read('index.html');
  const { slides } = data('story');
  assert.equal(html.match(/class="story-slide"/g).length, slides.length);
  assert.ok(html.includes(`--count: ${slides.length}`));
});

test('ceník a FAQ se generují z dat', () => {
  const html = read('index.html');
  assert.equal(html.match(/class="price-row"/g).length, data('pricing').items.length);
  assert.equal(html.match(/<details>/g).length, data('faq').items.length);
});

test('slevový kód jde z dat do vyskakovacího okna', () => {
  assert.ok(read('index.html').includes(`data-code="${data('promo').code}"`));
});

test('blog má výpis a je v menu', () => {
  assert.ok(existsSync(site('blog/index.html')));
  assert.ok(read('index.html').includes('href="/blog/"'));
});

test('sitemap obsahuje blog, staré stránky se kopírují', () => {
  assert.ok(read('sitemap.xml').includes('/blog/'));
  assert.ok(existsSync(site('en/index.html')));
  assert.ok(existsSync(site('kontraindikace.html')));
  assert.ok(existsSync(site('css/style.css')));
});
