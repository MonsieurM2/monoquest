// Lit les constantes de src/data/version.ts pour les scripts Node (sans import TS).
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

export function readVersionConstants(root = resolve(import.meta.dirname, '..')) {
  const source = readFileSync(join(root, 'src/data/version.ts'), 'utf8');
  const read = (name) => {
    const value = source.match(new RegExp(`${name}\\s*=\\s*'([^']+)'`))?.[1];
    if (!value) throw new Error(`Constante ${name} introuvable dans src/data/version.ts`);
    return value;
  };
  return {
    monoGame: read('MONOGAME_VERSION'),
    releaseDate: read('MONOGAME_RELEASE_DATE'),
    dotnet: read('DOTNET_VERSION'),
    verified: read('VERIFIED_DATE'),
  };
}
