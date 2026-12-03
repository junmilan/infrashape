// Eleventy: texty webu jsou v src/_data (upravuje je klientka přes Pages CMS), blog v src/blog.
import markdownIt from 'markdown-it';

const md = markdownIt({ html: true, linkify: true, typographer: false });

// Externí odkazy v textech z CMS otevírat v novém okně, jako zbytek webu.
const defaultLinkOpen = md.renderer.rules.link_open
  || ((tokens, idx, options, env, self) => self.renderToken(tokens, idx, options));
md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  if (/^https?:\/\//.test(tokens[idx].attrGet('href'))) {
    tokens[idx].attrSet('target', '_blank');
    tokens[idx].attrSet('rel', 'noopener noreferrer');
  }
  return defaultLinkOpen(tokens, idx, options, env, self);
};

export default function (eleventyConfig) {
  eleventyConfig.setLibrary('md', md);

  // Statické soubory beze změny, včetně starých stránek (/en/, kontraindikace).
  for (const path of ['css', 'js', 'img', 'media', 'en', '.well-known', 'robots.txt', 'kontraindikace.html']) {
    eleventyConfig.addPassthroughCopy(`src/${path}`);
  }

  // Text z CMS (Markdown) → HTML; `mdInline` bez obalového <p>.
  eleventyConfig.addFilter('md', (text) => md.render(text || ''));
  eleventyConfig.addFilter('mdInline', (text) => md.renderInline(text || ''));

  eleventyConfig.addFilter('head', (arr, n) => arr.slice(0, n));
  eleventyConfig.addFilter('czDate', (date) =>
    new Date(date).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'long', year: 'numeric' }));
  eleventyConfig.addFilter('isoDate', (date) => new Date(date).toISOString().slice(0, 10));

  eleventyConfig.addCollection('posts', (api) =>
    api.getFilteredByGlob('src/blog/*.md').filter((p) => !p.data.draft).reverse());

  return {
    dir: { input: 'src', output: '_site', includes: '_includes', data: '_data' },
    templateFormats: ['njk', 'md'],
    markdownTemplateEngine: false,
    htmlTemplateEngine: 'njk',
  };
}
