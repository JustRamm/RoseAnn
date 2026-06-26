import React from 'react';

// Basic customizable skeleton block
export const Skeleton = ({ width = '100%', height = '20px', borderRadius = '2px', margin = '0', style = {} }) => {
  return (
    <div
      className="skeleton"
      style={{
        width,
        height,
        borderRadius,
        margin,
        ...style
      }}
    />
  );
};

// Skeleton matching a product card in catalog grids
export const ProductCardSkeleton = () => {
  return (
    <div className="product-card" style={{ pointerEvents: 'none' }}>
      <div className="product-image-wrapper" style={{ border: 'none', background: '#fdfdfd' }}>
        <Skeleton width="100%" height="100%" style={{ aspectRatio: '1' }} />
      </div>
      <div className="product-info" style={{ marginTop: '1rem' }}>
        <div className="product-header" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '0.8rem' }}>
          <Skeleton width="70%" height="1.5rem" />
          <Skeleton width="40%" height="1rem" />
        </div>
        <div style={{ marginBottom: '1rem' }}>
          <Skeleton width="90%" height="0.8rem" margin="0.3rem 0" />
          <Skeleton width="50%" height="0.8rem" />
        </div>
        <div style={{ display: 'flex', gap: '0.2rem', marginBottom: '0.8rem' }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} width="0.75rem" height="0.75rem" />
          ))}
        </div>
      </div>
    </div>
  );
};

// Skeleton matching the product details page
export const ProductDetailSkeleton = () => {
  return (
    <div className="product-detail-page animate-fade" style={{ pointerEvents: 'none', minHeight: '80vh', padding: '2rem 4rem 6rem' }}>
      <div className="product-container" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '6rem' }}>
        {/* Left Side: Images */}
        <div className="product-gallery">
          <div className="main-display-box" style={{ background: '#fafafa', border: '1px solid rgba(0,0,0,0.03)' }}>
            <Skeleton width="100%" height="550px" />
          </div>
          <div className="thumbnail-strip" style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} width="80px" height="80px" />
            ))}
          </div>
        </div>

        {/* Right Side: Info Panel */}
        <div className="product-blueprint-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="blueprint-header" style={{ borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '1.5rem' }}>
            <Skeleton width="30%" height="0.75rem" margin="0 0 1rem 0" />
            <Skeleton width="80%" height="3rem" margin="0 0 1rem 0" />
            <Skeleton width="45%" height="1.8rem" />
          </div>

          <div className="specifications-box" style={{ background: '#faf9f6', padding: '1.5rem', border: '1px solid rgba(140, 98, 57, 0.1)' }}>
            <Skeleton width="40%" height="1rem" margin="0 0 1.25rem 0" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Skeleton width="30%" height="0.8rem" />
                <Skeleton width="50%" height="0.8rem" />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Skeleton width="25%" height="0.8rem" />
                <Skeleton width="40%" height="0.8rem" />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Skeleton width="35%" height="0.8rem" />
                <Skeleton width="45%" height="0.8rem" />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
            <Skeleton width="50%" height="3.25rem" />
            <Skeleton width="50%" height="3.25rem" />
          </div>
        </div>
      </div>
    </div>
  );
};

// Skeleton matching a single cart item
export const CartItemSkeleton = () => {
  return (
    <div className="cart-item-card" style={{ pointerEvents: 'none', display: 'grid', gridTemplateColumns: '320px 1fr', gap: '3rem', padding: '2.5rem', marginBottom: '3rem' }}>
      <div className="item-image-box">
        <Skeleton width="100%" height="100%" style={{ aspectRatio: '1' }} />
      </div>
      <div className="item-details-box" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Skeleton width="50%" height="2rem" />
          <Skeleton width="25%" height="1.5rem" />
        </div>
        <div className="item-specs-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
          {[1, 2, 3].map((i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <Skeleton width="60%" height="0.6rem" />
              <Skeleton width="80%" height="0.9rem" />
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
          <Skeleton width="80px" height="2.25rem" />
          <Skeleton width="120px" height="1.5rem" />
        </div>
      </div>
    </div>
  );
};

// Skeleton matching the active order dashboard / profile views
export const ProfileSkeleton = () => {
  return (
    <div className="profile-page animate-fade" style={{ pointerEvents: 'none', minHeight: '80vh', padding: '2rem 4rem 6rem' }}>
      <div className="profile-container" style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '5rem' }}>
        {/* Sidebar */}
        <div className="profile-sidebar" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Skeleton width="64px" height="64px" borderRadius="50%" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: 1 }}>
              <Skeleton width="80%" height="1.2rem" />
              <Skeleton width="50%" height="0.8rem" />
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '1rem' }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} width="100%" height="2.5rem" />
            ))}
          </div>
        </div>

        {/* Content Panel */}
        <div className="profile-content-panel" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <Skeleton width="40%" height="2rem" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {[1, 2].map((i) => (
              <div key={i} style={{ border: '1px solid rgba(0,0,0,0.05)', padding: '2rem', background: '#ffffff', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Skeleton width="30%" height="1.2rem" />
                  <Skeleton width="20%" height="1.2rem" />
                </div>
                <div style={{ display: 'flex', gap: '1.5rem', margin: '1rem 0' }}>
                  <Skeleton width="80px" height="80px" />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <Skeleton width="40%" height="1rem" />
                    <Skeleton width="60%" height="0.8rem" />
                  </div>
                </div>
                <Skeleton width="100%" height="1.5rem" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
