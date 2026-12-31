/** Header and footer navigation. Every entry is a real page or section. */
import type { NavLink } from '../components/ui/types';
import { routes } from './routes';

export const mainNav: readonly NavLink[] = [
  { label: 'Corporate travel', href: routes.corporate },
  { label: 'Holidays', href: routes.holidays },
  { label: 'Services', href: routes.services },
  // These two have no page of their own for now (user decision, 2026-12-31).
  { label: 'Meetings and events', href: `${routes.services}/mice` },
  { label: 'Clients', href: `${routes.home}#clients` },
  { label: 'About', href: routes.about },
];

export const footerLinks: readonly NavLink[] = [
  ...mainNav,
  { label: 'Contact', href: routes.contact },
  { label: 'FAQs', href: routes.faqs },
];

export const legalLinks: readonly NavLink[] = [
  { label: 'Privacy', href: routes.privacy },
  { label: 'Terms', href: routes.terms },
  { label: 'Refund policy', href: routes.refundPolicy },
  { label: 'Payment security', href: routes.paymentSecurity },
];
