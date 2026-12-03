// Výchozí nastavení článků blogu (Markdown soubory z Pages CMS).
export default {
  layout: 'post.njk',
  permalink: (data) => `/blog/${data.page.fileSlug}/`,
};
