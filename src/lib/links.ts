import { REPO_URL } from '../data/site';

// Construit un lien pré-rempli vers le formulaire d'issue GitHub du dépôt.
export function issueUrl(title: string, body: string): string {
  return `${REPO_URL}/issues/new?template=erreur-de-contenu.yml&title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
}
