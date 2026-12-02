'use client';
// Render a lightweight static Trefoil SVG matching frame 0 coordinates until post-load idle mounts the interactive Canvas 2D sculpture.
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

const HeroSculpture = dynamic(
  () => import('./HeroSculpture').then((m) => m.HeroSculpture),
  {
    ssr: false,
    loading: () => <HeroTrefoilPoster />,
  },
);

const EDGE_PATH =
  'M62.7 201.0L37.8 200.9M37.8 200.9L10.7 196.8M10.7 196.8L-18.7 186.6M-18.7 186.6L-49.2 167.1M-0.7 93.0L16.0 89.7M-49.2 167.1L-74.5 133.5M16.0 89.7L16.1 104.0M-74.5 133.5L-80.2 86.7M16.1 104.0L-11.4 117.1M-80.2 86.7L-61.5 45.8M-11.4 117.1L-47.9 112.9M-61.5 45.8L-40.0 23.2M-47.9 112.9L-79.8 96.3M-40.0 23.2L-30.3 12.0M-79.8 96.3L-106.1 73.7M-30.3 12.0L-35.2 4.3M-106.1 73.7L-128.7 48.1M-35.2 4.3L-54.2 -5.2M-128.7 48.1L-149.2 20.6M-54.2 -5.2L-85.1 -20.0M-149.2 20.6L-168.6 -8.5M-85.1 -20.0L-124.3 -42.1M-168.6 -8.5L-187.0 -39.2M-124.3 -42.1L-167.5 -71.8M-187.0 -39.2L-203.6 -71.1M-167.5 -71.8L-209.4 -107.8M-203.6 -71.1L-217.1 -103.5M-209.4 -107.8L-245.6 -147.9M-217.1 -103.5L-225.9 -135.1M-245.6 -147.9L-272.3 -188.8M-225.9 -135.1L-228.9 -164.4M-272.3 -188.8L-287.2 -227.0M-228.9 -164.4L-225.2 -189.7M-287.2 -227.0L-289.7 -259.5M-225.2 -189.7L-215.0 -209.8M-289.7 -259.5L-280.5 -284.1M-215.0 -209.8L-198.8 -223.7M-280.5 -284.1L-261.4 -299.4M94.1 21.3L119.7 10.8M119.7 10.8L151.7 12.5M151.7 12.5L183.9 27.0M181.1 57.4L183.8 82.3M183.9 27.0L211.7 53.6M183.8 82.3L184.0 106.7M211.7 53.6L231.4 90.3M184.0 106.7L181.2 131.8M231.4 90.3L240.1 134.6M181.2 131.8L174.3 157.8M240.1 134.6L236.0 183.4M174.3 157.8L161.9 184.5M236.0 183.4L217.8 233.2M161.9 184.5L143.0 210.9M217.8 233.2L185.2 280.5M143.0 210.9L116.9 235.4M185.2 280.5L139.1 321.7M116.9 235.4L83.6 255.9M139.1 321.7L81.3 353.4M83.6 255.9L44.1 270.5M81.3 353.4L15.1 372.8M44.1 270.5L0.2 277.6M15.1 372.8L-55.6 378.1M0.2 277.6L-45.7 276.2M-55.6 378.1L-125.7 368.8M-45.7 276.2L-90.7 266.1M-125.7 368.8L-190.3 345.8M-90.7 266.1L-132.1 247.9M-190.3 345.8L-245.1 311.5M-132.1 247.9L-167.7 223.1M-245.1 311.5L-286.7 269.2M-167.7 223.1L-196.0 193.5M-286.7 269.2L-313.3 222.8M-196.0 193.5L-216.3 161.1M-313.3 222.8L-324.5 176.0M-216.3 161.1L-228.8 127.7M-324.5 176.0L-321.2 132.0M-228.8 127.7L-234.4 94.6M-321.2 132.0L-305.4 93.3M-234.4 94.6L-234.3 62.8M-234.3 62.8L-229.9 32.6M-229.9 32.6L-222.3 4.0M-222.3 4.0L-212.0 -23.1M-212.0 -23.1L-198.8 -48.4M-198.8 -48.4L-182.0 -71.4M-90.0 -17.7L-83.4 -42.8M-83.4 -42.8L-87.2 -85.8M-87.2 -85.8L-84.1 -130.2M-84.1 -130.2L-67.0 -159.1M-67.0 -159.1L-42.8 -175.7M2.0 -96.7L16.5 -121.6M16.5 -121.6L30.8 -154.1M30.8 -154.1L48.3 -188.1M48.3 -188.1L70.5 -218.3M70.5 -218.3L97.3 -240.7M97.3 -240.7L127.7 -252.8';

const INNER_PATH =
  'M-17.4 148.2L-24.4 129.2M-24.4 129.2L-28.9 111.4M-28.9 111.4L-32.5 95.3M-32.5 95.3L-36.9 80.8M16.1 104.0L-80.2 86.7M-36.9 80.8L-43.9 67.2M-43.9 67.2L-54.8 53.8M-54.8 53.8L-70.7 39.1M-70.7 39.1L-91.9 21.8M-106.1 73.7L-35.2 4.3M-91.9 21.8L-117.8 0.7M-117.8 0.7L-147.1 -24.8M-147.1 -24.8L-177.5 -55.0M-177.5 -55.0L-206.4 -88.9M-187.0 -39.2L-167.5 -71.8M-206.4 -88.9L-230.8 -125.0M-230.8 -125.0L-248.4 -161.1M-248.4 -161.1L-257.3 -194.9M-257.3 -194.9L-256.9 -223.9M-228.9 -164.4L-287.2 -227.0M-256.9 -223.9L-247.4 -246.5M-247.4 -246.5L-229.9 -261.4M148.1 21.1L166.8 35.5M166.8 35.5L183.9 55.3M151.7 12.5L181.1 57.4M183.9 55.3L197.5 80.8M197.5 80.8L205.7 111.5M205.7 111.5L206.4 146.5M206.4 146.5L198.0 184.0M240.1 134.6L174.3 157.8M198.0 184.0L179.5 221.8M179.5 221.8L150.2 257.4M150.2 257.4L110.6 287.9M110.6 287.9L62.2 310.9M139.1 321.7L83.6 255.9M62.2 310.9L7.4 324.0M7.4 324.0L-50.5 325.9M-50.5 325.9L-107.8 316.3M-107.8 316.3L-160.7 295.9M-125.7 368.8L-90.7 266.1M-160.7 295.9L-205.9 266.7M-205.9 266.7L-241.0 231.1M-241.0 231.1L-264.8 192.0M-264.8 192.0L-277.0 152.0M-313.3 222.8L-216.3 161.1M-277.0 152.0L-278.5 113.6M-278.5 113.6L-270.7 78.4M-270.7 78.4L-255.5 47.5M-255.5 47.5L-235.0 21.2M-279.7 61.6L-229.9 32.6M-50.7 -108.1L-32.4 -127.8M-32.4 -127.8L-13.6 -149.0M-13.6 -149.0L6.6 -170.4M6.6 -170.4L28.8 -190.4M-16.5 -185.9L30.8 -154.1M28.8 -190.4L53.5 -207.0';

function HeroTrefoilPoster() {
  return (
    <svg
      className="hero__sculpt"
      viewBox="-500 -500 1000 1000"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      fill="none"
      vectorEffect="non-scaling-stroke"
    >
      <path d={INNER_PATH} stroke="rgba(243,243,236,0.10)" strokeWidth="1" />
      <path d={EDGE_PATH} stroke="rgba(243,243,236,0.22)" strokeWidth="1" />
    </svg>
  );
}

export function HeroSculptureLazy() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let scheduled = false;
    let rafId = 0;
    let idleId = 0;
    let timerId = 0;

    const scheduleMount = () => {
      if (cancelled || scheduled) return;
      scheduled = true;
      window.clearTimeout(timerId);
      rafId = window.requestAnimationFrame(() => {
        if (cancelled) return;
        if (typeof window.requestIdleCallback === 'function') {
          idleId = window.requestIdleCallback(() => {
            if (!cancelled) setReady(true);
          }, { timeout: 1400 });
        } else {
          timerId = window.setTimeout(() => {
            if (!cancelled) setReady(true);
          }, 80);
        }
      });
    };

    if (document.readyState === 'complete') {
      scheduleMount();
    } else {
      window.addEventListener('load', scheduleMount, { once: true });
      timerId = window.setTimeout(scheduleMount, 900);
    }

    return () => {
      cancelled = true;
      window.removeEventListener('load', scheduleMount);
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      if (idleId && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
    };
  }, []);

  if (!ready) {
    return <HeroTrefoilPoster />;
  }

  return <HeroSculpture />;
}
