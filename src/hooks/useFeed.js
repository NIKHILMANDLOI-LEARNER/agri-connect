import { useState, useEffect, useCallback } from 'react';
import * as feedService from '../services/feedService';
import { useAuth } from '../context/AuthContext';
import { isFirebaseConfigured } from '../services/firebase';

const DEMO_POSTS = [
  {
    id: 'demo-post-1',
    authorId: 'demo-user-001',
    authorName: 'Ramesh Kumar',
    authorPhoto: 'https://ui-avatars.com/api/?name=Ramesh+Kumar&background=16a34a&color=fff',
    content: '🌾 Just harvested 200 quintals of wheat this season! The drip irrigation system I installed last year made a huge difference — 30% more yield with less water. Happy farming! 💪',
    imageUrl: '',
    tags: ['crops', 'techniques'],
    likes: ['farmer-002', 'farmer-003', 'farmer-004'],
    comments: [
      { authorId: 'farmer-002', authorName: 'Suresh Patil', authorPhoto: '', text: 'Congratulations bhai! Which drip system did you use?', createdAt: new Date().toISOString() },
    ],
    bookmarkedBy: [],
    createdAt: new Date(),
  },
  {
    id: 'demo-post-2',
    authorId: 'farmer-002',
    authorName: 'Suresh Patil',
    authorPhoto: 'https://ui-avatars.com/api/?name=Suresh+Patil&background=22c55e&color=fff',
    content: '🐛 TIP: If you\'re facing aphid problems on your tomato plants, try spraying a neem oil solution (5ml per liter + few drops of liquid soap). Spray early morning for best results. Saved my entire crop last monsoon!',
    imageUrl: '',
    tags: ['techniques', 'crops'],
    likes: ['demo-user-001', 'farmer-003', 'farmer-005', 'farmer-006'],
    comments: [],
    bookmarkedBy: ['demo-user-001'],
    createdAt: new Date(Date.now() - 3600000),
  },
  {
    id: 'demo-post-3',
    authorId: 'farmer-003',
    authorName: 'Lakshmi Devi',
    authorPhoto: 'https://ui-avatars.com/api/?name=Lakshmi+Devi&background=4ade80&color=fff',
    content: '📊 Onion prices are expected to rise next month due to supply shortage in Maharashtra. If you have stored onions, might be a good time to hold. Source: local APMC market committee meeting.\n\nAlso, the government has extended the PM-KISAN registration deadline to June 30th.',
    imageUrl: '',
    tags: ['market'],
    likes: ['demo-user-001', 'farmer-004'],
    comments: [
      { authorId: 'farmer-004', authorName: 'Rajesh Singh', authorPhoto: '', text: 'Thanks for the market update Lakshmi ji!', createdAt: new Date().toISOString() },
    ],
    bookmarkedBy: [],
    createdAt: new Date(Date.now() - 7200000),
  },
  {
    id: 'demo-post-4',
    authorId: 'farmer-005',
    authorName: 'Anita Kumari',
    authorPhoto: 'https://ui-avatars.com/api/?name=Anita+Kumari&background=15803d&color=fff',
    content: '🌿 Started vermicomposting 3 months ago and the results are amazing! My soil quality has improved drastically. Already reduced chemical fertilizer use by 40%. Any fellow organic farmers here? Let\'s connect! 🤝',
    imageUrl: '',
    tags: ['techniques', 'general'],
    likes: ['demo-user-001', 'farmer-002', 'farmer-003'],
    comments: [],
    bookmarkedBy: ['demo-user-001'],
    createdAt: new Date(Date.now() - 86400000),
  },
];

export function useFeed() {
  const { user, userProfile } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadPosts();
  }, [filter]);

  async function loadPosts() {
    setLoading(true);
    if (!isFirebaseConfigured) {
      const filtered = filter === 'all'
        ? DEMO_POSTS
        : DEMO_POSTS.filter(p => p.tags?.includes(filter));
      setPosts(filtered);
      setLoading(false);
      return;
    }
    try {
      const data = await feedService.getPosts(filter);
      setPosts(data);
    } catch (err) {
      console.error('Error loading posts:', err);
      setPosts(DEMO_POSTS);
    } finally {
      setLoading(false);
    }
  }

  const createPost = useCallback(async (content, imageUrl = '', tags = []) => {
    if (!user || !userProfile) return;
    if (!isFirebaseConfigured) {
      const newPost = {
        id: 'demo-' + Date.now(),
        authorId: user.uid,
        authorName: userProfile.name || 'Anonymous',
        authorPhoto: userProfile.profilePhoto || '',
        content, imageUrl, tags,
        likes: [], comments: [], bookmarkedBy: [],
        createdAt: new Date(),
      };
      setPosts(prev => [newPost, ...prev]);
      return newPost;
    }
    const newPost = await feedService.createPost(
      user.uid,
      userProfile.name || 'Anonymous',
      userProfile.profilePhoto || '',
      content, imageUrl, tags
    );
    setPosts(prev => [newPost, ...prev]);
    return newPost;
  }, [user, userProfile]);

  const deletePost = useCallback(async (postId) => {
    if (!isFirebaseConfigured) {
      setPosts(prev => prev.filter(p => p.id !== postId));
      return;
    }
    await feedService.deletePost(postId);
    setPosts(prev => prev.filter(p => p.id !== postId));
  }, []);

  const handleLike = useCallback(async (postId) => {
    if (!user) return;
    const post = posts.find(p => p.id === postId);
    if (!post) return;

    const isLiked = post.likes?.includes(user.uid);
    
    setPosts(prev => prev.map(p => {
      if (p.id !== postId) return p;
      return {
        ...p,
        likes: isLiked
          ? p.likes.filter(id => id !== user.uid)
          : [...(p.likes || []), user.uid],
      };
    }));

    if (!isFirebaseConfigured) return;
    try {
      if (isLiked) {
        await feedService.removeLike(postId, user.uid);
      } else {
        await feedService.addLike(postId, user.uid);
      }
    } catch (err) {
      console.error('Error toggling like:', err);
      loadPosts();
    }
  }, [user, posts]);

  const addComment = useCallback(async (postId, text) => {
    if (!user || !userProfile) return;
    const comment = {
      authorId: user.uid,
      authorName: userProfile.name || 'Anonymous',
      authorPhoto: userProfile.profilePhoto || '',
      text,
      createdAt: new Date().toISOString(),
    };

    setPosts(prev => prev.map(p => {
      if (p.id !== postId) return p;
      return { ...p, comments: [...(p.comments || []), comment] };
    }));

    if (!isFirebaseConfigured) return;
    try {
      await feedService.addComment(postId, comment);
    } catch (err) {
      console.error('Error adding comment:', err);
    }
  }, [user, userProfile]);

  const toggleBookmark = useCallback(async (postId) => {
    if (!user) return;
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    const isBookmarked = post.bookmarkedBy?.includes(user.uid);

    setPosts(prev => prev.map(p => {
      if (p.id !== postId) return p;
      return {
        ...p,
        bookmarkedBy: isBookmarked
          ? (p.bookmarkedBy || []).filter(id => id !== user.uid)
          : [...(p.bookmarkedBy || []), user.uid],
      };
    }));

    if (!isFirebaseConfigured) return;
    try {
      if (isBookmarked) {
        await feedService.unbookmarkPost(postId, user.uid);
      } else {
        await feedService.bookmarkPost(postId, user.uid);
      }
    } catch (err) {
      console.error('Error toggling bookmark:', err);
    }
  }, [user, posts]);

  return {
    posts,
    loading,
    filter,
    setFilter,
    createPost,
    deletePost,
    handleLike,
    addComment,
    toggleBookmark,
    refreshPosts: loadPosts,
  };
}
