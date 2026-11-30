import { ImageResponse } from 'next/og';
import { site } from '@/content/site';

export const alt = `${site.brand.name}: ${site.brand.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const runtime = 'edge';

export default function OpengraphImage() {
  const audiences = ['SaaS teams', 'Online stores', 'Local businesses & SAP B1'];
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          background: '#FAF9F6',
          color: '#14161A',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', fontSize: 40, fontWeight: 700 }}>
          <span>CodeBy</span>
          <span style={{ color: '#0E6B58' }}>Mamoon</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.08, letterSpacing: -1.5, maxWidth: 1000 }}>
            {site.hero.headline}
          </div>
          <div style={{ display: 'flex', gap: 16, marginTop: 36 }}>
            {audiences.map((a) => (
              <div
                key={a}
                style={{
                  display: 'flex',
                  padding: '10px 22px',
                  borderRadius: 999,
                  background: '#E4F1EC',
                  color: '#0A4A3D',
                  fontSize: 26,
                  fontWeight: 600,
                }}
              >
                {a}
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 26, color: '#555B63' }}>
          <span>codebymamoon.com</span>
          <span style={{ color: '#0E6B58', fontWeight: 600 }}>Book a 30-min call →</span>
        </div>
      </div>
    ),
    size,
  );
}
