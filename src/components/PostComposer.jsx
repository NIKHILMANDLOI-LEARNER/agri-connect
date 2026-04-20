import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const tagOptions = ['crops', 'techniques', 'market', 'general'];

export default function PostComposer({ onPost }) {
  const { userProfile } = useAuth();
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [expanded, setExpanded] = useState(false);
  const [posting, setPosting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setPosting(true);
    try {
      await onPost(content.trim(), imageUrl.trim(), selectedTags);
      setContent(''); setImageUrl(''); setSelectedTags([]); setExpanded(false);
    } finally { setPosting(false); }
  };

  return (
    <div className="li-card p-4 mb-4">
      <div className="flex items-center gap-3">
        <img
          src={userProfile?.profilePhoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(userProfile?.name || 'F')}&background=16a34a&color=fff`}
          alt="" className="w-12 h-12 rounded-full object-cover flex-shrink-0" />
        <button
          onClick={() => setExpanded(true)}
          className={`flex-1 text-left px-4 py-3 border border-gray-300 rounded-full text-sm text-gray-500 hover:bg-gray-100 transition-colors ${expanded ? 'hidden' : ''}`}>
          Start a post...
        </button>
      </div>

      {expanded && (
        <form onSubmit={handleSubmit} className="mt-3 animate-fade-in">
          <textarea
            value={content} onChange={(e) => setContent(e.target.value)}
            placeholder="What do you want to talk about?"
            className="w-full resize-none border-none outline-none text-sm text-gray-900 placeholder:text-gray-400 min-h-[120px] p-1"
            autoFocus rows={4} />

          {imageUrl && (
            <div className="mt-2 rounded-lg overflow-hidden border border-gray-200 max-h-48">
              <img src={imageUrl} alt="Preview" className="w-full object-cover" onError={(e) => e.target.style.display = 'none'} />
            </div>
          )}

          {/* Tags row */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {tagOptions.map(tag => (
              <button key={tag} type="button"
                onClick={() => setSelectedTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag])}
                className={`chip ${selectedTags.includes(tag) ? 'chip-active' : 'chip-inactive'}`}>
                #{tag}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-200">
            <div className="flex items-center gap-1">
              <button type="button"
                onClick={() => { const url = prompt('Enter image URL:'); if (url) setImageUrl(url); }}
                className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 transition-colors" title="Add image">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
              </button>
              <button type="button" onClick={() => { setExpanded(false); setContent(''); setImageUrl(''); setSelectedTags([]); }}
                className="text-xs text-gray-500 hover:text-gray-700 ml-2">Cancel</button>
            </div>
            <button type="submit" disabled={!content.trim() || posting}
              className="btn-primary disabled:opacity-40 disabled:cursor-not-allowed">
              {posting ? 'Posting...' : 'Post'}
            </button>
          </div>
        </form>
      )}

      {!expanded && (
        <div className="flex items-center gap-1 mt-3 -ml-2">
          <button onClick={() => setExpanded(true)} className="btn-ghost flex items-center gap-1.5 !text-gray-600 !text-xs">
            <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
            Photo
          </button>
          <button onClick={() => setExpanded(true)} className="btn-ghost flex items-center gap-1.5 !text-gray-600 !text-xs">
            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
            Article
          </button>
        </div>
      )}
    </div>
  );
}
