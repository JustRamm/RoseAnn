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

      {/* Section 1: Hero */}
      <section className="heritage-hero">
        <div className="hero-content">
          <div className="archive-badge">ATELIER ARCHIVE • FOUNDER & GENESIS • EST. MMXXVI</div>
          <h1 className="hero-title">The Architecture<br />of Adornment</h1>
          <p className="hero-desc">
            Where the soaring geometry of gothic cathedrals meets the intimate soul of wearable art. 
            Founded by <strong>Irine Rose</strong> to liberate fine jewelry from commercial repetition and 
            forge timeless heirlooms of personal character.
          </p>

          <div className="engineering-pillars">
            <div className="pillar-card">
              <span className="pillar-num">01</span>
              <div className="pillar-meta">
                <span className="pillar-label">FOUNDING VISION</span>
                <span className="pillar-val">IRINE ROSE • WOMEN-LED</span>
              </div>
            </div>
            <div className="pillar-card">
              <span className="pillar-num">02</span>
              <div className="pillar-meta">
                <span className="pillar-label">STRUCTURAL METALLURGY</span>
                <span className="pillar-val">750 GOLD • 950 PLATINUM</span>
              </div>
            </div>
            <div className="pillar-card">
              <span className="pillar-num">03</span>
              <div className="pillar-meta">
                <span className="pillar-label">DESIGN CREED</span>
                <span className="pillar-val">WEARABLE SCULPTURE</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: A Letter from Irine Rose (The Missive) */}
      <section className="missive-section">
        <div className="missive-container">
          
          <div className="missive-card">
            {/* Atelier Seal Stamp */}
            <div className="missive-seal-wrapper">
              <div className="missive-seal">
                <span className="seal-monogram">R</span>
                <span className="seal-text">ROSEANN ATELIER • IRINE ROSE</span>
              </div>
            </div>

            <div className="missive-header">
              <span className="missive-tag">ATELIER ARCHIVE • FOUNDER'S MISSIVE NO. 01</span>
              <h2 className="missive-title">A Letter from Irine Rose</h2>
              <span className="missive-role">Founder & Creative Director</span>
            </div>

            <div className="missive-body">
              <p className="missive-lead">
                Some people remember childhood by the songs on the radio or the dog-eared books on their shelves. 
                I remember mine by the reassuring weight of gold and the quiet, sacred glimmer of velvet trays.
              </p>

              <p>
                Whenever my parents went to shop for jewelry, I was there—holding their hands, my eyes wide under 
                the warm glow of showroom chandeliers. To my young eyes, those vitrines were treasure troves of wonder. 
                I was mesmerized by the ancient alchemy of precious metals, the glint of diamonds, and the way a single 
                faceted gemstone could arrest the light.
              </p>

              <p>
                Yet, as the years passed, childhood wonder gave way to a quiet, lingering disappointment.
              </p>

              <p>
                Walking into those same showrooms as a grown woman, all I could see was repetition. 
                Tray after velvet tray filled with the exact same silhouettes—mass-cast, safe, and devoid of soul. 
                Every display seemed designed for everyone and no one at all. It felt as though fine jewelry had been 
                reduced to a commoditized bullion trade, stripping away the very magic that made it sacred in the first place.
              </p>

              <div className="missive-pullquote">
                “I refused to accept that jewelry is merely a cold piece of stone set in metal. 
                Jewelry is sculpture. It is an intimate language of self-expression, a quiet proclamation 
                of elegance, character, and poise. It is the armor a woman wears when she meets the world.”
              </div>

              <p>
                When I searched for pieces that felt truly architectural—jewelry sculpted with gothic depth, 
                structural courage, and bespoke individuality—I found only two extremes: either identical mass-market 
                trinkets, or heritage Parisian ateliers with price tags so astronomical they felt completely out of reach.
              </p>

              <p>
                I asked myself a question that would not let me sleep: 
                <strong> Why should bespoke artistry and individuality be a privilege gatekept for the few?</strong>
              </p>

              <p>
                <strong>Roseann</strong> was born from that very necessity.
              </p>

              <p>
                With the foundational belief and loving encouragement of my family—who stood firmly behind me when 
                I chose to challenge an age-old, predictable trade—I established this atelier. A women-led house 
                where the soaring, light-defying geometry of gothic architecture meets the uncompromising precision 
                of master goldsmithing.
              </p>

              <p>
                Here, we do not mass-produce. We sculpt heirlooms. We forge character into precious metal. 
                And most importantly, we create pieces that reflect you—authentically, beautifully, and without compromise.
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

      {/* Section 3: The Atelier Canons (Pillars) */}
      <section className="canons-section">
        <div className="canons-container">
          <div className="overline">PHILOSOPHY & FOUNDATIONS</div>
          <h2 className="section-title">The Four Atelier Canons</h2>
          <p className="canons-subtitle">
            The immutable principles that guide every hand sketch, wax mold, and finished creation within the atelier.
          </p>

          <div className="canons-grid">
            <div className="canon-card">
              <div className="canon-label">CANON I</div>
              <h3>A Woman-Led Vision</h3>
              <p>
                Fine jewelry reimagined through an intimate, lived perspective. Conceived by a woman who understands 
                that adornment is not an ornament of status, but an intimate reflection of self-worth and poise.
              </p>
            </div>

            <div className="canon-card">
              <div className="canon-label">CANON II</div>
              <h3>The Generational Bedrock</h3>
              <p>
                Forged on the foundational belief and unwavering encouragement of family. Roseann stands as an independent 
                enterprise built on familial devotion and the courage to challenge convention.
              </p>
            </div>

            <div className="canon-card">
              <div className="canon-label">CANON III</div>
              <h3>Zero Compromise Anatomy</h3>
              <p>
                Every prong, arch, and shank is engineered with parametric architectural tolerances (± 0.001 mm). 
                Cast exclusively in solid 18K gold (750) and 950 platinum with certified, ethically sourced gemstones.
              </p>
            </div>

            <div className="canon-card">
              <div className="canon-label">CANON IV</div>
              <h3>Accessible Haute Joaillerie</h3>
              <p>
                Eliminating the opaque 10x showroom markups and traditional retailer monopolies. We bring authentic 
                bespoke customization and architectural high-jewelry within fair, transparent reach.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: From Sketch to Heirloom (The Craftsmanship Showcase) */}
      <section className="craftsmanship-section">
        <div className="craft-container">
          <div className="overline" style={{ textAlign: 'center' }}>ARCHITECTURAL GENESIS</div>
          <h2 className="section-title" style={{ textAlign: 'center', maxWidth: '700px', margin: '0 auto 1.5rem auto' }}>
            From Sketch to Heirloom
          </h2>
          <p style={{ textAlign: 'center', color: '#666', fontSize: '1rem', maxWidth: '600px', margin: '0 auto 4rem auto', lineHeight: '1.6' }}>
            The calculated journey of bringing Irine Rose's architectural vision into physical, everlasting form.
          </p>

          <div className="process-timeline">
            <div className="process-step">
              <div className="step-num-badge">01</div>
              <h4>Irine's Hand Sketches</h4>
              <p>Initial studies in charcoal and graphite exploring gothic arches, cathedral flying buttresses, and balance.</p>
            </div>
            <div className="process-step">
              <div className="step-num-badge">02</div>
              <h4>Parametric Engineering</h4>
              <p>Translating curves into digital blueprints to calculate structural tension, optical light bounce, and stone security.</p>
            </div>
            <div className="process-step">
              <div className="step-num-badge">03</div>
              <h4>Lost-Wax Metallurgy</h4>
              <p>Precision investment casting in 18K solid gold or 950 platinum, hand-filed by master goldsmiths to a satin mirror sheen.</p>
            </div>
            <div className="process-step">
              <div className="step-num-badge">04</div>
              <h4>Microscope Stone Setting</h4>
              <p>Each certified diamond is placed by hand under high-magnification optics to ensure lifelong structural permanence.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Irine's Bespoke Invitation */}
      <section className="invitation-section">
        <div className="invitation-container">
          <div className="invitation-card">
            <div className="overline" style={{ color: '#c5a059' }}>PRIVATE ATELIER COMMISSIONS</div>
            <h2 className="invitation-title">“Tell Me Your Story, and We Will Sculpt It into Metal.”</h2>
            <p className="invitation-desc">
              Whether you seek a bespoke engagement solitaire, a commemorative architectural signet, or a gothic heirloom 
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
        </div>
      </section>

      <Footer />

      <style>{`
        .heritage-page {
          position: relative;
          min-height: 100vh;
          padding-top: 3rem;
          color: #1a1a1a;
          background-color: #fff;
          overflow-x: hidden;
        }

        .bespoke-grid-bg {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-image: 
            linear-gradient(rgba(0,0,0,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,0,0,0.025) 1px, transparent 1px);
          background-size: 40px 40px;
          pointer-events: none;
          z-index: 0;
        }

        section {
          padding: 6rem 3rem;
          position: relative;
          z-index: 1;
        }

        .overline {
          font-size: 0.68rem;
          letter-spacing: 0.22em;
          color: #8c6239;
          font-weight: 800;
          text-transform: uppercase;
          margin-bottom: 1.2rem;
        }

        .section-title {
          font-size: 3.2rem;
          font-family: var(--font-serif);
          font-weight: 400;
          margin-bottom: 2rem;
          line-height: 1.15;
          letter-spacing: -0.02em;
          color: #1a1a1a;
        }

        /* Hero */
        .heritage-hero {
          max-width: 1100px;
          margin: 0 auto;
          padding-top: 4rem;
          padding-bottom: 5rem;
        }

        .archive-badge {
          font-size: 0.7rem;
          letter-spacing: 0.22em;
          color: #8c6239;
          font-weight: 800;
          margin-bottom: 1.5rem;
          display: inline-block;
          border-bottom: 1px solid rgba(140, 98, 57, 0.35);
          padding-bottom: 0.35rem;
        }

        .hero-title {
          font-size: 5rem;
          font-family: var(--font-serif);
          font-weight: 400;
          line-height: 0.98;
          letter-spacing: -0.03em;
          margin-bottom: 2rem;
          color: #111;
        }

        .hero-desc {
          font-size: 1.25rem;
          line-height: 1.75;
          color: #555;
          max-width: 740px;
          margin-bottom: 3.5rem;
        }

        .engineering-pillars {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem;
          border-top: 1px solid #eaeaea;
          padding-top: 2.5rem;
        }

        .pillar-card {
          display: flex;
          align-items: flex-start;
          gap: 1.25rem;
          background: #fafafa;
          border: 1px solid #ededed;
          padding: 1.5rem 1.75rem;
          border-radius: 3px;
        }

        .pillar-num {
          font-family: var(--font-serif);
          font-size: 1.6rem;
          color: #8c6239;
          line-height: 1;
        }

        .pillar-meta {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }

        .pillar-label {
          font-size: 0.62rem;
          letter-spacing: 0.15em;
          font-weight: 800;
          color: #888;
        }

        .pillar-val {
          font-size: 0.82rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: #1a1a1a;
        }

        /* Section 2: Missive */
        .missive-section {
          background: #faf8f5;
          border-top: 1px solid rgba(140, 98, 57, 0.15);
          border-bottom: 1px solid rgba(140, 98, 57, 0.15);
          padding: 7rem 2rem;
        }

        .missive-container {
          max-width: 860px;
          margin: 0 auto;
        }

        .missive-card {
          background: #ffffff;
          border: 1px solid rgba(140, 98, 57, 0.25);
          padding: 4.5rem 4.5rem 3.5rem 4.5rem;
          border-radius: 4px;
          box-shadow: 0 25px 70px rgba(140, 98, 57, 0.08);
          position: relative;
        }

        .missive-seal-wrapper {
          position: absolute;
          top: -28px;
          right: 48px;
        }

        .missive-seal {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: linear-gradient(135deg, #a67746 0%, #8c6239 100%);
          display: flex;
          align-items: center;
          justifyContent: center;
          color: #fff;
          box-shadow: 0 8px 20px rgba(140, 98, 57, 0.35);
          border: 2px solid #fff;
          position: relative;
        }

        .seal-monogram {
          font-family: var(--font-serif);
          font-size: 1.8rem;
          font-style: italic;
          line-height: 1;
        }

        .seal-text {
          position: absolute;
          font-size: 0.35rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          opacity: 0;
        }

        .missive-header {
          border-bottom: 1px solid rgba(140, 98, 57, 0.2);
          padding-bottom: 2rem;
          margin-bottom: 2.5rem;
        }

        .missive-tag {
          font-size: 0.62rem;
          letter-spacing: 0.2em;
          font-weight: 800;
          color: #8c6239;
          display: block;
          margin-bottom: 0.8rem;
        }

        .missive-title {
          font-family: var(--font-serif);
          font-size: 2.8rem;
          font-weight: 400;
          color: #1a1a1a;
          margin: 0 0 0.4rem 0;
          letter-spacing: -0.01em;
        }

        .missive-role {
          font-size: 0.82rem;
          color: #8c6239;
          font-weight: 600;
          letter-spacing: 0.05em;
        }

        .missive-body {
          font-size: 1.08rem;
          line-height: 1.95;
          color: #333;
        }

        .missive-body p {
          margin-bottom: 1.8rem;
        }

        .missive-lead {
          font-size: 1.22rem;
          line-height: 1.85;
          color: #1a1a1a;
          font-weight: 400;
          font-family: var(--font-serif);
          font-style: italic;
        }

        .missive-pullquote {
          font-family: var(--font-serif);
          font-size: 1.45rem;
          line-height: 1.6;
          color: #8c6239;
          padding: 2.2rem 2.5rem;
          background: #faf8f5;
          border-left: 3px solid #8c6239;
          margin: 2.8rem 0;
          font-style: italic;
        }

        .missive-signoff {
          margin-top: 3.5rem;
          border-top: 1px solid rgba(0,0,0,0.06);
          padding-top: 2.5rem;
        }

        .signoff-note {
          font-family: var(--font-serif);
          font-style: italic;
          font-size: 1.15rem;
          color: #666;
          margin-bottom: 0.8rem;
        }

        .founder-signature-text {
          font-family: var(--font-serif);
          font-size: 3rem;
          font-style: italic;
          color: #8c6239;
          line-height: 1;
          margin-bottom: 0.8rem;
          letter-spacing: 0.02em;
        }

        .founder-signature-meta {
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
          font-size: 0.78rem;
          color: #555;
        }

        .founder-signature-meta strong {
          color: #1a1a1a;
          font-size: 0.88rem;
          letter-spacing: 0.05em;
        }

        /* Section 3: Canons */
        .canons-section {
          background: #ffffff;
        }

        .canons-container {
          max-width: 1100px;
          margin: 0 auto;
        }

        .canons-subtitle {
          font-size: 1.1rem;
          color: #666;
          max-width: 650px;
          margin-bottom: 3.5rem;
          line-height: 1.6;
        }

        .canons-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 2rem;
        }

        .canon-card {
          background: #faf9f6;
          border: 1px solid rgba(140, 98, 57, 0.18);
          padding: 2.5rem;
          border-radius: 3px;
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .canon-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 15px 35px rgba(0,0,0,0.05);
        }

        .canon-label {
          font-size: 0.65rem;
          font-weight: 800;
          letter-spacing: 0.2em;
          color: #8c6239;
          margin-bottom: 1rem;
        }

        .canon-card h3 {
          font-family: var(--font-serif);
          font-size: 1.5rem;
          font-weight: 400;
          margin-bottom: 1rem;
          color: #1a1a1a;
        }

        .canon-card p {
          font-size: 0.95rem;
          line-height: 1.7;
          color: #555;
          margin: 0;
        }

        /* Section 4: Craftsmanship */
        .craftsmanship-section {
          background: #fafafa;
          border-top: 1px solid #eaeaea;
          border-bottom: 1px solid #eaeaea;
        }

        .craft-container {
          max-width: 1100px;
          margin: 0 auto;
        }

        .process-timeline {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.5rem;
        }

        .process-step {
          background: #ffffff;
          border: 1px solid #ededed;
          padding: 2rem 1.6rem;
          border-radius: 3px;
          position: relative;
        }

        .step-num-badge {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: #8c6239;
          color: #fff;
          display: flex;
          align-items: center;
          justifyContent: center;
          font-size: 0.72rem;
          font-weight: 700;
          margin-bottom: 1.2rem;
        }

        .process-step h4 {
          font-family: var(--font-serif);
          font-size: 1.15rem;
          font-weight: 400;
          margin-bottom: 0.8rem;
          color: #1a1a1a;
        }

        .process-step p {
          font-size: 0.85rem;
          line-height: 1.6;
          color: #666;
          margin: 0;
        }

        /* Section 5: Invitation */
        .invitation-section {
          background: #1a1a1a;
          color: #fff;
          padding: 7rem 2rem;
        }

        .invitation-container {
          max-width: 860px;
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
          max-width: 680px;
          margin: 0 auto 3rem auto;
        }

        .invitation-actions {
          display: flex;
          gap: 1.2rem;
          justify-content: center;
          flex-wrap: wrap;
        }

        .btn-atelier {
          background: #8c6239;
          color: #fff;
          padding: 1.1rem 2.2rem;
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
        }

        .btn-whatsapp-concierge {
          background: transparent;
          color: #fff;
          border: 1px solid rgba(255,255,255,0.3);
          padding: 1.1rem 2.2rem;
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
          background: rgba(255,255,255,0.1);
          border-color: #fff;
          transform: translateY(-2px);
        }

        @media (max-width: 1024px) {
          section {
            padding: 5rem 2rem;
          }
          .hero-title {
            font-size: 3.8rem;
          }
          .missive-card {
            padding: 3.5rem 2.5rem;
          }
          .engineering-pillars, .process-timeline {
            grid-template-columns: repeat(2, 1fr);
            gap: 1.5rem;
          }
          .canons-grid {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }
        }

        @media (max-width: 640px) {
          section {
            padding: 3.5rem 1.2rem;
          }
          .heritage-hero {
            padding-top: 2rem;
            padding-bottom: 3.5rem;
          }
          .hero-title {
            font-size: 2.8rem;
            line-height: 1.05;
          }
          .hero-desc {
            font-size: 1.05rem;
            line-height: 1.7;
            margin-bottom: 2.5rem;
          }
          .engineering-pillars {
            grid-template-columns: 1fr;
            gap: 1rem;
            padding-top: 1.8rem;
          }
          .pillar-card {
            padding: 1.2rem 1.4rem;
          }
          .missive-section {
            padding: 3.5rem 0.8rem;
          }
          .missive-card {
            padding: 2.8rem 1.2rem 2.2rem 1.2rem;
          }
          .missive-seal-wrapper {
            top: -24px;
            right: 20px;
          }
          .missive-seal {
            width: 48px;
            height: 48px;
          }
          .seal-monogram {
            font-size: 1.4rem;
          }
          .missive-title {
            font-size: 2rem;
          }
          .missive-lead {
            font-size: 1.1rem;
          }
          .missive-body {
            font-size: 0.98rem;
            line-height: 1.8;
          }
          .missive-pullquote {
            font-size: 1.15rem;
            padding: 1.4rem 1.2rem;
            margin: 2rem 0;
          }
          .founder-signature-text {
            font-size: 2.4rem;
          }
          .canons-grid {
            grid-template-columns: 1fr;
            gap: 1.2rem;
          }
          .canon-card {
            padding: 1.8rem 1.4rem;
          }
          .process-timeline {
            grid-template-columns: 1fr;
            gap: 1rem;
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
            text-align: center;
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

export default Heritage;
