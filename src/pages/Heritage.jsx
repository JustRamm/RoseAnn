import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';

const Heritage = () => {
  useEffect(() => {
    document.title = "Irine Rose & The Genesis of Roseann | Atelier Heritage";
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute(
        "content", 
        "Discover the founding story of Roseann Atelier by Irine Rose. An independent women-led luxury jewelry house born from childhood memories, family support, and architectural sculpture."
      );
    }
  }, []);

  return (
    <div className="heritage-page animate-fade">
      <div className="bespoke-grid-bg"></div>

      {/* Section 1: Hero Header */}
      <section className="heritage-hero">
        <div className="hero-content">
          <div className="archive-badge">ATELIER ARCHIVE • FOUNDER & GENESIS • EST. MMXXVI</div>
          <h1 className="hero-title">The Architecture of Adornment</h1>
          <p className="hero-desc">
            Where the soaring geometry of gothic cathedrals meets the intimate soul of wearable art. 
            Conceived by <strong>Irine Rose</strong> as an independent, women-led atelier to liberate fine jewelry from 
            commercial repetition and sculpt timeless heirlooms of personal character.
          </p>
        </div>
      </section>

      {/* Section 2: Expansive Editorial Spread (Portrait + Irine's Missive) */}
      <section className="editorial-section">
        <div className="editorial-spread">
          
          {/* Left Column: Portrait of Irine */}
          <div className="portrait-container">
            <div className="portrait-frame">
              <img 
                src="/home/craftsman.png" 
                alt="Irine Rose at the Roseann Atelier studio" 
                className="portrait-img" 
              />
              <div className="portrait-gradient"></div>
              <div className="portrait-badge">
                <span className="badge-role">FOUNDER & CREATIVE DIRECTOR</span>
                <span className="badge-title">Irine Rose</span>
                <span className="badge-sub">Atelier Studio • Haute Joaillerie</span>
              </div>
            </div>
            <div className="portrait-caption">
              <span>Roseann Atelier • Master Goldsmithing & Structural Fine Jewelry</span>
            </div>
          </div>

          {/* Right Column: A Letter from Irine Rose */}
          <div className="missive-card">
            {/* Atelier Rose Rosette Seal Stamp using brand/O.png */}
            <div className="missive-seal-badge" title="Roseann Atelier Seal">
              <img src="/brand/O.png" alt="Roseann Rose Monogram" className="seal-emblem-img" />
            </div>

            <div className="missive-header">
              <span className="missive-tag">ATELIER ARCHIVE • FOUNDER'S MISSIVE NO. 01</span>
              <h2 className="missive-title">A Letter from Irine Rose</h2>
              <span className="missive-role">Founder & Creative Director</span>
            </div>

            <div className="missive-body">
              <p className="missive-lead">
                Some remember childhood by the songs on the radio or dog-eared books on their shelves. 
                I remember mine by the reassuring weight of gold and the quiet, sacred glimmer of showroom trays.
              </p>

              <p>
                Whenever my parents went to shop for jewelry, I was there—holding their hands, my eyes wide under 
                the warm glow of chandeliers. To a young girl, those vitrines were treasure troves of wonder. 
                I was captivated by the ancient alchemy of precious metals, the glint of diamonds, and the way a single 
                faceted gemstone could arrest the light.
              </p>

              <p>
                Yet, as I grew older, wonder gave way to monotony. 
                Walking into those same showrooms as a grown woman, all I could see was repetition: tray after velvet tray 
                filled with the exact same silhouettes—commercial, predictable, and devoid of soul. 
                Fine jewelry had been reduced to a mere bullion trade, stripping away personal identity.
              </p>

              <div className="missive-pullquote">
                “Jewelry is not merely a cold piece of stone set in metal. Jewelry is sculpture. 
                It is an intimate language of elegance, character, and poise—the armor a woman wears when she meets the world.”
              </div>

              <p>
                When I searched for pieces sculpted with gothic depth and architectural courage, I found only 
                two extremes: identical mass-market trinkets, or astronomical Parisian prices that gatekept bespoke 
                craftsmanship from the world.
              </p>

              <p>
                <strong>Roseann</strong> was born from that very necessity.
              </p>

              <p>
                With the foundational belief and loving encouragement of my family, I established this independent, 
                women-led atelier. Here, the soaring geometry of gothic architecture meets master goldsmithing—bespoke, 
                authentic, and created without compromise.
              </p>
            </div>

            <div className="missive-signoff">
              <div className="signoff-note">Yours in craft and devotion,</div>
              <div className="founder-signature-text">Irine Rose</div>
              <div className="founder-signature-meta">
                <strong>Irine Rose</strong>
                <span>Founder & Creative Director, Roseann Atelier</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Section 3: Irine's Bespoke Invitation */}
      <section className="invitation-section">
        <div className="invitation-container">
          <div className="overline" style={{ color: '#c5a059', letterSpacing: '0.22em' }}>
            PRIVATE ATELIER COMMISSIONS
          </div>
          <h2 className="invitation-title">“Tell Me Your Story, and We Will Sculpt It into Metal.”</h2>
          <p className="invitation-desc">
            Whether you seek a bespoke engagement solitaire, an architectural signet, or a gothic heirloom 
            that reflects your singular spirit, Irine Rose and our master goldsmiths welcome your private consultation.
          </p>

          <div className="invitation-actions">
            <Link to="/bespoke" className="btn-atelier">
              EXPLORE BESPOKE COMMISSIONS
            </Link>
            <a 
              href="https://wa.me/919947337800?text=Hello%20Irine%2C%20I%20would%20like%20to%20consult%20with%20you%20on%20a%20custom%20bespoke%20creation%20at%20Roseann%20Atelier." 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn-whatsapp-concierge"
            >
              <i className="ph ph-whatsapp-logo" style={{ fontSize: '1.2rem' }}></i>
              CONSULT WITH IRINE ON WHATSAPP
            </a>
          </div>
        </div>
      </section>

      <Footer />

      <style>{`
        .heritage-page {
          background-color: #faf9f6;
          color: #1a1a1a;
          position: relative;
          overflow-x: hidden;
        }

        .bespoke-grid-bg {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background-image: 
            linear-gradient(rgba(140, 98, 57, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(140, 98, 57, 0.03) 1px, transparent 1px);
          background-size: 60px 60px;
          pointer-events: none;
          z-index: 0;
        }

        /* Hero */
        .heritage-hero {
          position: relative;
          z-index: 1;
          padding: 4.5rem 2rem 2.5rem 2rem;
          max-width: 1200px;
          margin: 0 auto;
          text-align: center;
        }

        .archive-badge {
          display: inline-block;
          font-size: 0.7rem;
          font-weight: 800;
          letter-spacing: 0.22em;
          color: #8c6239;
          margin-bottom: 1.5rem;
          border-bottom: 1px solid rgba(140, 98, 57, 0.3);
          padding-bottom: 0.4rem;
        }

        .hero-title {
          font-family: var(--font-serif);
          font-size: 4rem;
          font-weight: 300;
          letter-spacing: -0.02em;
          line-height: 1.1;
          margin-bottom: 1.5rem;
          color: #1a1a1a;
        }

        .hero-desc {
          font-size: 1.15rem;
          line-height: 1.8;
          color: #555;
          max-width: 820px;
          margin: 0 auto;
        }

        .hero-desc strong {
          color: #1a1a1a;
          font-weight: 600;
        }

        /* Editorial Spread (Expansive Full-Width Layout) */
        .editorial-section {
          position: relative;
          z-index: 1;
          width: 100%;
          padding: 2rem 3rem 6rem 3rem;
          box-sizing: border-box;
        }

        .editorial-spread {
          max-width: 1560px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr 1.25fr;
          gap: 3.5rem;
          align-items: stretch;
        }

        /* Left Column: Portrait */
        .portrait-container {
          display: flex;
          flex-direction: column;
          height: 100%;
        }

        .portrait-frame {
          position: relative;
          border-radius: 4px;
          overflow: hidden;
          box-shadow: 0 25px 60px rgba(0, 0, 0, 0.08);
          border: 1px solid rgba(140, 98, 57, 0.22);
          flex: 1;
          min-height: 640px;
          background: #111;
        }

        .portrait-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          filter: brightness(0.95) contrast(1.02);
          transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .portrait-frame:hover .portrait-img {
          transform: scale(1.02);
        }

        .portrait-gradient {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            to top, 
            rgba(10, 10, 10, 0.92) 0%, 
            rgba(10, 10, 10, 0.3) 35%, 
            transparent 65%
          );
          pointer-events: none;
        }

        .portrait-badge {
          position: absolute;
          bottom: 2.2rem;
          left: 2.2rem;
          right: 2.2rem;
          background: rgba(18, 18, 18, 0.88);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border: 1px solid rgba(255, 255, 255, 0.15);
          padding: 1.4rem 1.8rem;
          border-radius: 3px;
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
          box-shadow: 0 15px 35px rgba(0,0,0,0.4);
        }

        .badge-role {
          font-size: 0.68rem;
          font-weight: 800;
          color: #c5a059;
          letter-spacing: 0.22em;
          text-transform: uppercase;
        }

        .badge-title {
          font-family: var(--font-serif);
          font-size: 1.6rem;
          color: #ffffff;
          letter-spacing: 0.02em;
          line-height: 1.2;
        }

        .badge-sub {
          font-size: 0.78rem;
          color: #aaa;
          letter-spacing: 0.08em;
        }

        .portrait-caption {
          margin-top: 1rem;
          font-size: 0.75rem;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: #777;
          text-align: center;
        }

        /* Right Column: Missive Card */
        .missive-card {
          background: #fdfcf9;
          border: 1px solid rgba(140, 98, 57, 0.22);
          border-radius: 4px;
          padding: 4.5rem 4rem 3.5rem 4rem;
          box-shadow: 0 20px 55px rgba(0, 0, 0, 0.04);
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        /* Atelier Seal Badge with O.png */
        .missive-seal-badge {
          position: absolute;
          top: -26px;
          right: 36px;
          width: 64px;
          height: 64px;
          border-radius: 50%;
          background: #ffffff;
          border: 1.5px solid #8c6239;
          box-shadow: 0 10px 30px rgba(140, 98, 57, 0.25);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 9px;
          box-sizing: border-box;
          z-index: 2;
        }

        .seal-emblem-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          filter: drop-shadow(0 2px 4px rgba(140, 98, 57, 0.35));
        }

        .missive-header {
          border-bottom: 1px solid rgba(140, 98, 57, 0.2);
          padding-bottom: 1.8rem;
          margin-bottom: 2rem;
        }

        .missive-tag {
          display: block;
          font-size: 0.68rem;
          font-weight: 800;
          letter-spacing: 0.22em;
          color: #8c6239;
          margin-bottom: 0.6rem;
        }

        .missive-title {
          font-family: var(--font-serif);
          font-size: 2.8rem;
          font-weight: 400;
          color: #1a1a1a;
          margin: 0 0 0.5rem 0;
          line-height: 1.15;
        }

        .missive-role {
          font-size: 0.85rem;
          letter-spacing: 0.12em;
          color: #777;
          text-transform: uppercase;
        }

        .missive-body {
          font-family: var(--font-sans);
          font-size: 1.02rem;
          line-height: 1.82;
          color: #3a3a3a;
        }

        .missive-body p {
          margin-bottom: 1.4rem;
        }

        .missive-lead {
          font-family: var(--font-serif);
          font-size: 1.25rem;
          line-height: 1.7;
          color: #1a1a1a;
          font-style: italic;
          margin-bottom: 1.5rem !important;
        }

        .missive-pullquote {
          margin: 2.2rem 0;
          padding: 1.8rem 2.2rem;
          background: #f7f4ee;
          border-left: 3px solid #8c6239;
          font-family: var(--font-serif);
          font-size: 1.28rem;
          line-height: 1.65;
          color: #1a1a1a;
          font-style: italic;
          border-radius: 0 3px 3px 0;
        }

        .missive-signoff {
          margin-top: 2.5rem;
          padding-top: 1.8rem;
          border-top: 1px solid rgba(140, 98, 57, 0.15);
        }

        .signoff-note {
          font-family: var(--font-serif);
          font-style: italic;
          font-size: 1.05rem;
          color: #666;
        }

        .founder-signature-text {
          font-family: var(--font-serif);
          font-style: italic;
          font-size: 3.2rem;
          color: #8c6239;
          margin: 0.8rem 0 0.4rem 0;
          letter-spacing: 0.02em;
          line-height: 1;
        }

        .founder-signature-meta strong {
          display: block;
          font-size: 0.92rem;
          color: #1a1a1a;
          letter-spacing: 0.05em;
        }

        .founder-signature-meta span {
          font-size: 0.78rem;
          color: #777;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }

        /* Section 3: Invitation */
        .invitation-section {
          background: #141414;
          color: #fff;
          padding: 6rem 2rem;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          width: 100%;
          box-sizing: border-box;
          position: relative;
          z-index: 1;
        }

        .invitation-container {
          max-width: 960px;
          margin: 0 auto;
          text-align: center;
        }

        .invitation-title {
          font-family: var(--font-serif);
          font-size: 2.8rem;
          font-weight: 400;
          margin: 1.5rem 0 1.5rem 0;
          line-height: 1.25;
          color: #ffffff;
        }

        .invitation-desc {
          font-size: 1.05rem;
          line-height: 1.8;
          color: #bbb;
          max-width: 720px;
          margin: 0 auto 3rem auto;
        }

        .invitation-actions {
          display: flex;
          gap: 1.4rem;
          justify-content: center;
          flex-wrap: wrap;
        }

        .btn-atelier {
          background: #8c6239;
          color: #fff;
          padding: 1.15rem 2.4rem;
          font-size: 0.75rem;
          letter-spacing: 0.18em;
          font-weight: 700;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: all 0.25s ease;
          border-radius: 2px;
        }

        .btn-atelier:hover {
          background: #a67746;
          transform: translateY(-2px);
          box-shadow: 0 10px 25px rgba(140, 98, 57, 0.3);
        }

        .btn-whatsapp-concierge {
          background: transparent;
          color: #fff;
          border: 1px solid rgba(255, 255, 255, 0.3);
          padding: 1.15rem 2.4rem;
          font-size: 0.75rem;
          letter-spacing: 0.15em;
          font-weight: 700;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 0.6rem;
          justify-content: center;
          transition: all 0.25s ease;
          border-radius: 2px;
        }

        .btn-whatsapp-concierge:hover {
          background: rgba(255, 255, 255, 0.1);
          border-color: #fff;
          transform: translateY(-2px);
        }

        /* Responsive Breakpoints */
        @media (max-width: 1200px) {
          .editorial-section {
            padding: 2rem 2rem 5rem 2rem;
          }
          .editorial-spread {
            gap: 2.5rem;
          }
          .missive-card {
            padding: 3.5rem 2.8rem;
          }
        }

        @media (max-width: 1024px) {
          .editorial-spread {
            grid-template-columns: 1fr;
            gap: 3rem;
          }
          .portrait-frame {
            min-height: 520px;
            max-height: 560px;
          }
          .hero-title {
            font-size: 3.4rem;
          }
          .invitation-title {
            font-size: 2.4rem;
          }
        }

        @media (max-width: 640px) {
          .heritage-hero {
            padding: 3rem 1.2rem 2rem 1.2rem;
          }
          .hero-title {
            font-size: 2.6rem;
          }
          .hero-desc {
            font-size: 1rem;
            line-height: 1.7;
          }
          .editorial-section {
            padding: 1rem 1rem 4rem 1rem;
          }
          .editorial-spread {
            gap: 2rem;
          }
          .portrait-frame {
            min-height: 420px;
            max-height: 460px;
          }
          .portrait-badge {
            bottom: 1.2rem;
            left: 1.2rem;
            right: 1.2rem;
            padding: 1rem 1.2rem;
          }
          .badge-title {
            font-size: 1.35rem;
          }
          .missive-card {
            padding: 3rem 1.4rem 2.2rem 1.4rem;
          }
          .missive-seal-badge {
            top: -22px;
            right: 20px;
            width: 52px;
            height: 52px;
            padding: 7px;
          }
          .missive-title {
            font-size: 2.1rem;
          }
          .missive-lead {
            font-size: 1.12rem;
          }
          .missive-body {
            font-size: 0.98rem;
            line-height: 1.75;
          }
          .missive-pullquote {
            font-size: 1.15rem;
            padding: 1.3rem 1.2rem;
            margin: 1.8rem 0;
          }
          .founder-signature-text {
            font-size: 2.6rem;
          }
          .invitation-section {
            padding: 4.5rem 1.2rem;
          }
          .invitation-title {
            font-size: 2rem;
          }
          .invitation-actions {
            flex-direction: column;
          }
          .btn-atelier, .btn-whatsapp-concierge {
            width: 100%;
            text-align: center;
          }
        }
      `}</style>
    </div>
  );
};

export default Heritage;
