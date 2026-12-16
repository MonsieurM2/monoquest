// Nettoie les fins de ligne et le BOM des extraits C# importés en brut.
export const clean = (value: string): string =>
  value
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .trimEnd();
