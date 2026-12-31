/** Copy and options of the "Request a proposal" form. */
export const proposalServices = [
  'Flights',
  'Hotels',
  'Visas and passports',
  'Cars and coaches',
  'Foreign exchange',
  'Travel insurance',
  'FRRO assistance',
  'Airport assistance',
  'Meetings and events',
] as const;

export const proposalCopy = {
  intro:
    'Tell us about your organisation’s travel requirements. We will contact you to discuss them, and then send a proposal.',
  requirementsHint:
    'For example, the number of travellers, frequency of travel and usual destinations.',
  /** Says what the button does today: the visitor sends the request (see submit-enquiry.ts). */
  notice:
    'We use these details only to respond to your request. On the next screen you send it to us by WhatsApp or email.',
  errors: {
    company: 'Please enter your company name.',
    name: 'Please enter your name.',
    email: 'Please enter a valid email address, such as name@company.com.',
    phone: 'Please enter a phone number with at least 10 digits.',
    services: 'Please select at least one service.',
  },
  nextSteps: [
    'We contact you to discuss your travel volume, travel policy and payment terms.',
    'We send a proposal for your organisation.',
    'Once you accept it, we open the account and your office can begin sending requests.',
  ],
} as const;
