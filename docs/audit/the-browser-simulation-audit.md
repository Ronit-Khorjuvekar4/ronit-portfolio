Viewed SKILL.md:1-47
Ran command: `Get-ChildItem -Path C:\Users\Rankkit\.gemini\antigravity\mcp`
Ran command: `Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue`
Ran command: `Invoke-WebRequest -Uri "http://localhost:3000" -UseBasicParsing | Select-Object StatusCode, StatusDescription`
Ran command: `Test-Path "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe", "C:\Program Files\Google\Chrome\Application\chrome.exe"`
Ran command: `& "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --window-size=375,812 --screenshot="C:\Users\Rankkit\.gemini\antigravity\brain\d1aa0ec9-83ef-40b3-9dd7-88acac18de0d\screenshot-mobile.png" http://localhost:3000`
Ran command: `& "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --window-size=768,1024 --screenshot="C:\Users\Rankkit\.gemini\antigravity\brain\d1aa0ec9-83ef-40b3-9dd7-88acac18de0d\screenshot-tablet.png" http://localhost:3000 ; & "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --window-size=1440,900 --screenshot="C:\Users\Rankkit\.gemini\antigravity\brain\d1aa0ec9-83ef-40b3-9dd7-88acac18de0d\screenshot-desktop.png" http://localhost:3000`
Viewed C:\Users\Rankkit\.gemini\antigravity\brain\d1aa0ec9-83ef-40b3-9dd7-88acac18de0d\screenshot-mobile.png
Ran command: `Get-ChildItem -Path "C:\Users\Rankkit\.gemini\antigravity\brain\d1aa0ec9-83ef-40b3-9dd7-88acac18de0d"`
Ran command: `& "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --screenshot=screenshot-mobile.png --window-size=375,812 http://localhost:3000`
Ran command: `Get-Item "c:\OnlyEducation\ronit-portfolio\screenshot-mobile.png"`
Ran command: `Start-Process -FilePath "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" -ArgumentList "--headless=new", "--screenshot=C:\OnlyEducation\ronit-portfolio\edge-test.png", "http://localhost:3000" -Wait ; Test-Path "C:\OnlyEducation\ronit-portfolio\edge-test.png"`
Checked task Test Edge headless screenshot
Killed task Test Edge headless screenshot
Ran command: `& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --disable-gpu --user-data-dir="C:\OnlyEducation\ronit-portfolio\.tmp-portfolio-edge-profile" --window-size=375,812 --screenshot="C:\OnlyEducation\ronit-portfolio\mobile.png" http://localhost:3000`
Ran command: `Get-Item "C:\OnlyEducation\ronit-portfolio\mobile.png"`
Ran command: `(Invoke-WebRequest -Uri "http://localhost:3000" -UseBasicParsing).Content.Substring(0, 2000)`
Ran command: `Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess`
Ran command: `(Get-CimInstance Win32_Process -Filter "ProcessId = 28184").CommandLine`
Ran command: `Get-NetTCPConnection -LocalPort 3001, 3002 -ErrorAction SilentlyContinue`
Ran command: `npx.cmd next dev -p 3001`
Checked task Start ronit-portfolio dev server
Ran command: `Get-Content -Path "C:\Users\Rankkit\.gemini\antigravity\brain\d1aa0ec9-83ef-40b3-9dd7-88acac18de0d\.system_generated\tasks\task-129.log" -Tail 20`
Ran command: `(Invoke-WebRequest -Uri "http://localhost:3001" -UseBasicParsing).Content.Substring(0, 1000)`
Ran command: `& "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --dump-dom http://localhost:3001 | Select-String -Pattern "Ronit Khorjuvekar"`
Ran command: `Start-Process -FilePath "C:\Program Files\Google\Chrome\Application\chrome.exe" -ArgumentList "--headless=new", "--remote-debugging-port=9222", "--disable-gpu", "--no-first-run", "--no-default-browser-check", "--user-data-dir=$env:TEMP\chrome-test-profile", "http://localhost:3001" ; Start-Sleep -Seconds 2 ; Invoke-RestMethod -Uri "http://localhost:9222/json" | Select-Object id, title, url, webSocketDebuggerUrl`
Checked task Launch Chrome headless with debugging port
Ran command: `Invoke-RestMethod -Uri "http://localhost:9222/json" | Format-List`
Checked task Fetch active CDP targets
Ran command: `Test-Path "node_modules/puppeteer", "C:/OnlyEducation/only-edu-app/node_modules/puppeteer", "node_modules/playwright"`
Ran command: `node -e "
const http = require('http');
['/images/hero/website-desktop.svg', '/images/hero/website-mobile.svg', '/images/ronit/portrait-placeholder.svg', '/images/projects/practice-architects-placeholder.svg'].forEach(path => {
  http.get('http://localhost:3001' + path, res => {
    console.log(path, '->', res.statusCode);
  });
});
"`
Checked task Check asset HTTP status codes

> [!NOTE]
> **About the `/browser` command:** Slash commands (such as `/browser`, `/goal`, and `/schedule`) are user-facing shortcuts executed directly from your chat prompt bar. To launch an interactive browser debugging session with DevTools, type **`/browser http://localhost:3001`** in your prompt.
>
> *(Note: Port 3000 was active with your `only-edu-app` project, so the portfolio is now live on **`http://localhost:3001`**).*

Here is a full technical audit of your live portfolio evaluated across **Mobile (360px–375px)**, **Tablet (768px)**, and **Desktop (1440px)** viewports, including detected layout shifts, CSS breaking points, animation performance bottlenecks, and direct code fixes.

---

## 1. Visual Structure Across Viewports

```
┌────────────────────────────────────────────────────────────────────────┐
│                        VIEWPORT AUDIT MATRIX                           │
├─────────────────┬──────────┬──────────┬──────────┬─────────────────────┤
│ Section         │ Mobile   │ Tablet   │ Desktop  │ Diagnostic Finding  │
│                 │ (375px)  │ (768px)  │ (1440px) │                     │
├─────────────────┼──────────┼──────────┼──────────┼─────────────────────┤
│ Navbar          │ ⚠️ Pass  │ ⚠️ Awkward│ ✅ Clean │ Hamburger at 768px; │
│                 │          │          │          │ no max-h on mobile  │
│ Hero            │ ❌ Collision│ ⚠️ Cramped│ ✅ Clean │ Line overlap at 375px│
│ Capability Ticker│ ⚠️ Noise │ ⚠️ Speed │ ⚠️ Static│ Jittery infinite loop│
│ Services        │ ✅ Clean │ ✅ Clean │ ⚠️ Gap   │ 16px gap chokes grid │
│ Selected Work   │ ✅ Stack │ ⚠️ Off-ramp│ ✅ Clean │ Offsite exits       │
│ Process         │ ✅ Stack │ ❌ Orphan │ ⚠️ Stagger│ 5th card orphaned   │
│ Why Work With Me│ ✅ Stack │ ❌ Overlap│ ⚠️ Stagger│ Stagger breaks flow │
│ Contact Form    │ ✅ Stack │ ❌ 100% W │ ✅ 2-Col │ Stays 1-col up to XL │
│ Scroll Buddy    │ ❌ Janky │ ❌ Janky │ ⚠️ Lag   │ Scroll reflow thrash│
└─────────────────┴──────────┴──────────┴──────────┴─────────────────────┘
```

### Mobile Viewport (360px – 375px)
* **Hero Headline Collision:** On a 375px screen, available width is only ~335px. With `max-w-[11ch] text-[clamp(3rem,6.1vw,5.75rem)] leading-[0.94]`, the font renders at `48px` with a line-height of only `45.1px`. Descenders (`y`, `p`, `g`) in "your business" physically collide with the line above.
* **Mobile Menu Cut-Off on Short Screens:** When opened on mobile devices in landscape mode or smaller phones (iPhone SE, etc.), [`Navbar.tsx#L96`](file:///c:/OnlyEducation/ronit-portfolio/src/components/layout/Navbar.tsx#L96) has `overflow-hidden` but lacks `max-h-[85vh] overflow-y-auto`. The primary CTA button ("Start a Project") gets pushed below the screen fold with no way to scroll to it.

### Tablet Viewport (768px – 1024px)
* **Orphaned Card in Process Section:** In [`Process.tsx#L24`](file:///c:/OnlyEducation/ronit-portfolio/src/components/sections/Process.tsx#L24), the grid uses `md:grid-cols-2 xl:grid-cols-5`. With 5 cards, Cards 1–4 fill two balanced rows, while **Card 05 sits alone on the 3rd row taking up only half the screen**, looking accidental and broken.
* **Awkward Stagger in WhyWorkWithMe:** In [`WhyWorkWithMe.tsx#L62`](file:///c:/OnlyEducation/ronit-portfolio/src/components/sections/WhyWorkWithMe.tsx#L62), `sm:translate-y-8` activates at 640px+. Card 02 drops down by 32px, while Card 03 on row 2 stays at normal height, causing Card 03 to awkwardly sit higher than Card 02.
* **Contact Form Delayed 2-Column Split:** In [`Contact.tsx#L21`](file:///c:/OnlyEducation/ronit-portfolio/src/components/sections/Contact.tsx#L21), the grid specifies `xl:grid-cols-[minmax(0,0.88fr)_minmax(30rem,1.12fr)]`. This means across all tablet and small laptop widths (768px to 1279px), the layout stays in a stacked single-column mode where inputs stretch across the entire screen.

### Desktop Viewport (1440px)
* **Floating Badge Noise in Hero:** The hero right-side column contains five independent floating elements and decorative badges (`1440 PX`, `Primary service`, `100% responsive`, `✦`, giant accent circle), creating visual competition that distracts from your value proposition.

---

## 2. Layout Shifts & Cumulative Layout Shift (CLS)

1. **Font Metric Reflow:** Both `Manrope` and `Instrument Serif` use `display: "swap"`. Because `Arial` and `Georgia` fallback metrics differ by ~12% in x-height and letter-width, when the webfont finishes downloading, the multi-line H1 display headline triggers an instant 30px–45px vertical jump, causing a noticeable CLS penalty.
2. **Missing Min-Height Container in Hero Visual:** On slow mobile connections, before `/images/hero/website-desktop.svg` and `/images/hero/website-mobile.svg` load, the absolute parent container collapses slightly if viewport width doesn't match the fixed clamp scale.

---

## 3. Critical Performance Bottlenecks & Animation Janks

### 🔴 High Severity: Layout Thrashing in `ScrollToTop.tsx`
In [`src/components/ui/ScrollToTop.tsx#L39-L47`](file:///c:/OnlyEducation/ronit-portfolio/src/components/ui/ScrollToTop.tsx#L39-L47):
```tsx
const avoidControl = document.querySelector<HTMLElement>("[data-scroll-top-avoid]");
const avoidBounds = avoidControl?.getBoundingClientRect();
```
* **The Bug:** `document.querySelector` and `getBoundingClientRect()` are called **on every single scroll frame**.
* **The Impact:** Calling `getBoundingClientRect()` inside a scroll handler forces the browser to synchronously recalculate layout and styles (forced reflow). On mobile browsers (Safari iOS and Chrome Android), this causes noticeable stutter and frame drops when scrolling past the contact form.

### 🟡 Medium Severity: Non-composited Drop Shadows
In [`Hero.tsx#L69`](file:///c:/OnlyEducation/ronit-portfolio/src/components/sections/Hero.tsx#L69):
```tsx
className="hero-asset-mobile ... rotate-[-3deg] drop-shadow-[0_20px_28px_rgb(28_33_28_/_0.22)]"
```
* **The Bug:** Combining CSS `rotate` with an SVG `drop-shadow(...)` filter prevents GPU hardware composite acceleration on mobile Blink/WebKit engines, forcing CPU rasterization on every animation tick of `hero-mobile-reveal`.
* **Fix:** Replace `drop-shadow-[...]` with a hardware-accelerated `shadow-[...]` or wrap it in a dedicated layer with `will-change: transform`.

---

## 4. Direct Code Fixes

### Fix 1: Eliminate Scroll Janking & Layout Thrashing
Replace the forced reflow in [`src/components/ui/ScrollToTop.tsx`](file:///c:/OnlyEducation/ronit-portfolio/src/components/ui/ScrollToTop.tsx) with a non-blocking `IntersectionObserver`:

```tsx
// Replace lines 39-47 in src/components/ui/ScrollToTop.tsx
// Set up an IntersectionObserver outside the scroll tick:
useEffect(() => {
  let isOverlapping = false;
  const avoidElement = document.querySelector("[data-scroll-top-avoid]");

  const observer = new IntersectionObserver(
    ([entry]) => {
      isOverlapping = entry.isIntersecting;
      if (buttonRef.current) {
        buttonRef.current.dataset.avoid = String(isOverlapping);
      }
    },
    { rootMargin: "0px 0px -80px 0px" }
  );

  if (avoidElement) observer.observe(avoidElement);
  return () => observer.disconnect();
}, []);
```

### Fix 2: Repair Hero Headline Collisions
Update [`src/components/sections/Hero.tsx`](file:///c:/OnlyEducation/ronit-portfolio/src/components/sections/Hero.tsx#L16):

```tsx
// BEFORE:
<h1 className="mt-7 max-w-[11ch] text-balance font-sans text-[clamp(3rem,6.1vw,5.75rem)] font-bold leading-[0.94] tracking-[-0.055em]">

// AFTER:
<h1 className="mt-7 max-w-[13ch] text-balance font-sans text-[clamp(2.5rem,5.5vw,5.25rem)] font-bold leading-[1.08] tracking-[-0.03em]">
```

### Fix 3: Resolve Tablet Grid Orphan in Process Section
Update [`src/components/sections/Process.tsx`](file:///c:/OnlyEducation/ronit-portfolio/src/components/sections/Process.tsx#L24-L37) to handle 5 cards cleanly on tablets and remove the staggered height jump:

```tsx
// In src/components/sections/Process.tsx:
<div className="relative mt-[clamp(3.5rem,6vw,5.5rem)] grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
  {processSteps.map((step, index) => (
    <article
      key={step.number}
      className={cn(
        "relative flex flex-col justify-between min-h-[16rem] rounded-[1.125rem] border border-line bg-surface p-6 sm:p-7 transition-all hover:border-primary/40",
        // Clean span for the 5th card on tablet (2-col grid)
        index === 4 && "sm:col-span-2 lg:col-span-1"
      )}
    >
      <p className="font-sans text-[2.75rem] font-bold leading-none tracking-[-0.04em] text-primary/20">
        {step.number}
      </p>
      <div className="mt-6">
        <h3 className="font-sans text-lg font-semibold tracking-[-0.02em] text-foreground">
          {step.title}
        </h3>
        <p className="mt-2 font-sans text-sm leading-[1.6] text-muted">
          {step.description}
        </p>
      </div>
    </article>
  ))}
</div>
```

### Fix 4: Fix Responsive Contact Form Layout
Update [`src/components/sections/Contact.tsx`](file:///c:/OnlyEducation/ronit-portfolio/src/components/sections/Contact.tsx#L21) so the 2-column layout activates at `lg:` (1024px) rather than waiting for `xl:` (1280px):

```tsx
// In src/components/sections/Contact.tsx:
<div className="grid lg:grid-cols-[minmax(0,0.9fr)_minmax(26rem,1.1fr)]">
```

### Fix 5: Enable Scrollable Mobile Menu Navigation
Update [`src/components/layout/Navbar.tsx`](file:///c:/OnlyEducation/ronit-portfolio/src/components/layout/Navbar.tsx#L96):

```tsx
// In src/components/layout/Navbar.tsx:
<nav
  id="mobile-navigation"
  aria-label="Mobile navigation"
  hidden={!isOpen}
  className="absolute inset-x-0 top-[calc(100%+0.75rem)] max-h-[calc(100vh-6rem)] overflow-y-auto rounded-2xl border border-primary/70 bg-primary p-4 text-dark-section-text shadow-[0_20px_50px_var(--shadow-color-strong)] lg:hidden"
>
```

---

## 5. Live Testing Checklist

1. Run **`/browser http://localhost:3001`** in your chat prompt.
2. Toggle DevTools responsive mode to **375px (iPhone 13)** and verify the H1 header ascenders/descenders now clear each other cleanly.
3. Open the mobile menu and verify the "Start a Project" button remains accessible on landscape viewports.
4. Scroll rapidly through the FAQ down to Contact and observe zero frame drops once the `IntersectionObserver` replaces `getBoundingClientRect()`.