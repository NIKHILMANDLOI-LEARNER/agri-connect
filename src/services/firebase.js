import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAnalytics } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: "AIzaSyBVVWdVEizQaRXeVg2X252C5ibyjv_WhUA",
  authDomain: "connect-40399.firebaseapp.com",
  projectId: "connect-40399",
  storageBucket: "connect-40399.firebasestorage.app",
  messagingSenderId: "108579983695",
  appId: "1:108579983695:web:dda75d37245f8e6958b53a",
  measurementId: "G-863PNNEDES"
};

// Application is configured to use the real Firebase credentials provided
export const isFirebaseConfigured = true;

let app, auth, db, storage, googleProvider, analytics;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
  googleProvider = new GoogleAuthProvider();
  
  if (typeof window !== 'undefined') {
    analytics = getAnalytics(app);
  }
} catch (err) {
  console.warn('Firebase initialization failed:', err.message);
}

export { auth, db, storage, googleProvider, analytics };
export default app;
