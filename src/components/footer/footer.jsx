import "./footer.css";

const QUICK_LINKS = [
  { label: "Collection", href: "#collection" },
  { label: "Carousel", href: "#project-carousel" },
  { label: "Bestsellers", href: "#bestsellers-hover" },
  { label: "Stores", href: "#stores" },
  { label: "Team", href: "#team" },
  { label: "Contact", href: "#contact" },
];

const CONTACT_LINES = [
  {
    label: "General",
    value: "sujithulule4@gmail.com",
    href: "mailto:sujithulule4@gmail.com",
  },
  {
    label: "Business",
    value: "sujithulule4@gmail.com",
    href: "mailto:sujithulule4@gmail.com",
  },
  { label: "Phone", value: "+918766680709", href: "tel:+918766680709" },
  { label: "Address", value: "19 Great Street", href: "#contact" },
];

const SOCIAL_LINKS = [
  {
    label: "Instagram",
    value: "@_sujit.something_",
    href: "https://www.instagram.com/_sujit.something_/",
  },
  {
    label: "LinkedIn",
    value: "My LinkedIN",
    href: "https://www.linkedin.com/in/sujithulule/",
  },
  {
    label: "Github",
    value: "Beyonder016",
    href: "https://github.com/Beyonder016",
  },
  { label: "X", value: "@Deadspace", href: "https://x.com" },
];

export default function Footer() {
  return (
    <footer className="site-footer" id="footer">
      <div className="site-footer-frame">
        <div className="site-footer-topbar">
          <div className="site-footer-brand">
            <div className="site-footer-stamp">ACHILLES x ATHENA</div>
            <div>
              <p className="site-footer-kicker">COLLECTION INDEX</p>
              <h2>LAST DROP</h2>
            </div>
          </div>
          <p className="site-footer-copy">
            Curated spirits, timeless blends, and crafted experiences — brought
            together in one refined closing note.
          </p>
        </div>

        <div className="site-footer-grid">
          <section className="site-footer-card">
            <p className="site-footer-label">Quick Links</p>
            <div className="site-footer-list">
              {QUICK_LINKS.map((link) => (
                <a key={link.href} href={link.href}>
                  <span>{link.label}</span>
                  <span>Jump</span>
                </a>
              ))}
            </div>
          </section>

          <section className="site-footer-card">
            <p className="site-footer-label">Contact</p>
            <div className="site-footer-list">
              {CONTACT_LINES.map((item) => (
                <a key={item.label} href={item.href}>
                  <span>{item.label}</span>
                  <span>{item.value}</span>
                </a>
              ))}
            </div>
          </section>

          <section className="site-footer-card">
            <p className="site-footer-label">Social Media</p>
            <div className="site-footer-list">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>{item.label}</span>
                  <span>{item.value}</span>
                </a>
              ))}
            </div>
          </section>

          <section className="site-footer-card site-footer-card-status">
            <p className="site-footer-label">RESERVE STATUS</p>
            <div className="site-footer-status-row">
              <span className="site-footer-dot" />
              <span>OPEN FOR PRIVATE RESERVE ORDERS</span>
            </div>
            <div className="site-footer-meta">
              <p>DROP: Seasonal mythic collections</p>
              <p>Format: Wine • Cocktail • Spirit</p>
              <p>AVAILABILITY: Limited release only</p>
            </div>
          </section>
        </div>

        <div className="site-footer-bottom">
          <p>2026 ACHILLES x ATHENA</p>
          <p>Crafted for gods. Poured for those who rise.</p>
        </div>
      </div>
    </footer>
  );
}
