# Launch checklist

The site runs on Vercel at https://www.unicorptravel.com (`unicorptravel.com` redirects to it).
Status on 2026-12-15.

## Done in the code

- Demo mode is off for production builds: all content is `demo: false`. With `DEMO=false` the
  build passes and pages carry no `noindex` meta and no `X-Robots-Tag` header.
- `/sitemap.xml` lists every public page (33 URLs). `/robots.txt` allows everything except the
  internal `/styleguide`, which also stays `noindex`.
- Old WordPress addresses redirect with a 301: `/about-us-1/` and `/about-us/` to `/about`,
  `/pages/contact-3/` to `/contact`, `/leisure-travel/` to `/holidays`,
  `/travel-related-services/` to `/services`. The old `/services/`, `/corporate-travel/` and
  `/contact/` exist on the new site.
- Quality gates (M7) passed on the production build:
  - lint, type checks and the content check
  - 0 broken links
  - all Playwright e2e and axe tests
  - Lighthouse mobile: performance 98 to 99, LCP 2.0 to 2.3 s, CLS 0, TBT 0 on the six budget pages

## Vercel settings (Production environment)

| Variable   | Value                           |
| ---------- | ------------------------------- |
| `SITE_URL` | `https://www.unicorptravel.com` |
| `DEMO`     | `false`                         |

Preview deployments keep `DEMO` unset, so they stay `noindex`.

DNS is managed in the client's cPanel (Zone Editor, nameservers `ns1/ns2.cp-41.webhostbox.net`):

| Record | Name  | Value                                 |
| ------ | ----- | ------------------------------------- |
| A      | `@`   | `216.198.79.1`                        |
| CNAME  | `www` | `05addb3f16612c33.vercel-dns-017.com` |

Email runs on IceWarp (MX `unicorptravel.icewarpcloud.in`); leave the MX and TXT records alone.

## After going live

- [ ] Open the live site on a phone and a desktop; check that `unicorptravel.com` redirects to www.
- [ ] Google Search Console: add the domain, verify it (a TXT record in cPanel), and submit
      `https://www.unicorptravel.com/sitemap.xml`.
- [ ] Link the Google Business Profile to the new site.
- [ ] Client changes the cPanel password (it was shared during setup).
- [ ] Decommission the old WordPress install on the hosting once the new site is confirmed
      (its outdated plugins are a risk). Keep a backup first.

## Later improvements (not blocking)

- Forms do not send anything themselves: the visitor sends the prepared message by WhatsApp or
  email. A real form backend (email or CRM, with spam protection) can replace it in
  `src/lib/submit-enquiry.ts` without touching the forms.
- Analytics, with a consent approach decided (a cookie notice if non-essential cookies are used).
- Client inputs still open: IRDAI number for the insurance-agent wording, the forex partner's
  name, refund details, written permission for client logos and staff contacts, and a lawyer's
  review of the privacy notice, terms and refund policy.
