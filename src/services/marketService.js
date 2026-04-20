import {
  collection, addDoc, getDocs, deleteDoc, doc, updateDoc,
  query, orderBy, serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';

export async function createListing(sellerId, sellerName, data) {
  const listing = {
    sellerId,
    sellerName,
    cropName: data.cropName,
    quantity: Number(data.quantity),
    unit: data.unit,
    price: Number(data.price),
    state: data.state,
    district: data.district || '',
    imageUrl: data.imageUrl || '',
    description: data.description || '',
    isSold: false,
    createdAt: serverTimestamp(),
  };
  const docRef = await addDoc(collection(db, 'listings'), listing);
  return { id: docRef.id, ...listing, createdAt: new Date() };
}

export async function getListings() {
  const q = query(collection(db, 'listings'), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function updateListing(listingId, updates) {
  await updateDoc(doc(db, 'listings', listingId), updates);
}

export async function deleteListing(listingId) {
  await deleteDoc(doc(db, 'listings', listingId));
}

export async function markSold(listingId) {
  await updateDoc(doc(db, 'listings', listingId), { isSold: true });
}
