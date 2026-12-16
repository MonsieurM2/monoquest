// Détection de plateforme sans navigator.platform (déprécié).
interface UserAgentDataLike {
  platform?: string;
}

interface NavigatorLike {
  userAgent?: string;
  userAgentData?: UserAgentDataLike;
}

export function isMacPlatform(
  nav: NavigatorLike | undefined = typeof navigator === 'undefined' ? undefined : (navigator as NavigatorLike),
): boolean {
  const dataPlatform = nav?.userAgentData?.platform;
  if (dataPlatform) return /mac|ios|iphone|ipad|ipod/i.test(dataPlatform);
  return /Macintosh|Mac OS X|iPhone|iPad|iPod/i.test(nav?.userAgent ?? '');
}
