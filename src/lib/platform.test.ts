import { describe, expect, it } from 'vitest';
import { isMacPlatform } from './platform';

describe('détection de plateforme', () => {
  it('privilégie navigator.userAgentData quand il est disponible', () => {
    expect(isMacPlatform({ userAgentData: { platform: 'macOS' }, userAgent: 'Windows NT 10.0' })).toBe(true);
    expect(isMacPlatform({ userAgentData: { platform: 'Windows' }, userAgent: 'Macintosh' })).toBe(false);
    expect(isMacPlatform({ userAgentData: { platform: 'iOS' } })).toBe(true);
  });

  it('retombe sur l’user-agent sans navigator.platform', () => {
    expect(isMacPlatform({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' })).toBe(true);
    expect(isMacPlatform({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)' })).toBe(true);
    expect(isMacPlatform({ userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' })).toBe(false);
    expect(isMacPlatform({ userAgent: 'Mozilla/5.0 (X11; Linux x86_64)' })).toBe(false);
  });

  it('ne lève pas d’erreur sans navigateur', () => {
    expect(isMacPlatform(undefined)).toBe(false);
  });
});
