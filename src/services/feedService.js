import {
  collection, addDoc, getDocs, deleteDoc, doc, updateDoc,
  arrayUnion, arrayRemove, query, orderBy, where, serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';

export async function createPost(authorId, authorName, authorPhoto, content, imageUrl = '', tags = []) {
  const post = {
    authorId,
    authorName,
    authorPhoto,
    content,
    imageUrl,
    tags,
    likes: [],
    comments: [],
    bookmarkedBy: [],
    createdAt: serverTimestamp(),
  };
  const docRef = await addDoc(collection(db, 'posts'), post);
  return { id: docRef.id, ...post, createdAt: new Date() };
}

export async function getPosts(filterTag = null) {
  let q;
  if (filterTag && filterTag !== 'all') {
    q = query(collection(db, 'posts'), where('tags', 'array-contains', filterTag), orderBy('createdAt', 'desc'));
  } else {
    q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
  }

  const snapshot = await getDocs(q);
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function deletePost(postId) {
  await deleteDoc(doc(db, 'posts', postId));
}

export async function toggleLike(postId, userId) {
  const postRef = doc(db, 'posts', postId);
  // We'll check from the local state to determine add/remove
  return { postRef, userId };
}

export async function addLike(postId, userId) {
  await updateDoc(doc(db, 'posts', postId), {
    likes: arrayUnion(userId),
  });
}

export async function removeLike(postId, userId) {
  await updateDoc(doc(db, 'posts', postId), {
    likes: arrayRemove(userId),
  });
}

export async function addComment(postId, comment) {
  await updateDoc(doc(db, 'posts', postId), {
    comments: arrayUnion(comment),
  });
}

export async function bookmarkPost(postId, userId) {
  await updateDoc(doc(db, 'posts', postId), {
    bookmarkedBy: arrayUnion(userId),
  });
}

export async function unbookmarkPost(postId, userId) {
  await updateDoc(doc(db, 'posts', postId), {
    bookmarkedBy: arrayRemove(userId),
  });
}
