import { Skeleton } from './Skeleton';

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

export const CartSkeleton = () => {
  return (
    <div className="cart-page" style={{ padding: '4rem 6rem', pointerEvents: 'none' }}>
      <Skeleton width="250px" height="2.5rem" margin="0 0 2rem 0" />
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 0.8fr', gap: '4rem' }}>
        <div>
          <CartItemSkeleton />
          <CartItemSkeleton />
        </div>
        <div>
          <Skeleton width="100%" height="320px" />
        </div>
      </div>
    </div>
  );
};

export default CartSkeleton;
