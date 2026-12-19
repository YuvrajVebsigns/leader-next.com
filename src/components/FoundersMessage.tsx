'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { FaLinkedinIn } from 'react-icons/fa';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';

export default function FoundersMessage() {
  const sectionRef = useScrollAnimation<HTMLDivElement>({
    animationClass: 'animate-fade-in-up',
    initialTransform: 'translateY(32px)',
  });

  return (
    <section ref={sectionRef} className="founder-message-section">
      <div className="founder-message-container">
        <div className="founder-content">
          <span className="founder-eyebrow" data-mobile-scroll-reveal>
            Founder’s Message
          </span>

          {/* <h2 className="founder-title">
            Building connections in a <span>digital world.</span>
          </h2> */}

          <p className="founder-description" data-mobile-scroll-reveal>
            The future technology leaders are poised to revolutionize the business world like never
            before. With their visionary approach and deep understanding of the evolving technology
            landscape, they will be the architects of transformative change. Hand in hand with
            technologies like AI, IoT, Virtual reality, etc., they are all set to disrupt
            traditional business models and drive innovation across industries.
            <span className="founder-readmore-wrap">
              <Link href="/foundermessage" className="founder-readmore-btn">
                Read more
              </Link>
            </span>
          </p>

          {/* <div className="founder-quote">
            <Quote size={24} />
            <p>
              We innovate to build relationships that deliver exceptional results, every single
              time.
            </p>
          </div> */}

          <div className="founder-author" data-mobile-scroll-reveal>
            <div>
              <div className="founder-name-line">
                <h3>Anoop Mathur</h3>
                <a
                  href="https://www.linkedin.com/in/mathuranoop/"
                  className="founder-linkedin"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Anoop Mathur on LinkedIn"
                >
                  <FaLinkedinIn size={15} />
                </a>
              </div>
              <span className="founder-designation">Founder, CORE MEDIA</span>
            </div>

            {/* <Link href="/#contact-section" className="founder-btn">
              Partner With Us
              <ArrowUpRight size={18} />
            </Link> */}
            <Link href="/contact-us" className="founder-btn">
              <span>Partner With Us</span>
              <div className="founder-btn-icon">
                <ArrowUpRight size={22} />
              </div>
            </Link>
          </div>
        </div>

        <div className="founder-image-wrapper" data-mobile-scroll-reveal>
          <div className="founder-image-frame">
            <Image
              src="/assets/team/AnoopMathur.png"
              alt="Anoop Mathur - Founder"
              width={520}
              height={620}
              className="founder-image"
              priority
            />
          </div>

          {/* <div className="founder-experience-card">
            <strong>13+</strong>
            <span>Years of Impact</span>
          </div> */}
        </div>
      </div>
    </section>
  );
}
