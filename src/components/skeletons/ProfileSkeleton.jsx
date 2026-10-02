import { Skeleton } from './Skeleton';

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
            {[1, 2, 3, 4].map((i) => (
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

export default ProfileSkeleton;
