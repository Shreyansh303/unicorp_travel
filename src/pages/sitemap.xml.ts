/**
 * /sitemap.xml: every public page, built from the route list and the content collections.
 * Absolute URLs need SITE_URL (Astro's site); without it the sitemap lists nothing rather than
 * guess a domain. The internal styleguide and the 404 page are left out.
 */
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { getServices } from '../lib/content';
import { packageHref, routes, serviceHref } from '../lib/routes';

export const GET: APIRoute = async ({ site }) => {
  const paths = new Set<string>(Object.values(routes));
  for (const service of await getServices()) paths.add(serviceHref(service));
  for (const pkg of await getCollection('packages')) paths.add(packageHref(pkg));

  const urls = site
    ? [...paths].sort().map((path) => `  <url><loc>${new URL(path, site).href}</loc></url>`)
    : [];
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
