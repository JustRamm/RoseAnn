import Skeleton from './Skeleton';

export const ArticleSkeleton = () => {
  return (
    <div style={{ width: '100%', padding: '2.2rem 3rem 5rem', boxSizing: 'border-box' }}>
      {/* Top Header Skeleton */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', marginBottom: '3rem' }}>
        <Skeleton width="180px" height="16px" />
        <Skeleton width="65%" height="45px" />
        <Skeleton width="50%" height="20px" />
        <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1rem' }}>
          <Skeleton width="140px" height="16px" />
          <Skeleton width="100px" height="16px" />
          <Skeleton width="120px" height="16px" />
        </div>
      </div>

      {/* Expansive Carousel Skeleton */}
      <div style={{ width: '100%', height: '520px', marginBottom: '3rem' }}>
        <Skeleton width="100%" height="100%" borderRadius="4px" />
      </div>

      {/* Two-Column Wide Layout Skeleton */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '3rem', width: '100%' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
          <Skeleton width="100%" height="20px" />
          <Skeleton width="98%" height="20px" />
          <Skeleton width="95%" height="20px" />
          <Skeleton width="90%" height="20px" />
          <Skeleton width="100%" height="28px" margin="1.5rem 0 0.5rem" />
          <Skeleton width="97%" height="20px" />
          <Skeleton width="94%" height="20px" />
          <Skeleton width="92%" height="20px" />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <Skeleton width="100%" height="180px" borderRadius="3px" />
          <Skeleton width="100%" height="220px" borderRadius="3px" />
        </div>
      </div>
    </div>
  );
};

export default ArticleSkeleton;
