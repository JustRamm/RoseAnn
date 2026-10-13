import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';

const Heritage = () => {
  const [sealActive, setSealActive] = useState(false);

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

      {/* Section 1: Above Section (Hero + 1 Photo in Regular Proportions) */}
      <section className="heritage-above-section">
        <div className="above-container">
          
          {/* Left / Text Side */}
          <div className="above-text-col">
            <div className="archive-badge">
              <span className="badge-pulse"></span>
              ATELIER ARCHIVE • EST. MMXXVI
            </div>
            <h1 className="hero-title">The Architecture<br />of Adornment</h1>
            <p className="hero-desc">
              Where the soaring geometry of gothic cathedrals meets the intimate soul of wearable art. 
              Conceived by <strong>Irine Rose</strong> as an independent, women-led atelier to liberate fine jewelry from 
              commercial repetition and sculpt timeless heirlooms of personal character.
            </p>
            <div className="hero-credentials">
              <div className="cred-item">
                <span className="cred-lbl">ATELIER DIRECTIVE</span>
                <span className="cred-val">Women-Led & Family-Founded</span>
              </div>
              <div className="cred-divider"></div>
              <div className="cred-item">
                <span className="cred-lbl">STRUCTURAL DISCIPLINES</span>
                <span className="cred-val">18K Solid Gold • 950 Platinum</span>
              </div>
            </div>
          </div>

          {/* Right / Photo Side (1 Photo with Regular Proportions) */}
          <div className="above-photo-col">
            <div className="hero-photo-frame">
              <img 
                src="/home/craftsman.png" 
                alt="Irine Rose at the Roseann Atelier studio" 
                className="hero-photo-img" 
              />
              <div className="hero-photo-overlay"></div>
              <div className="hero-photo-badge">
                <span className="badge-role">FOUNDER & CREATIVE DIRECTOR</span>
                <span className="badge-title">Irine Rose</span>
                <span className="badge-sub">Atelier Studio • Haute Joaillerie</span>
              </div>
            </div>
            <div className="hero-photo-caption">
              <span>Roseann Atelier • Master Goldsmithing & Structural Sculpture</span>
            </div>
          </div>

        </div>
      </section>

      {/* Section 2: Horizontally Expansive Letter Section (Minimizes Scrolling) */}
      <section className="missive-horizontal-section">
        <div className="missive-container">
          
          <article className="stationery-sheet">
            {/* Fine Stationery Inner Gold Inset Fillet */}
            <div className="stationery-inner-border"></div>

            {/* 3D Wax Seal with brand O.png in top right */}
            <div 
              className={`wax-seal-wrapper ${sealActive ? 'seal-pressed' : ''}`}
              onClick={() => setSealActive(!sealActive)}
              title="Roseann Atelier Embossed Lacquer Seal"
            >
              <div className="wax-seal-disc">
                <div className="wax-bevel-outer"></div>
                <div className="wax-bevel-inner">
                  <img 
                    src="/brand/O.png" 
                    alt="Roseann Rosette Monogram" 
                    className="wax-seal-emblem" 
                  />
                </div>
              </div>
              <div className="seal-tooltip">
                ATELIER SEAL OF AUTHENTICITY • IRINE ROSE
              </div>
            </div>

            {/* Letterhead */}
            <header className="stationery-letterhead">
              <div className="letterhead-crest">
                <span className="crest-line"></span>
                <span className="crest-title">ROSEANN ATELIER</span>
                <span className="crest-line"></span>
              </div>
              <div className="letterhead-meta">
                <span>HAUTE JOAILLERIE & ARCHITECTURAL SCULPTURE</span>
                <span className="meta-bullet">•</span>
                <span>ATELIER ARCHIVE NO. 01</span>
                <span className="meta-bullet">•</span>
                <span>OCTOBER MMXXVI</span>
              </div>
            </header>

            {/* Salutation */}
            <div className="letter-salutation">
              To the One Who Seeks Meaning in Adornment,
            </div>

            {/* Horizontally Balanced 2-Column Letter Body (Reduces Vertical Scrolling) */}
            <div className="letter-columns-grid">
              
              {/* Left Column of Narrative */}
              <div className="letter-column">
                <p className="body-lead">
                  Some remember childhood by the songs on the radio or dog-eared books on their shelves. 
                  I remember mine by the reassuring weight of gold and the quiet, sacred glimmer of showroom trays.
                </p>

                <p>
                  Whenever my parents went to shop for jewelry, I was there—holding their hands, my eyes wide under 
                  the warm glow of chandeliers. To a young girl, those vitrines were treasure troves of wonder. 
                  I was captivated by the ancient alchemy of precious metals, the glint of diamonds, and how a single 
                  faceted gemstone could arrest the light.
                </p>

                <p>
                  Yet, as I grew older, wonder gave way to monotony. 
                  Walking into those same showrooms as a grown woman, all I could see was repetition: tray after velvet tray 
                  filled with the exact same silhouettes—commercial, predictable, and devoid of soul. 
                  Fine jewelry had been reduced to a mere bullion trade, stripping away personal identity.
                </p>

                {/* Archival Pullquote (No copy button) */}
                <div className="stationery-pullquote">
                  “Jewelry is not merely a cold piece of stone set in metal. Jewelry is sculpture. 
                  It is an intimate language of elegance, character, and poise—the armor a woman wears when she meets the world.”
                </div>
              </div>

              {/* Right Column of Narrative & Signoff */}
              <div className="letter-column">
                <p>
                  When I searched for pieces sculpted with gothic depth and architectural courage, I found only 
                  two extremes: identical mass-market trinkets, or astronomical Parisian prices that gatekept bespoke 
                  craftsmanship from the world.
                </p>

                <p className="emphasis-statement">
                  <strong>Roseann was born from that very necessity.</strong>
                </p>

                <p>
                  With the foundational belief and loving encouragement of my family, I established this independent, 
                  women-led atelier. Here, the soaring geometry of gothic architecture meets master goldsmithing—bespoke, 
                  authentic, and created without compromise.
                </p>

                {/* Signoff & Animated Golden Signature */}
                <div className="stationery-signoff">
                  <div className="signoff-closing">Yours in craft and devotion,</div>
                  <div className="signature-glow-container">
                    <div className="signature-script">Irine Rose</div>
                  </div>
                  <div className="founder-credentials">
                    <strong className="cred-name">Irine Rose</strong>
                    <span className="cred-role">Founder & Creative Director</span>
                    <span className="cred-house">Roseann Atelier</span>
                  </div>

                  {/* Poetic Postscript */}
                  <div className="stationery-postscript">
                    <span className="ps-label">P.S.</span>
                    <p className="ps-text">
                      Every heirloom begins not with gold, but with a conversation. 
                      Tell me what moves you, and we will sculpt it into metal.
                    </p>
                  </div>
                </div>
              </div>

            </div>

          </article>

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
          background-color: #f8f7f3;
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
            linear-gradient(rgba(140, 98, 57, 0.035) 1px, transparent 1px),
            linear-gradient(90deg, rgba(140, 98, 57, 0.035) 1px, transparent 1px);
          background-size: 60px 60px;
          pointer-events: none;
          z-index: 0;
        }

        /* Section 1: Above Section (Hero + 1 Photo) */
        .heritage-above-section {
          position: relative;
          z-index: 1;
          width: 100%;
          padding: 4.5rem clamp(1.2rem, 4vw, 4.5rem) 3.5rem clamp(1.2rem, 4vw, 4.5rem);
          box-sizing: border-box;
        }

        .above-container {
          max-width: 1440px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1.15fr 1fr;
          gap: clamp(2.5rem, 4vw, 5rem);
          align-items: center;
        }

        .above-text-col {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }

        .archive-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.6rem;
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.22em;
          color: #8c6239;
          margin-bottom: 1.5rem;
          border-bottom: 1px solid rgba(140, 98, 57, 0.35);
          padding-bottom: 0.4rem;
        }

        .badge-pulse {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #8c6239;
          box-shadow: 0 0 0 0 rgba(140, 98, 57, 0.6);
          animation: badgePulse 2s infinite;
        }

        @keyframes badgePulse {
          0% { box-shadow: 0 0 0 0 rgba(140, 98, 57, 0.6); }
          70% { box-shadow: 0 0 0 8px rgba(140, 98, 57, 0); }
          100% { box-shadow: 0 0 0 0 rgba(140, 98, 57, 0); }
        }

        .hero-title {
          font-family: var(--font-serif);
          font-size: clamp(2.8rem, 4vw, 4.4rem);
          font-weight: 300;
          letter-spacing: -0.02em;
          line-height: 1.1;
          margin-bottom: 1.5rem;
          color: #1a1a1a;
        }

        .hero-desc {
          font-size: 1.12rem;
          line-height: 1.8;
          color: #555;
          margin-bottom: 2.2rem;
        }

        .hero-desc strong {
          color: #1a1a1a;
          font-weight: 600;
        }

        .hero-credentials {
          display: flex;
          align-items: center;
          gap: 1.8rem;
          padding-top: 1.5rem;
          border-top: 1px solid rgba(140, 98, 57, 0.2);
          width: 100%;
        }

        .cred-item {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .cred-lbl {
          font-size: 0.62rem;
          font-weight: 800;
          letter-spacing: 0.2em;
          color: #8c6239;
        }

        .cred-val {
          font-size: 0.88rem;
          font-weight: 600;
          color: #222;
          letter-spacing: 0.04em;
        }

        .cred-divider {
          width: 1px;
          height: 32px;
          background: rgba(140, 98, 57, 0.2);
        }

        /* Right / 1 Photo Col (Regular Proportions) */
        .above-photo-col {
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 100%;
        }

        .hero-photo-frame {
          position: relative;
          width: 100%;
          aspect-ratio: 16 / 11;
          border-radius: 4px;
          overflow: hidden;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.08);
          border: 1px solid rgba(140, 98, 57, 0.25);
          background: #111;
        }

        .hero-photo-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          filter: brightness(0.96) contrast(1.02);
          transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .hero-photo-frame:hover .hero-photo-img {
          transform: scale(1.03);
        }

        .hero-photo-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(10, 10, 10, 0.88) 0%, rgba(10, 10, 10, 0.2) 40%, transparent 65%);
          pointer-events: none;
        }

        .hero-photo-badge {
          position: absolute;
          bottom: 1.6rem;
          left: 1.6rem;
          right: 1.6rem;
          background: rgba(18, 18, 18, 0.88);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.15);
          padding: 1.1rem 1.4rem;
          border-radius: 3px;
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
          box-shadow: 0 10px 25px rgba(0,0,0,0.4);
        }

        .badge-role {
          font-size: 0.65rem;
          font-weight: 800;
          color: #c5a059;
          letter-spacing: 0.2em;
          text-transform: uppercase;
        }

        .badge-title {
          font-family: var(--font-serif);
          font-size: 1.4rem;
          color: #ffffff;
          letter-spacing: 0.02em;
          line-height: 1.15;
        }

        .badge-sub {
          font-size: 0.75rem;
          color: #aaa;
          letter-spacing: 0.08em;
        }

        .hero-photo-caption {
          margin-top: 0.8rem;
          font-size: 0.72rem;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: #777;
          text-align: center;
        }

        /* Section 2: Horizontally Expansive Letter (Minimizes Scrolling) */
        .missive-horizontal-section {
          position: relative;
          z-index: 1;
          width: 100%;
          padding: 1.5rem clamp(1.2rem, 4vw, 4.5rem) 5.5rem clamp(1.2rem, 4vw, 4.5rem);
          box-sizing: border-box;
        }

        .missive-container {
          max-width: 1440px;
          margin: 0 auto;
          width: 100%;
        }

        .stationery-sheet {
          background: #fdfcf8;
          border: 1px solid rgba(140, 98, 57, 0.25);
          border-radius: 4px;
          box-shadow: 
            0 25px 65px rgba(0, 0, 0, 0.05),
            0 2px 12px rgba(140, 98, 57, 0.08);
          padding: clamp(3rem, 4.5vw, 4.8rem) clamp(2rem, 4.5vw, 4.5rem);
          position: relative;
          box-sizing: border-box;
        }

        /* Inset Gold Fillet Border (Fine Stationery Trademark) */
        .stationery-inner-border {
          position: absolute;
          inset: 12px;
          border: 1px solid rgba(140, 98, 57, 0.18);
          pointer-events: none;
          border-radius: 2px;
        }

        /* 3D Wax Seal with O.png */
        .wax-seal-wrapper {
          position: absolute;
          top: -28px;
          right: 36px;
          z-index: 10;
          cursor: pointer;
          transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .wax-seal-wrapper:hover {
          transform: scale(1.08) rotate(4deg);
        }

        .wax-seal-wrapper.seal-pressed {
          transform: scale(0.96);
        }

        .wax-seal-disc {
          width: 72px;
          height: 72px;
          border-radius: 50%;
          background: radial-gradient(circle at 35% 35%, #9d2b2b, #6b1414 70%, #4a0c0c 100%);
          box-shadow: 
            0 12px 30px rgba(74, 12, 12, 0.45),
            inset 0 2px 5px rgba(255, 255, 255, 0.4),
            inset 0 -3px 6px rgba(0, 0, 0, 0.6);
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid rgba(255, 220, 160, 0.35);
        }

        .wax-bevel-outer {
          position: absolute;
          inset: 5px;
          border-radius: 50%;
          border: 1px dashed rgba(255, 255, 255, 0.25);
          pointer-events: none;
        }

        .wax-bevel-inner {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: radial-gradient(circle at 40% 40%, rgba(255,255,255,0.15), transparent 70%);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .wax-seal-emblem {
          width: 32px;
          height: 32px;
          object-fit: contain;
          filter: drop-shadow(0 2px 3px rgba(0,0,0,0.6)) brightness(1.25);
        }

        .seal-tooltip {
          position: absolute;
          bottom: -32px;
          right: 50%;
          transform: translateX(50%);
          background: #1a1a1a;
          color: #c5a059;
          font-size: 0.6rem;
          letter-spacing: 0.16em;
          font-weight: 700;
          white-space: nowrap;
          padding: 0.3rem 0.7rem;
          border-radius: 2px;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.2s ease, transform 0.2s ease;
          box-shadow: 0 4px 12px rgba(0,0,0,0.25);
        }

        .wax-seal-wrapper:hover .seal-tooltip {
          opacity: 1;
          transform: translateX(50%) translateY(4px);
        }

        /* Stationery Letterhead */
        .stationery-letterhead {
          text-align: center;
          margin-bottom: 2.5rem;
          padding-bottom: 1.5rem;
          border-bottom: 1px solid rgba(140, 98, 57, 0.16);
          position: relative;
        }

        .letterhead-crest {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1.2rem;
          margin-bottom: 0.6rem;
        }

        .crest-line {
          height: 1px;
          width: 50px;
          background: linear-gradient(90deg, transparent, rgba(140, 98, 57, 0.4), transparent);
        }

        .crest-title {
          font-family: var(--font-serif);
          font-size: 1.35rem;
          letter-spacing: 0.24em;
          color: #8c6239;
          font-weight: 600;
        }

        .letterhead-meta {
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.2em;
          color: #888;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.6rem;
          flex-wrap: wrap;
        }

        .meta-bullet {
          color: #c5a059;
        }

        /* Salutation */
        .letter-salutation {
          font-family: var(--font-serif);
          font-style: italic;
          font-size: 1.35rem;
          color: #222;
          margin-bottom: 1.8rem;
          letter-spacing: 0.02em;
        }

        /* Horizontally Balanced 2-Column Grid */
        .letter-columns-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: clamp(2.5rem, 4vw, 4.8rem);
          align-items: start;
        }

        .letter-column {
          display: flex;
          flex-direction: column;
        }

        .letter-column p {
          font-family: var(--font-sans);
          font-size: 1.04rem;
          line-height: 1.85;
          color: #383838;
          margin-bottom: 1.4rem;
        }

        .body-lead {
          font-family: var(--font-serif) !important;
          font-size: 1.25rem !important;
          line-height: 1.75 !important;
          color: #1a1a1a !important;
          font-style: italic;
          margin-bottom: 1.5rem !important;
        }

        .emphasis-statement {
          font-size: 1.15rem !important;
          color: #1a1a1a !important;
          margin: 1.6rem 0 !important;
        }

        /* Pullquote (Pure Quote, No Copy Button) */
        .stationery-pullquote {
          margin: 1.8rem 0;
          padding: 1.8rem 2rem;
          background: #f7f4ee;
          border-left: 3px solid #8c6239;
          border-radius: 0 4px 4px 0;
          font-family: var(--font-serif);
          font-style: italic;
          font-size: 1.25rem;
          line-height: 1.65;
          color: #1a1a1a;
          box-shadow: inset 0 1px 3px rgba(0,0,0,0.02);
        }

        /* Signoff & Signature */
        .stationery-signoff {
          margin-top: 1.5rem;
          padding-top: 1.8rem;
          border-top: 1px solid rgba(140, 98, 57, 0.16);
        }

        .signoff-closing {
          font-family: var(--font-serif);
          font-style: italic;
          font-size: 1.1rem;
          color: #555;
        }

        .signature-glow-container {
          position: relative;
          display: inline-block;
          margin: 0.6rem 0 0.4rem 0;
        }

        .signature-script {
          font-family: var(--font-serif);
          font-style: italic;
          font-size: 3.4rem;
          line-height: 1;
          letter-spacing: 0.02em;
          background: linear-gradient(120deg, #8c6239 0%, #c5a059 40%, #8c6239 80%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: goldShimmer 6s ease-in-out infinite;
        }

        @keyframes goldShimmer {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        .founder-credentials {
          display: flex;
          flex-direction: column;
          gap: 0.15rem;
          margin-bottom: 1.6rem;
        }

        .cred-name {
          font-size: 0.95rem;
          color: #1a1a1a;
          letter-spacing: 0.04em;
        }

        .cred-role {
          font-size: 0.78rem;
          color: #8c6239;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          font-weight: 700;
        }

        .cred-house {
          font-size: 0.75rem;
          color: #888;
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }

        /* Postscript */
        .stationery-postscript {
          margin-top: 1.4rem;
          padding-top: 1.2rem;
          border-top: 1px dashed rgba(140, 98, 57, 0.2);
          display: flex;
          align-items: flex-start;
          gap: 0.8rem;
        }

        .ps-label {
          font-family: var(--font-serif);
          font-style: italic;
          font-weight: 700;
          font-size: 1.1rem;
          color: #8c6239;
          flex-shrink: 0;
        }

        .ps-text {
          font-family: var(--font-serif);
          font-style: italic;
          font-size: 0.98rem;
          line-height: 1.6;
          color: #555;
          margin: 0;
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
        @media (max-width: 1024px) {
          .above-container {
            grid-template-columns: 1fr;
            gap: 3rem;
          }
          .above-text-col {
            align-items: center;
            text-align: center;
          }
          .hero-credentials {
            justify-content: center;
          }
          .letter-columns-grid {
            grid-template-columns: 1fr;
            gap: 2rem;
          }
        }

        @media (max-width: 640px) {
          .heritage-above-section {
            padding: 3.5rem 1.2rem 2.5rem 1.2rem;
          }
          .hero-title {
            font-size: 2.8rem;
          }
          .hero-credentials {
            flex-direction: column;
            gap: 0.8rem;
          }
          .cred-divider {
            display: none;
          }
          .hero-photo-frame {
            aspect-ratio: 16 / 12;
          }
          .missive-horizontal-section {
            padding: 1rem 1rem 4rem 1rem;
          }
          .stationery-sheet {
            padding: 3.2rem 1.4rem 2.4rem 1.4rem;
          }
          .stationery-inner-border {
            inset: 8px;
          }
          .wax-seal-wrapper {
            top: -24px;
            right: 20px;
          }
          .wax-seal-disc {
            width: 58px;
            height: 58px;
          }
          .wax-seal-emblem {
            width: 26px;
            height: 26px;
          }
          .signature-script {
            font-size: 2.8rem;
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
