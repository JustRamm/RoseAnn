import { useState } from 'react';

const Profile = () => {
  const [personalInfo, setPersonalInfo] = useState({
    name: 'Eleanor Rose Thorne',
    email: 'eleanor.thorne@atelier.com',
    phone: '+44 20 7946 0958',
    birthday: 'September 14, 1992'
  });

  return (
    <div className="profile-page">
      <div className="profile-grid-bg">
        <div className="dot-pattern"></div>
      </div>

      <header className="profile-header animate-fade">
        <div className="header-overline">PROFILE / TECHNICAL OVERVIEW</div>
        <h1 className="profile-title">Client Dossier</h1>
      </header>

      <main className="profile-container animate-fade">
        <div className="profile-main-content">
          {/* PERSONAL INFORMATION */}
          <section className="dossier-section">
            <div className="section-header">
              <h2 className="section-title">Personal Information</h2>
              <button className="edit-btn">EDIT FIELDS</button>
            </div>
            <div className="info-grid">
              <div className="info-box">
                <label>LEGAL NAME</label>
                <div className="value">{personalInfo.name}</div>
              </div>
              <div className="info-box">
                <label>EMAIL ADDRESS</label>
                <div className="value">{personalInfo.email}</div>
              </div>
              <div className="info-box">
                <label>CONTACT FREQUENCY</label>
                <div className="value">{personalInfo.phone}</div>
              </div>
              <div className="info-box">
                <label>NATAL ANNIVERSARY</label>
                <div className="value">{personalInfo.birthday}</div>
              </div>
            </div>
          </section>

          {/* SECURED DESTINATIONS */}
          <section className="dossier-section">
            <div className="section-header">
              <h2 className="section-title">Secured Destinations</h2>
              <button className="add-btn"><i className="ph ph-plus"></i></button>
            </div>
            <div className="destinations-grid">
              <div className="destination-card primary">
                <div className="card-tag">PRIMARY SHIPPING</div>
                <div className="dest-header">
                  <i className="ph ph-house"></i>
                  <span>LONDON RESIDENCE</span>
                </div>
                <p>42 Belgrave Square<br />Knightsbridge, London<br />SW1X 8PG, United Kingdom</p>
              </div>
              <div className="destination-card">
                <div className="dest-header">
                  <i className="ph ph-buildings"></i>
                  <span>ATELIER OFFICE</span>
                </div>
                <p>15 Bond Street<br />Mayfair, London<br />W1S 4PU, United Kingdom</p>
              </div>
            </div>
          </section>

          {/* VAULT SECURITY */}
          <section className="dossier-section">
            <div className="section-header">
              <h2 className="section-title">Vault Security</h2>
            </div>
            <div className="security-list">
              <div className="security-item">
                <div className="security-info">
                  <label>ACCESS CREDENTIALS</label>
                  <div className="sub-value">Last updated 45 days ago</div>
                </div>
                <button className="btn-update">UPDATE CIPHER</button>
              </div>
              <div className="security-item">
                <div className="security-info">
                  <label>DUAL-FACTOR VERIFICATION</label>
                  <div className="sub-value">Biometric & SMS sequence</div>
                </div>
                <div className="toggle-switch active">
                  <div className="toggle-thumb"></div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <aside className="profile-sidebar">
          {/* ATELIER MEMBER CARD */}
          <div className="member-card">
            <div className="card-grid-bg"></div>
            <header className="member-header">
              <span className="status-label">STATUS: ELITE</span>
              <i className="ph ph-diamond member-logo"></i>
            </header>
            <h3 className="member-title">Atelier<br />Member</h3>
            <div className="induction-box">
              <label>INDUCTION DATE</label>
              <div className="date">12 / 05 / 2021</div>
            </div>
            <div className="member-preview">
              <img src="/profile/dossier_sketch.png" alt="Membership Perk" />
            </div>
            <a href="#" className="benefits-link">
              VIEW BENEFITS ARCHITECTURE
              <i className="ph ph-arrow-right"></i>
            </a>
          </div>

          {/* CURATORIAL PREFERENCES */}
          <div className="preferences-box">
            <h3 className="pref-title">Curatorial Preferences</h3>
            <div className="pref-list">
              <label className="pref-item">
                <input type="checkbox" defaultChecked />
                <span className="checkbox-custom"></span>
                <div className="pref-text">
                  <span className="pref-name">EARLY ACCESS TO PRIVATE COLLECTIONS</span>
                  <p className="pref-desc">Be the first to view architectural sketches before they enter the workshop.</p>
                </div>
              </label>
              <label className="pref-item">
                <input type="checkbox" defaultChecked />
                <span className="checkbox-custom"></span>
                <div className="pref-text">
                  <span className="pref-name">MONTHLY CURATED STYLE GAZETTE</span>
                  <p className="pref-desc">A digital lookbook of global design inspirations and technical breakdowns.</p>
                </div>
              </label>
              <label className="pref-item">
                <input type="checkbox" />
                <span className="checkbox-custom"></span>
                <div className="pref-text">
                  <span className="pref-name">THIRD-PARTY ARTISAN ANNOUNCEMENTS</span>
                  <p className="pref-desc">Collaborations with heritage watchmakers and independent sculptors.</p>
                </div>
              </label>
            </div>
            <div className="system-version">SYSTEM SCHEMATIC VERSION 4.2.0</div>
          </div>
        </aside>
      </main>

      <footer className="profile-footer">
        <div className="footer-logo">R <span className="logo-x">×</span> SEANN</div>
        <nav className="footer-links">
          <a href="#">PRIVACY POLICY</a>
          <a href="#">TERMS OF SERVICE</a>
          <a href="#">SHIPPING & RETURNS</a>
          <a href="#">SUSTAINABILITY</a>
        </nav>
        <div className="footer-copy">© 2024 Roseann Architectural Jewelry. All Rights Reserved.</div>
      </footer>

      <style>{`
        .profile-page {
          position: relative;
          min-height: 100vh;
          background-color: #fff;
          color: #1a1a1a;
          padding: 6rem 6rem 2rem;
          overflow-x: hidden;
        }

        .profile-grid-bg {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 0;
          background-image: 
            linear-gradient(rgba(0,0,0,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,0,0,0.03) 1px, transparent 1px);
          background-size: 60px 60px;
        }

        .dot-pattern {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-image: radial-gradient(rgba(0,0,0,0.1) 1px, transparent 1px);
          background-size: 60px 60px;
          background-position: -0.5px -0.5px;
        }

        .profile-header {
          margin-bottom: 5rem;
          position: relative;
          z-index: 1;
        }

        .header-overline {
          font-size: 0.65rem;
          letter-spacing: 0.25em;
          color: #8c6239;
          font-weight: 700;
          margin-bottom: 1rem;
        }

        .profile-title {
          font-size: 4.5rem;
          font-family: var(--font-serif);
          font-weight: 400;
          margin: 0;
        }

        .profile-container {
          display: grid;
          grid-template-columns: 1fr 380px;
          gap: 6rem;
          position: relative;
          z-index: 1;
        }

        .dossier-section {
          margin-bottom: 5rem;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          border-bottom: 1px solid rgba(0,0,0,0.05);
          padding-bottom: 1rem;
          margin-bottom: 2.5rem;
        }

        .section-title {
          font-size: 2.2rem;
          font-family: var(--font-serif);
          font-weight: 400;
        }

        .edit-btn, .add-btn {
          font-size: 0.65rem;
          letter-spacing: 0.15em;
          font-weight: 700;
          color: #8c6239;
          transition: opacity 0.2s;
        }

        .add-btn {
          font-size: 1.2rem;
        }

        .info-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
        }

        .info-box {
          border: 1px solid rgba(0,0,0,0.05);
          padding: 1.5rem;
          background: #fff;
        }

        .info-box label {
          display: block;
          font-size: 0.6rem;
          letter-spacing: 0.1em;
          color: #999;
          font-weight: 700;
          margin-bottom: 0.8rem;
        }

        .info-box .value {
          font-size: 1rem;
          font-weight: 500;
          color: #1a1a1a;
        }

        .destinations-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
        }

        .destination-card {
          border: 1px solid rgba(0,0,0,0.05);
          padding: 2rem;
          position: relative;
          background: #fff;
        }

        .destination-card.primary {
          border-color: rgba(140, 98, 57, 0.2);
        }

        .card-tag {
          position: absolute;
          top: 1rem;
          right: 1rem;
          font-size: 0.55rem;
          letter-spacing: 0.05em;
          font-weight: 700;
          color: #8c6239;
          background: rgba(140, 98, 57, 0.05);
          padding: 0.3rem 0.6rem;
        }

        .dest-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          font-size: 0.7rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          color: #999;
          margin-bottom: 1.5rem;
        }

        .destination-card p {
          font-size: 0.9rem;
          line-height: 1.8;
          color: #444;
          font-weight: 500;
        }

        .security-list {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .security-item {
          border: 1px dashed rgba(0,0,0,0.1);
          padding: 1.5rem 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .security-item label {
          display: block;
          font-size: 0.65rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          margin-bottom: 0.4rem;
        }

        .sub-value {
          font-size: 0.85rem;
          font-style: italic;
          color: #666;
        }

        .btn-update {
          background: #8c6239;
          color: #fff;
          padding: 0.8rem 1.5rem;
          font-size: 0.65rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          transition: all 0.3s;
        }

        .toggle-switch {
          width: 45px;
          height: 24px;
          background: #eee;
          border-radius: 12px;
          position: relative;
          cursor: pointer;
          transition: background 0.3s;
        }

        .toggle-switch.active {
          background: #8c6239;
        }

        .toggle-thumb {
          position: absolute;
          top: 3px;
          left: 3px;
          width: 18px;
          height: 18px;
          background: #fff;
          border-radius: 50%;
          transition: transform 0.3s;
        }

        .toggle-switch.active .toggle-thumb {
          transform: translateX(21px);
        }

        /* Sidebar Styles */
        .member-card {
          background: #1a1a1a;
          color: #fff;
          padding: 3rem;
          position: relative;
          overflow: hidden;
          margin-bottom: 3rem;
        }

        .member-card .card-grid-bg {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-image: 
            linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px);
          background-size: 30px 30px;
          opacity: 0.5;
        }

        .member-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 3rem;
          position: relative;
        }

        .status-label {
          font-size: 0.7rem;
          letter-spacing: 0.2em;
          font-weight: 700;
          color: #8c6239;
        }

        .member-logo {
          font-size: 1.5rem;
          color: #8c6239;
        }

        .member-title {
          font-size: 3rem;
          font-family: var(--font-serif);
          font-weight: 400;
          line-height: 1.1;
          margin-bottom: 2.5rem;
          position: relative;
        }

        .induction-box {
          margin-bottom: 3rem;
          position: relative;
        }

        .induction-box label {
          display: block;
          font-size: 0.6rem;
          letter-spacing: 0.15em;
          color: #8c6239;
          font-weight: 700;
          margin-bottom: 0.8rem;
        }

        .induction-box .date {
          font-size: 1.4rem;
          font-weight: 500;
        }

        .member-preview {
          width: 100%;
          height: 180px;
          background: #fff;
          padding: 1rem;
          margin-bottom: 2rem;
          position: relative;
        }

        .member-preview img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          opacity: 0.8;
          filter: grayscale(0.5);
        }

        .benefits-link {
          display: flex;
          align-items: center;
          gap: 1rem;
          font-size: 0.65rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          color: rgba(255,255,255,0.6);
          transition: color 0.3s;
          position: relative;
        }

        .benefits-link:hover {
          color: #8c6239;
        }

        .preferences-box {
          background: #fff;
          border: 1px solid rgba(0,0,0,0.05);
          padding: 3rem;
        }

        .pref-title {
          font-size: 1.8rem;
          font-family: var(--font-serif);
          font-weight: 400;
          margin-bottom: 2.5rem;
        }

        .pref-list {
          display: flex;
          flex-direction: column;
          gap: 2rem;
          margin-bottom: 3rem;
        }

        .pref-item {
          display: flex;
          gap: 1.5rem;
          cursor: pointer;
        }

        .pref-item input {
          display: none;
        }

        .checkbox-custom {
          width: 18px;
          height: 18px;
          border: 1px solid #1a1a1a;
          flex-shrink: 0;
          position: relative;
          transition: all 0.3s;
        }

        .pref-item input:checked + .checkbox-custom {
          background: #8c6239;
          border-color: #8c6239;
        }

        .pref-item input:checked + .checkbox-custom::after {
          content: '✓';
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          color: #fff;
          font-size: 0.7rem;
        }

        .pref-name {
          display: block;
          font-size: 0.7rem;
          letter-spacing: 0.05em;
          font-weight: 700;
          margin-bottom: 0.5rem;
          line-height: 1.4;
        }

        .pref-desc {
          font-size: 0.8rem;
          color: #888;
          line-height: 1.6;
          font-style: italic;
        }

        .system-version {
          font-size: 0.55rem;
          letter-spacing: 0.15em;
          color: #ccc;
          font-weight: 700;
          text-align: center;
          padding-top: 2rem;
          border-top: 1px solid rgba(0,0,0,0.03);
        }

        /* Footer */
        .profile-footer {
          margin-top: 8rem;
          padding: 6rem 0 4rem;
          text-align: center;
          border-top: 1px solid rgba(0,0,0,0.05);
        }

        .footer-logo {
          font-family: var(--font-serif);
          font-size: 2.5rem;
          letter-spacing: 0.4em;
          margin-bottom: 3rem;
        }

        .logo-x {
          font-family: sans-serif;
          font-size: 1.5rem;
          color: #8c6239;
          vertical-align: middle;
          margin: 0 -0.5rem;
        }

        .footer-links {
          display: flex;
          justify-content: center;
          gap: 3rem;
          margin-bottom: 4rem;
        }

        .footer-links a {
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          color: #666;
        }

        .footer-copy {
          font-size: 0.65rem;
          color: #999;
          letter-spacing: 0.05em;
        }

        @media (max-width: 1200px) {
          .profile-container {
            grid-template-columns: 1fr;
          }
          .profile-sidebar {
            order: -1;
          }
        }

        @media (max-width: 768px) {
          .profile-page {
            padding: 4rem 2rem;
          }
          .profile-title {
            font-size: 3rem;
          }
          .info-grid, .destinations-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default Profile;
