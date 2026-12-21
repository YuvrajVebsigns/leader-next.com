import { Handshake, Mail, Phone } from 'lucide-react';

const gmailComposeUrl = (email: string) =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`;

export default function ContactCards() {
  return (
    <section className="contact-cards-contactSection" aria-label="Contact information">
      <div className="contact-cards-cards">
        <article className={`contact-cards-card contact-cards-partnershipCard`}>
          <div className="contact-cards-cardHeading">
            <span className="contact-cards-icon" aria-hidden="true">
              <Handshake size={22} />
            </span>
            <h2>For Partnership Opportunities Contact</h2>
          </div>

          <div className="contact-cards-people">
            <div className="contact-cards-person">
              <h3>Sudhir Kamath</h3>
              <a
                href={gmailComposeUrl('sudhir@core-mediagroup.com')}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Mail size={15} aria-hidden="true" />
                <span>sudhir@core-mediagroup.com</span>
              </a>
            </div>

            <div className="contact-cards-person">
              <h3>Raghavendra BN</h3>
              <a href="tel:+919619335656">
                <Phone size={15} aria-hidden="true" />
                <span>+91 96193 35656</span>
              </a>
              <a
                href={gmailComposeUrl('raghavendra.bn@core-mediagroup.com')}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Mail size={15} aria-hidden="true" />
                <span>raghavendra.bn@core-mediagroup.com</span>
              </a>
            </div>

            <div className="contact-cards-person">
              <h3>Sadanand Manda</h3>
              <a href="tel:+917506035537">
                <Phone size={15} aria-hidden="true" />
                <span>+91 75060 35537</span>
              </a>
              <a
                href={gmailComposeUrl('sadanand.manda@core-mediagroup.com')}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Mail size={15} aria-hidden="true" />
                <span>sadanand.manda@core-mediagroup.com</span>
              </a>
            </div>
          </div>
        </article>

        {/* <article className={`contact-cards-card contact-cards-salesCard`}>
          <div className="contact-cards-cardHeading">
            <span className="contact-cards-icon" aria-hidden="true">
              <Mail size={22} />
            </span>
            <h2>For Sales Enquiries</h2>
          </div>

          <a
            className="contact-cards-salesLink"
            href={gmailComposeUrl('sales@core-mediagroup.com')}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>sales@core-mediagroup.com</span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>

          <div className="contact-cards-generalEnquiries">
            <h2>For General Enquiries</h2>
            <a
              className="contact-cards-salesLink"
              href={gmailComposeUrl('contact@core-mediagroup.com')}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>contact@core-mediagroup.com</span>
              <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
        </article> */}
      </div>
    </section>
  );
}
