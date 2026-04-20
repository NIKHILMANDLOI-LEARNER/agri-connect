import { useParams } from 'react-router-dom';
import { useProfile } from '../hooks/useProfile';
import { useAuth } from '../context/AuthContext';
import ProfileHeader from '../components/ProfileHeader';
import FeedCard from '../components/FeedCard';
import DiagnosisHistory from '../components/DiagnosisHistory';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { useState, useEffect } from 'react';
import { getDiagnosisHistory } from '../services/diagnosisService';
import { isFirebaseConfigured } from '../services/firebase';

export default function Profile() {
  const { id } = useParams();
  const { user } = useAuth();
  const { profile, userPosts, loading, isOwnProfile, isFollowing, toggleFollow } = useProfile(id);
  const [activeTab, setActiveTab] = useState('posts');
  const [diagHistory, setDiagHistory] = useState([]);
  const [diagLoading, setDiagLoading] = useState(false);

  useEffect(() => {
    if (isOwnProfile && user?.uid && activeTab === 'diagnoses') {
      loadDiagHistory();
    }
  }, [isOwnProfile, user?.uid, activeTab]);

  async function loadDiagHistory() {
    setDiagLoading(true);
    if (!isFirebaseConfigured) {
      setDiagHistory([]);
      setDiagLoading(false);
      return;
    }
    try {
      const data = await getDiagnosisHistory(user.uid);
      setDiagHistory(data);
    } catch (err) {
      console.error('Error loading diagnosis history:', err);
    } finally {
      setDiagLoading(false);
    }
  }

  const noop = () => {};

  if (loading) {
    return (
      <div className="page-container">
        <LoadingSkeleton type="profile" />
        <div className="mt-4"><LoadingSkeleton type="card" count={2} /></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="page-container">
        <div className="li-card p-12 text-center">
          <p className="text-5xl mb-4">😔</p>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">Profile not found</h3>
          <p className="text-sm text-gray-500">This user doesn't exist or has been removed.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <ProfileHeader profile={profile} isOwnProfile={isOwnProfile}
        isFollowing={isFollowing} onToggleFollow={toggleFollow} postCount={userPosts.length} />

      {/* Tabs */}
      <div className="tab-bar mt-4 mb-4 bg-white rounded-lg overflow-hidden border border-gray-200">
        <button onClick={() => setActiveTab('posts')}
          className={`tab-item ${activeTab === 'posts' ? 'tab-item-active' : ''}`}>
          📰 Posts ({userPosts.length})
        </button>
        {isOwnProfile && (
          <button onClick={() => setActiveTab('diagnoses')}
            className={`tab-item ${activeTab === 'diagnoses' ? 'tab-item-active' : ''}`}>
            🔬 Diagnoses
          </button>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === 'posts' && (
        <div>
          {userPosts.length === 0 ? (
            <div className="li-card p-12 text-center">
              <p className="text-4xl mb-3">📝</p>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">No posts yet</h3>
              <p className="text-sm text-gray-500">
                {isOwnProfile ? 'Share your first post in the Feed!' : "This farmer hasn't posted yet."}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {userPosts.map(post => (
                <FeedCard key={post.id} post={post}
                  onLike={noop} onComment={noop} onDelete={noop} onBookmark={noop} />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'diagnoses' && isOwnProfile && (
        <DiagnosisHistory history={diagHistory} loading={diagLoading} />
      )}
    </div>
  );
}
