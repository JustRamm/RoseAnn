import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';

const NotFound = () => {
  useEffect(() => {
    document.title = "Blueprint Lost | Error 404 | Roseann";
  }, []);

  return (
    <div className="notfound-page animate-fade">
      <main className="notfound-container">
        <div className="notfound-card">
          <div className="notfound-badge">
            <i className="ph ph-warning-octagon"></i>
          </div>
          
          <div className="overline">COORDINATES DECOMPILING // ERROR 404</div>
          <h1 className="notfound-title">Blueprint Lost</h1>
          
          <p className="notfound-message">
            The design blueprint coordinates you requested do not exist in the archive. 
            The file has been decommissioned, moved, or deleted from the workshop directory.
          </p>

          <div className="notfound-actions">
            <Link to="/" className="btn-home">
              RETURN TO ATELIER HOME
            </Link>
            <Link to="/collections" className="btn-explore">
              EXPLORE ACTIVE COLLECTIONS
            </Link>
          </div>
        </div>
      </main>

      <Footer />

      <style>{`
        .notfound-page {
          min-height: 100vh;
          background-color: #fcfcfc;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding-top: 5rem;
        }

        .notfound-container {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 3rem 1.5rem;
        }

        .notfound-card {
          background: #ffffff;
          border: 1px solid rgba(0,0,0,0.06);
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.02);
          max-width: 540px;
          width: 100%;
          padding: 3.5rem 3rem;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .notfound-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 70px;
          height: 70px;
          background: rgba(140, 98, 57, 0.04);
          border-radius: 50%;
          margin-bottom: 2rem;
        }

        .notfound-badge i {
          font-size: 2.2rem;
          color: #8c6239;
        }

        .overline {
          font-size: 0.65rem;
          font-weight: 700;
          color: #8c6239;
          letter-spacing: 0.15em;
          margin-bottom: 0.75rem;
        }

        .notfound-title {
          font-family: var(--font-serif);
          font-size: 2.4rem;
          font-weight: 400;
          color: #1a1a1a;
          margin-bottom: 1.25rem;
          letter-spacing: 0.02em;
        }

        .notfound-message {
          font-size: 0.9rem;
          color: #666;
          line-height: 1.75;
          margin-bottom: 2.5rem;
          max-width: 420px;
        }

        .notfound-actions {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          width: 100%;
        }

        .btn-home {
          display: block;
          width: 100%;
          padding: 1.2rem;
          background: #1a1a1a;
          color: #ffffff;
          border: none;
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.15em;
          text-decoration: none;
          transition: background 0.3s ease;
        }

        .btn-home:hover {
          background: #333333;
        }

        .btn-explore {
          display: block;
          width: 100%;
          padding: 1.2rem;
          background: transparent;
          color: #1a1a1a;
          border: 1px solid rgba(0,0,0,0.15);
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.15em;
          text-decoration: none;
          transition: all 0.3s ease;
        }

        .btn-explore:hover {
          background: #fafafa;
          border-color: #1a1a1a;
        }

        @media (max-width: 480px) {
          .notfound-container {
            padding: 1.5rem 1rem;
          }
          .notfound-card {
            padding: 2.5rem 1.5rem;
          }
          .notfound-title {
            font-size: 1.8rem;
          }
          .notfound-message {
            margin-bottom: 1.5rem;
          }
        }
      `}</style>
    </div>
  );
};

export default NotFound;
