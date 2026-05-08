const Showroom = () => {
  return (
    <div className="showroom-container animate-fade">
      <div className="overline">GLOBAL ATELIERS</div>
      <h1 className="showroom-title">Visit Our Showrooms</h1>
      <div className="showroom-grid">
        <div className="showroom-card">
          <h3>LONDON</h3>
          <p>Mayfair Flagship</p>
        </div>
        <div className="showroom-card">
          <h3>PARIS</h3>
          <p>Place Vendôme</p>
        </div>
        <div className="showroom-card">
          <h3>NEW YORK</h3>
          <p>Fifth Avenue</p>
        </div>
      </div>
      
      <style>{`
        .showroom-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 3rem;
          padding: 4rem 0;
        }
        .showroom-title {
          font-size: 3.5rem;
        }
        .showroom-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2rem;
          width: 100%;
        }
        .showroom-card {
          padding: 3rem;
          background: white;
          border: 1px solid rgba(0,0,0,0.05);
          border-radius: 4px;
        }
        .showroom-card h3 {
          font-size: 1.5rem;
          margin-bottom: 0.5rem;
          letter-spacing: 0.1em;
        }
        .showroom-card p {
          font-size: 0.8rem;
          color: #8c6239;
          font-weight: 600;
          text-transform: uppercase;
        }
      `}</style>
    </div>
  );
};

export default Showroom;
