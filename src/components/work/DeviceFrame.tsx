// RONIT — Concept D · Desktop browser + mobile phone preview frame (server component).
// Uses next/image with `fill`; .scard__view and .scard__phone handle positioning and hover-scroll transitions.
import Image from 'next/image';

export interface DeviceFrameProps {
  title: string;
  domain: string;
  scroll: string | null;
  mobile: string | null;
  scrollAlt?: string;
  mobileAlt?: string;
}

export function DeviceFrame({
  title,
  domain,
  scroll,
  mobile,
  scrollAlt,
  mobileAlt,
}: DeviceFrameProps) {
  return (
    <div className="scard__media">
      <div className="scard__browser">
        <div className="scard__bar">
          <span className="browser__dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="scard__url">{domain}</span>
        </div>
        <div className="scard__view">
          {scroll ? (
            <Image
              className="scrolls"
              src={scroll}
              alt={scrollAlt ?? `${title} desktop website preview`}
              fill
              sizes="(min-width: 1100px) 46vw, (min-width: 700px) 66vw, 66vw"
            />
          ) : (
            <div className="ph">
              <span className="label">Screenshot pending</span>
              <strong>{title}</strong>
              <span className="label">Desktop capture · 1440 × 900</span>
            </div>
          )}
        </div>
      </div>
      <div className="scard__phone">
        {mobile ? (
          <Image
            src={mobile}
            alt={mobileAlt ?? `${title} mobile website preview`}
            fill
            sizes="(min-width: 1100px) 240px, (min-width: 700px) 22vw, 108px"
          />
        ) : (
          <div className="ph">
            <span className="label">Pending</span>
            <span className="label">390 × 844</span>
          </div>
        )}
      </div>
      {scroll ? (
        <span className="scard__hint" aria-hidden="true">
          Hover to scroll the live capture
        </span>
      ) : null}
    </div>
  );
}
