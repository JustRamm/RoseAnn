import './App.css'

function App() {
  return (
    <div className="app-container">
      {/* Navigation Header */}
      <header className="header">
        <div className="logo">ROSEANN</div>
        <nav className="nav">
          <a href="#" className="active">Collections</a>
          <a href="#">Bespoke</a>
          <a href="#">Heritage</a>
          <a href="#">Showroom</a>
        </nav>
        <div className="icons">
          <i className="ph ph-heart"></i>
          <i className="ph ph-shopping-bag"></i>
          <i className="ph ph-user"></i>
        </div>
      </header>

      {/* Main Hero Section */}
      <main className="hero">
        <div className="hero-content">
          <div className="overline">EST. MCMLXXXIV</div>
          <h1 className="hero-title">The<br/>Architecture of<br/>Adornment.</h1>
          <p className="hero-desc">
            Every Roseann piece begins as a technical study in symmetry, tension, and structural integrity. Where fine art meets mechanical precision.
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary">Explore The Atelier</button>
            <button className="btn btn-secondary">Bespoke Inquiry</button>
          </div>
        </div>

        <div className="hero-image-wrapper">
          <img 
            src="/diamond_ring_sketch.png" 
            alt="Technical sketch of a diamond ring" 
            className="hero-image"
          />
          <div className="image-label-top">
            REF: RA-0422<br/>SERIES: TULIP
          </div>
          <div className="image-label-bottom">
            4.2CT OVAL / 18K ROSE GOLD / D-IF
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
