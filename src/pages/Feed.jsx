import { useFeed } from '../hooks/useFeed';
import { useAuth } from '../context/AuthContext';
import FeedCard from '../components/FeedCard';
import PostComposer from '../components/PostComposer';
import LoadingSkeleton from '../components/LoadingSkeleton';

const filterTabs = [
  { id: 'all', label: 'All' },
  { id: 'crops', label: 'Crops' },
  { id: 'techniques', label: 'Techniques' },
  { id: 'market', label: 'Market Updates' },
];

export default function Feed() {
  const { user, userProfile } = useAuth();
  const { posts, loading, filter, setFilter, createPost, deletePost, handleLike, addComment, toggleBookmark } = useFeed();

  return (
    <div className="page-container">
      <div className="page-grid">
        {/* Main Feed Column */}
        <div>
          {/* Post Composer */}
          {user && <PostComposer onPost={createPost} />}

          {/* Sort/Filter Bar */}
          <div className="flex items-center gap-2 mb-4">
            <div className="flex-1 border-t border-gray-300"></div>
            <span className="text-xs text-gray-500 whitespace-nowrap">Sort by:</span>
            <div className="flex gap-0 bg-white rounded-lg border border-gray-200 overflow-hidden">
              {filterTabs.map(tab => (
                <button key={tab.id} onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-semibold transition-colors ${
                    filter === tab.id
                      ? 'bg-primary-600 text-white'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}>
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Posts */}
          {loading ? (
            <LoadingSkeleton type="card" count={3} />
          ) : posts.length === 0 ? (
            <div className="li-card p-12 text-center">
              <p className="text-5xl mb-3">🌾</p>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">No posts yet</h3>
              <p className="text-sm text-gray-500">Be the first to share something!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {posts.map(post => (
                <FeedCard key={post.id} post={post}
                  onLike={handleLike} onComment={addComment}
                  onDelete={deletePost} onBookmark={toggleBookmark} />
              ))}
            </div>
          )}
        </div>

        {/* Right Sidebar */}
        <aside className="hidden lg:block space-y-4">
          {/* Profile Card Mini */}
          <div className="li-card overflow-hidden">
            <div className="h-14 bg-gradient-to-r from-primary-600 to-primary-400"></div>
            <div className="px-4 pb-4 -mt-6 text-center">
              <img src={userProfile?.profilePhoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(userProfile?.name || 'F')}&background=16a34a&color=fff`}
                alt="" className="w-16 h-16 rounded-full object-cover mx-auto border-2 border-white" />
              <p className="font-semibold text-gray-900 text-sm mt-2">{userProfile?.name || 'Farmer'}</p>
              <p className="text-xs text-gray-500">{userProfile?.bio?.slice(0, 60) || 'AgriConnect Member'}</p>
              <div className="flex justify-center gap-4 mt-3 text-xs">
                <div><span className="font-bold text-gray-900">{userProfile?.followers?.length || 0}</span> <span className="text-gray-500">followers</span></div>
                <div><span className="font-bold text-gray-900">{userProfile?.following?.length || 0}</span> <span className="text-gray-500">following</span></div>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="li-card p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Explore</h3>
            <div className="space-y-2">
              {[
                { label: 'Crop Marketplace', path: '/marketplace', icon: '🏪' },
                { label: 'AI Diagnostic', path: '/diagnostic', icon: '🔬' },
                { label: 'Learn Hub', path: '/learn', icon: '📚' },
              ].map(link => (
                <a key={link.path} href={link.path}
                  className="flex items-center gap-2 text-sm text-gray-700 hover:text-primary-600 hover:bg-gray-50 px-2 py-1.5 rounded-lg transition-colors">
                  <span>{link.icon}</span> {link.label}
                </a>
              ))}
            </div>
          </div>

          {/* Footer text */}
          <div className="text-center text-[10px] text-gray-400 space-y-1 px-4">
            <p>AgriConnect © 2024</p>
            <p>Made for India's Farmers 🇮🇳</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
