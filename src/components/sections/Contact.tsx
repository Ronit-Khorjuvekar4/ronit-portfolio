import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionLabel } from "@/components/ui/SectionLabel";

const fieldClasses =
  "min-h-12 w-full rounded-[0.625rem] border border-border bg-background px-4 font-sans text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-primary";

const enquiryTypes = [
  "Website Development",
  "Digital Marketing",
  "Graphic Design",
  "Video Editing & Shooting",
  "Not sure yet",
] as const;

export function Contact() {
  return (
    <Section id="contact" className="scroll-mt-28">
      <Container>
        <div className="overflow-hidden rounded-[1.125rem] border border-primary/15 bg-surface shadow-[0_22px_65px_var(--shadow-color-soft)]">
          <div className="grid xl:grid-cols-[minmax(0,0.88fr)_minmax(30rem,1.12fr)]">
            <div className="relative overflow-hidden bg-accent p-7 sm:p-10 lg:p-14">
              <div className="absolute -right-20 -top-20 size-72 rounded-full border-[3rem] border-primary/10" />
              <div className="relative">
                <SectionLabel className="text-primary">07 / Contact</SectionLabel>
                <h2 className="mt-6 max-w-[9ch] text-balance font-sans text-[clamp(3rem,5vw,5rem)] font-semibold leading-[0.98] tracking-[-0.05em]">
                  Have a website in mind?{" "}
                  <span className="font-accent text-primary">
                    Let&apos;s build it.
                  </span>
                </h2>
                <p className="mt-8 max-w-[29rem] font-sans text-base leading-[1.75] text-foreground/70">
                  Share what you are working on, what the business needs, and
                  where the current website is falling short.
                </p>

                <div className="mt-12 grid gap-3 border-t border-foreground/15 pt-7 sm:grid-cols-2 xl:grid-cols-1">
                  <div className="rounded-xl border border-foreground/15 bg-surface/35 p-4">
                    <p className="font-sans text-[0.625rem] font-bold uppercase tracking-[0.14em] text-primary">
                      Email
                    </p>
                    <p className="mt-2 font-sans text-sm font-semibold text-foreground/60">
                      ronit.khorjuvekar04@gmail.com
                    </p>
                  </div>
                  <div className="rounded-xl border border-foreground/15 bg-surface/35 p-4">
                    <p className="font-sans text-[0.625rem] font-bold uppercase tracking-[0.14em] text-primary">
                      WhatsApp
                    </p>
                    <p className="mt-2 font-sans text-sm font-semibold text-foreground/60">
                      9820697345
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <form
              aria-describedby="enquiry-status"
              className="p-7 sm:p-10 lg:p-14"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block font-sans text-xs font-semibold text-foreground">
                    Name
                  </span>
                  <input
                    className={fieldClasses}
                    type="text"
                    name="name"
                    autoComplete="name"
                    placeholder="Your name"
                    required
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block font-sans text-xs font-semibold text-foreground">
                    Email
                  </span>
                  <input
                    className={fieldClasses}
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="you@company.com"
                    required
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block font-sans text-xs font-semibold text-foreground">
                    Business / Company
                  </span>
                  <input
                    className={fieldClasses}
                    type="text"
                    name="business"
                    autoComplete="organization"
                    placeholder="Your business name"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block font-sans text-xs font-semibold text-foreground">
                    What do you need?
                  </span>
                  <select className={fieldClasses} name="service" defaultValue="">
                    <option value="" disabled>
                      Select a service
                    </option>
                    {enquiryTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="mt-5 block">
                <span className="mb-2 block font-sans text-xs font-semibold text-foreground">
                  Message
                </span>
                <textarea
                  className="min-h-36 w-full resize-y rounded-[0.625rem] border border-border bg-background p-4 font-sans text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-primary"
                  name="message"
                  rows={5}
                  placeholder="A little about the project, your goals, or what is not working now"
                  required
                />
              </label>

              <button
                type="submit"
                disabled
                data-scroll-top-avoid
                className="mt-6 inline-flex min-h-14 w-full cursor-not-allowed items-center justify-center gap-2 rounded-full border border-primary bg-primary px-6 font-sans text-sm font-semibold text-dark-section-text disabled:opacity-65"
              >
                Send Project Enquiry <span aria-hidden="true">↗</span>
              </button>
              <p
                id="enquiry-status"
                className="mt-3 text-center font-sans text-[0.6875rem] leading-[1.5] text-muted"
              >
                Form delivery is ready to connect once your preferred endpoint
                is supplied.
              </p>
            </form>
          </div>
        </div>
      </Container>
    </Section>
  );
}
