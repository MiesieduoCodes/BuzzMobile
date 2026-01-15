import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: "AIzaSyCXiEx4EzEQpeP3ebu-p7pt0leiRDEiGz8",
  authDomain: "buzzchat-25011.firebaseapp.com",
  projectId: "buzzchat-25011",
  storageBucket: "buzzchat-25011.firebasestorage.app",
  messagingSenderId: "775935575582",
  appId: "1:775935575582:web:c50f339f0a0a8910ff500f",
  measurementId: "G-YLBYN2J88S"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
