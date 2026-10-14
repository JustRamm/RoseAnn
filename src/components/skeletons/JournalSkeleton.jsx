import Skeleton from './Skeleton';

export const JournalSkeleton = () => {
  return (
    <div style={{ padding: '2.2rem 3rem 5rem', maxWidth: '100%', width: '100%', boxSizing: 'border-box' }}>
      {/* Expansive Hero Skeleton */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '2.5rem', background: '#fff', border: '1px solid #eae7df', padding: '2rem', borderRadius: '3px', marginBottom: '3.5rem' }}>
        <Skeleton width="100%" height="380px" borderRadius="3px" />
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '1rem' }}>
          <Skeleton width="180px" height="18px" />
          <Skeleton width="85%" height="40px" />
          <Skeleton width="100%" height="16px" />
          <Skeleton width="92%" height="16px" />
          <Skeleton width="70%" height="16px" />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.5rem', borderTop: '1px solid #f4f2ec', paddingTop: '1rem' }}>
            <Skeleton width="120px" height="16px" />
            <Skeleton width="100px" height="16px" />
          </div>
        </div>
      </div>

      {/* Grid of Skeleton Cards Spanning Full Width */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '2rem', width: '100%' }}>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} style={{ background: '#fff', border: '1px solid #eae7df', borderRadius: '3px', overflow: 'hidden', padding: '1rem' }}>
            <Skeleton width="100%" height="220px" borderRadius="2px" margin="0 0 1rem" />
            <Skeleton width="130px" height="14px" margin="0 0 0.8rem" />
            <Skeleton width="90%" height="24px" margin="0 0 0.8rem" />
            <Skeleton width="100%" height="14px" margin="0 0 0.4rem" />
            <Skeleton width="80%" height="14px" margin="0 0 1.2rem" />
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #f4f2ec', paddingTop: '0.8rem' }}>
              <Skeleton width="90px" height="14px" />
              <Skeleton width="70px" height="14px" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default JournalSkeleton;
