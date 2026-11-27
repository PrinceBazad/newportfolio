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
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js';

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
export const storage = getStorage(app);

// Upload an image file to Firebase Storage and return its download URL.
export async function uploadImage(file, folder = 'portfolio-images') {
  if (!file) return '';
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const path = `${folder}/${Date.now()}-${safeName}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

export const COLLECTIONS = {
  personalInfo: 'personalInfo',
  skills: 'skills',
  projects: 'projects',
  experience: 'experience',
  education: 'education',
  testimonials: 'testimonials',
  messages: 'messages',
};

// Remove undefined values (Firestore rejects them); recurse into objects/arrays.
function sanitize(value) {
  if (Array.isArray(value)) {
    return value.map(sanitize).filter((v) => v !== undefined);
  }
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      const sv = sanitize(v);
      if (sv !== undefined) out[k] = sv;
    }
    return out;
  }
  return value === undefined ? undefined : value;
}

// Generic fetch helper: returns array of { id, ...data }
export async function fetchCollection(name) {
  const snap = await getDocs(collection(db, name));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function addItem(name, data) {
  return addDoc(collection(db, name), sanitize(data));
}

export async function updateItem(name, id, data) {
  return updateDoc(doc(db, name, id), sanitize(data));
}

export async function deleteItem(name, id) {
  return deleteDoc(doc(db, name, id));
}

export async function setItem(name, id, data) {
  return setDoc(doc(db, name, id), sanitize(data));
}

export { signInWithEmailAndPassword, signOut, onAuthStateChanged };