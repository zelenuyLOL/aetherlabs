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
 * Pure route resolver compatible with both HTTP servers (pathname) and
 * direct file:// opens (hash routes like #/404 or unknown #/... paths).
 */
export function resolveRoute(
  pathname: string,
  hash: string,
  protocol = 'http:',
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

  // Known in-page section anchors keep user on the main landing page
  if (KNOWN_SECTION_HASHES.has(normalizedHash)) {
    // Only evaluate pathname when served over HTTP/HTTPS (file:// paths hold OS folders)
    if (protocol === 'http:' || protocol === 'https:') {
      const cleanPath = pathname.replace(/\/+$/, '') || '/';
      if (cleanPath !== '/' && cleanPath !== '/index.html') {
        return { isNotFound: true, missingPath: cleanPath };
      }
    }
    return { isNotFound: false, missingPath: '' };
  }

  // Unknown non-anchor hash (e.g. #404)
  if (normalizedHash === '#404') {
    return { isNotFound: true, missingPath: '/404' };
  }

  return { isNotFound: false, missingPath: '' };
}
