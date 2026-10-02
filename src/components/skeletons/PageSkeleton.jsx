import { Skeleton } from './Skeleton';

export const PageSkeleton = () => {
  return (
    <div className="page-skeleton-container animate-fade" style={{ maxWidth: '1200px', margin: '0 auto', padding: '4rem 2rem 6rem', minHeight: '80vh' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '3rem', alignItems: 'center' }}>
        <Skeleton width="180px" height="1rem" />
        <Skeleton width="340px" height="2.5rem" />
        <Skeleton width="480px" height="1rem" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '2.5rem' }}>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Skeleton width="100%" height="280px" />
            <Skeleton width="70%" height="1.2rem" />
            <Skeleton width="40%" height="0.9rem" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default PageSkeleton;
