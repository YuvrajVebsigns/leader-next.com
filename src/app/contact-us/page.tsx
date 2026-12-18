import type { Metadata } from 'next';
import Image from 'next/image';
import ContactCards from '@/components/ContactCards';
import ContactSection from '@/components/ContactSection';

export const metadata: Metadata = {
  title: 'Contact Us | LeaderNext',
  description: 'Contact CORE Media Group for LeaderNext partnership and general enquiries.',
};

export default function ContactUsPage() {
  return (
    <main className="contact-info-page">
      <h1 className="sr-only">Contact Us</h1>
      <div className="contact-page-banner">
        <Image
          src="/assets/contact/contact-banner.png"
          alt=""
          fill
          priority
          sizes="(max-width: 700px) 100vw, 100vw"
          className="contact-page-banner-image"
        />
      </div>

      <ContactCards />
      <ContactSection />
    </main>
  );
}
