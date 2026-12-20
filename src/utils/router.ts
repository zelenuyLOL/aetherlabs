export const KNOWN_SECTION_HASHES = new Set([
  '',
  '#',
  '#top',
  '#metrics',
  '#capabilities',
  '#interactive-lab',
  '#case-studies',
  '#request-demo',
]);

export interface RouteState {
  isNotFound: boolean;
  missingPath: string;
}

/**
 * Normalizes a configured base path (e.g. "/", "/aetherlabs/", "./") to either
 * "" (for root) or "/aetherlabs" (no trailing slash).
 */
export function normalizeBasePath(base = '/'): string {
  const trimmed = base.trim();
  if (!trimmed || trimmed === '/' || trimmed === './' || trimmed === '.') {
    return '';
  }
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeading.replace(/\/+$/, '');
}

/**
 * Pure route resolver compatible with:
 * - GitHub Pages subpath hosting (/aetherlabs/ or /aetherlabs/index.html)
 * - Root HTTP servers (/ or /index.html)
 * - Hash routes (#/404, #404, #/missing-page)
 * - Direct file:// opens
 */
export function resolveRoute(
  pathname: string,
  hash: string,
  protocol = 'http:',
  basePath = '/aetherlabs/',
): RouteState {
  const normalizedHash = (hash || '').trim();

  // Explicit hash route for testing 404 or any unknown hash path (#/...)
  if (normalizedHash.startsWith('#/')) {
    const hashPath = normalizedHash.slice(1); // e.g. "/404" or "/unknown"
    if (hashPath === '/' || hashPath === '') {
      return { isNotFound: false, missingPath: '' };
    }
    return { isNotFound: true, missingPath: hashPath };
  }

  if (normalizedHash === '#404') {
    return { isNotFound: true, missingPath: '/404' };
  }

  // Known in-page section anchors stay on main page unless pathname itself is unknown
  if (KNOWN_SECTION_HASHES.has(normalizedHash)) {
    if (protocol === 'http:' || protocol === 'https:') {
      const cleanPath = (pathname || '/').replace(/\/+$/, '') || '/';
      const base = normalizeBasePath(basePath);

      const allowedRoots = new Set(['/', '/index.html']);
      if (base) {
        allowedRoots.add(base);
        allowedRoots.add(`${base}/index.html`);
      }

      if (!allowedRoots.has(cleanPath)) {
        // Also strip configured base if present so the displayed missing path is readable
        const displayPath =
          base && cleanPath.startsWith(`${base}/`)
            ? cleanPath.slice(base.length)
            : cleanPath;
        return { isNotFound: true, missingPath: displayPath };
      }
    }
    return { isNotFound: false, missingPath: '' };
  }

  return { isNotFound: false, missingPath: '' };
}

/**
 * Returns the safe home URL preserving the deployment subpath (e.g. "/aetherlabs/").
 */
export function buildHomeUrl(basePath = '/', sectionHash?: string): string {
  const base = normalizeBasePath(basePath);
  const root = base ? `${base}/` : '/';
  if (!sectionHash || sectionHash === '#') {
    return root;
  }
  const hash = sectionHash.startsWith('#') ? sectionHash : `#${sectionHash}`;
  return `${root}${hash}`;
}
