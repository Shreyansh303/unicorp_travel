/** The steps shared by the service pages: a booking, or an application an authority decides. */
export interface Step {
  title: string;
  text: string;
}

export const serviceSteps: Record<'booking' | 'application', readonly Step[]> = {
  booking: [
    {
      title: 'Enquiry',
      text: 'You share the travel dates, destination and number of travellers.',
    },
    { title: 'Options', text: 'We send the available options with rates and terms.' },
    {
      title: 'Confirmation',
      text: 'You select an option. We make the booking only after you confirm it.',
    },
    {
      title: 'Documents',
      text: 'We send the tickets, confirmations or policy documents before travel.',
    },
  ],
  application: [
    {
      title: 'Enquiry',
      text: 'You share the traveller’s nationality, destination or visa category, and dates.',
    },
    { title: 'Checklist', text: 'We send the list of documents required.' },
    {
      title: 'Review',
      text: 'We check the forms and documents, and book an appointment where the process allows it.',
    },
    {
      title: 'Submission and follow-up',
      text: 'We guide the applicant through submission and keep track of the application. The authority decides the outcome.',
    },
  ],
};
