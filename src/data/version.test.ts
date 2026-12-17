import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DOTNET_VERSION, MONOGAME_RELEASE_DATE, MONOGAME_VERSION, VERIFIED_DATE } from './version';

function dataSourceFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) files.push(...dataSourceFiles(full));
    else if (entry.endsWith('.ts') && !entry.endsWith('.test.ts') && entry !== 'version.ts') files.push(full);
  }
  return files;
}

describe('source unique des versions', () => {
  it('synchronise les badges du README et la description de index.html', () => {
    const readme = readFileSync(resolve(process.cwd(), 'README.md'), 'utf8');
    const index = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');

    expect(readme).toContain(`MonoGame-${MONOGAME_VERSION}-`);
    expect(readme).toContain(`.NET-${DOTNET_VERSION}-`);
    expect(readme).toContain('CC%20BY--SA%204.0');
    expect(readme).toContain(
      `**Version vérifiée :** MonoGame ${MONOGAME_VERSION} (${MONOGAME_RELEASE_DATE}), .NET ${DOTNET_VERSION}.`,
    );
    expect(index).toContain(`vérifié pour MonoGame ${MONOGAME_VERSION}`);
    expect(VERIFIED_DATE.length).toBeGreaterThan(0);
  });

  it('ne répète ni la version MonoGame ni sa date de sortie en dur dans les données', () => {
    const root = resolve(process.cwd(), 'src/data');
    const versionPattern = new RegExp(MONOGAME_VERSION.replaceAll('.', '\\.'));
    const offenders: string[] = [];
    for (const file of dataSourceFiles(root)) {
      const lines = readFileSync(file, 'utf8').split('\n');
      lines.forEach((line, index) => {
        // Les URL de notes de version historiques gardent leur slug d’origine.
        if (/https?:\/\//.test(line)) return;
        if (versionPattern.test(line) || line.includes(MONOGAME_RELEASE_DATE)) {
          offenders.push(`${file.slice(root.length + 1)}:${index + 1}`);
        }
      });
    }
    expect(offenders).toEqual([]);
  });
});
