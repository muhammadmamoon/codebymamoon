import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import { site } from '@/content/site';
import './globals.css';

const display = Space_Grotesk({ subsets: ['latin'], weight: ['500', '700'], variable: '--font-display', display: 'swap' });
// Body + mono use display: optional: preloaded, so normally ready for first paint; if not, the size-matched fallback
// stays and there is no second full-page relayout on slow phones. Headings keep swap (few elements to re-lay out).
const text = Inter({ subsets: ['latin'], variable: '--font-text', display: 'optional' });
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono', display: 'optional' });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.seo.title, template: `%s | ${site.brand.name}` },
  description: site.seo.description,
  applicationName: site.brand.name,
  authors: [{ name: site.brand.founder, url: site.url }],
  creator: site.brand.founder,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: site.url,
    siteName: site.brand.name,
    title: site.seo.title,
    description: site.seo.description,
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/opengraph-image'],
    title: site.seo.title,
    description: site.seo.description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#0A0A0B',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
};

/**
 * Runs before first paint. Picks the rendering mode so CSS can style the right experience with no flash:
 *   full = width ≥ 768, > 4 CPU cores, no reduced-motion   →  WebGL, GSAP, Lenis, cursor, boot screen
 *   lite = everything else                                    →  poster + simple fades
 * `?fx=full|lite` overrides it (for testing). The boot screen shows once per session on the home page.
 */
const modeScript = `(function(){try{var d=document.documentElement;d.classList.add('js');
var q=new URLSearchParams(location.search).get('fx');
var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
var full=!rm&&innerWidth>=768&&(navigator.hardwareConcurrency||8)>4;
if(q==='full'||q==='lite')full=q==='full';
d.setAttribute('data-fx',full?'full':'lite');
if(full&&location.pathname==='/'&&q!=='full'&&!sessionStorage.getItem('cbm_boot')){sessionStorage.setItem('cbm_boot','1');d.setAttribute('data-boot','');setTimeout(function(){d.removeAttribute('data-boot')},1400);}
}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: modeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
