import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from './firebase';

export async function signUp(email, password, name) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName: name });

  const userDoc = {
    name,
    email,
    region: '',
    state: '',
    cropsGrown: [],
    bio: '',
    profilePhoto: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=16a34a&color=fff&size=200`,
    skills: [],
    experience: 0,
    following: [],
    followers: [],
    bookmarkedArticles: [],
    diagnosisHistory: [],
    createdAt: new Date(),
  };

  await setDoc(doc(db, 'users', cred.user.uid), userDoc);
  return { uid: cred.user.uid, ...userDoc };
}

export async function logIn(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function signInWithGoogle() {
  const result = await signInWithPopup(auth, googleProvider);
  const userRef = doc(db, 'users', result.user.uid);
  const snap = await getDoc(userRef);

  if (!snap.exists()) {
    const userDoc = {
      name: result.user.displayName || 'Farmer',
      email: result.user.email,
      region: '',
      state: '',
      cropsGrown: [],
      bio: '',
      profilePhoto: result.user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(result.user.displayName || 'F')}&background=16a34a&color=fff&size=200`,
      skills: [],
      experience: 0,
      following: [],
      followers: [],
      bookmarkedArticles: [],
      diagnosisHistory: [],
      createdAt: new Date(),
    };
    await setDoc(userRef, userDoc);
  }

  return result.user;
}

export async function logOut() {
  await signOut(auth);
}

export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  if (snap.exists()) {
    return { uid, ...snap.data() };
  }
  return null;
}
