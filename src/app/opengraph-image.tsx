import { ImageResponse } from 'next/og';
import { site } from '@/content/site';

export const alt = `${site.brand.name}: ${site.brand.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const runtime = 'edge';

const corner = (pos: Record<string, number>) => ({
  position: 'absolute' as const,
  width: 22,
  height: 22,
  borderColor: '#FF2D2D',
  borderStyle: 'solid' as const,
  borderWidth: 0,
  ...pos,
});

export default function OpengraphImage() {
  const audiences = ['SaaS teams', 'Online stores', 'Local business & SAP B1'];
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: '#0A0A0B',
          backgroundImage:
            'radial-gradient(circle at 82% 40%, rgba(255,45,45,0.22), transparent 45%), linear-gradient(to right, rgba(38,38,44,0.6) 1px, transparent 1px), linear-gradient(to bottom, rgba(38,38,44,0.6) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 64px 64px, 64px 64px',
          color: '#EDEDED',
          fontFamily: 'sans-serif',
          position: 'relative',
        }}
      >
        <div style={{ ...corner({ top: 28, left: 28 }), borderTopWidth: 2, borderLeftWidth: 2 }} />
        <div style={{ ...corner({ top: 28, right: 28 }), borderTopWidth: 2, borderRightWidth: 2 }} />
        <div style={{ ...corner({ bottom: 28, left: 28 }), borderBottomWidth: 2, borderLeftWidth: 2 }} />
        <div style={{ ...corner({ bottom: 28, right: 28 }), borderBottomWidth: 2, borderRightWidth: 2 }} />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', fontSize: 36, fontWeight: 700 }}>
            <span>CodeBy</span>
            <span style={{ color: '#FF2D2D' }}>Mamoon</span>
          </div>
          <div style={{ display: 'flex', fontSize: 18, letterSpacing: 4, color: '#8B8B94' }}>STATUS: {site.system.status}</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 70, fontWeight: 700, lineHeight: 1.02, letterSpacing: -2, maxWidth: 980 }}>{site.hero.headline}</div>
          <div style={{ display: 'flex', gap: 14, marginTop: 34 }}>
            {audiences.map((a) => (
              <div key={a} style={{ display: 'flex', padding: '8px 18px', border: '1px solid #26262C', color: '#A6A6AE', fontSize: 22, letterSpacing: 2 }}>
                {a.toUpperCase()}
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 24 }}>
          <span style={{ color: '#8B8B94' }}>codebymamoon.com</span>
          <span style={{ display: 'flex', background: '#FF2D2D', color: '#0A0A0B', padding: '10px 22px', letterSpacing: 2 }}>BOOK A 30-MIN CALL →</span>
        </div>
      </div>
    ),
    size,
  );
}
