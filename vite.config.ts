import { defineConfig } from 'vite';

// GitHub Pages sert un dépôt à l'adresse /<nom-du-depot>/ ; en local, le site
// reste à la racine. GitHub Actions expose GITHUB_REPOSITORY (owner/repo), dont
// on déduit le sous-dossier. Un dépôt <utilisateur>.github.io reste à la racine.
const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? '';
const explicitBase = process.env.SITE_BASE;
const base =
  explicitBase !== undefined
    ? explicitBase === ''
      ? '/'
      : explicitBase.endsWith('/')
        ? explicitBase
        : `${explicitBase}/`
    : repoName && !repoName.endsWith('.github.io')
      ? `/${repoName}/`
      : '/';

export default defineConfig({
  base,
  server: {
    host: '127.0.0.1',
  },
  build: {
    target: 'es2022',
    cssMinify: true,
  },
});
