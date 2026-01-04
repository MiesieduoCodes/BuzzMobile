import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDYE4P2thnP1LWtjIPBd1446U8IxOkicTs",
  authDomain: "buzz-61684.firebaseapp.com",
  projectId: "buzz-61684",
  storageBucket: "buzz-61684.firebasestorage.app",
  messagingSenderId: "330463296573",
  appId: "1:330463296573:web:63798e52397f13a055fe54",
  measurementId: "G-KHCJ88G5QQ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
