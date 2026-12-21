// Tiroir du sommaire du cours : fermé par défaut, ouvert par le bouton menu
// trois tirets. Les attributs data-toc-* désignent ce tiroir ; data-toc-link
// et la classe .toc servent au sommaire du chapitre, toujours affiché à droite.
export function setupTocDrawer(signal: AbortSignal): void {
  const toggle = document.querySelector<HTMLButtonElement>('[data-toc-toggle]');
  const aside = document.querySelector<HTMLElement>('[data-toc-aside]');
  const overlay = document.querySelector<HTMLElement>('[data-toc-overlay]');
  if (!toggle || !aside) return;

  const focusableElements = (): HTMLElement[] =>
    Array.from(
      aside.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'),
    ).filter((element) => element.getClientRects().length > 0);

  const setScrollLock = (locked: boolean): void => {
    document.documentElement.classList.toggle('toc-open', locked);
  };

  // Le voile ne suffit pas aux lecteurs d'écran : tout ce qui entoure le tiroir
  // devient inerte pendant qu'il est ouvert, sans jamais inerter le tiroir.
  const setBackgroundInert = (inert: boolean): void => {
    let current: HTMLElement | null = aside;
    while (current && current !== document.body) {
      const parent: HTMLElement | null = current.parentElement;
      if (!parent) break;
      for (const sibling of Array.from(parent.children)) {
        if (!(sibling instanceof HTMLElement)) continue;
        if (sibling === current || sibling === toggle || sibling === overlay) continue;
        if (inert) {
          if (!sibling.hasAttribute('inert')) {
            sibling.setAttribute('inert', '');
            sibling.dataset.tocInert = '';
          }
        } else if (sibling.hasAttribute('data-toc-inert')) {
          sibling.removeAttribute('inert');
          delete sibling.dataset.tocInert;
        }
      }
      current = parent;
    }
  };

  const close = (restoreFocus = false): void => {
    const wasOpen = aside.classList.contains('is-open');
    aside.classList.remove('is-open');
    aside.setAttribute('inert', '');
    overlay?.setAttribute('hidden', '');
    toggle.setAttribute('aria-expanded', 'false');
    setBackgroundInert(false);
    setScrollLock(false);
    if (restoreFocus && wasOpen) toggle.focus();
  };

  const open = (): void => {
    aside.removeAttribute('inert');
    aside.classList.add('is-open');
    overlay?.removeAttribute('hidden');
    toggle.setAttribute('aria-expanded', 'true');
    setBackgroundInert(true);
    setScrollLock(true);
    aside.querySelector<HTMLElement>('[data-toc-close]')?.focus();
  };

  toggle.addEventListener(
    'click',
    () => {
      if (aside.classList.contains('is-open')) close();
      else open();
    },
    { signal },
  );
  overlay?.addEventListener('click', () => close(true), { signal });
  aside.querySelector('[data-toc-close]')?.addEventListener('click', () => close(true), { signal });
  aside.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => close(), { signal });
  });
  document.addEventListener(
    'keydown',
    (event) => {
      if (!aside.classList.contains('is-open')) return;
      if (event.key === 'Escape') {
        close(true);
        return;
      }
      if (event.key !== 'Tab') return;
      const focusables = focusableElements();
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;
      const current = document.activeElement;
      if (event.shiftKey) {
        if (current === first || !aside.contains(current)) {
          event.preventDefault();
          last.focus();
        }
      } else if (current === last || !aside.contains(current)) {
        event.preventDefault();
        first.focus();
      }
    },
    { signal },
  );
  signal.addEventListener('abort', () => {
    close();
    setScrollLock(false);
  });
}

// Met en évidence l'entrée du sommaire correspondant à la section visible.
export function setupTocHighlight(signal: AbortSignal): void {
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-toc-link]'));
  const sections = links
    .map((link) => document.getElementById(link.dataset.tocLink ?? ''))
    .filter((section): section is HTMLElement => section !== null);

  if (!('IntersectionObserver' in window) || sections.length === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (!visible) return;
      links.forEach((link) => {
        const active = link.dataset.tocLink === visible.target.id;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    },
    { rootMargin: '-96px 0px -68% 0px', threshold: 0 },
  );

  sections.forEach((section) => {
    observer.observe(section);
  });
  signal.addEventListener('abort', () => observer.disconnect());
}
