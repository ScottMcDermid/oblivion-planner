import { NextResponse, type NextRequest } from 'next/server';
import { DEFAULT_TOOL_SLUG, SITE_URL, TOOLS } from '@/components/shell/tools';

/**
 * Each tool used to live on its own subdomain (e.g. spells.oblivion.tools).
 * If a request still arrives on one of those hosts, permanently redirect it to
 * the matching path on the main site so old bookmarks and share links keep
 * working: spells.oblivion.tools/s/abc → oblivion.tools/spells/s/abc
 */
const slugBySubdomain = new Map(TOOLS.map((t) => [t.legacySubdomain, t.slug]));
const LEGACY_HOST = /^([a-z]+)\.oblivion\.tools$/;

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const host = (request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? '')
    .split(':')[0]
    .toLowerCase();
  const legacySlug = slugBySubdomain.get(host.match(LEGACY_HOST)?.[1] ?? '');
  if (legacySlug) {
    const path = pathname === '/' ? '' : pathname;
    return NextResponse.redirect(`${SITE_URL}/${legacySlug}${path}${search}`, 308);
  }

  // There is no landing page: the planner is the default tool.
  if (pathname === '/') {
    return NextResponse.redirect(new URL(`/${DEFAULT_TOOL_SLUG}${search}`, request.url), 307);
  }

  // Share links from when the planner was served at the site root.
  if (pathname.startsWith('/b/')) {
    return NextResponse.redirect(new URL(`/planner${pathname}${search}`, request.url), 308);
  }

  return NextResponse.next();
}

export const config = {
  // Skip Next internals and static files.
  matcher: ['/((?!_next/|favicon\\.ico|.*\\.[a-zA-Z0-9]+$).*)'],
};
