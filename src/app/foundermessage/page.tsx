'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { FaLinkedinIn } from 'react-icons/fa';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';

export default function FoundersMessage() {
  const sectionRef = useScrollAnimation<HTMLDivElement>({
    animationClass: 'animate-fade-in-up',
    initialTransform: 'translateY(32px)',
  });

  return (
    <section ref={sectionRef} className="founder-message-section founder-message-detail">
      <div className="founder-message-container">
        <div className="founder-content">
          <div className="founder-detail-header">
            <h1 className="founder-eyebrow">Founder’s Message</h1>
            <Link href="/" className="backbutton" aria-label="Back to Home">
              <div className="backbutton-icon" aria-hidden="true">
                <ArrowLeft size={18} />
              </div>
              <span>Back</span>
            </Link>
          </div>

          {/* <h2 className="founder-title">
            Building connections in a <span>digital world.</span>
          </h2> */}

          <div className="founder-image-wrapper">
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
          </div>

          <p className="founder-description">
            The future technology leaders are poised to revolutionize the business world like never
            before. With their visionary approach and deep understanding of the evolving technology
            landscape, they will be the architects of transformative change. Hand in hand with
            technologies like AI, IoT, Virtual reality, etc., they are all set to disrupt
            traditional business models and drive innovation across industries.
          </p>
          <p className="founder-description">
            By identifying and nurturing these talents early on, organisations have the opportunity
            to offer a spiral growth to these potential leaders ensuring a seamless succession
            planning and transition into CXO positions, thereby fostering continuity and stability.
            Additionally, I believe that encouraging these future leaders will imbibe a culture of
            innovation and adaptability, positioning businesses for sustained growth in the
            long-term.
          </p>
          <p className="founder-description">
            Keeping this spirit of growth in mind, we are thrilled to announce the 4th season of
            LeaderNext 2026 – Rising Leaders of the ICT Sector to be held on 15th May 2026, Mumbai.
          </p>
          <p className="founder-description">
            As an innovative platform designed to accelerate the professional growth of senior IT &
            digital executives, LeaderNext empowers them with the knowledge and insights of top CXO
            leaders from various industries. This one-of-a-kind platform goes beyond traditional
            boundaries, offering exposure to aspiring technology executives through interactive
            workshops, engaging discussions, and immersive learning experiences.
          </p>
          <p className="founder-description">
            Together, let’s embrace the challenges and opportunities that lie ahead, as we lay the
            foundation for a future where innovation and excellence coincide to deliver business
            growth.
          </p>
          <p className="founder-description">
            I look forward to YOUR participation and presence at LeaderNext 2026 – Rising Leaders of
            the ICT Sector.
          </p>

          {/* <div className="founder-readmore-wrap">
            <Link href="/foundermessage" className="founder-readmore-btn">
              Read more
            </Link>
          </div> */}

          {/* <div className="founder-quote">
            <Quote size={24} />
            <p>
              We innovate to build relationships that deliver exceptional results, every single
              time.
            </p>
          </div> */}

          <div className="founder-author">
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

            <Link href="/contact-us" className="founder-btn">
              <span>Partner With Us</span>
              <div className="founder-btn-icon">
                <ArrowUpRight size={22} />
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
