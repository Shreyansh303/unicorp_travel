/**
 * /robots.txt: crawlers may visit every page except the internal styleguide. Names the sitemap
 * when SITE_URL is set. While DEMO is on, pages also carry noindex (BaseLayout and the header).
 */
import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const lines = ['User-agent: *', 'Disallow: /styleguide', ''];
  if (site) lines.push(`Sitemap: ${new URL('/sitemap.xml', site).href}`, '');
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
