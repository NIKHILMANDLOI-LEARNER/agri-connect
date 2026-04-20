import { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../services/firebase';
import { logIn, signUp, logOut, signInWithGoogle } from '../services/authService';

const AuthContext = createContext(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

const DEMO_PROFILE = {
  uid: 'demo-user-001',
  name: 'Ramesh Kumar',
  email: 'demo@agriconnect.in',
  region: 'Nashik',
  state: 'Maharashtra',
  cropsGrown: ['Tomato', 'Onion', 'Wheat'],
  bio: 'Organic farmer with 12 years of experience in drip irrigation and sustainable farming.',
  profilePhoto: 'https://ui-avatars.com/api/?name=Ramesh+Kumar&background=16a34a&color=fff&size=200',
  skills: ['Drip Irrigation', 'Organic Farming', 'Vermicomposting'],
  experience: 12,
  following: ['farmer-002', 'farmer-003'],
  followers: ['farmer-004', 'farmer-005', 'farmer-006'],
  bookmarkedArticles: [],
  createdAt: new Date(),
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoMode] = useState(false);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setDemoMode(true);
      // Restore demo session from localStorage
      const saved = localStorage.getItem('agri_demo_session');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setUser({ uid: parsed.uid, email: parsed.email, displayName: parsed.name });
          setUserProfile(parsed);
        } catch (_) {}
      }
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        try {
          const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (snap.exists()) {
            setUserProfile({ uid: firebaseUser.uid, ...snap.data() });
          } else {
            setUserProfile({
              uid: firebaseUser.uid,
              name: firebaseUser.displayName || 'Farmer',
              email: firebaseUser.email,
              profilePhoto: firebaseUser.photoURL || '',
            });
          }
        } catch (err) {
          console.error('Error fetching user profile:', err);
          setUserProfile({
            uid: firebaseUser.uid,
            name: firebaseUser.displayName || 'Farmer',
            email: firebaseUser.email,
            profilePhoto: firebaseUser.photoURL || '',
          });
        }
      } else {
        setUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  function saveDemoSession(profile) {
    localStorage.setItem('agri_demo_session', JSON.stringify(profile));
  }

  async function handleLogin(email, password) {
    if (demoMode) {
      const profile = { ...DEMO_PROFILE, email };
      setUser({ uid: profile.uid, email, displayName: profile.name });
      setUserProfile(profile);
      saveDemoSession(profile);
      return;
    }
    setLoading(true);
    try { await logIn(email, password); } finally { setLoading(false); }
  }

  async function handleSignup(email, password, name) {
    if (demoMode) {
      const profile = { ...DEMO_PROFILE, name, email };
      setUser({ uid: profile.uid, email, displayName: name });
      setUserProfile(profile);
      saveDemoSession(profile);
      return;
    }
    setLoading(true);
    try {
      const profile = await signUp(email, password, name);
      setUserProfile(profile);
    } finally { setLoading(false); }
  }

  async function handleGoogleLogin() {
    if (demoMode) {
      const profile = { ...DEMO_PROFILE };
      setUser({ uid: profile.uid, email: profile.email, displayName: profile.name });
      setUserProfile(profile);
      saveDemoSession(profile);
      return;
    }
    setLoading(true);
    try { await signInWithGoogle(); } finally { setLoading(false); }
  }

  async function handleLogout() {
    if (demoMode) {
      setUser(null);
      setUserProfile(null);
      localStorage.removeItem('agri_demo_session');
      return;
    }
    await logOut();
    setUser(null);
    setUserProfile(null);
  }

  function updateUserProfile(updates) {
    setUserProfile(prev => {
      const updated = { ...prev, ...updates };
      if (demoMode) saveDemoSession(updated);
      return updated;
    });
  }

  const value = {
    user, userProfile, loading, demoMode,
    login: handleLogin, signup: handleSignup,
    googleLogin: handleGoogleLogin, logout: handleLogout,
    updateUserProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
