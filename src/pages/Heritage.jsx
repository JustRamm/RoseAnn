const Heritage = () => {
  return (
    <div className="heritage-container animate-fade">
      <div className="overline">SINCE 1984</div>
      <h1 className="heritage-title">A Legacy of Precision</h1>
      <div className="heritage-content">
        <p>
          Founded on the principles of architectural integrity and mathematical beauty, Roseann has redefined fine jewelry for over four decades.
        </p>
        <p>
          Every piece is a testament to the belief that adornment is not merely decoration, but a structural extension of the individual.
        </p>
      </div>
      
      <style>{`
        .heritage-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 2rem;
          padding: 4rem 0;
        }
        .heritage-title {
          font-size: 4rem;
        }
        .heritage-content {
          max-width: 600px;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          font-size: 1.1rem;
          line-height: 1.8;
          color: #555;
        }
      `}</style>
    </div>
  );
};

export default Heritage;
