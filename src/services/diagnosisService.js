import {
  collection, addDoc, getDocs, query, where, orderBy, serverTimestamp, limit,
} from 'firebase/firestore';
import { db } from './firebase';

export async function saveDiagnosis(userId, data) {
  const diagnosis = {
    userId,
    crop: data.crop,
    stage: data.stage,
    symptoms: data.symptoms,
    weatherCondition: data.weatherCondition,
    spreadPattern: data.spreadPattern,
    additionalDesc: data.additionalDesc || '',
    diseaseIdentified: data.diseaseIdentified || '',
    severityLevel: data.severityLevel || '',
    fullResult: data.fullResult,
    createdAt: serverTimestamp(),
  };
  const docRef = await addDoc(collection(db, 'diagnoses'), diagnosis);
  return { id: docRef.id, ...diagnosis, createdAt: new Date() };
}

export async function getDiagnosisHistory(userId) {
  const q = query(
    collection(db, 'diagnoses'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(5)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
}
