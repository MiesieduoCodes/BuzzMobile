import { initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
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

// Initialize Firebase Auth with React Native AsyncStorage persistence when possible
let authInstance;
try {
  authInstance = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch (e) {
  // Fallback for environments where initializeAuth isn't appropriate (e.g., web or some Expo environments)
  authInstance = getAuth(app);
}

// Initialize Firestore
export const auth = authInstance;
export const db = getFirestore(app);

export default app;
