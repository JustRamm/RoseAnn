import { Skeleton } from './Skeleton';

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
      </div>
    </div>
  );
};

export default ProductCardSkeleton;
