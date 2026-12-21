import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

async function waitForApp(page: Page): Promise<void> {
  // setupChrome ajoute aria-keyshortcuts, puis renderRoute marque #contenu
  // quand le HTML de la route et ses écouteurs sont en place.
  await expect(page.locator('[data-search-open][aria-keyshortcuts]').first()).toBeAttached();
  await expect(page.locator('#contenu[data-route-ready]')).toBeAttached();
}

async function expectNoAxeViolations(page: Page, context: string): Promise<void> {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
    .analyze();
  const summary = results.violations
    .map(
      (violation) =>
        `${violation.id} (${violation.impact}): ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`,
    )
    .join('\n');
  expect(results.violations, `${context}\n${summary}`).toEqual([]);
}

test.describe('navigation et pages', () => {
  test('parcourt accueil → parcours → chapitre → chapitre suivant', async ({ page }) => {
    await page.goto('./');
    await waitForApp(page);
    await expect(page.locator('h1')).toContainText('Apprends le C#');
    await page.getByRole('link', { name: /Voir le programme/ }).click();
    await expect(page).toHaveURL(/\/parcours\/?$/);
    await expect(page.locator('h1')).toContainText('De ton premier projet');

    await page.locator('.lesson-card').first().click();
    await expect(page).toHaveURL(/\/cours\/[a-z0-9-]+\/?$/);
    await expect(page.locator('.lesson-header h1')).toBeVisible();
    await expect(page.locator('[data-course-rail]')).toContainText('Sommaire du cours');

    const slugBefore = new URL(page.url()).pathname;
    const nextLink = page.locator('.lesson-pager a.pager-next');
    if ((await nextLink.count()) > 0) {
      await nextLink.first().click();
      await expect.poll(() => new URL(page.url()).pathname).not.toBe(slugBefore);
    }

    await page.goBack();
    await expect.poll(() => new URL(page.url()).pathname).toBe(slugBefore);
  });

  test('page 404 avec recherche et chapitres suggérés', async ({ page }) => {
    const response = await page.goto('page-introuvable-pour-test/');
    expect([200, 404]).toContain(response?.status());
    await waitForApp(page);
    await expect(page.locator('h1')).toContainText('Ce slime s’est perdu');
    await expect(page.locator('.notfound-suggestions a')).toHaveCount(4);
    await expect(page.locator('.notfound-suggestions')).toContainText('Chapitres suggérés');
    await page.locator('[data-search-open]').first().click();
    await expect(page.locator('#search-dialog')).toBeVisible();
  });

  test('garde « Dans ce chapitre » et ouvre la liste des chapitres depuis le bouton au-dessus', async ({ page }) => {
    await page.goto('cours/monogame/');
    await waitForApp(page);
    const band = page.locator('[data-toc-aside]');
    const chapterToc = page.locator('[data-toc-view]');
    const heading = chapterToc.locator('#toc-heading');
    const rail = page.locator('[data-course-rail]');
    const toggle = page.locator('[data-toc-toggle]');
    // Par défaut, le bandeau gauche affiche le sommaire du chapitre.
    await expect(band).toBeVisible();
    await expect(band).toHaveAttribute('aria-labelledby', 'toc-heading');
    await expect(chapterToc).toBeVisible();
    await expect(chapterToc).toContainText('Dans ce chapitre');
    await expect(chapterToc.locator('.toc-link').first()).toBeVisible();
    await expect(rail).toBeHidden();
    await expect(rail).toHaveAttribute('inert', '');
    await expect(toggle).toBeVisible();
    await expect(toggle).toContainText('Liste des chapitres');
    await expect(toggle).toHaveAttribute('aria-controls', 'course-rail');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    // Le bouton est placé au-dessus de « Dans ce chapitre ».
    const toggleBox = await toggle.boundingBox();
    const headingBox = await heading.boundingBox();
    expect(toggleBox?.y ?? 0).toBeLessThan(headingBox?.y ?? 0);
    expect((toggleBox?.y ?? 0) + (toggleBox?.height ?? 0)).toBeLessThanOrEqual(headingBox?.y ?? 0);
    // Sans trait vertical : le bandeau n'a plus de bordure.
    const bandStyle = await band.evaluate((element) => {
      const style = getComputedStyle(element);
      return { borderRight: style.borderRightWidth, borderLeft: style.borderLeftWidth, overflowX: style.overflowX };
    });
    expect(bandStyle.borderRight).toBe('0px');
    expect(bandStyle.borderLeft).toBe('0px');
    expect(bandStyle.overflowX).toBe('visible');
    // Le clic ouvre la liste des chapitres sans masquer « Dans ce chapitre ».
    await toggle.click();
    await expect(rail).toBeVisible();
    await expect(rail).toContainText('Sommaire du cours');
    await expect(rail).not.toHaveAttribute('inert', '');
    await expect(chapterToc).toBeVisible();
    await expect(chapterToc).not.toHaveAttribute('inert', '');
    await expect(chapterToc.locator('.toc-link').first()).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(rail.getByRole('navigation', { name: 'Sommaire du cours' })).toBeVisible();
    await expect(rail.locator('.rail-link.is-current')).toHaveCount(1);
    // Le panneau flotte à droite du bandeau.
    const railBox = await rail.boundingBox();
    const openBandBox = await band.boundingBox();
    expect(railBox?.x ?? 0).toBeGreaterThanOrEqual((openBandBox?.x ?? 0) + (openBandBox?.width ?? 0));
    await expect(page.locator('.aside-overlay')).toBeHidden();
    await expect(page.locator('html')).not.toHaveClass(/toc-open/);
    await expect(page.locator('.lesson-main')).not.toHaveAttribute('inert', '');
    await expect(rail.locator('[data-toc-close]')).toBeFocused();
    // Échap referme le panneau et rend le focus au bouton.
    await page.keyboard.press('Escape');
    await expect(chapterToc).toBeVisible();
    await expect(rail).toBeHidden();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();
    // Le bouton de fermeture referme aussi le panneau.
    await toggle.click();
    await expect(rail).toBeVisible();
    await rail.locator('[data-toc-close]').click();
    await expect(chapterToc).toBeVisible();
    await expect(rail).toBeHidden();
    await expect(toggle).toBeFocused();
    // Un clic en dehors du panneau referme la liste.
    await toggle.click();
    await expect(rail).toBeVisible();
    await page.mouse.click(1100, 400);
    await expect(rail).toBeHidden();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    // Le bandeau reste collé en haut pendant la lecture.
    await page.evaluate(() => window.scrollTo(0, 1600));
    await expect(band).toBeInViewport();
  });

  test('colle le bandeau à gauche et équilibre les espaces autour du contenu', async ({ page }) => {
    for (const width of [1100, 1280, 1440, 1600]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('cours/sauvegarde/');
      await waitForApp(page);
      const metrics = await page.evaluate(() => {
        const band = document.querySelector('[data-toc-aside]')!;
        const main = document.querySelector('.lesson-main')!;
        const bandBox = band.getBoundingClientRect();
        const mainBox = main.getBoundingClientRect();
        // clientWidth exclut la barre de défilement, contrairement à innerWidth sur WebKit.
        const clientWidth = document.documentElement.clientWidth;
        return {
          bandLeft: Math.round(bandBox.left),
          bandWidth: Math.round(bandBox.width),
          rightMargin: Math.round(clientWidth - mainBox.right),
          gap: Math.round(mainBox.left - bandBox.right),
          // Centrage du contenu (880 px au plus) dans l'espace qui reste à droite du bandeau.
          centered: Math.max(0, Math.round((clientWidth - bandBox.width - 880) / 2)),
          borderRight: getComputedStyle(band).borderRightWidth,
          background: getComputedStyle(band).backgroundColor,
          overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        };
      });
      // Le bandeau touche le bord gauche de l'écran.
      expect(metrics.bandLeft, `largeur ${width}`).toBe(0);
      expect(metrics.bandWidth, `largeur ${width}`).toBe(264);
      // Le contenu est centré à droite du bandeau : même espace avant lui et après lui.
      expect(Math.abs(metrics.gap - metrics.centered), `largeur ${width}`).toBeLessThanOrEqual(1);
      expect(Math.abs(metrics.gap - metrics.rightMargin), `largeur ${width}`).toBeLessThanOrEqual(1);
      if (width >= 1280) expect(metrics.gap, `largeur ${width}`).toBeGreaterThan(0);
      expect(metrics.borderRight, `largeur ${width}`).toBe('0px');
      expect(metrics.background, `largeur ${width}`).toBe('rgba(0, 0, 0, 0)');
      expect(metrics.overflowX, `largeur ${width}`).toBe(false);
    }
  });

  test('referme la liste des chapitres quand le focus clavier quitte le panneau', async ({ page }) => {
    await page.goto('cours/monogame/');
    await waitForApp(page);
    const rail = page.locator('[data-course-rail]');
    await page.locator('[data-toc-toggle]').click();
    await expect(rail).toBeVisible();
    await expect(rail.locator('[data-toc-close]')).toBeFocused();
    // Après le dernier lien du panneau, le focus passe dans le contenu visible.
    await rail.locator('.rail-all').focus();
    await page.keyboard.press('Tab');
    await expect(rail).toBeHidden();
    const focusState = await page.evaluate(() => {
      const active = document.activeElement;
      const railEl = document.querySelector('[data-course-rail]')!;
      return {
        outsideRail: active !== null && active !== document.body && !railEl.contains(active),
        visible: active instanceof HTMLElement && active.getClientRects().length > 0,
      };
    });
    expect(focusState.outsideRail).toBe(true);
    expect(focusState.visible).toBe(true);
  });

  test('garde le sommaire du chapitre accessible dans une fenêtre peu haute', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 540 });
    await page.goto('cours/installation/');
    await waitForApp(page);
    const tocView = page.locator('[data-toc-view]');
    const lastLink = tocView.locator('.toc-link').last();
    const metrics = await tocView.evaluate((element) => {
      const box = element.getBoundingClientRect();
      return {
        overflowY: getComputedStyle(element).overflowY,
        scrollable: element.scrollHeight > element.clientHeight,
        bottom: Math.round(box.bottom),
      };
    });
    expect(metrics.overflowY).toBe('auto');
    expect(metrics.scrollable).toBe(true);
    expect(metrics.bottom).toBeLessThanOrEqual(540);
    await lastLink.scrollIntoViewIfNeeded();
    await expect(lastLink).toBeVisible();
    const linkBox = await lastLink.boundingBox();
    expect((linkBox?.y ?? 0) + (linkBox?.height ?? 0)).toBeLessThanOrEqual(541);
    expect(linkBox?.y ?? 0).toBeGreaterThanOrEqual(74);
  });

  test('adapte la liste des chapitres au redimensionnement entre desktop et mobile', async ({ page }) => {
    await page.goto('cours/monogame/');
    await waitForApp(page);
    const band = page.locator('[data-toc-aside]');
    const chapterToc = page.locator('[data-toc-view]');
    const rail = page.locator('[data-course-rail]');
    await page.locator('[data-toc-toggle]').click();
    await expect(rail).toBeVisible();
    await expect(chapterToc).toBeVisible();
    // Passage en mobile : la liste devient un tiroir avec voile et fond inerte.
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('.aside-overlay')).toBeVisible();
    await expect(page.locator('html')).toHaveClass(/toc-open/);
    await expect(page.locator('.lesson-main')).toHaveAttribute('inert', '');
    await expect(chapterToc).toBeHidden();
    await expect(rail).toBeVisible();
    // Retour en desktop : le voile et le verrou disparaissent, le sommaire reste affiché.
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(page.locator('.aside-overlay')).toBeHidden();
    await expect(page.locator('html')).not.toHaveClass(/toc-open/);
    await expect(page.locator('.lesson-main')).not.toHaveAttribute('inert', '');
    await expect(band).toHaveClass(/is-rail-open/);
    await expect(chapterToc).toBeVisible();
    await expect(rail).toBeVisible();
  });

  test('garde le sommaire du guide à gauche, sans tiroir ni trait vertical', async ({ page }) => {
    await page.goto('bases-csharp/');
    await waitForApp(page);
    const aside = page.locator('.guide-aside');
    await expect(aside).toBeVisible();
    await expect(aside).toContainText('Dans ce guide');
    await expect(page.locator('[data-toc-toggle]')).toHaveCount(0);
    await expect(page.locator('.guide-aside')).not.toHaveAttribute('inert', '');
    const layout = await page.evaluate(() => {
      const band = document.querySelector('.guide-aside')!;
      const main = document.querySelector('.guide-main')!;
      const hero = document.querySelector('.guide-hero .container')!;
      const bandBox = band.getBoundingClientRect();
      const mainBox = main.getBoundingClientRect();
      return {
        bandLeft: Math.round(bandBox.left),
        bandWidth: Math.round(bandBox.width),
        mainLeft: Math.round(mainBox.left),
        heroLeft: Math.round(hero.getBoundingClientRect().left),
        gap: Math.round(mainBox.left - bandBox.right),
        rightMargin: Math.round(document.documentElement.clientWidth - mainBox.right),
        borderRight: getComputedStyle(band).borderRightWidth,
        background: getComputedStyle(band).backgroundColor,
      };
    });
    // Le bandeau du guide est lui aussi collé au bord gauche de l'écran.
    expect(layout.bandLeft).toBe(0);
    expect(layout.bandWidth).toBe(264);
    expect(layout.mainLeft).toBeGreaterThan(layout.bandWidth);
    // Le héro du guide partage l'axe de la colonne de contenu.
    expect(Math.abs(layout.heroLeft - layout.mainLeft)).toBeLessThanOrEqual(1);
    expect(Math.abs(layout.gap - layout.rightMargin)).toBeLessThanOrEqual(1);
    expect(layout.gap).toBeGreaterThanOrEqual(0);
    expect(layout.borderRight).toBe('0px');
    expect(layout.background).toBe('rgba(0, 0, 0, 0)');
    // Le sommaire précède le contenu dans le DOM comme à l'écran sur mobile.
    const asideBeforeMain = await page.evaluate(() => {
      const toc = document.querySelector('.guide-aside')!;
      const main = document.querySelector('.guide-main')!;
      return Boolean(toc.compareDocumentPosition(main) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    expect(asideBeforeMain).toBe(true);
    await page.evaluate(() => window.scrollTo(0, 1600));
    await expect(aside).toBeInViewport();
  });
});

test.describe('quiz', () => {
  test('garde le focus, annonce dans la région live et termine le quiz', async ({ page }) => {
    await page.goto('cours/sauvegarde/');
    const quiz = page.locator('[data-quiz]');
    await expect(quiz).toBeVisible();
    await expect(quiz.locator('[data-quiz-start]')).toBeVisible();
    await expect(quiz.locator('.quiz-start-title')).toHaveText('Prêt à te tester ?');
    // Le menu avant les questions est compact : pas de grande illustration.
    await expect(quiz.locator('.quiz-start-art')).toHaveCount(0);
    await expect(quiz.locator('.quiz-start')).toContainText('Commencer le quiz');
    await expect(quiz.locator('[data-quiz-option]')).toHaveCount(0);
    await quiz.locator('[data-quiz-start]').click();
    await expect(quiz.locator('[data-quiz-option="0"]')).toBeVisible();
    await expect(quiz.locator('.quiz-question')).toBeFocused();
    const live = quiz.locator('[data-quiz-live]');
    await expect(live).toHaveAttribute('aria-live', 'polite');
    await expect(live).toContainText('Quiz commencé.');

    await quiz.locator('[data-quiz-option="0"]').click();
    await expect(quiz.locator('[data-quiz-option="0"]')).toBeFocused();
    await expect(live).toContainText('Option 1 sélectionnée');

    await quiz.locator('[data-quiz-action]').click();
    await expect(quiz.locator('[data-quiz-action]')).toBeFocused();
    await expect(live).toContainText(/Bonne réponse|Pas tout à fait/);

    let guard = 0;
    while ((await quiz.locator('[data-quiz-result-heading]').count()) === 0 && guard < 24) {
      guard += 1;
      const enabledAction = quiz.locator('[data-quiz-action]:not([disabled])');
      if ((await enabledAction.count()) > 0) {
        await enabledAction.click();
        continue;
      }
      const option = quiz.locator('[data-quiz-option="0"]');
      if ((await option.count()) > 0) {
        await option.click();
      }
    }

    const heading = quiz.locator('[data-quiz-result-heading]');
    await expect(heading).toBeVisible();
    await expect(heading).toBeFocused();
    await expect(live).toContainText('Quiz terminé.');
    await expect(live).toContainText(/bonnes réponses sur/);
  });
});

test.describe('progression', () => {
  test('valide un chapitre après un quiz réussi et persiste après rechargement', async ({ page }) => {
    await page.goto('cours/monogame/');
    await waitForApp(page);
    const quiz = page.locator('[data-quiz]');
    await expect(quiz.locator('[data-complete]')).toHaveCount(0);
    await quiz.locator('[data-quiz-start]').click();
    // Bonnes réponses du quiz « Qu'est-ce que MonoGame ? » : 1, 1, 3, 2.
    for (const answer of [1, 1, 3, 2]) {
      await quiz.locator(`[data-quiz-option="${answer}"]`).click();
      await quiz.locator('[data-quiz-action]').click();
      await quiz.locator('[data-quiz-action]').click();
    }
    await expect(quiz.locator('[data-quiz-result-heading]')).toBeVisible();
    await expect(quiz.locator('.quiz-validated')).toContainText('Chapitre validé');
    await expect(page.locator('.rail-link.is-current')).toHaveClass(/is-complete/);
    await expect(page.locator('.header-progress-text')).toHaveText('1/25');

    await page.reload();
    await waitForApp(page);
    await expect(page.locator('.rail-link.is-current')).toHaveClass(/is-complete/);
    await expect(page.locator('.header-progress-text')).toHaveText('1/25');

    await page.goto('parcours/');
    await expect(page.locator('.course-progress-value')).toContainText('1 / 25');
  });

  test('valide le chapitre après avoir refait uniquement ses erreurs', async ({ page }) => {
    await page.goto('cours/monogame/');
    await waitForApp(page);
    const quiz = page.locator('[data-quiz]');
    await quiz.locator('[data-quiz-start]').click();
    // Deux erreurs sur quatre (50 %), puis les bonnes réponses : le score global monte à 4/4.
    for (const answer of [0, 0, 3, 2]) {
      await quiz.locator(`[data-quiz-option="${answer}"]`).click();
      await quiz.locator('[data-quiz-action]').click();
      await quiz.locator('[data-quiz-action]').click();
    }
    await expect(quiz.locator('[data-quiz-result-heading]')).toContainText('2 / 4');
    await expect(quiz.locator('.quiz-validated')).toHaveCount(0);
    await expect(quiz.locator('.quiz-result-hint')).toBeVisible();
    const retryWrong = quiz.locator('[data-quiz-retry-wrong]');
    await expect(retryWrong).toContainText('(2)');
    await retryWrong.click();
    for (const answer of [1, 1]) {
      await quiz.locator(`[data-quiz-option="${answer}"]`).click();
      await quiz.locator('[data-quiz-action]').click();
      await quiz.locator('[data-quiz-action]').click();
    }
    await expect(quiz.locator('[data-quiz-result-heading]')).toContainText('4 / 4');
    await expect(quiz.locator('.quiz-validated')).toContainText('Chapitre validé');
    await expect(page.locator('.rail-link.is-current')).toHaveClass(/is-complete/);
    await expect(page.locator('.header-progress-text')).toHaveText('1/25');
  });

  test('affiche un message si la progression est corrompue', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('monoquest.progress.v1', '{invalide');
    });
    await page.goto('parcours/');
    await expect(page.locator('.progress-notice.is-warning')).toContainText('illisible ou corrompue');
  });

  test('affiche un message si la progression est vide', async ({ page }) => {
    await page.goto('parcours/');
    await expect(page.locator('.progress-notice')).toContainText('Ta progression est vide');
    await expect(page.locator('.progress-empty-action')).toContainText('Ouvrir le chapitre 01');
  });
});

test.describe('recherche', () => {
  test('liste les résultats en listbox avec aria-activedescendant et navigue avec Entrée', async ({ page }) => {
    await page.goto('./');
    await waitForApp(page);
    await page.locator('[data-search-open]').first().click();
    const dialog = page.locator('#search-dialog');
    await expect(dialog).toBeVisible();
    const input = page.locator('#search-input');
    await expect(input).toBeFocused();
    await expect(input).toHaveAttribute('role', 'combobox');
    await expect(input).toHaveAttribute('aria-haspopup', 'listbox');
    await expect(page.locator('#search-results')).toHaveAttribute('role', 'listbox');

    await input.fill('collision');
    const options = page.locator('#search-results [role="option"]');
    await expect(options.first()).toBeVisible();
    await expect(options.first()).toHaveAttribute('aria-selected', 'true');
    const firstId = await options.first().getAttribute('id');
    expect(firstId).toBeTruthy();
    await expect(input).toHaveAttribute('aria-activedescendant', firstId!);

    if ((await options.count()) > 1) {
      await input.press('ArrowDown');
      const secondId = await options.nth(1).getAttribute('id');
      await expect(input).toHaveAttribute('aria-activedescendant', secondId!);
      await expect(options.nth(1)).toHaveAttribute('aria-selected', 'true');
    }

    await input.fill('zzzz-introuvable');
    await expect(page.locator('[data-search-empty]')).toBeVisible();
    await expect(page.locator('[data-search-empty]')).not.toHaveText('');
    await expect(page.locator('.search-empty-title')).toHaveText('Aucun résultat');
    await expect(page.locator('[data-search-empty]')).toContainText('zzzz-introuvable');
    await expect(input).not.toHaveAttribute('aria-activedescendant', /.+/);
    await page.locator('[data-search-suggestion="collision"]').click();
    await expect(input).toHaveValue('collision');
    await expect(input).toBeFocused();
    await expect(options.first()).toBeVisible();

    await input.fill('collision');
    await expect(options.first()).toBeVisible();
    const urlBefore = page.url();
    await input.press('Enter');
    await expect(dialog).not.toBeVisible();
    await expect.poll(() => page.url()).not.toBe(urlBefore);
    await expect(page.locator('h1').first()).toBeVisible();
  });
});

test.describe('mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('ouvre et referme le menu mobile puis navigue', async ({ page }) => {
    await page.goto('./');
    await waitForApp(page);
    const toggle = page.locator('[data-menu-toggle]');
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#mobile-nav')).toBeVisible();
    await page.locator('#mobile-nav').getByRole('link', { name: 'Le parcours' }).click();
    await expect(page).toHaveURL(/\/parcours\/?$/);
    await expect(page.locator('#mobile-nav')).toBeHidden();
  });

  test('garde la version du hero sur une seule ligne', async ({ page }) => {
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('./');
      await waitForApp(page);
      const metrics = await page.evaluate(() => {
        const eyebrow = document.querySelector<HTMLElement>('.hero-eyebrow')!;
        const version = document.querySelector<HTMLElement>('.eyebrow-version')!;
        const er = eyebrow.getBoundingClientRect();
        const vr = version.getBoundingClientRect();
        return {
          eyebrowHeight: er.height,
          versionRight: vr.right,
          eyebrowRight: er.right,
          viewport: window.innerWidth,
        };
      });
      expect(metrics.eyebrowHeight, `largeur ${width}`).toBeLessThan(38);
      expect(metrics.versionRight, `largeur ${width}`).toBeLessThanOrEqual(metrics.eyebrowRight + 1);
      expect(metrics.versionRight, `largeur ${width}`).toBeLessThanOrEqual(metrics.viewport);
    }
  });

  test('affiche le sommaire du chapitre en haut et ouvre le tiroir du cours', async ({ page }) => {
    await page.goto('cours/monogame/');
    await waitForApp(page);
    // Le sommaire du chapitre reste affiché sur mobile, sous forme de bande compacte.
    const aside = page.locator('.lesson-aside');
    await expect(aside).toBeVisible();
    await expect(aside.locator('a').first()).toBeVisible();
    const tocBeforeMain = await page.evaluate(() => {
      const toc = document.querySelector('.lesson-aside')!;
      const main = document.querySelector('.lesson-main')!;
      return Boolean(toc.compareDocumentPosition(main) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    expect(tocBeforeMain).toBe(true);
    const band = page.locator('[data-toc-aside]');
    const chapterToc = page.locator('[data-toc-view]');
    const rail = page.locator('[data-course-rail]');
    const toggle = page.locator('[data-toc-toggle]');
    await expect(toggle).toBeVisible();
    await expect(toggle).toContainText('Liste des chapitres');
    // Le bouton est dans le bandeau, pas en position fixe, et fait 44 px de haut.
    expect(await toggle.evaluate((element) => getComputedStyle(element).position)).toBe('static');
    const toggleBox = await toggle.boundingBox();
    expect(toggleBox?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(toggleBox?.height ?? 0).toBeGreaterThanOrEqual(44);
    await expect(rail).toBeHidden();
    await toggle.click();
    await expect(band).toHaveClass(/is-rail-open/);
    await expect(chapterToc).toBeHidden();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(rail).toBeVisible();
    await expect(rail).not.toHaveAttribute('inert', '');
    // Le sommaire du cours s'ouvre en tiroir collé au bord gauche.
    await expect.poll(async () => Math.round((await rail.boundingBox())?.x ?? -999)).toBe(0);
    // Le focus reste piégé dans le tiroir : dernier lien puis retour au bouton de fermeture.
    await expect(rail.locator('[data-toc-close]')).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(rail.locator('a').last()).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(rail.locator('[data-toc-close]')).toBeFocused();
    await expect(page.locator('.aside-overlay')).toBeVisible();
    await expect(page.locator('html')).toHaveClass(/toc-open/);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden');
    await expect(page.locator('.lesson-main')).toHaveAttribute('inert', '');
    await page.keyboard.press('Escape');
    await expect(band).not.toHaveClass(/is-rail-open/);
    await expect(chapterToc).toBeVisible();
    await expect(rail).toBeHidden();
    await expect(page.locator('.aside-overlay')).toBeHidden();
    await expect(page.locator('html')).not.toHaveClass(/toc-open/);
    await expect(page.locator('.lesson-main')).not.toHaveAttribute('inert', '');
    await expect(toggle).toBeFocused();
  });
});

test.describe('transitions de page', () => {
  test('ajoute une transition discrète entre deux pages', async ({ page }) => {
    await page.goto('./');
    await waitForApp(page);
    await page.evaluate(() => {
      const main = document.querySelector('#contenu')!;
      new MutationObserver(() => {
        if (main.classList.contains('is-entering')) document.documentElement.dataset.transitionSeen = '1';
      }).observe(main, { attributes: true, attributeFilter: ['class'] });
    });
    await page.getByRole('link', { name: /Voir le programme/ }).click();
    await expect(page.locator('h1')).toContainText('De ton premier projet');
    await expect(page.locator('html')).toHaveAttribute('data-transition-seen', '1');
  });

  test('désactive la transition si prefers-reduced-motion est actif', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./');
    await waitForApp(page);
    await page.evaluate(() => {
      const main = document.querySelector('#contenu')!;
      new MutationObserver(() => {
        if (main.classList.contains('is-entering')) document.documentElement.dataset.transitionSeen = '1';
      }).observe(main, { attributes: true, attributeFilter: ['class'] });
    });
    await page.getByRole('link', { name: /Voir le programme/ }).click();
    await expect(page.locator('h1')).toContainText('De ton premier projet');
    await page.waitForTimeout(350);
    await expect(page.locator('html')).not.toHaveAttribute('data-transition-seen', '1');
    const animationName = await page
      .locator('#contenu > .page')
      .evaluate((element) => getComputedStyle(element).animationName);
    expect(animationName).toBe('none');
  });
});

test.describe('accessibilité axe', () => {
  // axe analyse huit pages, la recherche et le tiroir du cours : Firefox approche les 60 s.
  test.describe.configure({ timeout: 120_000 });
  const routes = [
    '',
    'parcours/',
    'cours/sauvegarde/',
    'bases-csharp/',
    'revision/',
    'glossaire/',
    'credits/',
    'quiz-final/',
  ];

  for (const scheme of ['light', 'dark'] as const) {
    test(`aucune violation axe en thème ${scheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      for (const route of routes) {
        await page.goto(route);
        await expect(page.locator('h1').first()).toBeVisible();
        await expectNoAxeViolations(page, `${scheme} /${route}`);
      }
      await page.goto('');
      await page.locator('[data-search-open]').first().click();
      await expect(page.locator('#search-dialog')).toBeVisible();
      await expectNoAxeViolations(page, `${scheme} recherche`);
      await page.goto('cours/monogame/');
      await waitForApp(page);
      await page.locator('[data-toc-toggle]').click();
      await expect(page.locator('[data-course-rail]')).toBeVisible();
      await expect(page.locator('[data-toc-view]')).toBeVisible();
      await expectNoAxeViolations(page, `${scheme} liste des chapitres`);
    });
  }

  test('aucune violation axe en contraste élevé', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('monoquest.contrast.v1', 'high');
    });
    for (const route of ['', 'cours/sauvegarde/']) {
      await page.goto(route);
      await expect(page.locator('html')).toHaveAttribute('data-contrast', 'high');
      await expectNoAxeViolations(page, `contraste élevé /${route}`);
    }
  });

  test('aucune violation axe sur la 404', async ({ page }) => {
    await page.goto('page-absente/');
    await expectNoAxeViolations(page, '404');
  });
});
