// RONIT — Concept D · Contact section copy, verified direct links, and form validation.

export const PROJECT_TYPES = [
  'Custom Website Development',
  'E-commerce Development',
  'Landing Page',
  'Premium Portfolio Website',
  'Full-Stack Web Application',
  'AI Integration & Automation',
  'Not sure yet',
] as const;

export type ProjectTypeOption = (typeof PROJECT_TYPES)[number];

export interface ContactFormValues {
  name: string;
  email: string;
  type: string;
  budget: string;
  desc: string;
}

export type ContactFormField = keyof ContactFormValues;
export type ContactFormErrors = Partial<Record<ContactFormField, string>>;

export const CONTACT_LIMITS = {
  nameMax: 100,
  emailMax: 254,
  budgetMax: 80,
  descMin: 10,
  descMax: 2000,
} as const;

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
    prototypeBadge: 'Prototype',
    prototypeNote:
      "Validation is active in this preview; message delivery isn't connected yet — use Email or WhatsApp directly.",
    validatedMessage:
      'Your form has been validated. Message delivery is not connected in this preview.',
  },
} as const;

const EMAIL_PATTERN = /^[^\s@]+@(?:[^\s@.]+\.)+[^\s@.]{2,}$/;

export function validateContactForm(values: ContactFormValues): ContactFormErrors {
  const errors: ContactFormErrors = {};

  const name = values.name.trim();
  if (!name) {
    errors.name = 'Please add your name.';
  } else if (name.length > CONTACT_LIMITS.nameMax) {
    errors.name = `Please keep your name under ${CONTACT_LIMITS.nameMax} characters.`;
  }

  const email = values.email.trim();
  if (!email) {
    errors.email = 'Please add an email address Ronit can reply to.';
  } else if (email.length > CONTACT_LIMITS.emailMax || !EMAIL_PATTERN.test(email)) {
    errors.email = 'Please check the email format — something looks off.';
  }

  if (
    values.type !== '' &&
    !(PROJECT_TYPES as readonly string[]).includes(values.type)
  ) {
    errors.type = 'Please choose a valid project type.';
  }

  const budget = values.budget.trim();
  if (budget.length > CONTACT_LIMITS.budgetMax) {
    errors.budget = `Please keep the budget note under ${CONTACT_LIMITS.budgetMax} characters.`;
  }

  const desc = values.desc.trim();
  if (desc.length < CONTACT_LIMITS.descMin) {
    errors.desc = `Please share at least ${CONTACT_LIMITS.descMin} characters about your project.`;
  } else if (desc.length > CONTACT_LIMITS.descMax) {
    errors.desc = `Please keep your project description under ${CONTACT_LIMITS.descMax} characters.`;
  }

  return errors;
}
