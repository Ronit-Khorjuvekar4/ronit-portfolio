const capabilities = [
  "Website Development",
  "Digital Marketing",
  "Graphic Design",
  "Video Editing & Shooting",
] as const;

function CapabilityList() {
  return (
    <span className="flex shrink-0 items-center gap-7">
      {capabilities.map((capability) => (
        <span key={capability} className="flex shrink-0 items-center gap-7">
          <span>{capability}</span>
          <span aria-hidden="true" className="text-primary">
            ✦
          </span>
        </span>
      ))}
    </span>
  );
}

export function CapabilityMarquee() {
  return (
    <section
      aria-label="Capabilities"
      className="relative z-10 overflow-hidden bg-primary py-3"
    >
      <div className="rotate-[-1deg] bg-accent py-5 text-foreground shadow-[0_8px_0_var(--color-primary)] sm:py-6">
        <div className="marquee-track flex w-max items-center gap-7 whitespace-nowrap font-sans text-[clamp(1rem,1.6vw,1.375rem)] font-bold uppercase leading-none tracking-[-0.02em]">
          <CapabilityList />
          <span aria-hidden="true">
            <CapabilityList />
          </span>
        </div>
      </div>
    </section>
  );
}
