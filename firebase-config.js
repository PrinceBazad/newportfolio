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

// Convert an uploaded image file into a compressed base64 data URL (no Storage needed).
// Resizes to keep Firestore documents small (well under the 1MB per-doc limit).
export async function uploadImage(file, _folder = 'images') {
  if (!file) return '';
  const maxDim = 900;
  const quality = 0.72;
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
  return compressDataUrl(dataUrl, maxDim, quality);
}

function compressDataUrl(dataUrl, maxDim, quality) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width <= maxDim && height <= maxDim && dataUrl.length < 200000) {
        resolve(dataUrl);
        return;
      }
      if (width > height && width > maxDim) {
        height = Math.round((height * maxDim) / width);
        width = maxDim;
      } else if (height > maxDim) {
        width = Math.round((width * maxDim) / height);
        height = maxDim;
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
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