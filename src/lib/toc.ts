// Bandeau gauche : « Dans ce chapitre » reste toujours affiché, avec au-dessus
// un bouton « Liste des chapitres ». En desktop, ce bouton ouvre la liste des
// chapitres dans un panneau flottant à droite du bandeau, sans masquer le
// sommaire du chapitre. Sous 1024 px, le sommaire du chapitre reste une bande
// compacte en haut de page et la liste s'ouvre en tiroir par-dessus la page.
export function setupTocBand(signal: AbortSignal): void {
  const band = document.querySelector<HTMLElement>('[data-toc-aside]');
  const rail = document.querySelector<HTMLElement>('[data-course-rail]');
  const tocView = document.querySelector<HTMLElement>('[data-toc-view]');
  const toggle = document.querySelector<HTMLButtonElement>('[data-toc-toggle]');
  const overlay = document.querySelector<HTMLElement>('[data-toc-overlay]');
  if (!band || !rail || !tocView || !toggle) return;

  // Même seuil que la requête média CSS (max-width: 1024px).
  const narrow = typeof window.matchMedia === 'function' ? window.matchMedia('(max-width: 1024px)') : null;
  const isNarrow = (): boolean => narrow?.matches ?? false;
  const isOpen = (): boolean => band.classList.contains('is-rail-open');

  const focusableElements = (): HTMLElement[] =>
    Array.from(
      rail.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'),
    ).filter((element) => element.getClientRects().length > 0);

  const setScrollLock = (locked: boolean): void => {
    document.documentElement.classList.toggle('toc-open', locked);
  };

  // En mode tiroir, le voile ne suffit pas aux lecteurs d'écran : tout ce qui
  // entoure le bandeau devient inerte pendant que le tiroir est ouvert, sans
  // jamais inerter le bandeau lui-même.
  const setBackgroundInert = (inert: boolean): void => {
    let current: HTMLElement | null = band;
    while (current && current !== document.body) {
      const parent: HTMLElement | null = current.parentElement;
      if (!parent) break;
      for (const sibling of Array.from(parent.children)) {
        if (!(sibling instanceof HTMLElement)) continue;
        if (sibling === current || sibling === overlay) continue;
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

  // Seul le mode tiroir (mobile) ajoute un voile, un verrou de défilement, un
  // fond inerte et masque le sommaire du chapitre. En desktop, le sommaire du
  // chapitre reste affiché et actif à côté du panneau flottant.
  const syncMode = (): void => {
    const drawer = isOpen() && isNarrow();
    overlay?.toggleAttribute('hidden', !drawer);
    setBackgroundInert(drawer);
    setScrollLock(drawer);
    tocView.toggleAttribute('inert', drawer);
  };

  const close = (restoreFocus = false): void => {
    const wasOpen = isOpen();
    band.classList.remove('is-rail-open');
    rail.setAttribute('inert', '');
    tocView.removeAttribute('inert');
    toggle.setAttribute('aria-expanded', 'false');
    syncMode();
    if (restoreFocus && wasOpen) toggle.focus();
  };

  const open = (): void => {
    band.classList.add('is-rail-open');
    rail.removeAttribute('inert');
    toggle.setAttribute('aria-expanded', 'true');
    syncMode();
    rail.querySelector<HTMLElement>('[data-toc-close]')?.focus();
  };

  toggle.addEventListener(
    'click',
    () => {
      if (isOpen()) close(true);
      else open();
    },
    { signal },
  );
  overlay?.addEventListener('click', () => close(true), { signal });
  rail.querySelector('[data-toc-close]')?.addEventListener('click', () => close(true), { signal });
  rail.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => close(), { signal });
  });
  // En desktop, un clic en dehors du panneau ou du bouton referme la liste.
  document.addEventListener(
    'pointerdown',
    (event) => {
      if (!isOpen() || isNarrow()) return;
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (rail.contains(target) || toggle.contains(target)) return;
      close();
    },
    { signal },
  );
  // Si le focus clavier quitte le panneau et le bouton après Tabulation, la
  // liste se referme pour que le focus ne passe pas sous le panneau. On ignore
  // les pertes de focus dues à un clic (WebKit déplace alors le focus vers la
  // page, ce qui ne doit pas fermer le panneau avant le clic).
  let tabbing = false;
  band.addEventListener(
    'focusout',
    (event) => {
      if (!tabbing || !isOpen() || isNarrow()) return;
      const next = event.relatedTarget;
      if (!(next instanceof Node)) return;
      if (rail.contains(next) || toggle.contains(next)) return;
      close();
    },
    { signal },
  );
  const onModeChange = (): void => syncMode();
  narrow?.addEventListener('change', onModeChange);
  document.addEventListener(
    'keydown',
    (event) => {
      if (!isOpen()) return;
      if (event.key === 'Escape') {
        close(true);
        return;
      }
      if (event.key !== 'Tab') return;
      tabbing = true;
      window.setTimeout(() => {
        tabbing = false;
      }, 0);
      if (!isNarrow()) return;
      const focusables = focusableElements();
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;
      const current = document.activeElement;
      if (event.shiftKey) {
        if (current === first || !rail.contains(current)) {
          event.preventDefault();
          last.focus();
        }
      } else if (current === last || !rail.contains(current)) {
        event.preventDefault();
        first.focus();
      }
    },
    { signal },
  );
  signal.addEventListener('abort', () => {
    narrow?.removeEventListener('change', onModeChange);
    close();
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
