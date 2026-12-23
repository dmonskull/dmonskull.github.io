// Pinned repositories. The list comes from pinned.json, which
// tools/update_pinned.py writes from the GitHub profile, so the page shows
// whatever is pinned there. It checks again while the page stays open.

(() => {
  const section = document.getElementById('pinned');
  const list = section.querySelector('.pinned-list');
  const count = section.querySelector('.pinned-count');

  const RECHECK = 5 * 60 * 1000;
  const compact = new Intl.NumberFormat('en', { notation: 'compact' });

  const SVG = 'http://www.w3.org/2000/svg';
  const ICONS = {
    open: ['0 0 10 10', 'M1.5 8.5 8.5 1.5M3 1.5h5.5V7'],
    star: ['0 0 16 16', 'M8 1.8 9.59 5.82 13.9 6.08 10.57 8.83 11.64 13.02 8 10.7 4.36 13.02 5.43 8.83 2.1 6.08 6.41 5.82z'],
    fork: [
      '0 0 16 16',
      'M4.5 2a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2zM11.5 2a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2zM8 10.8a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2zM4.5 5.2V6a2 2 0 0 0 2 2h3a2 2 0 0 0 2-2v-.8M8 8v2.8',
    ],
  };

  let shown = '';
  let checked = 0;

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function icon(name) {
    const [viewBox, d] = ICONS[name];
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', viewBox);
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(SVG, 'path');
    path.setAttribute('d', d);
    svg.append(path);
    return svg;
  }

  function stat(name, value) {
    const node = make('span', 'repo-stat');
    node.append(icon(name), compact.format(value));
    return node;
  }

  function card(repo, index) {
    const link = make('a', 'repo');
    link.href = repo.url;
    link.target = '_blank';
    link.rel = 'noopener';
    link.style.setProperty('--i', index);

    const top = make('span', 'repo-top');
    top.append(make('span', 'repo-name', repo.name), icon('open'));
    link.append(top);

    if (repo.description) link.append(make('span', 'repo-about', repo.description));

    // Like GitHub's own pinned cards, leave out counts that are zero.
    const meta = make('span', 'repo-meta');
    const spoken = [repo.name, repo.description, repo.language];
    if (repo.language) meta.append(make('span', 'repo-lang', repo.language));
    if (repo.stars > 0) {
      meta.append(stat('star', repo.stars));
      spoken.push(`${repo.stars} stars`);
    }
    if (repo.forks > 0) {
      meta.append(stat('fork', repo.forks));
      spoken.push(`${repo.forks} forks`);
    }
    link.append(meta);

    // The icons mean nothing read aloud, so give screen readers the card in words.
    link.setAttribute('aria-label', spoken.filter(Boolean).join(', '));

    const item = make('li');
    item.append(link);
    return item;
  }

  function render(repos) {
    // --n sizes the cards to fit the row. --wait delays the first entrance only.
    list.style.setProperty('--n', Math.max(repos.length, 1));
    if (shown) section.style.setProperty('--wait', '0s');
    list.replaceChildren(...repos.map(card));
    count.textContent = repos.length;
    section.hidden = repos.length === 0;
  }

  async function load() {
    checked = Date.now();
    try {
      const response = await fetch('pinned.json', { cache: 'no-cache' });
      if (!response.ok) return;

      const text = await response.text();
      if (text === shown) return;

      const { repos } = JSON.parse(text);
      if (!Array.isArray(repos)) return;

      render(repos.filter((repo) => repo && repo.name && /^https:\/\/github\.com\//.test(repo.url)));
      shown = text;
    } catch {
      // Keep whatever is already on the page.
    }
  }

  load();
  setInterval(() => {
    if (!document.hidden) load();
  }, RECHECK);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - checked > 60 * 1000) load();
  });
})();
