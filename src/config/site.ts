/**
 * Single source of truth for every business fact (roadmap section 3, F-15).
 *
 * Rules:
 * - Read facts from here everywhere. Never hard-code a phone, address, email or name elsewhere.
 * - A fact that is not supplied, or must not be shown, has `value: null` (or an empty list).
 *   Components render nothing for it. Never put placeholder text here.
 * - Use `shown()` to get a value only when its status allows it to be displayed.
 */

export type FactStatus = 'verified' | 'confirm' | 'clientToSupply' | 'doNotShow';

export interface Fact<T> {
  status: FactStatus;
  /** `null` when the fact is unknown, not supplied or must not be shown. */
  value: T | null;
}

/** Returns the value only when the fact may be displayed (verified, or in the demo to confirm). */
export function shown<T>(fact: Fact<T>): T | null {
  return fact.status === 'verified' || fact.status === 'confirm' ? fact.value : null;
}

export interface Phone {
  /** E.164 with the +91 country code, for `tel:` links and WhatsApp. */
  e164: string;
  /** Human-readable form. */
  display: string;
  /** True when the number is also on WhatsApp. */
  whatsapp: boolean;
}

export interface PostalAddress {
  /** Lines in reading order, for display. */
  lines: string[];
  streetAddress: string;
  locality: string;
  region: string;
  postalCode: string;
  country: string;
  countryCode: string;
}

export type Weekday =
  'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

/** 24-hour "HH:MM". A `null` time means that part is unknown (not that the office is closed). */
export interface DayHours {
  opens: string | null;
  closes: string | null;
}

export interface ServiceItem {
  id: string;
  name: string;
  status: FactStatus;
}

/** The person who answers questions and complaints about personal data. */
export interface GrievanceOfficer {
  name: string;
  title: string;
  email: string;
  phone?: Phone;
}

/** A person in the company, for the "Who to contact" and "Directors" displays. */
export interface StaffContact {
  name: string;
  /** Job title, shown under the name (the management desk). */
  title?: string;
  phone: Phone;
  email: string;
}

export interface ContactDesk {
  id: 'management' | 'international' | 'domestic' | 'visa' | 'accounts';
  /** Heading shown above the people on the desk. */
  name: string;
  /** The desk's own page: Contact, or the visa service page. Contact and About list every desk. */
  shownOn: 'contact' | 'visa-passport';
  status: FactStatus;
  people: StaffContact[];
}

export interface Recognition {
  year: string;
  issuer: string;
  type: string;
  text: string;
  details: readonly { label: string; value: string }[];
}

export interface Director {
  name: string;
  title: string;
}

export interface ServiceGroup {
  id: 'corporate' | 'leisure' | 'related';
  name: string;
  items: ServiceItem[];
}

export const weekdays: readonly Weekday[] = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
];

export const site = {
  displayName: 'Unicorp Travel',
  displayNameStatus: 'confirm' as FactStatus,
  legalName: {
    status: 'verified',
    value: 'Unicorp Holidays & Business Travel Private Limited',
  } satisfies Fact<string>,
  /** The name Google shows for the agency's Maps listing. */
  mapsListingName: {
    status: 'verified',
    value: 'Unicorp Holidays & Business Travel',
  } satisfies Fact<string>,
  cin: { status: 'verified', value: 'U74140DL2014PTC272416' } satisfies Fact<string>,
  gstin: { status: 'verified', value: '09AABCU7517L1ZW' } satisfies Fact<string>,
  /** Do not show until confirmed: registry says incorporated 2014, old site said 2024. */
  foundingYear: { status: 'doNotShow', value: null } satisfies Fact<number>,
  /**
   * Grievance Officer for personal data (IT Rules 2011, rule 5(9); DPDP Act 2023, section 8(9)).
   * Shown on the privacy page. The managing director, confirmed by the client 2026-11-03.
   */
  grievanceOfficer: {
    status: 'verified',
    value: {
      name: 'Vishal Tyagi',
      title: 'Managing Director',
      email: 'vishal@unicorptravel.com',
      phone: { e164: '+919891677321', display: '+91 98916 77321', whatsapp: true },
    },
  } as Fact<GrievanceOfficer>,

  offices: {
    // As printed in the client's brochure (user confirmed it is correct, 2026-11-05).
    operating: {
      status: 'verified',
      value: {
        lines: [
          'Office No. 07A Silver, 16th Floor, Wave One',
          'Plot No. 2A, Sector 18',
          'Noida, Uttar Pradesh 201301',
        ],
        streetAddress: 'Office No. 07A Silver, 16th Floor, Wave One, Plot No. 2A, Sector 18',
        locality: 'Noida',
        region: 'Uttar Pradesh',
        postalCode: '201301',
        country: 'India',
        countryCode: 'IN',
      },
    } satisfies Fact<PostalAddress>,
    /** The registered office is the address in the client's brochure (user, 2026-11-05). */
    registered: {
      status: 'verified',
      value: {
        lines: [
          'Office No. 07A Silver, 16th Floor, Wave One',
          'Plot No. 2A, Sector 18',
          'Noida, Uttar Pradesh 201301',
        ],
      },
    } satisfies Fact<{ lines: string[] }>,
  },

  /** Order here is the order shown. `mobile` is the primary: all Call and WhatsApp buttons use it. */
  phones: {
    mobile: {
      status: 'verified',
      value: { e164: '+919891677321', display: '+91 98916 77321', whatsapp: true },
    } satisfies Fact<Phone>,
    landline: {
      status: 'verified',
      value: { e164: '+911205109212', display: '+91 120 5109212', whatsapp: false },
    } satisfies Fact<Phone>,
    /** Secondary WhatsApp number. */
    secondMobile: {
      status: 'verified',
      value: { e164: '+918826206177', display: '+91 88262 06177', whatsapp: true },
    } satisfies Fact<Phone>,
    /** Calls only, not on WhatsApp. */
    thirdMobile: {
      status: 'verified',
      value: { e164: '+918800434190', display: '+91 88004 34190', whatsapp: false },
    } satisfies Fact<Phone>,
  },

  email: { status: 'confirm', value: 'info@unicorptravel.com' } satisfies Fact<string>,

  /** The floating Email button beside WhatsApp and Call (the MD's address, client 2026-11-03). */
  floatingEmail: {
    status: 'verified',
    value: 'vishal@unicorptravel.com',
  } satisfies Fact<string>,

  /**
   * The website chat assistant: the public page of the Zapier chatbot (see docs/chatbot-setup.md).
   * The chat buttons are plain links to it. While `url` is null nothing chat-related renders.
   */
  chatbot: {
    provider: 'zapier',
    // CHATBOT_TEST_URL=none switches the chat off in a throwaway build, to test the empty case.
    url:
      typeof process !== 'undefined' && process.env['CHATBOT_TEST_URL'] === 'none'
        ? null
        : 'https://unicorp-travel-assistant.zapier.app',
  } as { provider: 'zapier'; url: string | null },

  /** Names and titles only: no phone or email is shown for a director. */
  directors: {
    status: 'verified',
    value: [
      { name: 'Vishal Tyagi', title: 'Managing Director' },
      { name: 'Barkha Tyagi', title: 'Director' },
    ],
  } satisfies Fact<Director[]>,

  /**
   * Staff contacts by desk, from the client's company profile. All of them show on Contact (by
   * desk) and About (each person once, `teamMembers()`); the visa service page shows the visa desk.
   * Not used in the header or footer.
   */
  contactDesks: [
    {
      // The profile's "Contact us" block. Barkha Tyagi's number is the same as the accounts number
      // in the profile; shown as given (flag to the client). User request, 2026-10-31.
      id: 'management',
      name: 'Management',
      shownOn: 'contact',
      status: 'verified',
      people: [
        {
          name: 'Vishal Tyagi',
          title: 'Managing Director',
          phone: { e164: '+919891677321', display: '+91 98916 77321', whatsapp: true },
          email: 'vishal@unicorptravel.com',
        },
        {
          name: 'Barkha Tyagi',
          title: 'Director',
          phone: { e164: '+919716147321', display: '+91 97161 47321', whatsapp: false },
          email: 'info@unicorptravel.com',
        },
      ],
    },
    {
      id: 'international',
      name: 'International flights and hotels',
      shownOn: 'contact',
      status: 'verified',
      people: [
        {
          name: 'Prabhanshu Nirwan',
          phone: { e164: '+918826206177', display: '+91 88262 06177', whatsapp: true },
          email: 'prabhanshu@unicorptravel.com',
        },
        {
          name: 'Vishal Tyagi',
          phone: { e164: '+919891677321', display: '+91 98916 77321', whatsapp: true },
          email: 'vishal@unicorptravel.com',
        },
      ],
    },
    {
      id: 'domestic',
      name: 'Domestic flights and hotels',
      shownOn: 'contact',
      status: 'verified',
      people: [
        {
          name: 'Sumit Sharma',
          phone: { e164: '+919643509314', display: '+91 96435 09314', whatsapp: false },
          email: 'domestic@unicorptravel.com',
        },
        {
          name: 'Nalin Tyagi',
          phone: { e164: '+918800434190', display: '+91 88004 34190', whatsapp: false },
          email: 'domestic@unicorptravel.com',
        },
        {
          name: 'Prabhanshu Nirwan',
          phone: { e164: '+918826206177', display: '+91 88262 06177', whatsapp: true },
          email: 'prabhanshu@unicorptravel.com',
        },
      ],
    },
    {
      id: 'visa',
      name: 'Visas',
      shownOn: 'visa-passport',
      status: 'verified',
      people: [
        {
          name: 'Hans Raj',
          phone: { e164: '+919818219616', display: '+91 98182 19616', whatsapp: false },
          email: 'visa@unicorptravel.com',
        },
        {
          name: 'Amar Singh',
          phone: { e164: '+919718753983', display: '+91 97187 53983', whatsapp: false },
          email: 'visa@unicorptravel.com',
        },
      ],
    },
    {
      id: 'accounts',
      name: 'Accounts',
      shownOn: 'contact',
      status: 'verified',
      people: [
        {
          name: 'Sharad Jain',
          phone: { e164: '+919716147321', display: '+91 97161 47321', whatsapp: false },
          email: 'sharad@unicorptravel.com',
        },
        // Same number and email as Sharad Jain, as given in the profile. Flag to the client.
        {
          name: 'Himanshu Verma',
          phone: { e164: '+919716147321', display: '+91 97161 47321', whatsapp: false },
          email: 'sharad@unicorptravel.com',
        },
      ],
    },
  ] satisfies ContactDesk[],

  /**
   * Only what is known. `null` means unknown, never "closed".
   * Known (Google listing, 2026-10-17): Saturday 10:00 to 19:00; opens 10:00 on Monday.
   */
  hours: {
    status: 'clientToSupply',
    value: {
      monday: { opens: '10:00', closes: null },
      tuesday: null,
      wednesday: null,
      thursday: null,
      friday: null,
      saturday: { opens: '10:00', closes: '19:00' },
      sunday: null,
    } satisfies Record<Weekday, DayHours | null>,
  } satisfies Fact<Record<Weekday, DayHours | null>>,

  /** A profile that is not supplied has `value: null`; render no icon for it. */
  social: {
    facebook: { status: 'confirm', value: 'https://facebook.com/unicorptravel' },
    instagram: { status: 'verified', value: 'https://www.instagram.com/unicorptravel/' },
    linkedin: { status: 'clientToSupply', value: null },
    x: { status: 'clientToSupply', value: null },
    youtube: {
      status: 'verified',
      value: 'https://www.youtube.com/@UnicorpHolidaysBusinessTravelP',
    },
  } satisfies Record<string, Fact<string>>,

  /**
   * Accreditation and membership badges, taken from the client's own company profile (supplied
   * 2026-10-30). User decision, 2026-10-31: show them on the strength of that profile, which
   * overrides the earlier hold that badges need separate proof. `file` is a name in
   * src/assets/badges/; `name` is the full organisation name and becomes the alt text. The marks
   * belong to their organisations (see docs/image-credits.md). `caption` is the text beside the
   * badge, line by line. Render nothing while empty.
   */
  memberships: [
    {
      name: 'International Air Transport Association (IATA)',
      short: 'IATA',
      caption: ['IATA accredited agency', 'Code 14022982'],
      file: 'iata.png',
    },
    {
      name: 'Indian Association of Tour Operators (IATO), member',
      short: 'IATO',
      caption: ['Indian Association of', 'Tour Operators, member'],
      file: 'iato.jpg',
    },
    {
      name: 'World Travel Agents Associations Alliance (WTAAA)',
      short: 'WTAAA',
      caption: ['World Travel Agents', 'Associations Alliance'],
      file: 'wtaaa.jpg',
    },
    {
      name: 'Ministry of Tourism, Government of India',
      short: 'Ministry of Tourism, Govt. of India',
      caption: ['Ministry of Tourism,', 'Govt. of India'],
      file: 'ministry-of-tourism.jpg',
    },
    {
      name: 'Ministry of Micro, Small and Medium Enterprises (MSME), Government of India',
      short: 'MSME, Govt. of India',
      caption: ['MSME, Govt. of India'],
      file: 'msme.png',
    },
  ] as readonly { name: string; short: string; caption: readonly string[]; file: string }[],
  /**
   * Certificates the company holds, from the client's own scans (supplied 2026-11-02). Shown as a
   * timeline on /about. `year` is empty where the certificate shows none. `details` is an optional
   * row of labelled facts. Render nothing while empty.
   */
  recognitions: [
    {
      year: '2023',
      issuer: 'GRNconnect.com (Global Reservations Network)',
      type: 'Certificate of Appreciation',
      text: 'For outstanding partnership during 2023.',
      details: [],
    },
    {
      year: '2024-25',
      issuer: 'Allianz Partners',
      type: 'Certificate of Appreciation',
      text: 'In recognition of Unicorp’s support and trust in 2024-25.',
      details: [],
    },
    {
      year: '2026',
      issuer: 'International Air Transport Association (IATA)',
      type: 'Certificate of Accreditation',
      text: 'IATA certifies that Unicorp Holidays & Business Travel Private Limited has met IATA’s professional standards to promote and sell international air passenger transportation.',
      details: [
        { label: 'IATA code', value: '14022982' },
        { label: 'Accreditation type', value: 'GoLite' },
        { label: 'Valid', value: '2026' },
      ],
    },
    {
      // Trophy photo sent by the user, 2026-11-05. No year shown (user, 2026-11-06).
      year: '',
      issuer: 'Global Reservations Network (GRN)',
      type: 'Platinum Pillar Award',
      text: 'Presented to Unicorp Holidays and Business Travel Pvt Ltd.',
      details: [],
    },
    {
      year: '',
      issuer: 'IndiGo (6E)',
      type: 'Certificate of Recognition · “We are 6E together”',
      text: 'For outstanding partnership and continued contribution to strengthening IndiGo’s network and service across India.',
      details: [],
    },
  ] as readonly Recognition[],
  /** Unsourced counters are not used. */
  counters: [] as readonly string[],
  /** Permission unknown: not used in the demo. */
  testimonials: [] as readonly string[],
  /**
   * Companies from the client's profile, shown as a logo strip. `logo` is a file name in
   * src/assets/clients/. A company with no logo is set as a typographic logotype: `monogram` (its
   * initials in a round badge) or `mark` (a small image) followed by the name. Shown under the client's stated business relationship; the client must
   * confirm the right to show each mark before production (see docs/image-credits.md).
   */
  // In the order of the approved home page design; the four without a logo come last, and the strip
  // leaves them out.
  clients: [
    { name: 'JCB India', logo: 'jcb-india.svg' },
    { name: 'John Lewis', logo: 'john-lewis.svg' },
    { name: 'Williams-Sonoma', logo: 'williams-sonoma.svg' },
    { name: 'Save the Children', logo: 'save-the-children.svg' },
    { name: 'Gateway Distriparks', logo: 'gateway-distriparks.png' },
    { name: 'The British School New Delhi', logo: 'the-british-school-new-delhi.png' },
    { name: 'FA Home and Apparel Pvt Ltd', logo: 'fa-home-and-apparel.png' },
    { name: 'Prits Leather Art', logo: 'prits-leather-art.png' },
    { name: 'Soccer International', logo: 'soccer-international.png' },
    { name: 'Avalon Information Systems', logo: 'avalon-information-systems.png' },
    { name: 'H R Polycoats', logo: 'h-r-polycoats.png' },
    { name: 'Magic International', logo: 'magic-international.png' },
    { name: 'The Earth Saviours Foundation', logo: 'the-earth-saviours-foundation.png' },
    { name: 'Avadh Rail Infra', logo: 'avadh-rail-infra.png' },
    { name: 'Shipra Estate', logo: 'shipra-estate.png' },
    {
      name: 'Newsprint Trading and Sales Corporation',
      logo: 'newsprint-trading-and-sales-corporation.png',
    },
    { name: 'Medallay Exports', logo: 'medallay-exports.png' },
    { name: 'Ankhua Exports', monogram: 'AE' },
    { name: 'Octogen Trade Links India', monogram: 'OT' },
    { name: 'JSK Electricals', monogram: 'JSK' },
    { name: 'Biz Tech Consultants', mark: 'biz-tech-consultants-mark.png' },
  ] as readonly {
    readonly name: string;
    readonly logo?: string;
    readonly mark?: string;
    readonly monogram?: string;
  }[],

  /** Service names as listed on the old site. All copy is written fresh elsewhere. */
  services: [
    {
      id: 'corporate',
      name: 'Corporate travel',
      items: [
        {
          id: 'air-ticketing-business',
          name: 'Air ticketing, domestic and international',
          status: 'verified',
        },
        { id: 'travel-management', name: 'Travel management', status: 'verified' },
        { id: 'policy-adherence', name: 'Travel-policy adherence', status: 'verified' },
        { id: 'supplier-negotiations', name: 'Supplier negotiations', status: 'verified' },
        { id: 'support-24x7', name: '24/7 support', status: 'verified' },
        { id: 'airport-assist', name: 'Meet and assist at Delhi Airport', status: 'verified' },
      ],
    },
    {
      id: 'leisure',
      name: 'Leisure travel',
      items: [
        {
          id: 'air-ticketing-leisure',
          name: 'Air ticketing, domestic and international',
          status: 'verified',
        },
        { id: 'domestic-holidays', name: 'Domestic holidays', status: 'verified' },
        { id: 'international-holidays', name: 'International holidays', status: 'verified' },
      ],
    },
    {
      id: 'related',
      name: 'Travel-related services',
      items: [
        {
          id: 'air-ticketing',
          name: 'Air ticketing, domestic and international',
          status: 'verified',
        },
        { id: 'visa-passport', name: 'Visa and passport assistance', status: 'verified' },
        { id: 'hotels', name: 'Hotel reservations', status: 'verified' },
        { id: 'forex', name: 'Foreign exchange facilitation', status: 'verified' },
        { id: 'insurance', name: 'Travel insurance', status: 'verified' },
        { id: 'cruises', name: 'Cruise reservations', status: 'verified' },
        {
          id: 'mice',
          name: 'MICE (meetings, incentives, conferences, events)',
          status: 'verified',
        },
        { id: 'car-coach', name: 'Car and coach rentals', status: 'verified' },
        { id: 'rail', name: 'International rail reservations', status: 'verified' },
        {
          id: 'frro',
          name: 'FRRO (Foreigners Regional Registration Office) assistance',
          status: 'verified',
        },
      ],
    },
  ] satisfies ServiceGroup[],
};

export type Site = typeof site;

/**
 * Who the corporate pages name first, in this order, with the role as those pages word it. Numbers
 * and email addresses come from `contactDesks`, so they are written once.
 */
const keyContactRoles: readonly { name: string; desk: ContactDesk['id']; role: string }[] = [
  { name: 'Vishal Tyagi', desk: 'management', role: 'Managing Director' },
  {
    name: 'Prabhanshu Nirwan',
    desk: 'international',
    role: 'International flight and hotel reservations',
  },
  { name: 'Sumit Sharma', desk: 'domestic', role: 'Domestic flight and hotel reservations' },
  { name: 'Nalin Tyagi', desk: 'domestic', role: 'Domestic flight and hotel reservations' },
  { name: 'Sharad Jain', desk: 'accounts', role: 'Accounts' },
];

/** The people behind "Your points of contact". Someone no longer on a shown desk is left out. */
export function keyContacts(): (StaffContact & { role: string })[] {
  const desks = desksFor('contact');
  return keyContactRoles.flatMap(({ name, desk, role }) => {
    const person = desks.find(({ id }) => id === desk)?.people.find((who) => who.name === name);
    return person ? [{ ...person, role }] : [];
  });
}

const phoneLabels: [keyof Site['phones'], (phone: Phone) => string][] = [
  ['mobile', (p) => (p.whatsapp ? 'Mobile and WhatsApp' : 'Mobile')],
  ['landline', () => 'Office'],
  ['secondMobile', (p) => (p.whatsapp ? 'Mobile and WhatsApp' : 'Mobile')],
  ['thirdMobile', (p) => (p.whatsapp ? 'Mobile and WhatsApp' : 'Mobile')],
];

/** Phones that may be shown, in display order, with their labels. */
export function listedPhones(): { label: string; phone: Phone }[] {
  return phoneLabels.flatMap(([key, label]) => {
    const phone = shown<Phone>(site.phones[key]);
    return phone ? [{ label: label(phone), phone }] : [];
  });
}

/** Every desk that may be shown, with its people. A desk with nobody to show is dropped. */
export function staffDesks(): ContactDesk[] {
  return site.contactDesks.filter(
    (desk: ContactDesk) =>
      (desk.status === 'verified' || desk.status === 'confirm') && desk.people.length > 0,
  );
}

/** Everyone on the staff desks, each once: the directors first, then the others in desk order. */
export interface TeamMember extends StaffContact {
  /** What the person handles, from their desks; `null` for a director on no other desk. */
  handles: string | null;
}

export function teamMembers(): TeamMember[] {
  const desks = staffDesks();
  const people = new Map(desks.flatMap(({ people }) => people).map((who) => [who.name, who]));
  return [...people.keys()].flatMap((name) => {
    const own = desks.filter((desk) => desk.people.some((who) => who.name === name));
    const person = own[0]?.people.find((who) => who.name === name);
    if (!person) return [];
    const ids = own.map(({ id }) => id);
    const handles =
      ids.includes('international') && ids.includes('domestic')
        ? 'International and domestic flights and hotels'
        : own
            .filter(({ id }) => id !== 'management')
            .map((desk) => desk.name)
            .join(', ');
    return [{ ...person, handles: handles || null }];
  });
}

/** The desks of one page. */
export function desksFor(place: ContactDesk['shownOn']): ContactDesk[] {
  return staffDesks().filter((desk) => desk.shownOn === place);
}

/** `tel:` href for an E.164 number, e.g. `tel:+919891677321`. */
export function telHref(phone: Phone): string {
  return `tel:${phone.e164}`;
}

/** `https://wa.me/<number>?text=<encoded message>`; the number is the verified mobile by default. */
export function whatsappHref(message?: string, phone?: Phone | null): string {
  const target = phone ?? shown(site.phones.mobile);
  if (!target) {
    throw new Error('No WhatsApp number is configured in site.ts');
  }
  const digits = target.e164.replace(/^\+/, '');
  const base = `https://wa.me/${digits}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/**
 * The name search engines should show above our results (user decision, 2026-12-23). It is the
 * Google Business Profile name, so both match; the pages themselves keep the short displayName.
 */
export const searchName: string = shown(site.mapsListingName) ?? site.displayName;

/**
 * "Open in Google Maps" link: the Maps URLs API search for the listing name plus the address,
 * so Google opens the agency's own listing. No map loads on the page and no API key is needed.
 */
export function mapsHref(address: PostalAddress): string {
  const query = [
    shown(site.mapsListingName),
    address.streetAddress,
    address.locality,
    address.region,
    address.postalCode,
  ]
    .filter((part): part is string => Boolean(part))
    .concat(address.country)
    .join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/** `mailto:` href with optional encoded subject and body. */
export function mailtoHref(
  email: string,
  options: { subject?: string; body?: string } = {},
): string {
  const params: string[] = [];
  if (options.subject) params.push(`subject=${encodeURIComponent(options.subject)}`);
  // CRLF line breaks, as mail clients on Windows collapse bare line feeds.
  if (options.body) {
    const body = options.body.replace(/\r?\n/g, '\r\n');
    params.push(`body=${encodeURIComponent(body)}`);
  }
  return params.length > 0 ? `mailto:${email}?${params.join('&')}` : `mailto:${email}`;
}
