import { site } from '@/content/site';
import { Header } from '@/components/sections/Header';
import { Footer } from '@/components/sections/Footer';
import { Motion } from '@/components/fx/Motion';
import { Tracker } from '@/components/fx/Tracker';

/** Boot preloader: pure CSS, only visible when the head script sets html[data-boot]. Decorative. */
function Boot() {
  return (
    <div id="boot" aria-hidden="true" className="fixed inset-0 z-[80] items-center justify-center bg-bg">
      <div className="w-[min(92vw,520px)] font-mono text-[13px] leading-7 text-soft">
        {site.system.bootLines.map((line, i) => (
          <p key={line} className="boot-line" style={{ ['--i' as string]: i }}>
            <span className="text-red">&gt;</span> {line}
          </p>
        ))}
        <div className="mt-5 flex items-center gap-4">
          <div className="h-px flex-1 bg-line">
            <div className="boot-bar h-px bg-red" />
          </div>
          <span className="boot-pct w-12 text-right text-fg" />
        </div>
      </div>
    </div>
  );
}

/** SVG colour-channel filters used by the case-study RGB-split hover. */
function FxFilters() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <filter id="fx-red">
        <feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" />
      </filter>
      <filter id="fx-cyan">
        <feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" />
      </filter>
    </svg>
  );
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="noise">
      <Boot />
      <FxFilters />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[95] focus:bg-red focus:px-4 focus:py-2 focus:font-mono focus:text-sm focus:text-bg"
      >
        Skip to content
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <Motion />
      <Tracker />
    </div>
  );
}
