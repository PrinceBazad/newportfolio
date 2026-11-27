// Firebase configuration & Firestore helpers (vanilla JS, no build step)
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
  getFirestore,
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  setDoc,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';

const firebaseConfig = {
  apiKey: 'AIzaSyCvwn9rqLyl9cIAjHI7oHA3OY3FUsJK-dc',
  authDomain: 'portfolio-e0926.firebaseapp.com',
  projectId: 'portfolio-e0926',
  storageBucket: 'portfolio-e0926.firebasestorage.app',
  messagingSenderId: '1076899390489',
  appId: '1:1076899390489:web:ca93e57c094ba18838f688',
  measurementId: 'G-M0EXZD1Z6G',
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

export const COLLECTIONS = {
  personalInfo: 'personalInfo',
  skills: 'skills',
  projects: 'projects',
  experience: 'experience',
  education: 'education',
  testimonials: 'testimonials',
  messages: 'messages',
};

// Generic fetch helper: returns array of { id, ...data }
export async function fetchCollection(name) {
  const snap = await getDocs(collection(db, name));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function addItem(name, data) {
  return addDoc(collection(db, name), data);
}

export async function updateItem(name, id, data) {
  return updateDoc(doc(db, name, id), data);
}

export async function deleteItem(name, id) {
  return deleteDoc(doc(db, name, id));
}

export async function setItem(name, id, data) {
  return setDoc(doc(db, name, id), data);
}

export { signInWithEmailAndPassword, signOut, onAuthStateChanged };