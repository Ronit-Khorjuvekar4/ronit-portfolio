// RONIT — Concept D · Contact section copy, verified direct links, and shared constants re-exports.
export {
  CONTACT_LIMITS,
  CONTACT_TOPICS,
  type ContactApiError,
  type ContactApiResponse,
  type ContactApiSuccess,
  type ContactErrorCode,
  type ContactFormErrors,
  type ContactFormField,
  type ContactFormValues,
  type ContactMessageData,
  type ContactTopicOption,
} from '@/lib/validation/contact-constants';

export const contactContent = {
  sectionLabel: "(06) Contact — Let's connect",
  headline: {
    s1: 'Good things',
    s2: 'start with a',
    s3: 'conversation.',
  },
  lead: "Have a question about my work, an interesting idea, or a professional opportunity? I'd love to hear from you.",
  directLinks: {
    email: 'ronit.khorjuvekar04@gmail.com',
    emailHref: 'mailto:ronit.khorjuvekar04@gmail.com',
    whatsappLabel: '+91 98206 97345',
    whatsappHref: 'https://wa.me/919820697345',
    location: 'Mumbai, India',
  },
  form: {
    heading: "Let's connect.",
    submitLabel: 'Send Message',
    submittingLabel: 'Sending message...',
    privacyBadge: 'Direct',
    privacyNote:
      'Messages are delivered securely to Ronit with no mailing list or third-party tracking.',
    turnstileNote:
      'Protected by Cloudflare Turnstile. Your message goes straight to Ronit with zero client-side storage.',
    successTitle: 'Message received',
    successSuffix: 'has received your message and will reply personally by email soon.',
    errorTitle: 'Could not send message',
    unavailableTitle: 'Form delivery unavailable right now',
    rateLimitedTitle: 'Please pause before sending again',
    duplicateMessage:
      'Your message was already submitted. Wait a moment before sending another note.',
    turnstileRequiredMessage:
      'Please complete the verification check above before sending your message.',
    networkErrorMessage:
      'Connection interrupted before your message could arrive. Your text is still here — please try again or use Email or WhatsApp directly.',
  },
} as const;
