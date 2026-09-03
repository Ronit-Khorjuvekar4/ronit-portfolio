import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";

const fieldClasses =
  "h-[2.875rem] w-full border border-brand-border bg-brand-soft px-3 text-sm text-brand-foreground outline-none transition-colors focus:border-brand-foreground";

const enquiryTypes = ["Website", "Marketing", "Design", "Video"] as const;

export function Contact() {
  return (
    <Section
      id="contact"
      background="accent"
      spacing="none"
      className="scroll-mt-28 py-[clamp(5.5rem,10vw,9rem)]"
    >
      <Container>
        <SectionHeader
          number="08"
          label="Start a project"
          meta="Usually replies within a day"
        />
        <div className="mt-[clamp(3.75rem,5.56vw,5rem)] grid gap-14 xl:grid-cols-[minmax(0,1fr)_minmax(27rem,32.5rem)] xl:items-start xl:gap-[clamp(4rem,7.64vw,6.875rem)]">
          <div>
            <h2 className="max-w-[9.5ch] text-balance font-display text-[clamp(3.25rem,2.65rem+2.5vw,4.875rem)] font-semibold leading-none tracking-[-0.03em]">
              Have a website in mind?
              <br />
              Let&apos;s build it.
            </h2>
            <p className="mt-9 max-w-[26.25rem] font-sans text-lg leading-[1.65] text-brand-secondary">
              Tell me what you&apos;re working on. I&apos;ll tell you what I&apos;d
              build.
            </p>
            <div className="mt-[3.25rem] flex flex-wrap items-center gap-3 border-t border-brand-line pt-7">
              <span className="font-sans text-[0.8125rem] font-medium leading-none text-brand-muted">
                Prefer to type instead?
              </span>
              <span
                aria-disabled="true"
                title="WhatsApp link to be added"
                className="inline-flex items-center gap-2 rounded-full border border-brand-foreground px-[1.125rem] py-3 font-sans text-[0.8125rem] font-semibold leading-none text-brand-muted"
              >
                WhatsApp <span aria-hidden="true">↗</span>
              </span>
            </div>
          </div>

          <form
            aria-describedby="enquiry-status"
            className="border border-brand-foreground/20 bg-brand-surface p-6 shadow-[0_20px_55px_rgba(21,21,21,0.12)] sm:p-10"
          >
            <h3 className="mb-7 font-sans text-[0.6875rem] font-semibold uppercase leading-none tracking-[0.16em] text-brand-subtle">
              Project enquiry
            </h3>
            <div className="flex flex-col gap-[1.125rem]">
              <label className="block">
                <span className="mb-2 block font-sans text-xs font-medium leading-none text-brand-muted">
                  Name
                </span>
                <input
                  className={fieldClasses}
                  type="text"
                  name="name"
                  autoComplete="name"
                />
              </label>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block font-sans text-xs font-medium leading-none text-brand-muted">
                    Business
                  </span>
                  <input
                    className={fieldClasses}
                    type="text"
                    name="business"
                    autoComplete="organization"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block font-sans text-xs font-medium leading-none text-brand-muted">
                    Phone / Email
                  </span>
                  <input
                    className={fieldClasses}
                    type="text"
                    name="contact"
                    autoComplete="email"
                  />
                </label>
              </div>

              <fieldset>
                <legend className="mb-2 font-sans text-xs font-medium leading-none text-brand-muted">
                  What do you need?
                </legend>
                <div className="flex flex-wrap gap-2">
                  {enquiryTypes.map((type, index) => (
                    <label key={type} className="cursor-pointer">
                      <input
                        className="peer sr-only"
                        type="checkbox"
                        name="services"
                        value={type}
                        defaultChecked={index === 0}
                      />
                      <span className="inline-flex rounded-full border border-brand-border px-3.5 py-2.5 font-sans text-xs font-medium leading-none text-brand-muted transition-colors peer-checked:border-brand-foreground peer-checked:bg-brand-accent peer-checked:text-brand-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-foreground">
                        {type}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <label className="block">
                <span className="mb-2 block font-sans text-xs font-medium leading-none text-brand-muted">
                  A line about the project
                </span>
                <textarea
                  className="min-h-24 w-full resize-y border border-brand-border bg-brand-soft p-3 text-sm text-brand-foreground outline-none transition-colors focus:border-brand-foreground"
                  name="message"
                  rows={4}
                />
              </label>

              <button
                type="submit"
                disabled
                className="flex h-14 w-full cursor-not-allowed items-center justify-center gap-2.5 rounded-full border border-brand-foreground bg-brand-foreground font-sans text-[0.9375rem] font-semibold leading-none text-brand-background"
              >
                Start a Project <span aria-hidden="true">→</span>
              </button>
              <p
                id="enquiry-status"
                className="text-center font-sans text-[0.6875rem] leading-[1.4] text-brand-subtle"
              >
                Form delivery is not connected yet.
              </p>
            </div>
          </form>
        </div>
      </Container>
    </Section>
  );
}
