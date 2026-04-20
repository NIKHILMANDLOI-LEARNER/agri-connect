import { memo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/formatDate';
import { Link } from 'react-router-dom';

const FeedCard = memo(function FeedCard({ post, onLike, onComment, onDelete, onBookmark }) {
  const { user } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [showMenu, setShowMenu] = useState(false);

  const isLiked = post.likes?.includes(user?.uid);
  const isBookmarked = post.bookmarkedBy?.includes(user?.uid);
  const isOwn = post.authorId === user?.uid;

  const handleComment = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onComment(post.id, commentText.trim());
    setCommentText('');
  };

  return (
    <article className="li-card animate-fade-in overflow-hidden">
      {/* Header */}
      <div className="p-4 pb-0">
        <div className="flex items-start gap-2.5">
          <Link to={`/profile/${post.authorId}`}>
            <img
              src={post.authorPhoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(post.authorName || 'F')}&background=16a34a&color=fff`}
              alt={post.authorName}
              className="w-12 h-12 rounded-full object-cover flex-shrink-0"
            />
          </Link>
          <div className="flex-1 min-w-0">
            <Link to={`/profile/${post.authorId}`} className="text-sm font-semibold text-gray-900 hover:text-primary-600 hover:underline transition-colors">
              {post.authorName}
            </Link>
            <p className="text-xs text-gray-500 leading-tight mt-0.5">{formatDate(post.createdAt)}</p>
          </div>
          {isOwn && (
            <div className="relative">
              <button onClick={() => setShowMenu(!showMenu)}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 transition-colors">
                •••
              </button>
              {showMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                  <div className="absolute right-0 top-9 bg-white shadow-xl rounded-lg border border-gray-200 py-1 min-w-[140px] z-20">
                    <button onClick={() => { onDelete(post.id); setShowMenu(false); }}
                      className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-gray-50 transition-colors flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                      Delete post
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Tags */}
        {post.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2 ml-14">
            {post.tags.map(tag => (
              <span key={tag} className="text-xs text-primary-600 font-medium hover:underline cursor-pointer">#{tag}</span>
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="px-4 py-3">
        <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">{post.content}</p>
      </div>

      {/* Image */}
      {post.imageUrl && (
        <div className="border-t border-gray-100">
          <img src={post.imageUrl} alt="Post" className="w-full max-h-[500px] object-cover" />
        </div>
      )}

      {/* Reactions count */}
      {(post.likes?.length > 0 || post.comments?.length > 0) && (
        <div className="px-4 py-2 flex items-center justify-between text-xs text-gray-500">
          {post.likes?.length > 0 && (
            <span className="flex items-center gap-1">
              <span className="w-4 h-4 bg-primary-500 rounded-full flex items-center justify-center text-white text-[8px]">👍</span>
              {post.likes.length}
            </span>
          )}
          {post.comments?.length > 0 && (
            <button onClick={() => setShowComments(!showComments)} className="hover:text-primary-600 hover:underline">
              {post.comments.length} comment{post.comments.length !== 1 ? 's' : ''}
            </button>
          )}
        </div>
      )}

      {/* Action bar */}
      <div className="border-t border-gray-200 mx-4">
        <div className="flex items-center justify-between py-1">
          <button onClick={() => onLike(post.id)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
              isLiked ? 'text-primary-600 hover:bg-primary-50' : 'text-gray-500 hover:bg-gray-100'
            }`}>
            <svg className="w-5 h-5" fill={isLiked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={isLiked ? 0 : 1.5} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"/>
            </svg>
            Like
          </button>
          <button onClick={() => setShowComments(!showComments)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-semibold text-gray-500 hover:bg-gray-100 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
            </svg>
            Comment
          </button>
          <button onClick={() => onBookmark(post.id)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
              isBookmarked ? 'text-amber-600 hover:bg-amber-50' : 'text-gray-500 hover:bg-gray-100'
            }`}>
            <svg className="w-5 h-5" fill={isBookmarked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
            </svg>
            Save
          </button>
        </div>
      </div>

      {/* Comments */}
      {showComments && (
        <div className="px-4 pb-4 pt-1 border-t border-gray-100 space-y-3 animate-fade-in">
          {post.comments?.map((comment, idx) => (
            <div key={idx} className="flex gap-2">
              <img src={comment.authorPhoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(comment.authorName || 'F')}&background=16a34a&color=fff&size=32`}
                alt="" className="w-8 h-8 rounded-full object-cover flex-shrink-0 mt-0.5" />
              <div className="bg-gray-100 rounded-lg px-3 py-2 flex-1">
                <p className="text-xs font-semibold text-gray-900">{comment.authorName}</p>
                <p className="text-sm text-gray-700">{comment.text}</p>
              </div>
            </div>
          ))}
          <form onSubmit={handleComment} className="flex gap-2 mt-2">
            <input type="text" value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add a comment..."
              className="input-field !rounded-full !text-sm !py-2" />
            <button type="submit" disabled={!commentText.trim()}
              className="btn-primary !px-4 !py-2 disabled:opacity-40">Post</button>
          </form>
        </div>
      )}
    </article>
  );
});

export default FeedCard;
