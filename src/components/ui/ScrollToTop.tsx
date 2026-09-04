"use client";

import { useEffect, useRef } from "react";

export function ScrollToTop() {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const progressRef = useRef<SVGCircleElement>(null);
  const lastScrollYRef = useRef(0);
  const animationFrameRef = useRef<number | null>(null);
  const launchTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const currentButton = buttonRef.current;
    const currentProgressCircle = progressRef.current;

    if (!currentButton || !currentProgressCircle) return;

    const button: HTMLButtonElement = currentButton;
    const progressCircle: SVGCircleElement = currentProgressCircle;

    function update() {
      animationFrameRef.current = null;

      const scrollTop = Math.max(window.scrollY, 0);
      const documentHeight = Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight,
      );
      const scrollableDistance = Math.max(
        documentHeight - window.innerHeight,
        1,
      );
      const progress = Math.min(Math.max(scrollTop / scrollableDistance, 0), 1);
      const revealPoint = Math.min(
        600,
        Math.max(450, scrollableDistance * 0.08),
      );
      const movement = scrollTop - lastScrollYRef.current;
      const avoidControl = document.querySelector<HTMLElement>(
        "[data-scroll-top-avoid]",
      );
      const avoidBounds = avoidControl?.getBoundingClientRect();
      const overlapsControl = Boolean(
        avoidBounds &&
          avoidBounds.bottom > window.innerHeight - 96 &&
          avoidBounds.top < window.innerHeight - 8,
      );
      const isVisible = scrollTop >= revealPoint;
      const isInteractive = isVisible && !overlapsControl;

      progressCircle.setAttribute(
        "stroke-dashoffset",
        String(1 - progress),
      );
      button.dataset.visible = String(isVisible);
      button.dataset.nearBottom = String(progress >= 0.95);
      button.dataset.avoid = String(overlapsControl);
      button.tabIndex = isInteractive ? 0 : -1;
      button.setAttribute("aria-hidden", String(!isInteractive));

      if (Math.abs(movement) > 2) {
        button.dataset.direction = movement < 0 ? "up" : "down";
      }

      lastScrollYRef.current = scrollTop;
    }

    function scheduleUpdate() {
      if (animationFrameRef.current !== null) return;
      animationFrameRef.current = window.requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (animationFrameRef.current !== null) {
        window.cancelAnimationFrame(animationFrameRef.current);
      }
      if (launchTimerRef.current !== null) {
        window.clearTimeout(launchTimerRef.current);
      }
    };
  }, []);

  function handleClick() {
    const button = buttonRef.current;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (button && !reducedMotion) {
      button.dataset.launch = "true";
      if (launchTimerRef.current !== null) {
        window.clearTimeout(launchTimerRef.current);
      }
      launchTimerRef.current = window.setTimeout(() => {
        delete button.dataset.launch;
      }, 380);
    }

    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  }

  return (
    <button
      ref={buttonRef}
      type="button"
      aria-label="Back to top"
      aria-hidden="true"
      tabIndex={-1}
      onClick={handleClick}
      data-direction="up"
      data-visible="false"
      data-near-bottom="false"
      data-avoid="false"
      className="scroll-buddy fixed z-40 size-14 rounded-full text-dark-section-text opacity-0 shadow-[0_12px_32px_var(--shadow-color-strong)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus sm:size-16"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 64 64"
        className="absolute inset-0 size-full -rotate-90 overflow-visible"
      >
        <circle
          cx="32"
          cy="32"
          r="28"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.2"
          strokeWidth="3"
        />
        <circle
          ref={progressRef}
          cx="32"
          cy="32"
          r="28"
          pathLength="1"
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray="1"
          strokeDashoffset="1"
          className="scroll-buddy__progress"
        />
      </svg>

      <span
        aria-hidden="true"
        className="scroll-buddy__inner absolute inset-[0.375rem] flex items-center justify-center rounded-full border border-dark-section-text/10 bg-primary sm:inset-[0.4375rem]"
      >
        <svg
          viewBox="0 0 32 32"
          className="scroll-buddy__character size-8 sm:size-9"
        >
          <rect
            x="4.5"
            y="5.5"
            width="23"
            height="21"
            rx="4"
            fill="var(--color-dark-section-text)"
          />
          <path d="M5 11h22" stroke="var(--color-primary)" strokeWidth="1.4" />
          <circle cx="8" cy="8.3" r="1" fill="var(--color-accent)" />
          <circle cx="11" cy="8.3" r="1" fill="var(--color-primary-soft)" />
          <g className="scroll-buddy__eyes" fill="var(--color-primary)">
            <circle cx="11.5" cy="15.5" r="1.4" />
            <circle cx="20.5" cy="15.5" r="1.4" />
          </g>
          <path
            d="M12.5 19.5c1.8 1.5 5.2 1.5 7 0"
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <g className="scroll-buddy__arrow" fill="none" stroke="var(--color-primary)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5">
            <path d="M16 24v-4.5M13.8 21.5 16 19.3l2.2 2.2" />
          </g>
        </svg>
      </span>

      <span aria-hidden="true" className="scroll-buddy__sparkle scroll-buddy__sparkle--left">
        ✦
      </span>
      <span aria-hidden="true" className="scroll-buddy__sparkle scroll-buddy__sparkle--right">
        ✦
      </span>
    </button>
  );
}
