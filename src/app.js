// Progressive enhancement only: content, navigation and mobile menu work without JS.
const sections = new Set(['product', 'features', 'how-it-works', 'demo', 'main']);
const syncLanguageLinks = () => {
  const hash = location.hash.slice(1);
  for (const link of document.querySelectorAll('[data-language-link]')) {
    link.hash = sections.has(hash) ? hash : '';
  }
};
syncLanguageLinks();
addEventListener('hashchange', syncLanguageLinks);
const menu = document.querySelector('.mobile-menu');
menu?.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.open) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});
menu?.querySelectorAll('nav a').forEach(link => link.addEventListener('click', () => { menu.open = false; }));
