import type { Metadata } from 'next';
import { Eyebrow, Icon } from '@/components/ui';
import { ContactForm } from '@/components/interactive';
import { getSettings } from '@/lib/data';

export const metadata: Metadata = { title: 'Contact', description: 'Tell Gecko Solutions what you are building.' };

export default async function Contact() {
  const s = await getSettings();
  return (
    <section className="contact">
      <div className="contact__band" aria-hidden="true"><div className="dots" /></div>
      <div className="contact__grid">
        <div className="contact__intro">
          <Eyebrow onBrand>Contact</Eyebrow>
          <h1 className="contact__title">Tell us what you are building.</h1>
          <p className="lede" style={{ color: 'var(--text-on-brand-muted)', maxWidth: 460 }}>Share a few lines about the project and the team you need. A real person reads every brief and comes back to set up a first call.</p>
          <div className="contact__details">
            <div className="contact__detail">
              <span className="icon-tile"><Icon name="mail" size={22} /></span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><span className="mono-label">Email</span>{s.contactEmail ? <a href={`mailto:${s.contactEmail}`} style={{ fontSize: 17, fontWeight: 500, color: 'inherit' }}>{s.contactEmail}</a> : <span style={{ fontSize: 17, fontWeight: 500 }}>[hello@your-domain]</span>}</div>
            </div>
            <div className="contact__detail">
              <span className="icon-tile"><Icon name="layers" size={22} /></span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><span className="mono-label">Where we are</span><span style={{ fontSize: 17, fontWeight: 500 }}>UAE · Egypt</span><span className="small" style={{ fontSize: 14 }}>Working with clients across the GCC</span></div>
            </div>
            {s.phone && (
              <div className="contact__detail">
                <span className="icon-tile"><Icon name="arrowUpRight" size={22} /></span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><span className="mono-label">Phone</span><a href={`tel:${s.phone.replace(/\s/g, '')}`} style={{ fontSize: 17, fontWeight: 500, color: 'inherit' }}>{s.phone}</a></div>
              </div>
            )}
          </div>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
