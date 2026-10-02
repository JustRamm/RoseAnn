import { Skeleton } from './Skeleton';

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

export default ProductDetailSkeleton;
