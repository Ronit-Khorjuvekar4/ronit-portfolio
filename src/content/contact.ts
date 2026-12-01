// RONIT — Concept D · Contact section copy, verified direct links, and shared validation re-exports.
export {
  CONTACT_LIMITS,
  PROJECT_TYPES,
  contactFieldsSchema,
  validateContactForm,
  type ContactApiError,
  type ContactApiResponse,
  type ContactApiSuccess,
  type ContactEnquiryData,
  type ContactErrorCode,
  type ContactFormErrors,
  type ContactFormField,
  type ContactFormValues,
  type ProjectTypeOption,
} from '@/lib/validation/contact';

export const contactContent = {
  sectionLabel: "(06) Contact — Let's talk",
  headline: {
    s1: "Let's make",
    s2: 'something',
    s3: 'great.',
  },
  lead: "Have an idea, a business or a website that needs a fresh perspective? I'd love to hear about it.",
  directLinks: {
    email: 'ronit.khorjuvekar04@gmail.com',
    emailHref: 'mailto:ronit.khorjuvekar04@gmail.com',
    whatsappLabel: '+91 98206 97345',
    whatsappHref: 'https://wa.me/919820697345',
    location: 'Mumbai, India',
  },
  form: {
    heading: 'Project enquiry',
    submitLabel: 'Start a Project',
    submittingLabel: 'Sending enquiry...',
    privacyBadge: 'Direct',
    privacyNote:
      'Enquiries are delivered securely to Ronit with no mailing list or third-party tracking.',
    turnstileNote:
      'Protected by Cloudflare Turnstile. Your note goes straight to Ronit with zero client-side storage.',
    successTitle: 'Enquiry received',
    successSuffix: 'has received your note and will reply personally by email soon.',
    errorTitle: 'Could not send enquiry',
    unavailableTitle: 'Form delivery unavailable right now',
    rateLimitedTitle: 'Please pause before sending again',
    duplicateMessage:
      'Your enquiry was already submitted. Wait a moment before sending another note.',
    turnstileRequiredMessage:
      'Please complete the verification check above before sending your enquiry.',
    networkErrorMessage:
      'Connection interrupted before your enquiry could arrive. Your text is still here — please try again or use Email or WhatsApp directly.',
  },
} as const;
