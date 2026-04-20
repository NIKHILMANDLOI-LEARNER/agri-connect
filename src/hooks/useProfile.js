import { useState, useEffect } from 'react';
import { doc, getDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../services/firebase';
import { useAuth } from '../context/AuthContext';

const DEMO_PROFILES = {
  'demo-user-001': {
    uid: 'demo-user-001',
    name: 'Ramesh Kumar',
    email: 'demo@agriconnect.in',
    region: 'Nashik',
    state: 'Maharashtra',
    cropsGrown: ['Tomato', 'Onion', 'Wheat'],
    bio: 'Organic farmer with 12 years of experience in drip irrigation and sustainable farming practices.',
    profilePhoto: 'https://ui-avatars.com/api/?name=Ramesh+Kumar&background=16a34a&color=fff&size=200',
    skills: ['Drip Irrigation', 'Organic Farming', 'Vermicomposting'],
    experience: 12,
    following: ['farmer-002', 'farmer-003'],
    followers: ['farmer-004', 'farmer-005', 'farmer-006'],
  },
  'farmer-002': {
    uid: 'farmer-002',
    name: 'Suresh Patil',
    region: 'Pune',
    state: 'Maharashtra',
    cropsGrown: ['Tomato', 'Chilli'],
    bio: 'Growing tomatoes and chillies for 8 years.',
    profilePhoto: 'https://ui-avatars.com/api/?name=Suresh+Patil&background=22c55e&color=fff&size=200',
    skills: ['Greenhouse Farming'],
    experience: 8,
    following: ['demo-user-001'],
    followers: ['demo-user-001', 'farmer-003'],
  },
  'farmer-003': {
    uid: 'farmer-003',
    name: 'Lakshmi Devi',
    region: 'Guntur',
    state: 'Andhra Pradesh',
    cropsGrown: ['Rice', 'Cotton'],
    bio: 'Third generation rice farmer. Passionate about sustainable agriculture.',
    profilePhoto: 'https://ui-avatars.com/api/?name=Lakshmi+Devi&background=4ade80&color=fff&size=200',
    skills: ['Rice Cultivation', 'Water Management'],
    experience: 15,
    following: ['demo-user-001'],
    followers: ['demo-user-001'],
  },
};

const DEMO_POSTS_BY_USER = {
  'demo-user-001': [
    {
      id: 'demo-post-1',
      authorId: 'demo-user-001',
      authorName: 'Ramesh Kumar',
      authorPhoto: 'https://ui-avatars.com/api/?name=Ramesh+Kumar&background=16a34a&color=fff',
      content: '🌾 Just harvested 200 quintals of wheat this season! Drip irrigation made a huge difference.',
      tags: ['crops'], likes: ['farmer-002', 'farmer-003'], comments: [], bookmarkedBy: [],
      createdAt: new Date(),
    },
  ],
};

export function useProfile(profileUid) {
  const { user, userProfile, updateUserProfile } = useAuth();
  const [profile, setProfile] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);

  const isOwnProfile = user?.uid === profileUid;

  useEffect(() => {
    if (!profileUid) return;
    loadProfile();
  }, [profileUid]);

  async function loadProfile() {
    setLoading(true);

    if (!isFirebaseConfigured) {
      // Demo mode
      if (isOwnProfile && userProfile) {
        setProfile(userProfile);
      } else {
        setProfile(DEMO_PROFILES[profileUid] || {
          uid: profileUid,
          name: 'Farmer',
          region: '',
          state: 'India',
          cropsGrown: [],
          bio: '',
          profilePhoto: `https://ui-avatars.com/api/?name=Farmer&background=16a34a&color=fff&size=200`,
          skills: [],
          experience: 0,
          following: [],
          followers: [],
        });
      }
      setUserPosts(DEMO_POSTS_BY_USER[profileUid] || []);
      setIsFollowing(userProfile?.following?.includes(profileUid) || false);
      setLoading(false);
      return;
    }

    try {
      if (isOwnProfile && userProfile) {
        setProfile(userProfile);
      } else {
        const snap = await getDoc(doc(db, 'users', profileUid));
        if (snap.exists()) {
          setProfile({ uid: profileUid, ...snap.data() });
        }
      }

      const postsQuery = query(
        collection(db, 'posts'),
        where('authorId', '==', profileUid),
        orderBy('createdAt', 'desc')
      );
      const postsSnap = await getDocs(postsQuery);
      setUserPosts(postsSnap.docs.map(d => ({ id: d.id, ...d.data() })));

      if (user && !isOwnProfile) {
        const mySnap = await getDoc(doc(db, 'users', user.uid));
        if (mySnap.exists()) {
          const myData = mySnap.data();
          setIsFollowing(myData.following?.includes(profileUid) || false);
        }
      }
    } catch (err) {
      console.error('Error loading profile:', err);
    } finally {
      setLoading(false);
    }
  }

  async function toggleFollow() {
    if (!user || isOwnProfile) return;

    if (!isFirebaseConfigured) {
      setIsFollowing(prev => !prev);
      setProfile(prev => ({
        ...prev,
        followers: isFollowing
          ? (prev.followers || []).filter(id => id !== user.uid)
          : [...(prev.followers || []), user.uid],
      }));
      return;
    }

    const myRef = doc(db, 'users', user.uid);
    const theirRef = doc(db, 'users', profileUid);

    try {
      if (isFollowing) {
        await updateDoc(myRef, { following: arrayRemove(profileUid) });
        await updateDoc(theirRef, { followers: arrayRemove(user.uid) });
        setIsFollowing(false);
        setProfile(prev => ({
          ...prev,
          followers: (prev.followers || []).filter(id => id !== user.uid),
        }));
      } else {
        await updateDoc(myRef, { following: arrayUnion(profileUid) });
        await updateDoc(theirRef, { followers: arrayUnion(user.uid) });
        setIsFollowing(true);
        setProfile(prev => ({
          ...prev,
          followers: [...(prev.followers || []), user.uid],
        }));
      }
    } catch (err) {
      console.error('Error toggling follow:', err);
    }
  }

  async function saveProfile(updates) {
    if (!user) return;
    if (!isFirebaseConfigured) {
      setProfile(prev => ({ ...prev, ...updates }));
      updateUserProfile(updates);
      return;
    }
    try {
      await updateDoc(doc(db, 'users', user.uid), updates);
      setProfile(prev => ({ ...prev, ...updates }));
      updateUserProfile(updates);
    } catch (err) {
      console.error('Error saving profile:', err);
      throw err;
    }
  }

  return {
    profile,
    userPosts,
    loading,
    isOwnProfile,
    isFollowing,
    toggleFollow,
    saveProfile,
    refreshProfile: loadProfile,
  };
}
